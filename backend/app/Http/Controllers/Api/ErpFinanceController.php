<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ErpOrder;
use App\Models\ErpCashbookEntry;
use App\Models\ErpSupplierPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class ErpFinanceController extends Controller
{
    private function hasSettlementColumns(): bool
    {
        return Schema::hasColumn('erp_orders', 'paid_full_at')
            && Schema::hasColumn('erp_orders', 'profit_period');
    }

    /**
     * Lọc đơn hàng được tính lợi nhuận trong khoảng [$fromDate, $toDate]
     * - basis = 'paid' (mặc định):
     *     + Nếu đơn có chọn `profit_period` (YYYY-MM) nằm trong khoảng tháng => tính vào kỳ đó.
     *     + Ngược lại (tự động): chỉ tính đơn đã thanh toán đủ (`payment_status = 'paid'`)
     *       có `COALESCE(paid_full_at, created_at)` nằm trong [$fromDate, $toDate].
     *       (VD: đơn tạo 30/11, thanh toán hết 08/12 => tính lợi nhuận vào tháng 12)
     * - basis = 'created': tính theo ngày tạo đơn `created_at` (để đối chiếu).
     */
    private function buildOrdersInPeriodQuery(string $fromDate, string $toDate, string $basis = 'paid')
    {
        $fromTs = $fromDate . ' 00:00:00';
        $toTs = $toDate . ' 23:59:59';

        if ($basis === 'created' || !$this->hasSettlementColumns()) {
            return ErpOrder::whereBetween('created_at', [$fromTs, $toTs]);
        }

        $fromPeriod = substr($fromDate, 0, 7);
        $toPeriod = substr($toDate, 0, 7);

        return ErpOrder::where(function ($q) use ($fromTs, $toTs, $fromPeriod, $toPeriod) {
            // 1. Đơn được chốt thủ công vào kỳ tháng cụ thể
            $q->where(function ($qManual) use ($fromPeriod, $toPeriod) {
                $qManual->whereNotNull('profit_period')
                    ->where('profit_period', '>=', $fromPeriod)
                    ->where('profit_period', '<=', $toPeriod);
            })
            // 2. Đơn tự động: đã thanh toán đủ 100% trong khoảng thời gian này
            ->orWhere(function ($qAuto) use ($fromTs, $toTs) {
                $qAuto->whereNull('profit_period')
                    ->where('payment_status', 'paid')
                    ->whereRaw('COALESCE(paid_full_at, created_at) BETWEEN ? AND ?', [$fromTs, $toTs]);
            });
        });
    }

    public function dashboardOverview(Request $request)
    {
        $basis = $request->input('profit_basis', 'paid') === 'created' ? 'created' : 'paid';
        $today = date('Y-m-d');
        $thisMonthStart = date('Y-m-01');
        $thisMonthEnd = date('Y-m-t');

        // Orders metrics
        $todayRevenue = ErpOrder::whereDate('created_at', $today)->sum('total_amount');
        $monthOrdersQ = $this->buildOrdersInPeriodQuery($thisMonthStart, $thisMonthEnd, $basis);
        $monthRevenue = (clone $monthOrdersQ)->sum('total_amount');
        $monthProfit = (clone $monthOrdersQ)->sum('profit_amount');
        $monthOrdersCount = (clone $monthOrdersQ)->count();

        // Pending production stages
        $inProductionCount = ErpOrder::whereIn('production_stage', ['thiet_ke', 'gui_file_in', 'dang_in', 'gia_cong'])->count();
        $readyOrDeliveringCount = ErpOrder::whereIn('production_stage', ['da_in_xong', 'dang_giao'])->count();
        $unpaidCustomerDebt = ErpOrder::where('payment_status', '!=', 'paid')
            ->selectRaw('SUM(total_amount - paid_amount) as total_debt')
            ->value('total_debt') ?? 0;

        // 12 Months Chart Data (đồng bộ theo profit_basis)
        $chartData = [];
        for ($i = 11; $i >= 0; $i--) {
            $monthDate = date('Y-m', strtotime("-{$i} months"));
            $mStart = "{$monthDate}-01";
            $mEnd = date('Y-m-t', strtotime($mStart));

            $mQuery = $this->buildOrdersInPeriodQuery($mStart, $mEnd, $basis);
            $rev = (clone $mQuery)->sum('total_amount');
            $cost = (clone $mQuery)->sum('cost_amount');
            $profit = (clone $mQuery)->sum('profit_amount');

            $chartData[] = [
                'month' => date('m/Y', strtotime($mStart)),
                'revenue' => (float) $rev,
                'cost' => (float) $cost,
                'profit' => (float) $profit,
            ];
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'profit_basis' => $basis,
                'today_revenue' => (float) $todayRevenue,
                'month_revenue' => (float) $monthRevenue,
                'month_profit' => (float) $monthProfit,
                'month_orders_count' => $monthOrdersCount,
                'in_production_count' => $inProductionCount,
                'delivering_count' => $readyOrDeliveringCount,
                'customer_debt' => (float) $unpaidCustomerDebt,
                'chart_data' => $chartData,
            ]
        ]);
    }

    public function profitSharing(Request $request)
    {
        $fromDate = $request->input('from_date', date('Y-m-01'));
        $toDate = $request->input('to_date', date('Y-m-t'));
        $basis = $request->input('profit_basis', 'paid') === 'created' ? 'created' : 'paid';

        // Orders counted in this period
        $ordersQuery = $this->buildOrdersInPeriodQuery($fromDate, $toDate, $basis);
        $totalRevenue = (float) (clone $ordersQuery)->sum('total_amount');
        $totalCost = (float) (clone $ordersQuery)->sum('cost_amount');
        $orderProfit = (float) (clone $ordersQuery)->sum('profit_amount');
        $countedOrdersCount = (int) (clone $ordersQuery)->count();

        // Đơn tạo trong kỳ nhưng CHƯA thanh toán đủ (và không chốt thủ công) => Lợi nhuận chờ tất toán
        $pendingOrdersQuery = ErpOrder::whereBetween('created_at', [$fromDate . ' 00:00:00', $toDate . ' 23:59:59'])
            ->where('payment_status', '!=', 'paid');
        if ($this->hasSettlementColumns()) {
            $pendingOrdersQuery->whereNull('profit_period');
        }
        $pendingUnpaidCount = (int) (clone $pendingOrdersQuery)->count();
        $pendingUnpaidProfit = (float) (clone $pendingOrdersQuery)->sum('profit_amount');

        // Danh sách chi tiết từng đơn được tính lợi nhuận trong kỳ để đối soát
        $selectCols = ['id', 'code', 'customer_name', 'total_amount', 'cost_amount', 'profit_amount', 'paid_amount', 'payment_status', 'created_at'];
        if ($this->hasSettlementColumns()) {
            $selectCols[] = 'paid_full_at';
            $selectCols[] = 'profit_period';
        }
        $ordersBreakdown = (clone $ordersQuery)
            ->orderByDesc('created_at')
            ->limit(200)
            ->get($selectCols);

        // General cashbook expenses in period (loại trừ category = 'advance' để KHÔNG trừ đúp tiền rút lãi cá nhân)
        $unlinkedExpenses = (float) ErpCashbookEntry::where('type', 'payment')
            ->whereNull('order_id')
            ->where('category', '!=', 'advance')
            ->whereBetween('entry_date', [$fromDate, $toDate])
            ->sum('amount');

        $netProfit = max(0, $orderProfit - $unlinkedExpenses);
        $halfShare = $netProfit / 2;

        $fromDateTime = $fromDate . ' 00:00:00';
        $toDateTime = $toDate . ' 23:59:59';

        // Advances paid out-of-pocket by each partner (gồm cả Sổ quỹ lẫn Chi trả Xưởng In!)
        $hungCashbookAdvances = (float) ErpCashbookEntry::where('funding_owner', 'truong_hung')
            ->where('type', 'payment')
            ->where('category', '!=', 'advance')
            ->whereBetween('entry_date', [$fromDate, $toDate])
            ->sum('amount');
        $hungSupplierAdvances = (float) ErpSupplierPayment::where('funding_owner', 'truong_hung')
            ->whereBetween('paid_at', [$fromDateTime, $toDateTime])
            ->sum('amount');
        $hungAdvances = $hungCashbookAdvances + $hungSupplierAdvances;

        $nguyenCashbookAdvances = (float) ErpCashbookEntry::where('funding_owner', 'minh_nguyen')
            ->where('type', 'payment')
            ->where('category', '!=', 'advance')
            ->whereBetween('entry_date', [$fromDate, $toDate])
            ->sum('amount');
        $nguyenSupplierAdvances = (float) ErpSupplierPayment::where('funding_owner', 'minh_nguyen')
            ->whereBetween('paid_at', [$fromDateTime, $toDateTime])
            ->sum('amount');
        $nguyenAdvances = $nguyenCashbookAdvances + $nguyenSupplierAdvances;

        // Withdrawals already received by each partner (chỉ tính phiếu chi category = 'advance')
        $hungWithdrawals = (float) ErpCashbookEntry::where('type', 'payment')
            ->where('category', 'advance')
            ->where(function ($q) {
                $q->where('payer_recipient', 'like', '%Hưng%')
                  ->orWhere('payer_recipient', 'like', '%Hung%');
            })
            ->whereBetween('entry_date', [$fromDate, $toDate])
            ->sum('amount');

        $nguyenWithdrawals = (float) ErpCashbookEntry::where('type', 'payment')
            ->where('category', 'advance')
            ->where(function ($q) {
                $q->where('payer_recipient', 'like', '%Nguyên%')
                  ->orWhere('payer_recipient', 'like', '%Nguyen%');
            })
            ->whereBetween('entry_date', [$fromDate, $toDate])
            ->sum('amount');

        // Payout = 50% Share + Advances - Withdrawals
        $hungPayout = $halfShare + $hungAdvances - $hungWithdrawals;
        $nguyenPayout = $halfShare + $nguyenAdvances - $nguyenWithdrawals;

        return response()->json([
            'status' => 'success',
            'data' => [
                'from_date' => $fromDate,
                'to_date' => $toDate,
                'profit_basis' => $basis,
                'counted_orders_count' => $countedOrdersCount,
                'pending_unpaid_orders_count' => $pendingUnpaidCount,
                'pending_unpaid_profit' => $pendingUnpaidProfit,
                'total_revenue' => $totalRevenue,
                'total_cost' => $totalCost,
                'order_profit' => $orderProfit,
                'unlinked_expenses' => $unlinkedExpenses,
                'net_profit' => $netProfit,
                'orders_breakdown' => $ordersBreakdown,
                'partners' => [
                    'truong_hung' => [
                        'name' => 'Trường Hưng',
                        'share_50' => $halfShare,
                        'advances' => $hungAdvances,
                        'withdrawals' => $hungWithdrawals,
                        'final_payout' => $hungPayout,
                    ],
                    'minh_nguyen' => [
                        'name' => 'Minh Nguyên',
                        'share_50' => $halfShare,
                        'advances' => $nguyenAdvances,
                        'withdrawals' => $nguyenWithdrawals,
                        'final_payout' => $nguyenPayout,
                    ]
                ]
            ]
        ]);
    }
}
