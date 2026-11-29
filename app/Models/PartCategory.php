<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PartCategory extends Model
{
    /** @use HasFactory<\Database\Factories\PartCategoryFactory> */
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'rebrickable_id',
        'name',
        'part_category_group_id',
    ];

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
