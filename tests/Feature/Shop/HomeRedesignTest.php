<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use App\Filament\Resources\Faqs\Pages\CreateFaq;
use App\Filament\Resources\NewsletterSubscribers\Pages\ListNewsletterSubscribers;
use App\Filament\Resources\NewsletterSubscribers\Tables\NewsletterSubscribersTable;
use App\Models\Color;
use App\Models\Faq;
use App\Models\FaqCategory;
use App\Models\NewsletterSubscriber;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Pivots\PartColor;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Livewire\Livewire;
use Tests\TestCase;

class HomeRedesignTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_shares_colours_and_featured_faqs(): void
    {
        $red = Color::factory()->create(['name' => 'Red']);
        $this->part($red, stock: 40, price: 3);
        $this->part($red, stock: 10, price: 7);
        $this->part(Color::factory()->create(['name' => 'Unused']), stock: 0, price: 1);
        Faq::factory()->featured()->create(['question' => 'Hoe vind ik het onderdeelnummer?']);
        Faq::factory()->create(['question' => 'Niet uitgelicht']);
        Faq::factory()->featured()->unpublished()->create();

        $this->get(route('home'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->missing('stats')
            ->has('colors', 1)
            ->where('colors.0.name', 'Red')
            ->where('colors.0.count', 2)
            ->has('faqs', 1)
            ->where('faqs.0.question', 'Hoe vind ik het onderdeelnummer?'));
    }

    public function test_placeholder_colours_are_left_out_of_the_storefront(): void
    {
        $this->part(Color::factory()->create(['name' => 'Red']));
        $this->part(Color::factory()->create(['name' => '(Not Applicable)']));
        $this->part(Color::factory()->create(['name' => '[Unknown]']));

        $this->get(route('home'))->assertInertia(fn (AssertableInertia $page) => $page
            ->has('colors', 1)
            ->where('colors.0.name', 'Red'));
        $this->get(route('colors.index'))->assertInertia(fn (AssertableInertia $page) => $page->has('colors', 1)->where('colors.0.name', 'Red')->has('colors.0.image'));
    }

    public function test_colours_show_the_preferred_brick_and_fill_gaps_with_another(): void
    {
        $red = Color::factory()->create(['name' => 'Red']);
        $gold = Color::factory()->create(['name' => 'Pearl Gold']);
        $plain = Color::factory()->create(['name' => 'Tan']);
        $small = $this->part($red, number: '3005')->productable;
        $brick = $this->part($plain, number: '3004')->productable;
        $this->part($gold);
        foreach ([[$small, $red, 'small-red'], [$brick, $red, 'brick-red'], [$brick, $plain, 'brick-tan'], [$small, $gold, 'small-gold']] as [$part, $color, $image]) {
            PartColor::factory()->create(['part_id' => $part->id, 'color_id' => $color->id, 'cloudflare_image_id' => $image]);
        }

        $images = collect($this->get(route('home'))->assertOk()->inertiaProps('colors'))->pluck('image', 'name');

        $this->assertStringContainsString('brick-red', $images['Red']);
        $this->assertStringContainsString('brick-tan', $images['Tan']);
        $this->assertStringContainsString('small-gold', $images['Pearl Gold']);
    }

    public function test_search_mode_set_redirects_to_the_set_finder(): void
    {
        $this->get(route('catalog.search', ['q' => '6080', 'mode' => 'set']))->assertRedirect(route('sets.index', ['q' => '6080']));
    }

    public function test_search_mode_colour_opens_the_colour_listing(): void
    {
        $sandGreen = Color::factory()->create(['name' => 'Sand Green']);

        $this->get(route('catalog.search', ['q' => 'sand green', 'mode' => 'kleur']))->assertRedirect(route('catalog.parts', ['colors' => [$sandGreen->id]]));
    }

    public function test_search_mode_number_matches_part_numbers_from_the_start(): void
    {
        $color = Color::factory()->create();
        $plate = $this->part($color, number: '3024');
        $this->part($color, number: '13024');

        $this->get(route('catalog.search', ['q' => '3024', 'mode' => 'nummer']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('total', 1)->where('products.data.0.id', $plate->id));
    }

    public function test_visitors_can_subscribe_to_the_newsletter(): void
    {
        $this->post(route('newsletter.store'), ['email' => 'Fan@Example.com', 'source' => 'home'])
            ->assertRedirect()
            ->assertInertiaFlash('toast.title', 'Aangemeld');

        $this->assertTrue(NewsletterSubscriber::isSubscribed('fan@example.com'));
        $this->assertSame('home', NewsletterSubscriber::query()->sole()->source);
    }

    public function test_newsletter_rejects_bots_and_bad_addresses(): void
    {
        $this->post(route('newsletter.store'), ['email' => 'bot@example.com', 'website' => 'spam'])->assertSessionHasErrors('website');
        $this->post(route('newsletter.store'), ['email' => 'nope'])->assertSessionHasErrors('email');
        $this->assertSame(0, NewsletterSubscriber::query()->count());
    }

    public function test_subscriber_export_neutralises_spreadsheet_formulas(): void
    {
        $this->assertSame("'=HYPERLINK(1)@a.nl", NewsletterSubscribersTable::csvSafe('=HYPERLINK(1)@a.nl'));
        $this->assertSame("'+31@a.nl", NewsletterSubscribersTable::csvSafe('+31@a.nl'));
        $this->assertSame('fan@example.com', NewsletterSubscribersTable::csvSafe('fan@example.com'));
    }

    public function test_admin_manages_faqs_and_sees_subscribers(): void
    {
        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $this->actingAs($admin);
        $category = FaqCategory::factory()->create();
        $subscriber = NewsletterSubscriber::factory()->create();

        Livewire::test(CreateFaq::class)
            ->fillForm(['faq_category_id' => $category->id, 'question' => 'Zijn het originele onderdelen?', 'answer' => '<p>Ja.</p>', 'sort_order' => 1, 'is_featured' => true])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas(Faq::class, ['question' => 'Zijn het originele onderdelen?', 'is_featured' => true]);
        Livewire::test(ListNewsletterSubscribers::class)->assertCanSeeTableRecords([$subscriber]);
    }

    private function part(Color $color, int $stock = 10, int $price = 5, ?string $number = null): Product
    {
        $part = Part::factory()->create(['part_category_id' => PartCategory::factory(), 'bricklink_id' => $number ?? fake()->unique()->numerify('#####')]);

        return Product::factory()->create(['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, 'color_id' => $color->id, 'stock' => $stock, 'price' => $price]);
    }
}
