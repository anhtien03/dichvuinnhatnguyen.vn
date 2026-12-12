<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ErpOrder;
use App\Models\ErpOrderItem;
use App\Models\ErpOrderPayment;
use App\Models\ErpCustomer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ErpOrderController extends Controller
{
    public function index(Request $request)
    {
        $query = ErpOrder::with(['items', 'customer']);

        // Search code, customer name, phone
        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('code', 'like', "%{$s}%")
                  ->orWhere('customer_name', 'like', "%{$s}%")
                  ->orWhere('customer_phone', 'like', "%{$s}%")
                  ->orWhere('invoice_number', 'like', "%{$s}%");
            });
        }

        // Filter by production stage
        if ($request->filled('production_stage')) {
            $query->where('production_stage', $request->production_stage);
        }

        // Filter by payment status
        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        // Filter by VAT invoice
        if ($request->filled('invoice_status')) {
            $query->where('invoice_status', $request->invoice_status);
        }
        if ($request->boolean('is_vat_required')) {
            $query->where('is_vat_required', true);
        }

        // Delete requests only
        if ($request->boolean('delete_requested')) {
            $query->where('delete_requested', true);
        }

        // Date range
        if ($request->filled('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->filled('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $orders = $query->orderBy('id', 'desc')->paginate($request->input('per_page', 25));

        return response()->json([
            'status' => 'success',
            'data' => $orders
        ]);
    }

    private function buildNextOrderCode(string $dateStr, bool $reserve = true): string
    {
        return \App\Services\ErpCodeSequence::next('erp_orders', "NN-{$dateStr}-", $reserve);
    }

    public function generateNextCode(Request $request)
    {
        $targetDate = $request->filled('order_date')
            ? \Carbon\Carbon::parse($request->input('order_date'))
            : now();
        $dateStr = $targetDate->format('dmY'); // e.g. 07112026
        $prefix = "NN-{$dateStr}-";
        $excludeId = $request->filled('exclude_id') ? (int) $request->input('exclude_id') : null;

        // If editing an existing order and the selected date matches its current code date prefix, keep its current code
        if ($excludeId) {
            $existingOrder = ErpOrder::find($excludeId);
            if ($existingOrder && str_starts_with($existingOrder->code, $prefix)) {
                return response()->json([
                    'status' => 'success',
                    'code' => $existingOrder->code
                ]);
            }
        }

        return response()->json([
            'status' => 'success',
            'code' => $this->buildNextOrderCode($dateStr, false)
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_phone' => 'required|string|max:50',
            'customer_address' => 'nullable|string',
            'customer_company' => 'nullable|string',
            'customer_tax_code' => 'nullable|string',
            'printer_name' => 'nullable|string',
            'followers' => 'nullable|string',
            'order_date' => 'nullable|date',
            'profit_period' => 'nullable|regex:/^\d{4}-\d{2}$/',
            'notes' => 'nullable|string',

            // Financial & shipping
            'vat_rate' => 'nullable|numeric|min:0',
            'shipping_fee_customer' => 'nullable|numeric|min:0',
            'shipping_fee_shop' => 'nullable|numeric|min:0',
            'surcharge' => 'nullable|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'discount_mode' => 'nullable|string|in:direct,monthly_commission',
            'commission_rate' => 'nullable|numeric|min:0|max:100',
            'commission_amount' => 'nullable|numeric|min:0',
            'paid_amount' => 'nullable|numeric|min:0',
            'payment_method' => 'nullable|string',
            'initial_payment' => 'nullable|array',
            'initial_payment.amount' => 'nullable|numeric|min:0',
            'initial_payment.payment_method' => 'nullable|string',
            'initial_payment.note' => 'nullable|string',

            // VAT invoice flag
            'is_vat_required' => 'nullable|boolean',
            'invoice_number' => 'nullable|string',

            // Items
            'items' => 'required|array|min:1',
            'items.*.product_name' => 'required|string',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit' => 'nullable|string',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.line_total' => 'nullable|numeric|min:0',
            'items.*.discount_type' => 'nullable|string',
            'items.*.discount_value' => 'nullable|numeric|min:0',
            'items.*.supplier_id' => 'nullable|integer',
            'items.*.supplier_name' => 'nullable|string',
            'items.*.cost_price' => 'nullable|numeric|min:0',
            'items.*.cost_total' => 'nullable|numeric|min:0',
            'items.*.vat_input_rate' => 'nullable|numeric|min:0',
            'items.*.vat_input_deductible' => 'nullable|boolean',
            'items.*.specifications' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            // Auto sync customer
            $customer = ErpCustomer::firstOrCreate(
                ['phone' => trim($validated['customer_phone'])],
                [
                    'name' => $validated['customer_name'],
                    'address' => $validated['customer_address'] ?? null,
                    'company_name' => $validated['customer_company'] ?? null,
                    'tax_code' => $validated['customer_tax_code'] ?? null,
                    'tag' => 'regular'
                ]
            );

            // Generate unique code based on order_date (or today if not provided)
            $orderDateObj = !empty($validated['order_date'])
                ? \Carbon\Carbon::parse($validated['order_date'])
                : now();
            $dateStr = $orderDateObj->format('dmY');
            $orderCode = $this->buildNextOrderCode($dateStr);

            // Calculate totals from items
            $subtotal = 0;
            $costAmount = 0;
            $supplierVatTotal = 0;
            $itemsData = [];

            foreach ($validated['items'] as $item) {
                $qty = (float) $item['quantity'];
                $price = (float) $item['unit_price'];
                $rowSubtotal = (isset($item['line_total']) && $item['line_total'] !== '' && $item['line_total'] !== null)
                    ? (float) $item['line_total']
                    : ($qty * $price);

                // row discount
                $rowDisc = 0;
                if (!empty($item['discount_type']) && $item['discount_type'] === 'percent') {
                    $rowDisc = $rowSubtotal * ((float) ($item['discount_value'] ?? 0) / 100);
                } elseif (!empty($item['discount_type']) && $item['discount_type'] === 'fixed') {
                    $rowDisc = (float) ($item['discount_value'] ?? 0);
                }
                $rowFinalSubtotal = max(0, round($rowSubtotal - $rowDisc));
                $subtotal += $rowFinalSubtotal;

                // cost
                $costPrice = (float) ($item['cost_price'] ?? 0);
                $costTotal = (isset($item['cost_total']) && $item['cost_total'] !== '' && $item['cost_total'] !== null)
                    ? round((float) $item['cost_total'])
                    : round($qty * $costPrice);
                $costAmount += $costTotal;

                $vatInputRate = (float) ($item['vat_input_rate'] ?? 0);
                $vatInputAmount = round($costTotal * ($vatInputRate / 100));
                $supplierVatTotal += $vatInputAmount;

                $itemsData[] = [
                    'product_name' => $item['product_name'],
                    'quantity' => $qty,
                    'unit' => $item['unit'] ?? 'Cái',
                    'unit_price' => $price,
                    'subtotal' => $rowFinalSubtotal,
                    'discount_type' => $item['discount_type'] ?? 'none',
                    'discount_value' => (float) ($item['discount_value'] ?? 0),
                    'supplier_id' => $item['supplier_id'] ?? null,
                    'supplier_name' => $item['supplier_name'] ?? null,
                    'cost_price' => $costPrice,
                    'cost_total' => $costTotal,
                    'vat_input_rate' => $vatInputRate,
                    'vat_input_amount' => $vatInputAmount,
                    'vat_input_deductible' => (bool) ($item['vat_input_deductible'] ?? false),
                    'specifications' => $item['specifications'] ?? null,
                ];
            }

            $discountMode = $validated['discount_mode'] ?? 'direct';
            $orderDiscount = 0;
            $commissionRateSnapshot = (float) ($validated['commission_rate'] ?? ($customer->commission_rate ?? 0));
            $commissionAmount = 0;

            if ($discountMode === 'direct') {
                // Giảm giá trừ ngay trên đơn
                $orderDiscount = (float) ($validated['discount'] ?? 0);
            } else {
                // Tích lũy tính hoa hồng / chiết khấu định kỳ hàng tháng
                $orderDiscount = 0;
                if (isset($validated['commission_amount']) && (float)$validated['commission_amount'] > 0) {
                    $commissionAmount = round((float) $validated['commission_amount']);
                    if ($subtotal > 0 && empty($validated['commission_rate'])) {
                        $commissionRateSnapshot = round(($commissionAmount / $subtotal) * 100, 2);
                    }
                } else {
                    $commissionAmount = round(($subtotal * $commissionRateSnapshot) / 100);
                }
            }

            $commissionOrDiscount = $discountMode === 'monthly_commission' ? $commissionAmount : $orderDiscount;

            $vatRate = (float) ($validated['vat_rate'] ?? 0);
            $vatAmount = $subtotal * ($vatRate / 100);
            $shipCustomer = (float) ($validated['shipping_fee_customer'] ?? 0);
            $shipShop = (float) ($validated['shipping_fee_shop'] ?? 0);
            $surcharge = (float) ($validated['surcharge'] ?? 0);

            // Bill khách trả: Tiền in + VAT + Ship thu khách + Phụ thu (không trừ chiết khấu)
            $vatAmount = round($vatAmount);
            $totalAmount = max(0, round($subtotal + $vatAmount + $shipCustomer + $surcharge));
            // Lợi nhuận gộp khớp 100% với Frontend (tính cả trường hợp xưởng có VAT đầu vào nhưng khách không lấy VAT)
            $totalSupplierDebt = $costAmount + $supplierVatTotal;
            if ($vatRate > 0) {
                $taxPayable = max(0, $vatAmount - $supplierVatTotal);
                $profitAmount = round($totalAmount - $totalSupplierDebt - $shipShop - $commissionOrDiscount - $taxPayable);
            } else {
                $profitAmount = round(($subtotal + $shipCustomer + $surcharge) - $totalSupplierDebt - $shipShop - $commissionOrDiscount);
            }
            $paidAmount = (float) ($validated['paid_amount'] ?? ($validated['initial_payment']['amount'] ?? 0));
            $initialPaymentMethod = $validated['payment_method'] ?? ($validated['initial_payment']['payment_method'] ?? 'bank_acb');
            $initialPaymentNote = $validated['initial_payment']['note'] ?? 'Khách đặt cọc / thanh toán khi tạo đơn';

            $paymentStatus = 'unpaid';
            if ($paidAmount >= $totalAmount && $totalAmount > 0) {
                $paymentStatus = 'paid';
            } elseif ($paidAmount > 0) {
                $paymentStatus = 'partial';
            }

            $orderData = [
                'code' => $orderCode,
                'customer_id' => $customer->id,
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'],
                'customer_address' => $validated['customer_address'] ?? null,
                'customer_company' => $validated['customer_company'] ?? null,
                'customer_tax_code' => $validated['customer_tax_code'] ?? null,
                'production_stage' => 'cho_duyet_file',
                'status' => 'in_progress',
                'printer_name' => $validated['printer_name'] ?? null,
                'followers' => $validated['followers'] ?? null,
                'subtotal' => $subtotal,
                'discount' => $orderDiscount,
                'discount_mode' => $discountMode,
                'commission_rate_snapshot' => $commissionRateSnapshot,
                'commission_amount' => $commissionAmount,
                'commission_status' => 'pending',
                'vat_rate' => $vatRate,
                'vat_amount' => $vatAmount,
                'shipping_fee_customer' => $shipCustomer,
                'shipping_fee_shop' => $shipShop,
                'surcharge' => $surcharge,
                'total_amount' => $totalAmount,
                'cost_amount' => $costAmount,
                'profit_amount' => $profitAmount,
                'paid_amount' => $paidAmount,
                'payment_status' => $paymentStatus,
                'paid_full_at' => $paymentStatus === 'paid'
                    ? (!empty($validated['order_date']) ? \Carbon\Carbon::parse($validated['order_date']) : now())
                    : null,
                'profit_period' => !empty($validated['profit_period']) ? $validated['profit_period'] : null,
                'is_vat_required' => (bool) ($validated['is_vat_required'] ?? false),
                'invoice_number' => $validated['invoice_number'] ?? null,
                'invoice_status' => (!empty($validated['invoice_number']) ? 'issued' : (($validated['is_vat_required'] ?? false) ? 'pending' : 'none')),
                'notes' => $validated['notes'] ?? null,
                'created_by' => auth()->id(),
            ];

            if (!empty($validated['order_date'])) {
                $orderData['created_at'] = \Carbon\Carbon::parse($validated['order_date']);
            }

            $order = ErpOrder::create($orderData);

            foreach ($itemsData as $row) {
                $order->items()->create($row);
            }

            // If initial deposit / payment given, record payment entry
            if ($paidAmount > 0) {
                $order->payments()->create([
                    'amount' => $paidAmount,
                    'payment_method' => $initialPaymentMethod,
                    'funding_owner' => 'company',
                    'note' => $initialPaymentNote,
                    'paid_at' => !empty($validated['order_date']) ? \Carbon\Carbon::parse($validated['order_date']) : now(),
                    'created_by' => auth()->id(),
                ]);
            }

            return response()->json([
                'status' => 'success',
                'message' => "Đã tạo đơn hàng thành công ({$orderCode})",
                'data' => $order->load('items', 'payments', 'customer')
            ], 201);
        });
    }

    public function show($id)
    {
        $order = ErpOrder::with(['items.supplier', 'payments', 'cashbookEntries', 'customer'])
            ->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $order
        ]);
    }

    public function update(Request $request, $id)
    {
        $order = ErpOrder::findOrFail($id);

        $validated = $request->validate([
            'customer_name' => 'sometimes|required|string|max:255',
            'customer_phone' => 'sometimes|required|string|max:50',
            'customer_address' => 'nullable|string',
            'customer_company' => 'nullable|string',
            'customer_tax_code' => 'nullable|string',
            'printer_name' => 'nullable|string',
            'followers' => 'nullable|string',
            'order_date' => 'nullable|date',
            'profit_period' => 'nullable|regex:/^\d{4}-\d{2}$/',
            'notes' => 'nullable|string',
            'production_stage' => 'nullable|string|in:cho_duyet_file,thiet_ke,gui_file_in,dang_in,gia_cong,da_in_xong,dang_giao,hoan_thanh',
            'is_vat_required' => 'nullable|boolean',
            'invoice_number' => 'nullable|string',
            'invoice_date' => 'nullable|date',
            'invoice_status' => 'nullable|string',
            'discount' => 'nullable|numeric|min:0',
            'discount_mode' => 'nullable|string|in:direct,monthly_commission',
            'commission_rate' => 'nullable|numeric|min:0|max:100',
            'commission_amount' => 'nullable|numeric|min:0',
            'vat_rate' => 'nullable|numeric|min:0',
            'shipping_fee_customer' => 'nullable|numeric|min:0',
            'shipping_fee_shop' => 'nullable|numeric|min:0',
            'surcharge' => 'nullable|numeric|min:0',
            'items' => 'sometimes|required|array|min:1',
            'items.*.id' => 'nullable|integer',
            'items.*.product_name' => 'required|string',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit' => 'nullable|string',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.line_total' => 'nullable|numeric|min:0',
            'items.*.discount_type' => 'nullable|string',
            'items.*.discount_value' => 'nullable|numeric|min:0',
            'items.*.supplier_id' => 'nullable|integer',
            'items.*.supplier_name' => 'nullable|string',
            'items.*.cost_price' => 'nullable|numeric|min:0',
            'items.*.cost_total' => 'nullable|numeric|min:0',
            'items.*.vat_input_rate' => 'nullable|numeric|min:0',
            'items.*.vat_input_deductible' => 'nullable|boolean',
            'items.*.specifications' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($order, $validated, $request) {
            $order = ErpOrder::whereKey($order->id)->lockForUpdate()->firstOrFail();
            if (isset($validated['production_stage']) && $validated['production_stage'] !== $order->production_stage) {
                abort_unless($request->user()->hasPermission('orders.stage'), 403);
            }
            if (isset($validated['items'])) {
                $existingItems = $order->items()->get()->keyBy('id');
                $paidByItem = $existingItems->isNotEmpty()
                    ? DB::table('erp_supplier_payments')
                        ->whereIn('order_item_id', $existingItems->keys())
                        ->select('order_item_id', DB::raw('SUM(amount) as total'))
                        ->groupBy('order_item_id')
                        ->pluck('total', 'order_item_id')
                    : collect();

                $subtotal = 0;
                $costAmount = 0;
                $keptIds = [];

                foreach ($validated['items'] as $item) {
                    $qty = (float) $item['quantity'];
                    $price = (float) $item['unit_price'];
                    $rowSubtotal = (isset($item['line_total']) && $item['line_total'] !== '' && $item['line_total'] !== null)
                        ? (float) $item['line_total']
                        : ($qty * $price);

                    $rowDisc = 0;
                    if (!empty($item['discount_type']) && $item['discount_type'] === 'percent') {
                        $rowDisc = $rowSubtotal * ((float) ($item['discount_value'] ?? 0) / 100);
                    } elseif (!empty($item['discount_type']) && $item['discount_type'] === 'fixed') {
                        $rowDisc = (float) ($item['discount_value'] ?? 0);
                    }
                    $rowFinalSubtotal = max(0, round($rowSubtotal - $rowDisc));
                    $subtotal += $rowFinalSubtotal;

                    $costPrice = (float) ($item['cost_price'] ?? 0);
                    $costTotal = (isset($item['cost_total']) && $item['cost_total'] !== '' && $item['cost_total'] !== null)
                        ? round((float) $item['cost_total'])
                        : round($qty * $costPrice);
                    $vatInputRate = (float) ($item['vat_input_rate'] ?? 0);
                    $vatInputAmount = round($costTotal * ($vatInputRate / 100));
                    $costAmount += $costTotal;

                    $itemPayload = [
                        'product_name' => $item['product_name'],
                        'quantity' => $qty,
                        'unit' => $item['unit'] ?? 'Cái',
                        'unit_price' => $price,
                        'subtotal' => $rowFinalSubtotal,
                        'discount_type' => $item['discount_type'] ?? 'none',
                        'discount_value' => (float) ($item['discount_value'] ?? 0),
                        'supplier_id' => $item['supplier_id'] ?? null,
                        'supplier_name' => $item['supplier_name'] ?? null,
                        'cost_price' => $costPrice,
                        'cost_total' => $costTotal,
                        'vat_input_rate' => $vatInputRate,
                        'vat_input_amount' => $vatInputAmount,
                        'vat_input_deductible' => (bool) ($item['vat_input_deductible'] ?? false),
                        'specifications' => $item['specifications'] ?? null,
                    ];

                    $incomingId = !empty($item['id']) ? (int) $item['id'] : null;
                    if ($incomingId && $existingItems->has($incomingId)) {
                        $existing = $existingItems->get($incomingId);
                        $directPaid = (float) ($paidByItem[$incomingId] ?? 0);
                        if ($directPaid > 0) {
                            $oldSupId = (int) ($existing->supplier_id ?? 0);
                            $newSupId = (int) ($itemPayload['supplier_id'] ?? 0);
                            abort_if(
                                $oldSupId !== $newSupId,
                                409,
                                "Dòng \"{$existing->product_name}\" đã thanh toán xưởng (" . number_format($directPaid, 0, ',', '.') . " đ), không thể đổi sang xưởng khác."
                            );
                            $newTotalSupplierCost = $costTotal + $vatInputAmount;
                            abort_if(
                                $newTotalSupplierCost + 0.5 < $directPaid,
                                409,
                                "Dòng \"{$existing->product_name}\" đã thanh toán xưởng " . number_format($directPaid, 0, ',', '.') . " đ, tổng vốn mới không được nhỏ hơn số đã trả."
                            );
                        }
                        // Cập nhật tại chỗ => GIỮ NGUYÊN id dòng cũ & giữ nguyên toàn bộ đối soát thanh toán xưởng!
                        $existing->update($itemPayload);
                        $keptIds[] = $incomingId;
                    } else {
                        $created = $order->items()->create($itemPayload);
                        $keptIds[] = $created->id;
                    }
                }

                // Chỉ xóa các dòng đã bị người dùng gỡ bỏ khỏi đơn (chặn xóa nếu dòng đó đã trả tiền xưởng)
                $removedIds = $existingItems->keys()->diff($keptIds);
                foreach ($removedIds as $remId) {
                    $directPaid = (float) ($paidByItem[$remId] ?? 0);
                    abort_if(
                        $directPaid > 0,
                        409,
                        "Không thể xóa dòng sản phẩm đã phát sinh thanh toán nhà cung cấp (" . number_format($directPaid, 0, ',', '.') . " đ)."
                    );
                }
                if ($removedIds->isNotEmpty()) {
                    $order->items()->whereIn('id', $removedIds)->delete();
                }

                $order->subtotal = $subtotal;
                $order->cost_amount = $costAmount;
            }

            if (isset($validated['discount_mode'])) {
                $order->discount_mode = $validated['discount_mode'];
            }

            if ($order->discount_mode === 'direct') {
                if (isset($validated['discount'])) $order->discount = (float) $validated['discount'];
                $order->commission_amount = 0;
            } else {
                $order->discount = 0;
                $rate = isset($validated['commission_rate']) ? (float) $validated['commission_rate'] : ($order->commission_rate_snapshot ?: 0);
                $order->commission_rate_snapshot = $rate;
                if (isset($validated['commission_amount']) && (float)$validated['commission_amount'] > 0) {
                    $order->commission_amount = round((float) $validated['commission_amount']);
                } else {
                    $order->commission_amount = round(($order->subtotal * $rate) / 100);
                }
            }

            if (isset($validated['vat_rate'])) $order->vat_rate = (float) $validated['vat_rate'];
            if (isset($validated['shipping_fee_customer'])) $order->shipping_fee_customer = (float) $validated['shipping_fee_customer'];
            if (isset($validated['shipping_fee_shop'])) $order->shipping_fee_shop = (float) $validated['shipping_fee_shop'];
            if (isset($validated['surcharge'])) $order->surcharge = (float) $validated['surcharge'];

            // Recalculate
            $commissionOrDiscount = $order->discount_mode === 'monthly_commission' ? $order->commission_amount : $order->discount;
            $order->vat_amount = round($order->subtotal * ($order->vat_rate / 100));
            // Bill khách trả: Tiền in + VAT + Ship thu khách + Phụ thu (không trừ chiết khấu)
            $order->total_amount = max(0, round($order->subtotal + $order->vat_amount + $order->shipping_fee_customer + $order->surcharge));
            // Lợi nhuận gộp khớp 100% với Frontend (có tính VAT đầu vào xưởng in)
            $supplierVatTotal = (float) $order->items()->sum('vat_input_amount');
            $totalSupplierDebt = $order->cost_amount + $supplierVatTotal;
            if ($order->vat_rate > 0) {
                $taxPayable = max(0, $order->vat_amount - $supplierVatTotal);
                $order->profit_amount = round($order->total_amount - $totalSupplierDebt - $order->shipping_fee_shop - $commissionOrDiscount - $taxPayable);
            } else {
                $order->profit_amount = round(($order->subtotal + $order->shipping_fee_customer + $order->surcharge) - $totalSupplierDebt - $order->shipping_fee_shop - $commissionOrDiscount);
            }

            // Recalculate paid amount from payment rows
            $paidTotal = (float) $order->payments()->sum('amount');
            $order->paid_amount = $paidTotal;
            if ($paidTotal >= $order->total_amount && $order->total_amount > 0) {
                $order->payment_status = 'paid';
                if (!$order->paid_full_at) {
                    $lastPaidAt = $order->payments()->max('paid_at');
                    $order->paid_full_at = $lastPaidAt ? \Carbon\Carbon::parse($lastPaidAt) : now();
                }
            } elseif ($paidTotal > 0) {
                $order->payment_status = 'partial';
                $order->paid_full_at = null;
            } else {
                $order->payment_status = 'unpaid';
                $order->paid_full_at = null;
            }
            if (array_key_exists('profit_period', $validated)) {
                $order->profit_period = !empty($validated['profit_period']) ? $validated['profit_period'] : null;
            }

            if (isset($validated['customer_name'])) $order->customer_name = $validated['customer_name'];
            if (isset($validated['customer_phone'])) $order->customer_phone = $validated['customer_phone'];
            if (isset($validated['customer_address'])) $order->customer_address = $validated['customer_address'];
            if (isset($validated['customer_company'])) $order->customer_company = $validated['customer_company'];
            if (isset($validated['customer_tax_code'])) $order->customer_tax_code = $validated['customer_tax_code'];
            if (isset($validated['printer_name'])) $order->printer_name = $validated['printer_name'];
            if (isset($validated['followers'])) $order->followers = $validated['followers'];
            if (isset($validated['notes'])) $order->notes = $validated['notes'];
            if (isset($validated['production_stage'])) {
                $order->production_stage = $validated['production_stage'];
                if ($order->production_stage === 'hoan_thanh') $order->status = 'completed';
                elseif ($order->status === 'completed') $order->status = 'in_progress';
            }
            if (isset($validated['is_vat_required'])) $order->is_vat_required = $validated['is_vat_required'];
            if (isset($validated['invoice_number'])) $order->invoice_number = $validated['invoice_number'];
            if (isset($validated['invoice_date'])) $order->invoice_date = $validated['invoice_date'];
            if (isset($validated['invoice_status'])) $order->invoice_status = $validated['invoice_status'];
            if (!empty($validated['order_date'])) {
                $parsedDate = \Carbon\Carbon::parse($validated['order_date']);
                $newDateStr = $parsedDate->format('dmY');
                $expectedPrefix = "NN-{$newDateStr}-";

                if (!str_starts_with($order->code, $expectedPrefix)) {
                    $order->code = $this->buildNextOrderCode($newDateStr);
                }

                $order->created_at = $parsedDate->setTimeFrom($order->created_at ?? now());
            }

            $order->save();

            return response()->json([
                'status' => 'success',
                'message' => 'Đã cập nhật đơn hàng',
                'data' => $order->load('items', 'payments', 'customer')
            ]);
        });
    }

    public function updateStage(Request $request, $id)
    {
        $order = ErpOrder::findOrFail($id);

        $validated = $request->validate([
            'stage' => 'required|string|in:cho_duyet_file,thiet_ke,gui_file_in,dang_in,gia_cong,da_in_xong,dang_giao,hoan_thanh'
        ]);

        $order->production_stage = $validated['stage'];
        if ($validated['stage'] === 'hoan_thanh') {
            $order->status = 'completed';
        } elseif ($order->status === 'completed') {
            $order->status = 'in_progress';
        }
        $order->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã chuyển giai đoạn sản xuất',
            'data' => $order
        ]);
    }

    public function addPayment(Request $request, $id)
    {
        $order = ErpOrder::findOrFail($id);

        $validated = $request->validate([
            'amount' => 'required|numeric|min:1',
            'payment_method' => 'nullable|string|in:bank_acb,bank_mb,bank_minh_nguyen,bank_truong_hung,cash,other',
            'funding_owner' => 'nullable|string|in:company,truong_hung,minh_nguyen',
            'note' => 'nullable|string',
            'paid_at' => 'nullable|date',
            'profit_period' => 'nullable|regex:/^\d{4}-\d{2}$/',
        ]);

        return \App\Services\ErpIdempotency::run($request, 'order-payment:'.$id, $validated, function () use ($id, $validated) {
        $order = ErpOrder::whereKey($id)->lockForUpdate()->firstOrFail();
        $order->payments()->create([
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'] ?? 'bank_acb',
            'funding_owner' => $validated['funding_owner'] ?? 'company',
            'note' => $validated['note'] ?? 'Thanh toán đợt / tiền cọc',
            'paid_at' => $validated['paid_at'] ?? now(),
            'created_by' => auth()->id(),
        ]);

        $newPaidTotal = (float) $order->payments()->sum('amount');
        $order->paid_amount = $newPaidTotal;
        if ($newPaidTotal >= $order->total_amount && $order->total_amount > 0) {
            $order->payment_status = 'paid';
            // Ghi nhận ngày tất toán theo ngày của đợt thanh toán cuối cùng => lợi nhuận tự động tính vào đúng tháng đó
            $paidAtDate = !empty($validated['paid_at']) ? \Carbon\Carbon::parse($validated['paid_at']) : now();
            $order->paid_full_at = $paidAtDate;
        } elseif ($newPaidTotal > 0) {
            $order->payment_status = 'partial';
            $order->paid_full_at = null;
        } else {
            $order->payment_status = 'unpaid';
            $order->paid_full_at = null;
        }
        if (array_key_exists('profit_period', $validated)) {
            $order->profit_period = !empty($validated['profit_period']) ? $validated['profit_period'] : null;
        }
        $order->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã thêm lượt thanh toán',
            'data' => $order->load('payments')
        ]);
        });
    }

    private function syncOrderPaymentStatus(ErpOrder $order): void
    {
        $newPaidTotal = (float) $order->payments()->sum('amount');
        $order->paid_amount = $newPaidTotal;
        if ($newPaidTotal >= $order->total_amount && $order->total_amount > 0) {
            $order->payment_status = 'paid';
            $latestPaidAt = $order->payments()->max('paid_at');
            $order->paid_full_at = $latestPaidAt ? \Carbon\Carbon::parse($latestPaidAt) : now();
        } elseif ($newPaidTotal > 0) {
            $order->payment_status = 'partial';
            $order->paid_full_at = null;
        } else {
            $order->payment_status = 'unpaid';
            $order->paid_full_at = null;
        }
        $order->save();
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

        return DB::transaction(function () use ($paymentId, $validated) {
            $payment = ErpOrderPayment::findOrFail($paymentId);
            $order = ErpOrder::whereKey($payment->order_id)->lockForUpdate()->firstOrFail();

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

            $this->syncOrderPaymentStatus($order);

            return response()->json([
                'status' => 'success',
                'message' => 'Đã cập nhật đợt thanh toán đơn hàng',
                'data' => $payment
            ]);
        });
    }

    public function deletePayment($paymentId)
    {
        return DB::transaction(function () use ($paymentId) {
            $payment = ErpOrderPayment::findOrFail($paymentId);
            $order = ErpOrder::whereKey($payment->order_id)->lockForUpdate()->firstOrFail();

            $payment->delete();
            $this->syncOrderPaymentStatus($order);

            return response()->json([
                'status' => 'success',
                'message' => 'Đã xóa đợt thanh toán và cập nhật lại công nợ đơn hàng'
            ]);
        });
    }

    public function requestDelete(Request $request, $id)
    {
        $order = ErpOrder::findOrFail($id);
        $order->delete_requested = true;
        $order->delete_reason = $request->input('reason', 'Nhân viên yêu cầu hủy đơn');
        $order->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã gửi yêu cầu xóa đơn đến Quản Trị Viên'
        ]);
    }

    public function destroy($id)
    {
        DB::transaction(function () use ($id) {
            $order = ErpOrder::whereKey($id)->lockForUpdate()->firstOrFail();
            abort_if($order->paid_amount > 0 || $order->payments()->exists() || DB::table('erp_supplier_payments')->whereIn('order_item_id', $order->items()->select('id'))->exists() || DB::table('erp_cashbook_entries')->where('order_id', $id)->exists(), 409, 'Không thể xóa đơn đã phát sinh giao dịch.');
            $order->delete();
        });

        return response()->json([
            'status' => 'success',
            'message' => 'Đã xóa đơn hàng thành công'
        ]);
    }

    public function vietQR($id, Request $request)
    {
        $order = ErpOrder::findOrFail($id);
        $bank = $request->input('bank', 'acb'); // acb hoặc mb

        // Remain balance to pay
        $amount = max(0, $order->total_amount - $order->paid_amount);
        $accountNo = $bank === 'mb' ? '679838699' : '51189927';
        $bankBin = $bank === 'mb' ? '970422' : '970416'; // MB: 970422, ACB: 970416
        $accountName = $bank === 'mb' ? 'HUYNH THANH TRUC' : 'CONG TY TNHH THIET KE IN AN NHAT NGUYEN';
        $memo = rawurlencode($order->code);

        $qrUrl = "https://img.vietqr.io/image/{$bankBin}-{$accountNo}-compact2.png?amount={$amount}&addInfo={$memo}&accountName=" . rawurlencode($accountName);

        return response()->json([
            'status' => 'success',
            'data' => [
                'order_code' => $order->code,
                'amount' => $amount,
                'bank' => $bank,
                'bank_name' => $bank === 'mb' ? 'MB Bank (Quân Đội)' : 'ACB (Á Châu)',
                'account_no' => $accountNo,
                'account_name' => $accountName,
                'memo' => $order->code,
                'qr_url' => $qrUrl
            ]
        ]);
    }
}

