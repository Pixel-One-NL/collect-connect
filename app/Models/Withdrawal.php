<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\WithdrawalFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A consumer's statement that they withdraw from (part of) a purchase.
 */
class Withdrawal extends Model
{
    /** @use HasFactory<WithdrawalFactory> */
    use HasFactory;

    protected $fillable = ['reference', 'order_id', 'order_number', 'name', 'email', 'items', 'submitted_at', 'handled_at'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['submitted_at' => 'datetime', 'handled_at' => 'datetime'];
    }

    /** @return BelongsTo<Order, $this> */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
