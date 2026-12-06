<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class SeoAiController extends Controller
{
    /**
     * Optimize SEO metadata and intro/H2 suggestions using Google Gemini (Method A).
     */
    public function optimize(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['nullable', 'in:product,post,category'],
            'focus_keyword' => ['nullable', 'string', 'max:120'],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'slug' => ['nullable', 'string', 'max:160'],
            'content' => ['nullable', 'string', 'max:100000'],
            'product_specs' => ['nullable', 'array'],
            'product_specs.base_price' => ['nullable', 'numeric', 'min:0'],
            'product_specs.unit' => ['nullable', 'string', 'max:50'],
            'product_specs.min_quantity' => ['nullable', 'integer', 'min:1'],
            'product_specs.turnaround' => ['nullable', 'string', 'max:100'],
            'product_specs.sizes' => ['nullable', 'array', 'max:30'],
            'product_specs.sizes.*' => ['string', 'max:120'],
            'product_specs.materials' => ['nullable', 'array', 'max:30'],
            'product_specs.materials.*' => ['string', 'max:120'],
            'product_specs.finishings' => ['nullable', 'array', 'max:30'],
            'product_specs.finishings.*' => ['string', 'max:120'],
        ]);

        $permission = match ($validated['type'] ?? 'product') {
            'post' => 'posts.manage',
            'category' => 'categories.manage',
            default => 'products.manage',
        };
        abort_unless($request->user()?->hasPermission($permission), 403);

        $apiKey = (string) config('services.gemini.api_key', '');
        if (trim($apiKey) === '') {
            return response()->json([
                'message' => 'Chưa cấu hình GEMINI_API_KEY trong backend/.env.',
            ], 503);
        }

        $primaryModel = (string) config('services.gemini.seo_model', 'gemini-3.8-flash');
        $fallbackModel = (string) config('services.gemini.seo_fallback_model', 'gemini-3.5-flash-lite');
        $dailyLimit = max(0, (int) config('services.gemini.seo_daily_limit', 100));
        $baseUrl = rtrim((string) config('services.gemini.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');

        $nowVn = now('Asia/Ho_Chi_Minh');
        $dailyKey = 'seo_ai_daily_count:' . $nowVn->format('Y-m-d');
        $currentCount = $this->getDailyCount($dailyKey);

        if ($dailyLimit > 0 && $currentCount >= $dailyLimit) {
            return response()->json([
                'message' => "Đã đạt hạn mức tối ưu AI trong ngày ({$currentCount}/{$dailyLimit} lượt). Vui lòng thử lại vào ngày mai hoặc dùng Tối Ưu 1 Chạm cục bộ.",
                'quota' => [
                    'used_today' => $currentCount,
                    'daily_limit' => $dailyLimit,
                    'remaining_today' => 0,
                ],
            ], 429);
        }

        $prompt = $this->buildSeoPrompt($validated);

        $modelsToTry = array_values(array_unique(array_filter([$primaryModel, $fallbackModel])));
        $lastError = null;
        $lastStatus = 502;

        foreach ($modelsToTry as $index => $model) {
            $result = $this->callGemini($baseUrl, $model, $apiKey, $prompt);

            if ($result['ok']) {
                $usedToday = $this->incrementDailyCount($dailyKey, $nowVn);

                return response()->json([
                    'success' => true,
                    'model' => $model,
                    'fallback_used' => $index > 0,
                    'usage' => $result['usage'] ?? null,
                    'quota' => [
                        'used_today' => $usedToday,
                        'daily_limit' => $dailyLimit,
                        'remaining_today' => $dailyLimit > 0 ? max(0, $dailyLimit - $usedToday) : null,
                    ],
                    'data' => $this->normalizeSeoPayload($result['data'], $validated),
                ]);
            }

            $lastError = $result['message'];
            $lastStatus = $result['status'];

            // Retry with fallback model on rate limit, overload, unavailable model, or malformed JSON
            if (!in_array($result['status'], [404, 429, 500, 502, 503, 504], true)) {
                break;
            }
        }

        return response()->json([
            'message' => $lastError ?: 'Không thể kết nối Gemini API lúc này.',
        ], $lastStatus >= 400 && $lastStatus < 600 ? $lastStatus : 502);
    }

    /**
     * Build a structured Vietnamese SEO prompt aligned with RankMathSeoBox checks.
     */
    private function buildSeoPrompt(array $input): string
    {
        $typeLabel = match ($input['type'] ?? 'product') {
            'post' => 'Bài viết tin tức / blog',
            'category' => 'Danh mục sản phẩm',
            default => 'Sản phẩm / dịch vụ in ấn',
        };

        $plainContent = html_entity_decode(strip_tags((string) ($input['content'] ?? '')), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $plainContent = preg_replace('/\s+/u', ' ', trim($plainContent)) ?? '';
        $currentWords = $plainContent !== '' ? count(preg_split('/\s+/u', $plainContent, -1, PREG_SPLIT_NO_EMPTY) ?: []) : 0;
        $minWordsTarget = match ($input['type'] ?? 'product') {
            'post' => 500,
            'category' => 120,
            default => 200,
        };
        $wordsNeeded = max(0, $minWordsTarget - $currentWords);
        $excerpt = mb_substr($plainContent, 0, 2200);

        $title = trim((string) $input['title']);
        $focusKeyword = trim((string) ($input['focus_keyword'] ?? ''));
        $currentSlug = trim((string) ($input['slug'] ?? ''));

        $specsLines = [];
        $ps = is_array($input['product_specs'] ?? null) ? $input['product_specs'] : [];
        if (!empty($ps['base_price']) && (float) $ps['base_price'] > 0) {
            $unit = trim((string) ($ps['unit'] ?? 'cái'));
            $specsLines[] = 'Giá tham khảo từ: ' . number_format((float) $ps['base_price'], 0, ',', '.') . 'đ/' . ($unit !== '' ? $unit : 'cái');
        }
        if (!empty($ps['min_quantity'])) {
            $unit = trim((string) ($ps['unit'] ?? 'cái'));
            $specsLines[] = 'Số lượng tối thiểu: ' . (int) $ps['min_quantity'] . ' ' . ($unit !== '' ? $unit : 'cái');
        }
        if (!empty($ps['turnaround'])) {
            $specsLines[] = 'Thời gian giao: ' . trim((string) $ps['turnaround']);
        }
        if (!empty($ps['sizes']) && is_array($ps['sizes'])) {
            $specsLines[] = 'Kích thước: ' . implode(', ', array_slice($ps['sizes'], 0, 10));
        }
        if (!empty($ps['materials']) && is_array($ps['materials'])) {
            $specsLines[] = 'Chất liệu giấy/vật liệu: ' . implode(', ', array_slice($ps['materials'], 0, 10));
        }
        if (!empty($ps['finishings']) && is_array($ps['finishings'])) {
            $specsLines[] = 'Gia công: ' . implode(', ', array_slice($ps['finishings'], 0, 10));
        }
        $specsContext = !empty($specsLines)
            ? implode(' | ', $specsLines)
            : 'Chưa có thông số/giá cụ thể — tuyệt đối không tự bịa số liệu.';

        $expansionInstruction = $wordsNeeded > 0
            ? "7. \"expansion_html\": Nội dung hiện tại mới có {$currentWords} từ (cần thêm khoảng " . ($wordsNeeded + 60) . " từ để đạt mốc {$minWordsTarget} từ). Hãy viết 1 đoạn <p>...</p> ngắn và mục <h3>Câu hỏi thường gặp</h3> gồm 2 câu hỏi-đáp thực tế (mỗi câu dùng <h4> + <p>...</p>) khoảng " . max(100, min(200, $wordsNeeded + 70)) . " từ đặt bên dưới h2_heading, bám sát thông số thật của sản phẩm (nếu có) hoặc lưu ý file in/kiểm tra file thực tế. KHÔNG lặp lại cụm focus_keyword quá 1 lần trong expansion_html."
            : '7. "expansion_html": Trả về chuỗi rỗng "" vì nội dung hiện tại đã đủ độ dài.';

        return <<<PROMPT
Bạn là chuyên gia SEO tiếng Việt cho xưởng in "In Nhật Nguyên" (dichvuinnhatnguyen.vn, Quận 12, TP.HCM).

Hãy phân tích dữ liệu dưới đây và trả về JSON tối ưu chuẩn SEO cho:
- Loại nội dung: {$typeLabel}
- Tên / Tiêu đề gốc: {$title}
- Từ khóa mục tiêu hiện tại (nếu có): {$focusKeyword}
- Slug hiện tại (nếu có): {$currentSlug}
- Thông số kỹ thuật & giá thật: {$specsContext}
- Nội dung hiện có ({$currentWords} từ, tóm tắt): {$excerpt}

YÊU CẦU NGHIÊM NGẶT:
1. "focus_keyword": 2-5 từ tiếng Việt tự nhiên, chữ thường, sát với tên sản phẩm/danh mục (giữ nguyên nếu từ khóa hiện tại đã tốt).
2. "meta_title": Độ dài BẮT BUỘC từ 45 đến 60 ký tự. Chứa từ khóa mục tiêu ở đầu câu, viết tự nhiên đúng thực tế sản phẩm (không nhồi năm hay từ sáo rỗng nếu không cần thiết), kết thúc bằng "| In Nhật Nguyên" nếu đủ độ dài.
3. "meta_description": Độ dài BẮT BUỘC từ 135 đến 158 ký tự. Chứa từ khóa mục tiêu tự nhiên, nêu thông số/lợi ích thật (nếu có trong dữ liệu) và lời mời gửi file báo giá.
4. "slug": URL tiếng Việt không dấu dạng kebab-case, ngắn gọn <= 75 ký tự, chứa từ khóa mục tiêu.
5. "intro_html": Một thẻ <p>...</p> (2 câu, khoảng 35-55 từ) đi thẳng vào công dụng và quy cách thực tế, có chứa <strong>từ khóa mục tiêu</strong>.
6. "h2_heading": Một thẻ <h2>...</h2> tự nhiên, rõ nghĩa, chứa từ khóa mục tiêu.
{$expansionInstruction}
8. "image_alt": Một câu mô tả thẻ Alt chuẩn SEO Google Hình Ảnh (50-100 ký tự) sát với sản phẩm này tại Xưởng In Nhật Nguyên.

QUY TẮC CHỐNG VĂN MẪU & BỊA ĐẶT:
- TUYỆT ĐỐI KHÔNG tự bịa giá tiền, định lượng giấy (gsm), kích thước cụ thể, phần trăm giảm giá hoặc chính sách bảo hành nếu thông tin đó không có trong "Thông số kỹ thuật & giá thật" hoặc "Nội dung hiện có".
- TRÁNH dùng các cụm văn mẫu AI sáo rỗng như "tự hào là đơn vị hàng đầu", "giải pháp hoàn hảo", "nâng tầm thương hiệu", "không qua trung gian" lặp đi lặp lại.
- Chỉ trả về JSON hợp lệ theo schema.
PROMPT;
    }

    /**
     * Call Gemini generateContent endpoint and parse structured JSON output.
     */
    private function callGemini(string $baseUrl, string $model, string $apiKey, string $prompt): array
    {
        $url = "{$baseUrl}/models/{$model}:generateContent";

        try {
            $response = Http::timeout(25)
                ->withHeaders([
                    'x-goog-api-key' => $apiKey,
                    'Content-Type' => 'application/json',
                ])
                ->post($url, [
                    'contents' => [
                        [
                            'role' => 'user',
                            'parts' => [
                                ['text' => $prompt],
                            ],
                        ],
                    ],
                    'generationConfig' => [
                        'temperature' => 0.4,
                        'maxOutputTokens' => 3072,
                        'responseMimeType' => 'application/json',
                        'responseSchema' => [
                            'type' => 'OBJECT',
                            'properties' => [
                                'focus_keyword' => ['type' => 'STRING'],
                                'meta_title' => ['type' => 'STRING'],
                                'meta_description' => ['type' => 'STRING'],
                                'slug' => ['type' => 'STRING'],
                                'intro_html' => ['type' => 'STRING'],
                                'h2_heading' => ['type' => 'STRING'],
                                'expansion_html' => ['type' => 'STRING'],
                                'image_alt' => ['type' => 'STRING'],
                            ],
                            'required' => [
                                'focus_keyword',
                                'meta_title',
                                'meta_description',
                                'slug',
                                'intro_html',
                                'h2_heading',
                                'expansion_html',
                                'image_alt',
                            ],
                        ],
                    ],
                ]);
        } catch (\Throwable $e) {
            Log::warning('Gemini SEO request exception', ['model' => $model, 'error' => $e->getMessage()]);

            return [
                'ok' => false,
                'status' => 504,
                'message' => 'Kết nối tới Gemini API bị gián đoạn hoặc quá thời gian chờ.',
            ];
        }

        if (!$response->successful()) {
            $status = $response->status();
            $apiMsg = (string) data_get($response->json(), 'error.message', '');
            Log::warning('Gemini SEO API error', ['model' => $model, 'status' => $status, 'message' => $apiMsg]);

            $friendlyMessage = match ($status) {
                400 => 'Yêu cầu gửi tới Gemini không hợp lệ.',
                401, 403 => 'GEMINI_API_KEY không hợp lệ hoặc không có quyền truy cập.',
                404 => "Model {$model} chưa khả dụng trên tài khoản Gemini.",
                429 => 'Gemini Free Tier đang chạm giới hạn tốc độ/ngày (429). Vui lòng thử lại sau ít phút.',
                default => 'Gemini API gặp sự cố tạm thời. Vui lòng thử lại sau.',
            };

            return [
                'ok' => false,
                'status' => $status,
                'message' => $friendlyMessage,
            ];
        }

        $payload = $response->json();
        $rawText = (string) data_get($payload, 'candidates.0.content.parts.0.text', '');
        $finishReason = (string) data_get($payload, 'candidates.0.finishReason', '');
        $decoded = $this->decodeGeminiJson($rawText);

        if (!is_array($decoded)) {
            Log::warning('Gemini SEO invalid JSON output', [
                'model' => $model,
                'finish_reason' => $finishReason,
                'raw' => mb_substr($rawText, 0, 500),
            ]);

            return [
                'ok' => false,
                'status' => 502,
                'message' => 'Gemini trả về dữ liệu không đúng định dạng JSON.',
            ];
        }

        $usageMeta = data_get($payload, 'usageMetadata');
        $usage = is_array($usageMeta) ? [
            'prompt_tokens' => (int) ($usageMeta['promptTokenCount'] ?? 0),
            'output_tokens' => (int) ($usageMeta['candidatesTokenCount'] ?? 0),
            'total_tokens' => (int) ($usageMeta['totalTokenCount'] ?? 0),
        ] : null;

        return [
            'ok' => true,
            'status' => 200,
            'usage' => $usage,
            'data' => $decoded,
        ];
    }

    /**
     * Decode JSON robustly even if the model wraps it in markdown code fences.
     */
    private function decodeGeminiJson(string $rawText): ?array
    {
        $trimmed = trim($rawText);
        if ($trimmed === '') {
            return null;
        }

        $decoded = json_decode($trimmed, true);
        if (is_array($decoded)) {
            return $decoded;
        }

        if (preg_match('/```(?:json)?\s*([\s\S]*?)\s*```/i', $trimmed, $matches)) {
            $decoded = json_decode(trim($matches[1]), true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        $start = strpos($trimmed, '{');
        $end = strrpos($trimmed, '}');
        if ($start !== false && $end !== false && $end > $start) {
            $decoded = json_decode(substr($trimmed, $start, $end - $start + 1), true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return null;
    }

    /**
     * Read today's AI SEO usage counter safely (fallback to default store if file cache is unwritable).
     */
    private function getDailyCount(string $dailyKey): int
    {
        try {
            return (int) Cache::store('file')->get($dailyKey, 0);
        } catch (\Throwable) {
            try {
                return (int) Cache::get($dailyKey, 0);
            } catch (\Throwable) {
                return 0;
            }
        }
    }

    /**
     * Atomically increment today's AI SEO usage counter until midnight Asia/Ho_Chi_Minh.
     */
    private function incrementDailyCount(string $dailyKey, \Illuminate\Support\Carbon $nowVn): int
    {
        $expiresAt = $nowVn->copy()->endOfDay()->addMinutes(5);

        foreach (['file', null] as $store) {
            try {
                $cache = $store ? Cache::store($store) : Cache::store();
                if (!$cache->has($dailyKey)) {
                    $cache->put($dailyKey, 0, $expiresAt);
                }

                return (int) $cache->increment($dailyKey);
            } catch (\Throwable) {
                continue;
            }
        }

        return 1;
    }

    /**
     * Sanitize and normalize AI output to safe HTML and valid SEO lengths.
     */
    private function normalizeSeoPayload(array $data, array $input): array
    {
        $focusKeyword = mb_strtolower(trim((string) ($data['focus_keyword'] ?? $input['focus_keyword'] ?? '')));
        $metaTitle = trim(preg_replace('/\s+/u', ' ', strip_tags((string) ($data['meta_title'] ?? ''))) ?? '');
        $metaDescription = trim(preg_replace('/\s+/u', ' ', strip_tags((string) ($data['meta_description'] ?? ''))) ?? '');

        $rawSlug = trim((string) ($data['slug'] ?? ''));
        $slug = Str::slug($rawSlug !== '' ? $rawSlug : ($focusKeyword !== '' ? $focusKeyword : (string) $input['title']));
        if (mb_strlen($slug) > 75) {
            $slug = rtrim(mb_substr($slug, 0, 75), '-');
        }

        $introText = strip_tags((string) ($data['intro_html'] ?? ''), '<p><strong><em>');
        $introText = trim($introText);
        if ($introText !== '' && !str_starts_with($introText, '<p')) {
            $introText = "<p>{$introText}</p>";
        }

        $h2Text = strip_tags((string) ($data['h2_heading'] ?? ''), '<h2><h3><strong>');
        $h2Text = trim($h2Text);
        if ($h2Text !== '' && !preg_match('/^<h[23]\b/i', $h2Text)) {
            $h2Text = "<h2>{$h2Text}</h2>";
        }

        $expansionText = strip_tags((string) ($data['expansion_html'] ?? ''), '<p><ul><li><strong><em><h3><h4>');
        $expansionText = trim($expansionText);

        $imageAlt = trim(preg_replace('/\s+/u', ' ', strip_tags((string) ($data['image_alt'] ?? ''))) ?? '');

        return [
            'focus_keyword' => $focusKeyword,
            'meta_title' => $metaTitle,
            'meta_description' => $metaDescription,
            'slug' => $slug,
            'intro_html' => $introText,
            'h2_heading' => $h2Text,
            'expansion_html' => $expansionText,
            'image_alt' => $imageAlt,
        ];
    }
}
