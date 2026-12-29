<?php

declare(strict_types=1);

namespace App\Models;

use App\Services\NavigationMenu;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Cache;

class PartCategory extends Model
{
    /** @use HasFactory<\Database\Factories\PartCategoryFactory> */
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'rebrickable_id',
        'name',
        'part_category_group_id',
        'menu_order',
    ];

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget(NavigationMenu::CACHE_KEY));
    }

    /**
     * @return HasMany<Part, $this>
     */
    public function parts(): HasMany
    {
        return $this->hasMany(Part::class);
    }

    /**
     * @return BelongsTo<PartCategoryGroup, $this>
     */
    public function group(): BelongsTo
    {
        return $this->belongsTo(PartCategoryGroup::class, 'part_category_group_id');
    }
}
