<?php

declare(strict_types=1);

namespace Tests\Feature\Newsletter;

use App\Filament\Resources\NewsletterSubscribers\Pages\ListNewsletterSubscribers;
use App\Filament\Resources\NewsletterSubscribers\Tables\NewsletterSubscribersTable;
use App\Mail\NewsletterUnsubscribeMail;
use App\Models\NewsletterSubscriber;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Livewire\Livewire;
use Tests\TestCase;

class UnsubscribeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
    }

    public function test_request_mails_only_subscribers_but_always_answers_the_same(): void
    {
        $this->get(route('newsletter.unsubscribe'))->assertOk()->assertInertia(fn (Assert $page) => $page->component('newsletter/unsubscribe'));
        $subscriber = NewsletterSubscriber::subscribe('klant@example.com', 'footer');
        NewsletterSubscriber::subscribe('weg@example.com', 'footer');
        NewsletterSubscriber::unsubscribe('weg@example.com');

        $answers = collect(['KLANT@example.com', 'weg@example.com', 'onbekend@example.com'])->map(function (string $email): string {
            $this->from(route('newsletter.unsubscribe'))->post(route('newsletter.unsubscribe.request'), ['email' => $email])
                ->assertRedirect(route('newsletter.unsubscribe'))->assertSessionHasNoErrors();

            return (string) session('status');
        });

        $this->assertCount(1, $answers->unique());
        $this->assertNotSame('', $answers->first());
        Mail::assertQueued(NewsletterUnsubscribeMail::class, 1);
        Mail::assertQueued(NewsletterUnsubscribeMail::class, fn (NewsletterUnsubscribeMail $mail): bool => $mail->hasTo($subscriber->email));
        $this->assertTrue(NewsletterSubscriber::isSubscribed('klant@example.com'));
    }

    public function test_one_address_gets_a_limited_number_of_mails(): void
    {
        NewsletterSubscriber::subscribe('klant@example.com', 'footer');
        foreach (range(1, 5) as $attempt) {
            $this->post(route('newsletter.unsubscribe.request'), ['email' => 'klant@example.com'])->assertSessionHasNoErrors();
        }
        Mail::assertQueued(NewsletterUnsubscribeMail::class, 3);
    }

    public function test_request_requires_a_valid_address(): void
    {
        $this->post(route('newsletter.unsubscribe.request'), ['email' => 'geen-adres'])->assertSessionHasErrors('email');
    }

    public function test_only_confirming_the_signed_page_unsubscribes(): void
    {
        $subscriber = NewsletterSubscriber::subscribe('klant@example.com', 'footer');
        $url = $subscriber->unsubscribeUrl(now()->addHours(48));

        $this->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page->component('newsletter/confirm-unsubscribe')
            ->where('email', 'k****@example.com')->where('unsubscribed', false));
        $this->assertTrue(NewsletterSubscriber::isSubscribed('klant@example.com'));

        $this->followingRedirects()->post($url)->assertOk()->assertInertia(fn (Assert $page) => $page->where('unsubscribed', true));
        $this->assertFalse(NewsletterSubscriber::isSubscribed('klant@example.com'));
    }

    public function test_unsigned_tampered_and_expired_links_are_refused(): void
    {
        $subscriber = NewsletterSubscriber::subscribe('klant@example.com', 'footer');
        $other = NewsletterSubscriber::subscribe('ander@example.com', 'footer');
        $url = $subscriber->unsubscribeUrl(now()->addHours(48));

        $this->post(route('newsletter.unsubscribe.destroy', $subscriber))->assertForbidden();
        $this->post(str_replace('/'.$subscriber->id.'?', '/'.$other->id.'?', $url))->assertForbidden();
        $permanent = $subscriber->unsubscribeUrl();
        $this->travel(49)->hours();
        $this->post($url)->assertForbidden();
        $this->assertTrue(NewsletterSubscriber::isSubscribed('klant@example.com'));

        $this->get($permanent)->assertOk();
    }

    public function test_mail_contains_a_working_link(): void
    {
        $subscriber = NewsletterSubscriber::subscribe('klant@example.com', 'footer');
        $mail = new NewsletterUnsubscribeMail($subscriber);
        $mail->assertHasSubject('Bevestig je afmelding voor de nieuwsbrief');

        $this->assertSame(1, preg_match('/href="([^"]*afmelden\/\d+[^"]*)"/', $mail->render(), $match));
        $this->get(html_entity_decode($match[1]))->assertOk();
    }

    public function test_admin_list_and_export_contain_the_permanent_link(): void
    {
        $subscriber = NewsletterSubscriber::subscribe('klant@example.com', 'footer');
        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $this->actingAs($admin);

        Livewire::test(ListNewsletterSubscribers::class)->assertTableColumnStateSet('unsubscribe_url', $subscriber->unsubscribeUrl(), $subscriber);

        ob_start();
        NewsletterSubscribersTable::export()->sendContent();
        $this->assertStringContainsString($subscriber->unsubscribeUrl(), (string) ob_get_clean());
    }
}
