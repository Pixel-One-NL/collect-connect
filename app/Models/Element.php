<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\ElementFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A LEGO element: one part in one color, identified by LEGO's own element ID.
 */
class Element extends Model
{
    /** @use HasFactory<ElementFactory> */
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'element_id',
        'part_id',
        'color_id',
        'design_id',
        'import_generation',
    ];

    /**
     * @return BelongsTo<Part, $this>
     */
    public function part(): BelongsTo
    {
        return $this->belongsTo(Part::class);
    }

    /**
     * @return BelongsTo<Color, $this>
     */
    public function color(): BelongsTo
    {
        return $this->belongsTo(Color::class);
    }
}
