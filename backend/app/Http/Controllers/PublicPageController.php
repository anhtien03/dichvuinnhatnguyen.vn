<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Post;
use Illuminate\Http\Request;

class PublicPageController extends Controller
{
    public const LEGACY_CATEGORY_MAP = [
        'bao-bi-tui-giay' => 'hop-giay-tui-giay',
        'lich-so-tay' => 'lich-bao-li-xi-qua-tang',
        'lich-qua-tang' => 'lich-bao-li-xi-qua-tang',
    ];

    public function __invoke(Request $request)
    {
        $path = trim($request->path(), '/');
        $static = ['', 'san-pham', 'tin-tuc', 'gioi-thieu', 'lien-he', 'yeu-cau-bao-gia'];
        $record = null;
        $exists = in_array($path, $static, true);

        // 301 redirect legacy /san-pham?cat=... (without search query ?q=) to canonical /danh-muc/{slug}
        if ($path === 'san-pham' && $request->has('cat') && !$request->filled('q')) {
            $rawCat = trim((string) $request->query('cat', ''));
            if ($rawCat === '' || $rawCat === 'all') {
                return redirect('https://dichvuinnhatnguyen.vn/san-pham', 301)
                    ->header('Cache-Control', 'no-store');
            }
            $targetSlug = self::LEGACY_CATEGORY_MAP[$rawCat] ?? $rawCat;
            if (Category::where('slug', $targetSlug)->where('is_active', true)->exists()) {
                return redirect('https://dichvuinnhatnguyen.vn/danh-muc/' . rawurlencode($targetSlug), 301)
                    ->header('Cache-Control', 'no-store');
            }
            $exists = false;
        }

        if (preg_match('~^(san-pham|danh-muc|tin-tuc)/([^/]+)$~u', $path, $parts)) {
            $record = match ($parts[1]) {
                'san-pham' => Product::where('slug', $parts[2])->where('is_active', true)->first(),
                'danh-muc' => Category::where('slug', $parts[2])->where('is_active', true)->first(),
                'tin-tuc' => Post::where('slug', $parts[2])->where('is_published', true)->first(),
            };
            if ($parts[1] === 'danh-muc' && $record === null && isset(self::LEGACY_CATEGORY_MAP[$parts[2]])) {
                $targetSlug = self::LEGACY_CATEGORY_MAP[$parts[2]];
                if (Category::where('slug', $targetSlug)->where('is_active', true)->exists()) {
                    return redirect('https://dichvuinnhatnguyen.vn/danh-muc/' . rawurlencode($targetSlug), 301)
                        ->header('Cache-Control', 'no-store');
                }
            }
            $exists = $record !== null;
        }
        $admin = $path === 'he-thong-admin' || str_starts_with($path, 'he-thong-admin/');
        $file = base_path('../dist/index.html');
        abort_unless(is_readable($file), 503, 'Frontend build unavailable');
        $html = file_get_contents($file);
        abort_if($html === false, 503, 'Frontend build unavailable');
        $titles = [
            '' => 'Trang chủ - In Ấn Nhật Nguyên',
            'san-pham' => 'Danh Mục Sản Phẩm & Dịch Vụ In Ấn Trực Tiếp Tại Xưởng | Nhật Nguyên',
            'tin-tuc' => 'Cẩm Nang Kỹ Thuật & Xuất Bản In Ấn | Xưởng In Nhật Nguyên',
            'gioi-thieu' => 'Giới thiệu xưởng in Nhật Nguyên - Nhanh, Đẹp, Giá Tốt',
            'lien-he' => 'Liên hệ xưởng in Nhật Nguyên',
            'yeu-cau-bao-gia' => 'Gửi yêu cầu báo giá nhanh',
        ];
        $descriptions = [
            '' => 'Xưởng in Offset & Kỹ thuật số Nhật Nguyên tại Quận 12 TP.HCM chuyên in hộp giấy, túi giấy, tem nhãn decal, catalogue, namecard giá gốc tận xưởng.',
            'san-pham' => 'Danh mục ấn phẩm in ấn tại Xưởng In Nhật Nguyên: tem nhãn decal, hộp giấy, túi giấy, name card, catalogue, tờ rơi báo giá trực tiếp tận xưởng.',
            'tin-tuc' => 'Tổng hợp cẩm nang kỹ thuật in ấn, hướng dẫn chọn chất liệu giấy, quy chuẩn xuất file CMYK và kinh nghiệm tối ưu chi phí in ấn cho doanh nghiệp.',
            'gioi-thieu' => 'Tìm hiểu Xưởng In Nhật Nguyên tại TP.HCM — đối tác in ấn Offset & Kỹ thuật số chuyên nghiệp với dây chuyền hiện đại, giao nhanh và giá gốc tận xưởng.',
            'lien-he' => 'Liên hệ Xưởng In Nhật Nguyên qua hotline 0359 005 469, Zalo hoặc email nhatnguyenprinting@gmail.com để được tư vấn và báo giá in ấn nhanh chóng.',
            'yeu-cau-bao-gia' => 'Gửi yêu cầu báo giá in ấn trực tuyến tại Xưởng In Nhật Nguyên: chọn sản phẩm, quy cách, số lượng và nhận phản hồi báo giá nhanh trong 15 phút.',
        ];
        $title = $titles[$path] ?? '404 - Trang không tồn tại';
        $description = $descriptions[$path] ?? $descriptions[''];
        if ($record) {
            $title = $record->meta_title ?: match ($parts[1]) {
                'san-pham' => $record->name . ' - Giá Gốc Xưởng In Nhật Nguyên',
                'danh-muc' => $record->name . ' - Giá Gốc Trực Tiếp Tại Xưởng TPHCM | Nhật Nguyên',
                'tin-tuc' => $record->title . ' - Cẩm Nang In Ấn',
            };
            $rawFallbackDesc = trim((string) preg_replace('/\s+/u', ' ', strip_tags((string) ($record->description ?? $record->excerpt ?? ''))));
            $fallbackDesc = $rawFallbackDesc !== '' ? mb_substr($rawFallbackDesc, 0, 160) : $description;
            $description = $record->meta_description ?: $fallbackDesc;
        }
        if ($admin) $title = 'Quản trị - In Ấn Nhật Nguyên';
        if (!str_contains($title, 'Nhật Nguyên')) $title .= ' | In Ấn Nhật Nguyên';
        $defaultCanonical = 'https://dichvuinnhatnguyen.vn/' . implode('/', array_map('rawurlencode', explode('/', $path)));
        $customCanonical = ($record && !empty($record->canonical_url)) ? trim((string) $record->canonical_url) : '';
        $canonical = $defaultCanonical;
        if ($customCanonical !== '' && str_starts_with($customCanonical, 'https://dichvuinnhatnguyen.vn/') && filter_var($customCanonical, FILTER_VALIDATE_URL)) {
            $customPath = trim((string) (parse_url($customCanonical, PHP_URL_PATH) ?? ''), '/');
            $customParts = $customPath === '' ? [] : explode('/', rawurldecode($customPath));
            $customValid = in_array($customPath, ['', 'san-pham', 'yeu-cau-bao-gia', 'tin-tuc', 'gioi-thieu', 'lien-he'], true)
                || (count($customParts) === 2 && match ($customParts[0]) {
                    'san-pham' => \App\Models\Product::where('slug', $customParts[1])->where('is_active', true)->exists(),
                    'danh-muc' => \App\Models\Category::where('slug', $customParts[1])->where('is_active', true)->exists(),
                    'tin-tuc' => \App\Models\Post::where('slug', $customParts[1])->where('is_published', true)->exists(),
                    default => false,
                });
            if ($customValid) {
                $canonical = $customCanonical;
            }
        }
        $hasFilterQuery = ($path === 'yeu-cau-bao-gia' && $request->has('product'))
            || ($path === 'san-pham' && ($request->has('q') || $request->has('page') || $request->has('cat')));
        $robots = $admin ? 'noindex, nofollow' : ((!$exists || $hasFilterQuery) ? 'noindex, follow' : 'index, follow');
        $html = preg_replace_callback('~<title>.*?</title>~is', fn () => '<title>'.e($title).'</title>', $html, 1);
        $html = preg_replace_callback('~<meta\\s+name="description"[^>]*>~i', fn () => '<meta name="description" content="'.e($description).'">', $html, 1);
        $head = '<link rel="canonical" href="'.e($canonical).'"><meta name="robots" content="'.e($robots).'">';
        $html = str_replace('</head>', $head.'</head>', $html);
        $snapshotState = null;
        if ($exists && !$admin && !($path === 'yeu-cau-bao-gia' && $request->has('product')) && config('seo.snapshots')) {
            $routeKey = $path === '' ? '/' : '/'.implode('/', array_map('rawurlencode', explode('/', $path)));
            $resolved = \App\Services\PublicSeoSnapshot::resolve($routeKey);
            $snapshotState = $resolved['state'];
            $snapshot = in_array($snapshotState, [\App\Services\PublicSeoSnapshot::STATE_FRESH, \App\Services\PublicSeoSnapshot::STATE_STALE], true)
                ? $resolved['page']
                : null;

            if (!$snapshot) {
                if (!config('seo.fallback_html_on_invalid', false)) {
                    return response('Trang đang được cập nhật. Vui lòng thử lại sau.', 503)
                        ->header('Retry-After', '60')
                        ->header('Cache-Control', 'no-store')
                        ->header('X-Seo-Snapshot', $snapshotState);
                }
                $snapshotState = 'FALLBACK';
            } else {
                $html = preg_replace_callback('~<div id="app"></div>~', fn () => '<div id="app">'.$snapshot['html'].'</div>', $html, 1, $count);
                abort_unless($count === 1, 503, 'Frontend shell mismatch');
                $html = preg_replace_callback('~<title>.*?</title>~is', fn () => '<title>'.e($snapshot['title']).'</title>', $html, 1);
                $html = preg_replace_callback('~<meta\\s+name="description"[^>]*>~i', fn () => '<meta name="description" content="'.e($snapshot['description']).'">', $html, 1);
                $html = preg_replace_callback('~<link rel="canonical"[^>]*>~i', fn () => '<link rel="canonical" href="'.e($snapshot['canonical']).'">', $html, 1);
                $extra = '';
                // Never embed stale bootstrap pricing data into STALE snapshots.
                if ($snapshotState === \App\Services\PublicSeoSnapshot::STATE_FRESH && !empty($snapshot['bootstrap'])) {
                    $extra .= '<script type="application/json" id="public-seo-bootstrap">'.json_encode($snapshot['bootstrap'], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR).'</script>';
                }
                foreach ($snapshot['metadata'] ?? [] as $meta) {
                    $key = $meta['property'] ?? $meta['name'] ?? '';
                    if (!preg_match('~^(og:|twitter:)[a-z0-9_:]+$~i', $key)) continue;
                    $attribute = $meta['property'] ? 'property' : 'name';
                    $extra .= '<meta '.$attribute.'="'.e($key).'" content="'.e($meta['content']).'">';
                }
                foreach ($snapshot['schemas'] ?? [] as $schema) {
                    $extra .= '<script type="application/ld+json" data-seo-snapshot="true">'.json_encode($schema, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR).'</script>';
                }
                $html = str_replace('</head>', $extra.'</head>', $html);
            }
        }
        $response = response($html, ($exists || $admin) ? 200 : 404)
            ->header('Content-Type', 'text/html; charset=UTF-8')
            ->header('Cache-Control', 'no-store');
        if ($snapshotState !== null) {
            $response->header('X-Seo-Snapshot', $snapshotState);
        }
        if (!$exists || $admin || ($path === 'yeu-cau-bao-gia' && $request->has('product'))) {
            $response->header('X-Robots-Tag', $admin ? 'noindex, nofollow' : 'noindex, follow');
        }
        return $response;
    }
}
