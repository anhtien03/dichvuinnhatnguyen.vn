<?php

namespace Tests\Feature;

use App\Models\ErpCustomer;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ErpCustomerDocumentsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');

        Schema::create('erp_customers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('phone')->unique();
            $table->string('email')->nullable();
            $table->string('cccd', 50)->nullable();
            $table->text('address')->nullable();
            $table->string('company_name')->nullable();
            $table->string('tax_code')->nullable();
            $table->string('tag')->default('regular');
            $table->decimal('commission_rate', 5, 2)->default(0);
            $table->string('commission_type', 50)->default('monthly');
            $table->text('notes')->nullable();
            $table->json('documents')->nullable();
            $table->timestamps();
        });

        Schema::create('erp_orders', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('customer_id')->nullable();
            $table->string('customer_phone')->nullable();
            $table->string('status')->nullable();
            $table->timestamps();
        });

        $user = new User([
            'is_active' => true,
            'custom_permissions' => [
                'clients.view' => true,
                'clients.manage' => true,
                'clients.delete' => true,
            ],
        ]);
        $user->id = 1;
        $user->setRelation('role', null);
        Sanctum::actingAs($user);
    }

    public function test_create_customer_with_email_cccd_and_documents_and_lifecycle(): void
    {
        $png = UploadedFile::fake()->image('cccd-front.png', 200, 120);
        $pdf = UploadedFile::fake()->create('gpkd.pdf', 50, 'application/pdf');

        $res = $this->post('/api/v1/admin/erp/customers', [
            'name' => 'Nguyen Van A',
            'phone' => '0901234567',
            'email' => 'nguyenvana@gmail.com',
            'cccd' => '079099001122',
            'documents' => [$png, $pdf],
        ], ['Accept' => 'application/json']);

        $res->assertCreated();
        $res->assertJsonPath('data.email', 'nguyenvana@gmail.com');
        $res->assertJsonPath('data.cccd', '079099001122');

        $customerId = $res->json('data.id');
        $docs = $res->json('data.documents');
        $this->assertCount(2, $docs);

        foreach ($docs as $doc) {
            Storage::disk('local')->assertExists($doc['path']);
        }

        // Search by email and CCCD
        $this->getJson('/api/v1/admin/erp/customers?search=nguyenvana@gmail.com')
            ->assertOk()
            ->assertJsonCount(1, 'data.data');
        $this->getJson('/api/v1/admin/erp/customers?search=079099001122')
            ->assertOk()
            ->assertJsonCount(1, 'data.data');

        // Inline download for image
        $firstDoc = $docs[0];
        $this->get("/api/v1/admin/erp/customers/{$customerId}/documents/{$firstDoc['id']}?inline=1")
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff');

        // Upload additional document
        $extra = UploadedFile::fake()->image('cccd-back.jpg', 200, 120);
        $upRes = $this->post("/api/v1/admin/erp/customers/{$customerId}/documents", [
            'documents' => [$extra],
        ], ['Accept' => 'application/json'])->assertOk();
        $this->assertCount(3, $upRes->json('data'));

        // Reject executable extension
        $bad = UploadedFile::fake()->create('shell.php', 10, 'application/x-php');
        $this->post("/api/v1/admin/erp/customers/{$customerId}/documents", [
            'documents' => [$bad],
        ], ['Accept' => 'application/json'])->assertStatus(422);

        // Delete one document
        $this->deleteJson("/api/v1/admin/erp/customers/{$customerId}/documents/{$firstDoc['id']}")
            ->assertOk()
            ->assertJsonCount(2, 'data');
        Storage::disk('local')->assertMissing($firstDoc['path']);

        // Delete customer cleans up folder
        $this->deleteJson("/api/v1/admin/erp/customers/{$customerId}")->assertOk();
        $this->assertNull(ErpCustomer::find($customerId));
    }
}
