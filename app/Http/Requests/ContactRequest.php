<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Http\Controllers\ContactController;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ContactRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'subject' => ['required', Rule::in(array_keys(ContactController::SUBJECTS))],
            'order_number' => ['nullable', 'string', 'max:50'],
            'message' => ['required', 'string', 'min:10', 'max:3000'],
            'privacy' => ['accepted'],
            'website' => ['prohibited'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Vul je naam in.',
            'email.required' => 'Vul je e-mailadres in.',
            'email.email' => 'Vul een geldig e-mailadres in.',
            'subject.required' => 'Kies een onderwerp.',
            'message.required' => 'Schrijf je bericht.',
            'message.min' => 'Je bericht is wat kort. Vertel ons iets meer.',
            'privacy.accepted' => 'Geef toestemming om je gegevens te gebruiken voor je vraag.',
        ];
    }
}
