<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\NewsletterSubscriber;
use App\Support\Toast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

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

    public function unsubscribe(): \Inertia\Response
    {
        abort(501);
    }

    public function requestUnsubscribe(Request $request): RedirectResponse
    {
        abort(501);
    }

    public function confirmUnsubscribe(NewsletterSubscriber $subscriber): \Inertia\Response
    {
        abort(501);
    }

    public function destroy(NewsletterSubscriber $subscriber): RedirectResponse
    {
        abort(501);
    }
}
