<?php

declare(strict_types=1);

namespace Tests\Feature\Localization;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Arr;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class DutchTranslationsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        app()->setLocale('nl');
    }

    #[DataProvider('files')]
    public function test_every_laravel_message_has_a_dutch_translation(string $file): void
    {
        $lines = fn (string $path): array => array_filter(
            Arr::dot(Arr::except(require $path, ['custom', 'attributes'])),
            is_string(...),
        );
        $english = $lines(base_path("vendor/laravel/framework/src/Illuminate/Translation/lang/en/{$file}.php"));
        $dutch = $lines(lang_path("nl/{$file}.php"));

        $this->assertEqualsCanonicalizing(array_keys($english), array_keys($dutch));

        foreach ($dutch as $key => $line) {
            preg_match_all('/:\w+/', strtolower($line), $used);
            preg_match_all('/:\w+/', strtolower($english[$key]), $available);
            $this->assertSame([], array_diff($used[0], $available[0]), "[{$file}.{$key}] uses an unknown placeholder.");
        }
    }

    /**
     * @return array<string, array{string}>
     */
    public static function files(): array
    {
        return ['auth' => ['auth'], 'pagination' => ['pagination'], 'passwords' => ['passwords'], 'validation' => ['validation']];
    }

    public function test_form_errors_are_dutch(): void
    {
        $this->post(route('register'), ['name' => '', 'email' => 'geen-adres', 'password' => 'geheim123', 'password_confirmation' => 'anders'])
            ->assertSessionHasErrors([
                'name' => 'Naam is verplicht.',
                'email' => 'Vul een geldig e-mailadres in.',
                'password' => 'De bevestiging van wachtwoord komt niet overeen.',
            ]);
    }

    public function test_the_password_reset_mail_is_dutch(): void
    {
        $mail = (new ResetPassword('token'))->toMail(User::factory()->make());
        $html = html_entity_decode((string) $mail->render(), ENT_QUOTES);

        $this->assertSame('Stel een nieuw wachtwoord in', $mail->subject);

        foreach (['Hallo!', 'Je ontvangt deze e-mail', 'Nieuw wachtwoord instellen', 'Deze link is 60 minuten geldig.', 'Met vriendelijke groet,', 'Werkt de knop "Nieuw wachtwoord instellen" niet?', 'Alle rechten voorbehouden.'] as $text) {
            $this->assertStringContainsString($text, $html);
        }

        foreach (['Hello!', 'Regards', 'trouble clicking', 'All rights reserved'] as $text) {
            $this->assertStringNotContainsString($text, $html);
        }
    }
}
