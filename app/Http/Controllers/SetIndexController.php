<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Catalog\Queries\CatalogListingQuery;
use App\Http\Resources\Set\SetResource;
use App\Models\Set;
use App\Support\Seo;
use App\Support\StructuredData;
use Illuminate\Http\Request;
use Inertia\Response;

class SetIndexController extends Controller
{
    public function __invoke(Request $request, Seo $seo): Response
    {
        $q = trim((string) $request->query('q', ''));

        $sets = Set::query()
            ->withContents()
            ->when($q !== '', function ($query) use ($q): void {
                $pattern = '%'.CatalogListingQuery::escapeLike($q).'%';
                $query->where(fn ($inner) => $inner
                    ->whereRaw("name like ? escape '!'", [$pattern])
                    ->orWhereRaw("set_num like ? escape '!'", [$pattern]));
            })
            ->orderByDesc('year')
            ->paginate(36)
            ->withQueryString();

        $path = route('sets.index', absolute: false);
        $page = $q === '' ? $sets->currentPage() : 1;

        $seo->page(
            title: 'LEGO® sets en hun onderdelen'.($page > 1 ? " – pagina {$page}" : ''),
            description: 'Zoek je LEGO® set op nummer of naam, bekijk welke onderdelen en minifiguren erin zitten en bestel los wat je mist.',
            path: $page > 1 ? "{$path}?page={$page}" : $path,
            index: $q === '' && $sets->isNotEmpty(),
        )->schema(StructuredData::breadcrumbs(['Sets' => $path]));

        return inertia('sets/index', [
            'sets' => SetResource::collection($sets),
            'query' => $q,
        ]);
    }
}
