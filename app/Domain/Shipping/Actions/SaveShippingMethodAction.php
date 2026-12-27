<?php

declare(strict_types=1);

namespace App\Domain\Shipping\Actions;

use App\Domain\Shipping\ShippingRateMapper;
use App\Models\ShippingMethod;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SaveShippingMethodAction
{
    /**
     * Saving in the admin makes a method manual, so a later Bricqer import
     * leaves it alone. An unused import row with the same Bricqer id is removed
     * to free that unique id.
     *
     * @param  array<string, mixed>  $data
     */
    public function handle(ShippingMethod $method, array $data): ShippingMethod
    {
        return DB::transaction(function () use ($method, $data): ShippingMethod {
            $bricqerId = filled($data['bricqer_id'] ?? null) ? (int) $data['bricqer_id'] : null;
            if ($bricqerId !== null) {
                ShippingMethod::query()->imported()->whereKeyNot($method->id)
                    ->where('bricqer_id', $bricqerId)->whereDoesntHave('orders')->delete();
            }

            $method->fill([
                'name' => $data['name'],
                'track_trace' => $data['track_trace'] ?? false,
                'is_active' => $data['is_active'] ?? false,
                'bricqer_id' => $bricqerId,
                'code' => $method->isManual() ? $method->code : ShippingMethod::MANUAL_CODE_PREFIX.Str::lower((string) Str::ulid()),
                ...ShippingRateMapper::toAttributes($data['rates'], $data['bricqer_countries'] ?? [], $method),
            ])->save();

            return $method;
        });
    }

    /** The method that prevents this Bricqer id from being used, if any. */
    public function conflictingMethod(int $bricqerId, ?ShippingMethod $method): ?ShippingMethod
    {
        $other = ShippingMethod::query()->where('bricqer_id', $bricqerId)->whereKeyNot($method?->id)->first();

        return $other !== null && ($other->isManual() || $other->orders()->exists()) ? $other : null;
    }
}
