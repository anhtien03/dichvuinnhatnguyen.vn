<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('analytics_views')) {
            Schema::create('analytics_views', function (Blueprint $table) {
                $table->id();
                $table->string('path', 255)->index();
                $table->string('page_type', 32)->default('other')->index();
                $table->string('entity_slug', 191)->nullable()->index();
                $table->string('entity_title', 255)->nullable();
                $table->char('visitor_hash', 64)->index();
                $table->string('session_id', 64)->nullable();
                $table->string('referer', 255)->nullable();
                $table->timestamp('created_at')->useCurrent()->index();

                $table->index(['path', 'visitor_hash', 'created_at'], 'idx_views_dedup');
            });
        }

        if (!Schema::hasTable('analytics_events')) {
            Schema::create('analytics_events', function (Blueprint $table) {
                $table->id();
                $table->string('event_name', 48)->index();
                $table->string('path', 255);
                $table->string('entity_slug', 191)->nullable()->index();
                $table->string('entity_title', 255)->nullable();
                $table->char('visitor_hash', 64)->index();
                $table->json('meta')->nullable();
                $table->timestamp('created_at')->useCurrent()->index();

                $table->index(['event_name', 'created_at'], 'idx_events_name_time');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('analytics_events');
        Schema::dropIfExists('analytics_views');
    }
};
