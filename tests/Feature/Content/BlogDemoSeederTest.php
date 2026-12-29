<?php

declare(strict_types=1);

namespace Tests\Feature\Content;

use App\Models\Article;
use Database\Seeders\BlogDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class BlogDemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_articles_that_render_and_can_be_seeded_again(): void
    {
        $this->seed(BlogDemoSeeder::class);
        $this->seed(BlogDemoSeeder::class);

        $this->assertSame(5, Article::query()->published()->count());

        $this->get(route('blog.index'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->has('articles.data', 5)
            ->has('categories', 2));

        foreach (Article::all() as $article) {
            $this->get(route('blog.show', $article))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
                ->where('article.data.title', $article->title)
                ->has('article.data.toc.0'));
        }
    }
}
