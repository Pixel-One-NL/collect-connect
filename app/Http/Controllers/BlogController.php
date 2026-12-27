<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Product\Queries\ProductListingQuery;
use App\Http\Resources\ArticleResource;
use App\Http\Resources\Product\ProductResource;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\Product;
use App\Support\Seo;
use App\Support\StructuredData;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Response;

class BlogController extends Controller
{
    private const PER_PAGE = 10;

    private const RELATED_LIMIT = 3;

    private const PRODUCT_LIMIT = 8;

    public function index(Request $request, Seo $seo): Response
    {
        $category = $request->filled('categorie')
            ? ArticleCategory::query()->where('slug', (string) $request->query('categorie'))->first()
            : null;

        $articles = Article::query()
            ->published()
            ->with('category')
            ->when($category, fn (Builder $query) => $query->where('article_category_id', $category?->id))
            ->latest('published_at')
            ->latest('id')
            ->paginate(self::PER_PAGE)
            ->withQueryString();

        $page = $articles->currentPage();
        $blog = route('blog.index', absolute: false);

        $seo->page(
            title: ($category === null ? 'Blog over LEGO® bouwen en verzamelen' : "Blog: {$category->name}").($page > 1 ? " – pagina {$page}" : ''),
            description: ($category === null ? 'Bouwtips' : "Artikelen over {$category->name}").', nieuws en uitleg over LEGO® onderdelen, minifiguren en sets van Collect2Connect.',
            path: route('blog.index', array_filter(['categorie' => $category?->slug, 'page' => $page > 1 ? $page : null]), absolute: false),
            index: $articles->isNotEmpty(),
        )->schema(StructuredData::breadcrumbs(['Blog' => $blog]));

        return inertia('blog/index', [
            'articles' => ArticleResource::collection($articles),
            'categories' => ArticleCategory::query()
                ->whereHas('articles', self::published(...))
                ->withCount(['articles' => self::published(...)])
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get()
                ->map(fn (ArticleCategory $item): array => ['name' => $item->name, 'slug' => $item->slug, 'count' => (int) $item->articles_count])
                ->values()
                ->all(),
            'activeCategory' => $category?->slug,
        ]);
    }

    public function show(Request $request, Article $article, Seo $seo): Response
    {
        abort_unless(Article::query()->published()->whereKey($article->id)->exists(), 404);

        $article->load('category');

        $path = route('blog.show', $article, absolute: false);
        $data = (new ArticleResource($article))->detailed()->resolve($request);

        $seo->page(
            title: $article->meta_title ?: $article->title,
            description: $data['excerpt'],
            path: $path,
            image: $data['image'],
            type: 'article',
        )->schema(
            StructuredData::article($article, $path, $data['image'], $data['excerpt']),
            StructuredData::breadcrumbs(['Blog' => route('blog.index', absolute: false), $article->title => $path]),
        );

        return inertia('blog/article', [
            'article' => (new ArticleResource($article))->detailed(),
            'related' => fn () => ArticleResource::collection($this->related($article)),
            'products' => fn () => ProductResource::collection($this->products($article)),
        ]);
    }

    /**
     * Newest published articles from the same category, topped up with the newest overall.
     *
     * @return \Illuminate\Support\Collection<int, Article>
     */
    private function related(Article $article): \Illuminate\Support\Collection
    {
        $base = fn () => Article::query()->published()->with('category')->whereKeyNot($article->id)->latest('published_at')->latest('id');

        $sameCategory = $base()
            ->where('article_category_id', $article->article_category_id ?? 0)
            ->limit(self::RELATED_LIMIT)
            ->get();

        $others = $base()->whereNotIn('id', $sameCategory->modelKeys())->limit(self::RELATED_LIMIT - $sameCategory->count())->get();

        return $sameCategory->concat($others)->values();
    }

    /**
     * Purchasable products picked for the article, in the editor's order.
     *
     * @return \Illuminate\Support\Collection<int, Product>
     */
    private function products(Article $article): \Illuminate\Support\Collection
    {
        $ids = array_slice($article->product_ids ?? [], 0, self::PRODUCT_LIMIT);

        return Product::query()
            ->whereKey($ids)
            ->purchasable()
            ->with(ProductListingQuery::defaultWith())
            ->get()
            ->sortBy(fn (Product $product): int => (int) array_search($product->id, $ids))
            ->values();
    }

    /**
     * @param  Builder<Article>  $article
     * @return Builder<Article>
     */
    private static function published(Builder $article): Builder
    {
        return $article->published();
    }
}
