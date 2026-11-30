<?php

declare(strict_types=1);

namespace App\Domain\Rebrickable\Services\Imports;

use App\Domain\Rebrickable\Mappers\Imports\ElementImportMapper;
use App\Domain\Rebrickable\Services\BaseImportService;
use App\Models\Element;
use App\Models\Product;
use Illuminate\Support\Str;

/**
 * Imports LEGO element IDs (one part in one color). Elements whose part or
 * color is not imported are skipped, and elements Rebrickable no longer lists
 * are removed after a complete import. Part products are re-indexed so
 * search picks up the element IDs.
 */
class ElementImportService extends BaseImportService
{
    private string $generation = '';

    public function getUrl(): string
    {
        return 'https://cdn.rebrickable.com/media/downloads/elements.csv.zip';
    }

    public function getModel(): string
    {
        return Element::class;
    }

    public function getMapper(): string
    {
        return ElementImportMapper::class;
    }

    public function import(): void
    {
        $this->generation = (string) Str::uuid();

        parent::import();

        Element::query()
            ->where(fn ($query) => $query->whereNull('import_generation')->orWhere('import_generation', '!=', $this->generation))
            ->delete();

        // Part products carry their element IDs in the search index.
        Product::makeAllSearchable();
    }

    protected function allowsMissingLookups(): bool
    {
        return true;
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     * @param  string|list<string>  $uniqueKey
     */
    protected function upsertRows(array $rows, string|array $uniqueKey): void
    {
        parent::upsertRows(
            array_map(fn (array $row): array => [...$row, 'import_generation' => $this->generation], $rows),
            $uniqueKey,
        );
    }
}
