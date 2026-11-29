<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('articles', function (Blueprint $table): void {
            $table->foreignId('article_category_id')->nullable()->after('id')->constrained()->nullOnDelete();
            $table->string('author_name')->nullable()->after('content');
            $table->string('author_role')->nullable()->after('author_name');
            $table->json('product_ids')->nullable()->after('author_role');
        });
    }

    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('article_category_id');
            $table->dropColumn(['author_name', 'author_role', 'product_ids']);
        });
    }
};
