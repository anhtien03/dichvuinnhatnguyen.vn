<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ErpSupplier;
use App\Models\ErpSupplierPayment;
use App\Models\ErpOrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ErpSupplierController extends Controller
{
    public function index(Request $request)
    {
        $query = ErpSupplier::query();

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('phone', 'like', "%{$s}%")
                  ->orWhere('services', 'like', "%{$s}%");
            });
        }

        $suppliers = $query->withSum('orderItems as total_base_cost', 'cost_total')
            ->withSum('orderItems as total_vat', 'vat_input_amount')
            ->withSum('orderItems as total_cost', DB::raw('cost_total + COALESCE(vat_input_amount, cost_total * vat_input_rate / 100, 0)'))
            ->withSum('payments as total_paid', 'amount')
            ->orderBy('id', 'desc')
            ->get();

        // Calculate current debt balance: total_cost (đã gồm VAT tùy theo từng đơn có/không VAT) - total_paid
        $suppliers->transform(function ($item) {
            $baseCost = (float) ($item->total_base_cost ?? 0);
            $vat = (float) ($item->total_vat ?? 0);
            $cost = (float) ($item->total_cost ?? ($baseCost + $vat));
            $paid = (float) ($item->total_paid ?? 0);

            $item->total_base_cost = $baseCost;
            $item->total_vat = $vat;
            $item->total_cost = $cost;
            $item->total_paid = $paid;
            $item->balance = $cost - $paid;
            return $item;
        });

        return response()->json([
            'status' => 'success',
            'data' => $suppliers
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'services' => 'nullable|string',
            'bank_name' => 'nullable|string|max:100',
            'bank_account' => 'nullable|string|max:100',
            'bank_owner' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
        ]);

        $supplier = ErpSupplier::create($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Đã thêm nhà cung cấp / xưởng in',
            'data' => $supplier
        ], 201);
    }

    public function show($id)
    {
        $supplier = ErpSupplier::with([
            'payments' => function ($q) {
                $q->orderBy('paid_at', 'desc')->take(50);
            },
            'orderItems' => function ($q) {
                $q->with('order')->orderBy('id', 'desc')->take(500);
            }
        ])
        ->withSum('orderItems as total_base_cost', 'cost_total')
        ->withSum('orderItems as total_vat', 'vat_input_amount')
        ->withSum('orderItems as total_cost', DB::raw('cost_total + COALESCE(vat_input_amount, cost_total * vat_input_rate / 100, 0)'))
        ->withSum('payments as total_paid', 'amount')
        ->findOrFail($id);

        $baseCost = (float) ($supplier->total_base_cost ?? 0);
        $vat = (float) ($supplier->total_vat ?? 0);
        $cost = (float) ($supplier->total_cost ?? ($baseCost + $vat));
        $paid = (float) ($supplier->total_paid ?? 0);

        $supplier->total_base_cost = $baseCost;
        $supplier->total_vat = $vat;
        $supplier->total_cost = $cost;
        $supplier->total_paid = $paid;
        $supplier->balance = $cost - $paid;

        // Per-item payment tracking + FIFO allocation for legacy unlinked payments
        $directPaidByItem = ErpSupplierPayment::where('supplier_id', $id)
            ->whereNotNull('order_item_id')
            ->select('order_item_id', DB::raw('SUM(amount) as total'))
            ->groupBy('order_item_id')
            ->pluck('total', 'order_item_id');

        $unlinkedPaidPool = (float) ErpSupplierPayment::where('supplier_id', $id)
            ->whereNull('order_item_id')
            ->sum('amount');

        // Phân bổ FIFO theo NGÀY ĐƠN HÀNG (order.created_at) tăng dần thay vì item.id,
        // giúp đơn cũ dù có chỉnh sửa cũng luôn giữ đúng thứ tự thời gian và trạng thái Đã trả!
        $itemsAsc = $supplier->orderItems->sort(function ($a, $b) {
            $dateA = $a->order && $a->order->created_at ? $a->order->created_at->format('Y-m-d H:i:s') : '9999-12-31 23:59:59';
            $dateB = $b->order && $b->order->created_at ? $b->order->created_at->format('Y-m-d H:i:s') : '9999-12-31 23:59:59';
            $cmp = strcmp($dateA, $dateB);
            return $cmp !== 0 ? $cmp : ($a->id <=> $b->id);
        })->values();
        $itemPaidMap = [];
        foreach ($itemsAsc as $item) {
            $itemCost = (float) $item->cost_total + (float) ($item->vat_input_amount ?? ($item->cost_total * ($item->vat_input_rate ?? 0) / 100));
            $directPaid = (float) ($directPaidByItem[$item->id] ?? 0);
            $stillNeeded = max(0.0, $itemCost - $directPaid);
            $allocated = 0.0;
            if ($unlinkedPaidPool > 0 && $stillNeeded > 0) {
                $allocated = min($unlinkedPaidPool, $stillNeeded);
                $unlinkedPaidPool -= $allocated;
            }
            $totalItemPaid = $directPaid + $allocated;
            $remaining = max(0.0, $itemCost - $totalItemPaid);
            $status = 'unpaid';
            if ($itemCost <= 0 || $remaining <= 0.5) {
                $remaining = 0.0;
                $status = 'paid';
            } elseif ($totalItemPaid > 0) {
                $status = 'partial';
            }
            $itemPaidMap[$item->id] = [
                'item_total_cost' => round($itemCost, 2),
                'paid_amount' => round($totalItemPaid, 2),
                'remaining_amount' => round($remaining, 2),
                'payment_status' => $status,
            ];
        }

        $supplier->orderItems->transform(function ($item) use ($itemPaidMap) {
            $meta = $itemPaidMap[$item->id] ?? [
                'item_total_cost' => 0,
                'paid_amount' => 0,
                'remaining_amount' => 0,
                'payment_status' => 'unpaid',
            ];
            $item->item_total_cost = $meta['item_total_cost'];
            $item->paid_amount = $meta['paid_amount'];
            $item->remaining_amount = $meta['remaining_amount'];
            $item->payment_status = $meta['payment_status'];
            return $item;
        });

        return response()->json([
            'status' => 'success',
            'data' => $supplier
        ]);
    }

    public function update(Request $request, $id)
    {
        $supplier = ErpSupplier::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'services' => 'nullable|string',
            'bank_name' => 'nullable|string|max:100',
            'bank_account' => 'nullable|string|max:100',
            'bank_owner' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
        ]);

        $supplier->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Đã cập nhật nhà cung cấp',
            'data' => $supplier
        ]);
    }

    public function destroy($id)
    {
        $supplier = ErpSupplier::findOrFail($id);
        $supplier->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã xóa nhà cung cấp'
        ]);
    }

    public function recordPayment(Request $request, $id)
    {
        $validated = $request->validate([
            'order_item_id' => 'nullable|integer|exists:erp_order_items,id',
            'amount' => 'required|numeric|min:1',
            'payment_method' => 'nullable|string|in:bank_acb,bank_mb,bank_minh_nguyen,bank_truong_hung,cash,other',
            'funding_owner' => 'nullable|string|in:company,truong_hung,minh_nguyen',
            'note' => 'nullable|string',
            'paid_at' => 'nullable|date',
        ]);

        return \App\Services\ErpIdempotency::run($request, 'supplier-payment:'.$id, $validated, function () use ($id, $validated) {
        $supplier = ErpSupplier::whereKey($id)->lockForUpdate()->firstOrFail();
        if (!empty($validated['order_item_id'])) {
            ErpOrderItem::where('id', $validated['order_item_id'])
                ->where('supplier_id', $supplier->id)
                ->firstOrFail();
        }

        $payment = ErpSupplierPayment::create([
            'supplier_id' => $supplier->id,
            'order_item_id' => $validated['order_item_id'] ?? null,
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'] ?? 'bank_acb',
            'funding_owner' => $validated['funding_owner'] ?? 'company',
            'note' => $validated['note'] ?? 'Thanh toán tiền xưởng gia công',
            'paid_at' => $validated['paid_at'] ?? now(),
            'created_by' => auth()->id(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Đã ghi nhận thanh toán công nợ xưởng',
            'data' => $payment
        ]);
        });
    }

    public function updatePayment(Request $request, $paymentId)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:1',
            'payment_method' => 'required|string|in:bank_acb,bank_mb,bank_minh_nguyen,bank_truong_hung,cash,other',
            'funding_owner' => 'nullable|string|in:company,truong_hung,minh_nguyen',
            'note' => 'nullable|string',
            'paid_at' => 'nullable|date',
        ]);

        $payment = ErpSupplierPayment::findOrFail($paymentId);
        $payment->amount = $validated['amount'];
        $payment->payment_method = $validated['payment_method'];
        if (array_key_exists('funding_owner', $validated) && $validated['funding_owner']) {
            $payment->funding_owner = $validated['funding_owner'];
        }
        if (array_key_exists('note', $validated)) {
            $payment->note = $validated['note'];
        }
        if (!empty($validated['paid_at'])) {
            $payment->paid_at = $validated['paid_at'];
        }
        $payment->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã cập nhật đợt thanh toán xưởng',
            'data' => $payment
        ]);
    }

    public function deletePayment($paymentId)
    {
        $payment = ErpSupplierPayment::findOrFail($paymentId);
        $payment->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã xóa đợt thanh toán xưởng và khôi phục công nợ'
        ]);
    }
}

