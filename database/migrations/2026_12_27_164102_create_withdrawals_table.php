<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('withdrawals', function (Blueprint $table): void {
            $table->id();
            $table->string('reference')->unique();
            // Null when the details given match no order; the statement is still recorded.
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->string('order_number');
            $table->string('name');
            $table->string('email');
            // Null means the whole order; otherwise the items the customer listed.
            $table->text('items')->nullable();
            $table->timestamp('submitted_at');
            $table->timestamp('handled_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('withdrawals');
    }
};
