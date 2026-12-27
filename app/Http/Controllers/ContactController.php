<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\ContactRequest;
use App\Mail\ContactMessageMail;
use App\Support\Seo;
use App\Support\StructuredData;
use App\Support\Toast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Response;

class ContactController extends Controller
{
    /** @var array<string, string> */
    public const SUBJECTS = [
        'bestelling' => 'Vraag over een bestelling',
        'onderdeel' => 'Onderdeel aanvragen',
        'retour' => 'Retour of klacht',
        'zakelijk' => 'Zakelijk bestellen',
        'anders' => 'Iets anders',
    ];

    public function create(Request $request, Seo $seo): Response
    {
        $path = route('contact', absolute: false);

        $seo->page(
            title: 'Contact',
            description: 'Vraag over je bestelling, een retour of een onderdeel dat je zoekt? Stuur Collect2Connect een bericht via het contactformulier.',
            path: $path,
        )->schema(StructuredData::breadcrumbs(['Klantenservice' => route('support.index', absolute: false), 'Contact' => $path]));

        $subject = (string) $request->query('onderwerp', '');

        return inertia('contact/index', [
            'subjects' => collect(self::SUBJECTS)->map(fn (string $label, string $value): array => ['value' => $value, 'label' => $label])->values(),
            'subject' => array_key_exists($subject, self::SUBJECTS) ? $subject : null,
            'prefill' => [
                'name' => $request->user()->name ?? '',
                'email' => $request->user()->email ?? '',
            ],
        ]);
    }

    public function store(ContactRequest $request): RedirectResponse
    {
        /** @var array{name: string, email: string, subject: string, order_number: string|null, message: string} $data */
        $data = $request->safe()->only(['name', 'email', 'subject', 'order_number', 'message']);

        Mail::to(config('shop.contact.email') ?: config('mail.from.address'))
            ->send(new ContactMessageMail($data, self::SUBJECTS[$data['subject']]));

        Toast::success('We reageren meestal binnen één werkdag.', 'Bericht verstuurd');

        return back();
    }
}
