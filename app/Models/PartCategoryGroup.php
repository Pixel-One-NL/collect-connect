<?php

declare(strict_types=1);

namespace App\Models;

use App\Services\NavigationMenu;
use Database\Factories\PartCategoryGroupFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Cache;

/**
 * A storefront grouping of part categories (e.g. "Basisstenen", "Technic"),
 * used for the catalog's category chips and grouped filter list.
 */
class PartCategoryGroup extends Model
{
    /** @use HasFactory<PartCategoryGroupFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'color',
        'sort_order',
    ];

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget(NavigationMenu::CACHE_KEY));
        static::deleted(fn () => Cache::forget(NavigationMenu::CACHE_KEY));
    }

    /**
     * @return HasMany<PartCategory, $this>
     */
    public function categories(): HasMany
    {
        return $this->hasMany(PartCategory::class);
    }

    /**
     * The parts catalog filtered on this group.
     */
    public function url(): string
    {
        return route('catalog.parts', ['group' => $this->slug], absolute: false);
    }
}
