<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('erp_customers', function (Blueprint $table) {
            if (!Schema::hasColumn('erp_customers', 'cccd')) {
                $table->string('cccd', 50)->nullable()->after('email');
            }
            if (!Schema::hasColumn('erp_customers', 'documents')) {
                $table->json('documents')->nullable()->after('notes');
            }
        });
    }

    public function down(): void
    {
        Schema::table('erp_customers', function (Blueprint $table) {
            $cols = [];
            if (Schema::hasColumn('erp_customers', 'cccd')) {
                $cols[] = 'cccd';
            }
            if (Schema::hasColumn('erp_customers', 'documents')) {
                $cols[] = 'documents';
            }
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};
