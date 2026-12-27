<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Catalog\Queries\CatalogListingQuery;
use App\Http\Resources\Set\SetResource;
use App\Models\Set;
use Illuminate\Http\Request;
use Inertia\Response;

class SetIndexController extends Controller
{
    public function __invoke(Request $request): Response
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

        return inertia('sets/index', [
            'sets' => SetResource::collection($sets),
            'query' => $q,
        ]);
    }
}
