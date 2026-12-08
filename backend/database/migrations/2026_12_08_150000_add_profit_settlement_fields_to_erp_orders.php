<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('erp_orders', function (Blueprint $table) {
            if (!Schema::hasColumn('erp_orders', 'paid_full_at')) {
                $table->timestamp('paid_full_at')->nullable()->after('payment_status')->index();
            }
            if (!Schema::hasColumn('erp_orders', 'profit_period')) {
                $table->string('profit_period', 7)->nullable()->after('paid_full_at')->index();
            }
        });

        // Backfill paid_full_at cho các đơn cũ đã thanh toán đủ (lấy ngày thanh toán cuối cùng hoặc created_at)
        $paidOrders = DB::table('erp_orders')
            ->where('payment_status', 'paid')
            ->whereNull('paid_full_at')
            ->get(['id', 'created_at']);

        foreach ($paidOrders as $o) {
            $lastPaidAt = DB::table('erp_order_payments')
                ->where('order_id', $o->id)
                ->max('paid_at');

            DB::table('erp_orders')
                ->where('id', $o->id)
                ->update([
                    'paid_full_at' => $lastPaidAt ?: $o->created_at,
                ]);
        }
    }

    public function down(): void
    {
        Schema::table('erp_orders', function (Blueprint $table) {
            if (Schema::hasColumn('erp_orders', 'profit_period')) {
                $table->dropColumn('profit_period');
            }
            if (Schema::hasColumn('erp_orders', 'paid_full_at')) {
                $table->dropColumn('paid_full_at');
            }
        });
    }
};
