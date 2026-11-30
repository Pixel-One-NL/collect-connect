<?php

declare(strict_types=1);

namespace App\Models;

use App\Domain\Image\Jobs\DeleteCloudflareImageJob;
use App\Models\Pivots\InventoryPart;
use App\Models\Pivots\PartColor;
use Database\Factories\PartFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\MorphOne;
use Laravel\Scout\Searchable;

class Part extends Model
{
    /** @use HasFactory<PartFactory> */
    use HasFactory, Searchable;

    public $timestamps = false;

    protected $fillable = [
        'part_category_id',
        'rebrickable_id',
        'bricklink_id',
        'name',
        'weight_grams',
        'bricqer_definition_id',
    ];

    /**
     * The database cascade removes part colors without Eloquent events, so their
     * Cloudflare images are queued for deletion here, while the rows still exist.
     */
    protected static function booted(): void
    {
        static::deleting(function (Part $part): void {
            $part->partColors()
                ->whereNotNull('cloudflare_image_id')
                ->pluck('cloudflare_image_id')
                ->each(fn (string $imageId) => DeleteCloudflareImageJob::dispatch($imageId));
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'weight_grams' => 'float',
        ];
    }

    /**
     * @return BelongsTo<PartCategory, $this>
     */
    public function partCategory(): BelongsTo
    {
        return $this->belongsTo(PartCategory::class);
    }

    /**
     * @return BelongsToMany<Inventory, $this, InventoryPart>
     */
    public function inventories(): BelongsToMany
    {
        return $this
            ->belongsToMany(Inventory::class, 'inventory_parts')
            ->using(InventoryPart::class);
    }

    /**
     * Per-color rows. Each holds the Cloudflare image for one color of this part.
     *
     * @return HasMany<PartColor, $this>
     */
    public function partColors(): HasMany
    {
        return $this->hasMany(PartColor::class);
    }

    /**
     * @return BelongsToMany<Color, $this, PartColor>
     */
    public function colors(): BelongsToMany
    {
        return $this
            ->belongsToMany(Color::class, 'part_colors')
            ->using(PartColor::class);
    }

    /**
     * LEGO element IDs for this part, one or more per color.
     *
     * @return HasMany<Element, $this>
     */
    public function elements(): HasMany
    {
        return $this->hasMany(Element::class);
    }

    /**
     * Parts sharing this part's BrickLink number, this part included.
     * Rebrickable splits some BrickLink parts (3001 and 3556 are both BrickLink 3001).
     *
     * @return HasMany<Part, $this>
     */
    public function bricklinkSiblings(): HasMany
    {
        return $this->hasMany(Part::class, 'bricklink_id', 'bricklink_id');
    }

    /**
     * @return MorphOne<Product, $this>
     */
    public function product(): MorphOne
    {
        return $this->morphOne(Product::class, 'productable');
    }

    /**
     * A part has one product per color.
     *
     * @return MorphMany<Product, $this>
     */
    public function products(): MorphMany
    {
        return $this->morphMany(Product::class, 'productable');
    }

    /**
     * @return array<string, mixed>
     */
    public function toSearchableArray(): array
    {
        return [
            'id' => (string) $this->id,
            'rebrickable_id' => (string) $this->rebrickable_id,
            'bricklink_id' => (string) ($this->bricklink_id ?? ''),
            'name' => (string) $this->name,
        ];
    }
}
