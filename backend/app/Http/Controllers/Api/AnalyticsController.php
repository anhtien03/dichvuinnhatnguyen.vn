<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AnalyticsController extends Controller
{
    private const BOT_REGEX = '/bot|crawl|spider|slurp|curl|wget|python|java\/|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|facebookexternalhit|bingpreview|ahrefs|semrush|mj12bot|yandex|baidu|duckduck|bytespider|gptbot|claudebot|petalbot|screaming frog|httpclient|axios|postman/i';

    private const ALLOWED_EVENTS = [
        'click_zalo',
        'click_hotline',
        'calculate_price',
        'submit_quote',
    ];

    private function isBot(Request $request): bool
    {
        $ua = trim((string) $request->userAgent());
        if ($ua === '' || strlen($ua) < 12) {
            return true;
        }
        return (bool) preg_match(self::BOT_REGEX, $ua);
    }

    private function isAdminPath(string $path): bool
    {
        $p = strtolower(trim($path));
        return str_starts_with($p, '/he-thong-admin')
            || str_starts_with($p, '/admin')
            || str_starts_with($p, '/he-thong-nn');
    }

    private function resolveClientIp(Request $request): string
    {
        $cfIp = trim((string) $request->header('CF-Connecting-IP', ''));
        if ($cfIp !== '' && filter_var($cfIp, FILTER_VALIDATE_IP)) {
            return $cfIp;
        }

        $xff = trim((string) $request->header('X-Forwarded-For', ''));
        if ($xff !== '') {
            $first = trim(explode(',', $xff)[0]);
            if ($first !== '' && filter_var($first, FILTER_VALIDATE_IP)) {
                return $first;
            }
        }

        $realIp = trim((string) $request->header('X-Real-IP', ''));
        if ($realIp !== '' && filter_var($realIp, FILTER_VALIDATE_IP)) {
            return $realIp;
        }

        return (string) $request->ip();
    }

    private function makeVisitorHash(Request $request): string
    {
        $ip = $this->resolveClientIp($request);
        $ua = substr((string) $request->userAgent(), 0, 120);
        // Nếu phía sau proxy nội bộ không chuyển header IP (trả loopback), phân tách thêm bằng session_id
        $suffix = in_array($ip, ['127.0.0.1', '::1', ''], true)
            ? '|' . substr((string) $request->input('session_id', ''), 0, 64)
            : '';
        return hash('sha256', $ip . '|' . $ua . $suffix . '|' . config('app.key'));
    }

    /**
     * POST /api/v1/analytics/view
     * Ghi nhận lượt xem thật: bỏ Admin, chặn Bot, chống F5 trong 30 phút
     */
    public function recordView(Request $request): JsonResponse
    {
        if (!Schema::hasTable('analytics_views')) {
            return response()->json(['counted' => false, 'reason' => 'not_migrated']);
        }

        if ($this->isBot($request)) {
            return response()->json(['counted' => false, 'reason' => 'bot_filtered']);
        }

        $path = '/' . ltrim(trim((string) $request->input('path', '/')), '/');
        if ($path !== '/') {
            $path = rtrim($path, '/');
        }
        if ($this->isAdminPath($path)) {
            return response()->json(['counted' => false, 'reason' => 'admin_ignored']);
        }

        $visitorHash = $this->makeVisitorHash($request);
        $cutoff = Carbon::now()->subMinutes(30);

        $alreadyCounted = DB::table('analytics_views')
            ->where('path', $path)
            ->where('visitor_hash', $visitorHash)
            ->where('created_at', '>=', $cutoff)
            ->exists();

        if ($alreadyCounted) {
            return response()->json(['counted' => false, 'reason' => 'dedup_30m']);
        }

        DB::table('analytics_views')->insert([
            'path' => mb_substr($path, 0, 255),
            'page_type' => mb_substr((string) $request->input('page_type', 'other'), 0, 32),
            'entity_slug' => $request->filled('entity_slug') ? mb_substr((string) $request->input('entity_slug'), 0, 191) : null,
            'entity_title' => $request->filled('entity_title') ? mb_substr((string) $request->input('entity_title'), 0, 255) : null,
            'visitor_hash' => $visitorHash,
            'session_id' => $request->filled('session_id') ? mb_substr((string) $request->input('session_id'), 0, 64) : null,
            'referer' => $request->filled('referer') ? mb_substr((string) $request->input('referer'), 0, 255) : null,
            'created_at' => Carbon::now(),
        ]);

        return response()->json(['counted' => true]);
    }

    /**
     * POST /api/v1/analytics/event
     * Ghi nhận 4 Key Events chuyển đổi: click_zalo, click_hotline, calculate_price, submit_quote
     */
    public function recordEvent(Request $request): JsonResponse
    {
        if (!Schema::hasTable('analytics_events')) {
            return response()->json(['recorded' => false, 'reason' => 'not_migrated']);
        }

        if ($this->isBot($request)) {
            return response()->json(['recorded' => false, 'reason' => 'bot_filtered']);
        }

        $eventName = trim((string) $request->input('event_name', ''));
        if (!in_array($eventName, self::ALLOWED_EVENTS, true)) {
            return response()->json(['recorded' => false, 'reason' => 'invalid_event'], 422);
        }

        $path = '/' . ltrim(trim((string) $request->input('path', '/')), '/');
        if ($this->isAdminPath($path)) {
            return response()->json(['recorded' => false, 'reason' => 'admin_ignored']);
        }

        $visitorHash = $this->makeVisitorHash($request);
        $entitySlug = $request->filled('entity_slug') ? mb_substr((string) $request->input('entity_slug'), 0, 191) : null;

        // Chống spam sự kiện calculate_price khi khách thử nhiều số lượng liên tiếp trong 60 giây
        if ($eventName === 'calculate_price') {
            $recent = DB::table('analytics_events')
                ->where('event_name', 'calculate_price')
                ->where('visitor_hash', $visitorHash)
                ->where('entity_slug', $entitySlug)
                ->where('created_at', '>=', Carbon::now()->subSeconds(60))
                ->exists();
            if ($recent) {
                return response()->json(['recorded' => false, 'reason' => 'dedup_60s']);
            }
        }

        $meta = $request->input('meta');
        DB::table('analytics_events')->insert([
            'event_name' => $eventName,
            'path' => mb_substr($path, 0, 255),
            'entity_slug' => $entitySlug,
            'entity_title' => $request->filled('entity_title') ? mb_substr((string) $request->input('entity_title'), 0, 255) : null,
            'visitor_hash' => $visitorHash,
            'meta' => is_array($meta) ? json_encode($meta, JSON_UNESCAPED_UNICODE) : null,
            'created_at' => Carbon::now(),
        ]);

        return response()->json(['recorded' => true]);
    }

    /**
     * GET /api/v1/admin/analytics/summary?days=30
     * Trả thống kê Lượt xem thật + 4 Key Events + Top sản phẩm xem/tính giá cho Admin Dashboard
     */
    public function summary(Request $request): JsonResponse
    {
        $days = max(1, min(365, (int) $request->query('days', 30)));
        $empty = [
            'days' => $days,
            'total_views' => 0,
            'unique_visitors' => 0,
            'today_views' => 0,
            'today_unique' => 0,
            'events' => [
                'click_zalo' => 0,
                'click_hotline' => 0,
                'calculate_price' => 0,
                'submit_quote' => 0,
            ],
            'daily_trend' => [],
            'top_pages' => [],
            'top_calculated_products' => [],
        ];

        if (!Schema::hasTable('analytics_views') || !Schema::hasTable('analytics_events')) {
            return response()->json(['data' => $empty, 'migrated' => false]);
        }

        $since = Carbon::now()->subDays($days - 1)->startOfDay();
        $todayStart = Carbon::now()->startOfDay();

        $totalViews = (int) DB::table('analytics_views')->where('created_at', '>=', $since)->count();
        $uniqueVisitors = (int) DB::table('analytics_views')->where('created_at', '>=', $since)->distinct('visitor_hash')->count('visitor_hash');
        $todayViews = (int) DB::table('analytics_views')->where('created_at', '>=', $todayStart)->count();
        $todayUnique = (int) DB::table('analytics_views')->where('created_at', '>=', $todayStart)->distinct('visitor_hash')->count('visitor_hash');

        $eventCounts = DB::table('analytics_events')
            ->select('event_name', DB::raw('COUNT(*) as total'))
            ->where('created_at', '>=', $since)
            ->groupBy('event_name')
            ->pluck('total', 'event_name');

        $events = [
            'click_zalo' => (int) ($eventCounts['click_zalo'] ?? 0),
            'click_hotline' => (int) ($eventCounts['click_hotline'] ?? 0),
            'calculate_price' => (int) ($eventCounts['calculate_price'] ?? 0),
            'submit_quote' => (int) ($eventCounts['submit_quote'] ?? 0),
        ];

        // Xu hướng theo ngày (tối đa 14 ngày gần nhất)
        $trendDays = min($days, 14);
        $trendStart = Carbon::now()->subDays($trendDays - 1)->startOfDay();
        $rawDaily = DB::table('analytics_views')
            ->select(
                DB::raw('DATE(created_at) as d'),
                DB::raw('COUNT(*) as views'),
                DB::raw('COUNT(DISTINCT visitor_hash) as unique_visitors')
            )
            ->where('created_at', '>=', $trendStart)
            ->groupBy('d')
            ->get()
            ->keyBy('d');

        $dailyTrend = [];
        for ($i = $trendDays - 1; $i >= 0; $i--) {
            $dt = Carbon::now()->subDays($i);
            $key = $dt->format('Y-m-d');
            $row = $rawDaily->get($key);
            $dailyTrend[] = [
                'date' => $key,
                'label' => $dt->format('d/m'),
                'views' => $row ? (int) $row->views : 0,
                'unique_visitors' => $row ? (int) $row->unique_visitors : 0,
            ];
        }

        // Top 10 trang / sản phẩm có lượt xem thật cao nhất
        $topPages = DB::table('analytics_views')
            ->select(
                'path',
                DB::raw('MAX(page_type) as page_type'),
                DB::raw('MAX(entity_slug) as entity_slug'),
                DB::raw('MAX(entity_title) as entity_title'),
                DB::raw('COUNT(*) as views'),
                DB::raw('COUNT(DISTINCT visitor_hash) as unique_visitors')
            )
            ->where('created_at', '>=', $since)
            ->groupBy('path')
            ->orderByDesc('views')
            ->limit(10)
            ->get()
            ->map(fn ($r) => [
                'path' => $r->path,
                'page_type' => $r->page_type,
                'entity_slug' => $r->entity_slug,
                'entity_title' => $r->entity_title ?: $r->path,
                'views' => (int) $r->views,
                'unique_visitors' => (int) $r->unique_visitors,
            ])
            ->values();

        // Top 8 sản phẩm được khách bấm Tính giá nhiều nhất
        $topCalculated = DB::table('analytics_events')
            ->select(
                'entity_slug',
                DB::raw('MAX(entity_title) as entity_title'),
                DB::raw('MAX(path) as path'),
                DB::raw('COUNT(*) as calc_count'),
                DB::raw('COUNT(DISTINCT visitor_hash) as unique_users')
            )
            ->where('event_name', 'calculate_price')
            ->where('created_at', '>=', $since)
            ->whereNotNull('entity_slug')
            ->groupBy('entity_slug')
            ->orderByDesc('calc_count')
            ->limit(8)
            ->get()
            ->map(fn ($r) => [
                'entity_slug' => $r->entity_slug,
                'entity_title' => $r->entity_title ?: $r->entity_slug,
                'path' => $r->path,
                'calc_count' => (int) $r->calc_count,
                'unique_users' => (int) $r->unique_users,
            ])
            ->values();

        return response()->json([
            'migrated' => true,
            'data' => [
                'days' => $days,
                'total_views' => $totalViews,
                'unique_visitors' => $uniqueVisitors,
                'today_views' => $todayViews,
                'today_unique' => $todayUnique,
                'events' => $events,
                'daily_trend' => $dailyTrend,
                'top_pages' => $topPages,
                'top_calculated_products' => $topCalculated,
            ],
        ]);
    }
}
