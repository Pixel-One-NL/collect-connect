<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Mail\NewsletterUnsubscribeMail;
use App\Models\NewsletterSubscriber;
use App\Support\Toast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class NewsletterController extends Controller
{
    /**
     * Newsletter sign-up from the footer band, blog and home page.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'source' => ['nullable', 'string', 'in:home,blog,footer,account'],
            // Honeypot: real visitors never see or fill this field.
            'website' => ['prohibited'],
        ], [
            'email.required' => 'Vul je e-mailadres in.',
            'email.email' => 'Vul een geldig e-mailadres in.',
        ]);

        NewsletterSubscriber::subscribe($validated['email'], $validated['source'] ?? 'footer', $request->user()?->id);

        Toast::success('Je ontvangt voortaan onze nieuwsbrief. Afmelden kan altijd.', 'Aangemeld');

        return back();
    }

    public function unsubscribe(): Response
    {
        return Inertia::render('newsletter/unsubscribe');
    }

    /**
     * Mails a confirmation link. The answer never tells whether the address is subscribed.
     */
    public function requestUnsubscribe(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ], [
            'email.required' => 'Vul je e-mailadres in.',
            'email.email' => 'Vul een geldig e-mailadres in.',
        ]);
        $email = strtolower(trim($validated['email']));

        $subscriber = NewsletterSubscriber::query()->where('email', $email)->whereNull('unsubscribed_at')->first();
        if ($subscriber !== null) {
            // Nobody can flood someone else's inbox through this form.
            RateLimiter::attempt('newsletter-unsubscribe:'.$subscriber->id, 3, fn () => Mail::to($subscriber->email)->queue(new NewsletterUnsubscribeMail($subscriber)), 3600);
        }

        return back()->with('status', 'Als dit e-mailadres is ingeschreven, ontvang je binnen enkele minuten een e-mail met een link om je afmelding te bevestigen.');
    }

    public function confirmUnsubscribe(NewsletterSubscriber $subscriber): Response
    {
        return Inertia::render('newsletter/confirm-unsubscribe', [
            // Masked, because newsletters (and their links) get forwarded.
            'email' => Str::mask($subscriber->email, '*', 1, max(1, (int) strpos($subscriber->email, '@') - 1)),
            'unsubscribed' => $subscriber->unsubscribed_at !== null,
        ]);
    }

    public function destroy(Request $request, NewsletterSubscriber $subscriber): RedirectResponse
    {
        if ($subscriber->unsubscribed_at === null) {
            NewsletterSubscriber::unsubscribe($subscriber->email);
        }

        // The confirmation page shares this signed URL.
        return redirect()->to($request->fullUrl());
    }
}
