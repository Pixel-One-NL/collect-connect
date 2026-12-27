<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->string('payment_intent_id')->nullable()->after('payment_reference')->index();
            $table->unsignedInteger('refunded_cents')->default(0)->after('total_cents');
            $table->timestamp('terms_accepted_at')->nullable()->after('paid_at');
            $table->timestamp('shipped_at')->nullable()->after('terms_accepted_at');
            $table->index('payment_reference');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropIndex(['payment_reference']);
            $table->dropIndex(['payment_intent_id']);
            $table->dropColumn(['payment_intent_id', 'refunded_cents', 'terms_accepted_at', 'shipped_at']);
        });
    }
};
