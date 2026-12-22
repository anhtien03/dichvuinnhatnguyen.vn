<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ErpCustomer;
use App\Models\ErpOrder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ErpCustomerController extends Controller
{
    private const ALLOWED_DOC_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'doc', 'docx', 'xls', 'xlsx'];

    private const INLINE_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];

    public function index(Request $request)
    {
        $query = ErpCustomer::query();

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('phone', 'like', "%{$s}%")
                  ->orWhere('email', 'like', "%{$s}%")
                  ->orWhere('cccd', 'like', "%{$s}%")
                  ->orWhere('company_name', 'like', "%{$s}%");
            });
        }

        if ($request->filled('tag')) {
            $query->where('tag', $request->tag);
        }

        $customers = $query->withCount('orders')
            ->orderBy('id', 'desc')
            ->paginate($request->input('per_page', 20));

        return response()->json([
            'status' => 'success',
            'data' => $customers
        ]);
    }

    public function search(Request $request)
    {
        $phone = trim($request->input('phone', ''));
        if (empty($phone)) {
            return response()->json(['status' => 'success', 'data' => null]);
        }

        $customer = ErpCustomer::where('phone', $phone)->first();
        if (!$customer) {
            // Also check latest order with that phone
            $latestOrder = ErpOrder::where('customer_phone', $phone)->latest('id')->first();
            if ($latestOrder) {
                return response()->json([
                    'status' => 'success',
                    'data' => [
                        'name' => $latestOrder->customer_name,
                        'phone' => $latestOrder->customer_phone,
                        'address' => $latestOrder->customer_address,
                        'company_name' => $latestOrder->customer_company,
                        'tax_code' => $latestOrder->customer_tax_code,
                        'tag' => 'regular'
                    ]
                ]);
            }
        }

        return response()->json([
            'status' => 'success',
            'data' => $customer
        ]);
    }

    public function dailyCare(Request $request)
    {
        $days = (int) $request->input('days', 15);
        $thresholdDate = now()->subDays($days);

        // Find customers whose latest order was before thresholdDate or have never ordered
        $customers = ErpCustomer::select('erp_customers.*')
            ->addSelect([
                'last_order_date' => ErpOrder::select('created_at')
                    ->whereColumn('customer_phone', 'erp_customers.phone')
                    ->latest()
                    ->limit(1),
                'total_orders' => ErpOrder::selectRaw('count(*)')
                    ->whereColumn('customer_phone', 'erp_customers.phone'),
                'total_spent' => ErpOrder::selectRaw('coalesce(sum(total_amount), 0)')
                    ->whereColumn('customer_phone', 'erp_customers.phone')
            ])
            ->where(function ($q) use ($thresholdDate) {
                $q->whereDoesntHave('orders')
                  ->orWhere(function ($sub) use ($thresholdDate) {
                      $sub->whereRaw('(SELECT created_at FROM erp_orders WHERE customer_phone = erp_customers.phone ORDER BY created_at DESC LIMIT 1) <= ?', [$thresholdDate]);
                  });
            })
            ->orderByRaw('last_order_date ASC')
            ->limit(50)
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $customers
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:50|unique:erp_customers,phone',
            'email' => 'nullable|email|max:255',
            'cccd' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'company_name' => 'nullable|string|max:255',
            'tax_code' => 'nullable|string|max:100',
            'tag' => 'nullable|string|in:vip,regular,bulk,demanding,care_needed',
            'commission_rate' => 'nullable|numeric|min:0|max:100',
            'commission_type' => 'nullable|string|in:monthly,per_order',
            'notes' => 'nullable|string',
            'documents' => 'nullable|array|max:20',
            'documents.*' => 'file|max:10240|mimes:' . implode(',', self::ALLOWED_DOC_EXTENSIONS),
        ], [
            'documents.*.mimes' => 'Giấy tờ chỉ chấp nhận ảnh (JPG, PNG, WEBP, GIF), PDF, Word hoặc Excel.',
            'documents.*.max' => 'Mỗi file giấy tờ không được vượt quá 10MB.',
        ]);

        $files = $request->file('documents', []);
        unset($validated['documents']);

        $customer = ErpCustomer::create($validated);

        if (!empty($files)) {
            $stored = $this->storeDocumentFiles($customer, is_array($files) ? $files : [$files]);
            $customer->documents = $stored;
            $customer->save();
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Đã thêm khách hàng thành công',
            'data' => $customer->fresh(),
        ], 201);
    }

    public function show($id)
    {
        $customer = ErpCustomer::with(['orders' => function ($q) {
            $q->orderBy('id', 'desc')->take(20);
        }])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $customer
        ]);
    }

    public function update(Request $request, $id)
    {
        $customer = ErpCustomer::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'phone' => ['sometimes','required','string','max:50', \Illuminate\Validation\Rule::unique('erp_customers','phone')->ignore($customer->id)],
            'email' => 'nullable|email|max:255',
            'cccd' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'company_name' => 'nullable|string|max:255',
            'tax_code' => 'nullable|string|max:100',
            'tag' => 'nullable|string|in:vip,regular,bulk,demanding,care_needed',
            'commission_rate' => 'nullable|numeric|min:0|max:100',
            'commission_type' => 'nullable|string|in:monthly,per_order',
            'notes' => 'nullable|string',
        ]);

        $customer->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Đã cập nhật khách hàng',
            'data' => $customer
        ]);
    }

    public function uploadDocuments(Request $request, $id)
    {
        $customer = ErpCustomer::findOrFail($id);

        $request->validate([
            'documents' => 'required|array|min:1|max:20',
            'documents.*' => 'file|max:10240|mimes:' . implode(',', self::ALLOWED_DOC_EXTENSIONS),
        ], [
            'documents.required' => 'Vui lòng chọn hoặc dán ít nhất 1 file/hình ảnh.',
            'documents.*.mimes' => 'Giấy tờ chỉ chấp nhận ảnh (JPG, PNG, WEBP, GIF), PDF, Word hoặc Excel.',
            'documents.*.max' => 'Mỗi file giấy tờ không được vượt quá 10MB.',
        ]);

        $files = $request->file('documents', []);
        $existing = is_array($customer->documents) ? $customer->documents : [];

        if (count($existing) + count($files) > 30) {
            return response()->json([
                'status' => 'error',
                'message' => 'Mỗi khách hàng tối đa 30 file giấy tờ.',
            ], 422);
        }

        $newDocs = $this->storeDocumentFiles($customer, $files);
        $customer->documents = array_values(array_merge($existing, $newDocs));
        $customer->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã tải lên ' . count($newDocs) . ' giấy tờ',
            'data' => $customer->documents,
        ]);
    }

    public function downloadDocument(Request $request, $id, $docId)
    {
        $customer = ErpCustomer::findOrFail($id);
        $docs = is_array($customer->documents) ? $customer->documents : [];
        $doc = collect($docs)->firstWhere('id', $docId);
        abort_unless($doc && !empty($doc['path']), 404);

        $path = (string) $doc['path'];
        abort_unless(preg_match('~\Acustomers/\d+/[A-Za-z0-9_-]+\.[A-Za-z0-9]+\z~D', $path), 404);
        abort_unless(Storage::disk('local')->exists($path), 404);

        $name = preg_replace('/[\x00-\x1f\x7f\/\\\\"]/', '_', $doc['name'] ?? basename($path));
        $mime = $doc['mime'] ?? 'application/octet-stream';
        $inline = $request->boolean('inline') && in_array($mime, self::INLINE_IMAGE_MIMES, true);

        if ($inline) {
            return Storage::disk('local')->response($path, $name, [
                'Cache-Control' => 'private, no-store',
                'X-Content-Type-Options' => 'nosniff',
                'Content-Type' => $mime,
            ], 'inline');
        }

        return Storage::disk('local')->download($path, $name, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
            'Content-Type' => 'application/octet-stream',
        ]);
    }

    public function deleteDocument($id, $docId)
    {
        $customer = ErpCustomer::findOrFail($id);
        $docs = is_array($customer->documents) ? $customer->documents : [];
        $target = collect($docs)->firstWhere('id', $docId);
        abort_unless($target, 404);

        $path = (string) ($target['path'] ?? '');
        if ($path && preg_match('~\Acustomers/\d+/[A-Za-z0-9_-]+\.[A-Za-z0-9]+\z~D', $path)) {
            Storage::disk('local')->delete($path);
        }

        $remaining = array_values(array_filter($docs, fn ($d) => ($d['id'] ?? null) !== $docId));
        $customer->documents = $remaining;
        $customer->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã xóa giấy tờ',
            'data' => $customer->documents,
        ]);
    }

    private function storeDocumentFiles(ErpCustomer $customer, array $files): array
    {
        $stored = [];
        $folder = 'customers/' . $customer->id;

        foreach ($files as $file) {
            $ext = strtolower($file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'bin');
            if (!in_array($ext, self::ALLOWED_DOC_EXTENSIONS, true)) {
                abort(422, 'Định dạng file không được phép vì lý do bảo mật.');
            }

            $docId = (string) Str::uuid();
            $filename = $docId . '.' . $ext;
            $path = $file->storeAs($folder, $filename, 'local');
            abort_unless($path, 500, 'Không thể lưu file giấy tờ.');

            $originalName = $file->getClientOriginalName();
            if (empty($originalName)) {
                $originalName = 'giay-to-' . date('Ymd-His') . '.' . $ext;
            }

            $stored[] = [
                'id' => $docId,
                'name' => $originalName,
                'path' => $path,
                'mime' => $file->getMimeType() ?: 'application/octet-stream',
                'size' => (int) $file->getSize(),
                'uploaded_at' => now()->toIso8601String(),
            ];
        }

        return $stored;
    }

    public function destroy($id)
    {
        $customer = ErpCustomer::findOrFail($id);

        if (is_array($customer->documents) && !empty($customer->documents)) {
            Storage::disk('local')->deleteDirectory('customers/' . $customer->id);
        }

        $customer->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Đã xóa khách hàng'
        ]);
    }

    public function import(Request $request)
    {
        $validated = $request->validate([
            'customers' => 'required|array|min:1',
            'customers.*.phone' => 'required|string|max:50',
            'customers.*.name' => 'sometimes|required|string|max:255',
            'customers.*.email' => 'nullable|email|max:255',
            'customers.*.address' => 'nullable|string',
            'customers.*.company_name' => 'nullable|string',
            'customers.*.tax_code' => 'nullable|string',
            'customers.*.tag' => 'nullable|string',
            'customers.*.commission_rate' => 'sometimes|required|numeric|min:0|max:100',
            'customers.*.commission_type' => 'nullable|string|in:monthly,per_order,direct',
            'customers.*.notes' => 'nullable|string',
        ]);
        $imported = \Illuminate\Support\Facades\DB::transaction(function () use ($validated) {
            foreach ($validated['customers'] as $item) {
                $customer = ErpCustomer::firstOrNew(['phone' => trim($item['phone'])]);
                unset($item['phone']);
                if (!$customer->exists) {
                    $customer->fill(['name'=>'Khách lẻ','tag'=>'regular','commission_rate'=>0,'commission_type'=>'monthly']);
                }
                $customer->fill($item);
                $customer->save();
            }
            return count($validated['customers']);
        });

        return response()->json([
            'status' => 'success',
            'message' => "Đã nhập thành công {$imported} khách hàng",
            'imported_count' => $imported
        ]);
    }

    /**
     * Bảng tổng hợp doanh số và chốt chiết khấu / hoa hồng định kỳ theo khách hàng
     */
    public function commissionStatement(Request $request)
    {
        $month = $request->input('month', date('m'));
        $year = $request->input('year', date('Y'));
        $tag = $request->input('tag');
        $search = trim($request->input('search', ''));

        $startDate = "{$year}-{$month}-01 00:00:00";
        $endDate = date('Y-m-t 23:59:59', strtotime($startDate));

        $customersQuery = ErpCustomer::query();

        if (!empty($tag)) {
            $customersQuery->where('tag', $tag);
        }

        if (!empty($search)) {
            $customersQuery->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('company_name', 'like', "%{$search}%");
            });
        }

        // Lấy danh sách khách hàng và kèm các đơn hàng trong tháng
        $customers = $customersQuery->with(['orders' => function ($q) use ($startDate, $endDate) {
            $q->whereBetween('created_at', [$startDate, $endDate])
              ->where('status', '!=', 'cancelled')
              ->select([
                  'id', 'code', 'customer_id', 'subtotal', 'discount', 'discount_mode',
                  'total_amount', 'paid_amount', 'commission_rate_snapshot',
                  'commission_amount', 'commission_status', 'status', 'created_at'
              ]);
        }])->get();

        $statements = $customers->map(function ($c) use ($month, $year) {
            $orders = $c->orders;
            $orderCount = $orders->count();

            // Tổng tiền in (subtotal) và tổng tiền khách trả
            $totalSubtotal = (float) $orders->sum('subtotal');
            $totalBilled = (float) $orders->sum('total_amount');
            $totalPaid = (float) $orders->sum('paid_amount');

            // Tính hoa hồng / chiết khấu:
            // 1. Hoa hồng đã được lưu từ từng đơn (nếu có)
            $recordedCommission = (float) $orders->where('discount_mode', 'monthly_commission')->sum('commission_amount');
            
            // 2. Nếu khách có cài tỷ lệ commission_rate mà đơn chưa tính riêng thì tính theo tổng subtotal
            $rate = (float) ($c->commission_rate ?? 0);
            $calculatedCommission = $recordedCommission > 0 ? $recordedCommission : round(($totalSubtotal * $rate) / 100);

            // Đơn có chiết khấu trừ trực tiếp
            $directDiscount = (float) $orders->where('discount_mode', 'direct')->sum('discount');

            return [
                'customer_id' => $c->id,
                'customer_name' => $c->name,
                'customer_phone' => $c->phone,
                'company_name' => $c->company_name,
                'tag' => $c->tag,
                'commission_rate' => $rate,
                'commission_type' => $c->commission_type ?? 'monthly',
                'order_count' => $orderCount,
                'total_subtotal' => $totalSubtotal,
                'total_billed' => $totalBilled,
                'total_paid' => $totalPaid,
                'direct_discount' => $directDiscount,
                'monthly_commission' => $calculatedCommission,
                'month' => (int) $month,
                'year' => (int) $year,
                'orders' => $orders
            ];
        });

        // Lọc ra các khách có đơn hàng trong tháng hoặc có cài tỷ lệ hoa hồng
        $statements = $statements->filter(function ($item) {
            return $item['order_count'] > 0 || $item['commission_rate'] > 0;
        })->values();

        $summary = [
            'total_customers' => $statements->count(),
            'total_orders' => $statements->sum('order_count'),
            'total_subtotal' => $statements->sum('total_subtotal'),
            'total_billed' => $statements->sum('total_billed'),
            'total_commission' => $statements->sum('monthly_commission'),
            'month' => (int) $month,
            'year' => (int) $year
        ];

        return response()->json([
            'status' => 'success',
            'data' => $statements,
            'summary' => $summary
        ]);
    }
}

