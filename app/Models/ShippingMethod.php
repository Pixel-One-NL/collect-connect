<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * A row is managed by hand when its `code` starts with `manual-`: the seeder
 * and the admin screen set that prefix. The Bricqer import never touches those
 * rows, also not when a `bricqer_id` is filled in for the order export.
 */
class ShippingMethod extends Model
{
    /** @use HasFactory<\Database\Factories\ShippingMethodFactory> */
    use HasFactory;

    public const string MANUAL_CODE_PREFIX = 'manual-';

    protected $fillable = [
        'bricqer_id',
        'name',
        'code',
        'area',
        'price_cents',
        'track_trace',
        'countries',
        'is_active',
        'rate_bands',
        'country_regions',
        'country_ids',
    ];

    /** @return array{track_trace: 'boolean', is_active: 'boolean', countries: 'array', rate_bands: 'array', country_regions: 'array', country_ids: 'array'} */
    protected function casts(): array
    {
        return [
            'track_trace' => 'boolean',
            'is_active' => 'boolean',
            'countries' => 'array',
            'rate_bands' => 'array',
            'country_regions' => 'array',
            'country_ids' => 'array',
        ];
    }

    public function isManual(): bool
    {
        return str_starts_with((string) $this->code, self::MANUAL_CODE_PREFIX);
    }

    /**
     * Rows owned by the Bricqer import.
     *
     * @param  Builder<$this>  $query
     */
    #[Scope]
    protected function imported(Builder $query): void
    {
        $query->whereNotNull('bricqer_id')->where(fn (Builder $query) => $query
            ->whereNull('code')
            ->orWhereNotLike('code', self::MANUAL_CODE_PREFIX.'%'));
    }

    /** @return HasMany<Order, $this> */
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
