<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\PartCategoryGroupFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
        'sort_order',
    ];

    /**
     * @return HasMany<PartCategory, $this>
     */
    public function categories(): HasMany
    {
        return $this->hasMany(PartCategory::class);
    }
}
