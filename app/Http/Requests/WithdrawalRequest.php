<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class WithdrawalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Checks form only. Whether the order exists is never part of the response.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        // These end up in a mail to an address the sender typed in: one line, no links.
        $singleLine = 'not_regex:/[\p{Cc}\p{Zl}\p{Zp}]|:\/\/|www\./iu';

        return [
            'name' => ['required', 'string', 'max:120', $singleLine],
            'email' => ['required', 'string', 'email:rfc,filter', 'max:255'],
            'order_number' => ['required', 'string', 'max:50', $singleLine],
            'scope' => ['required', 'in:whole,part'],
            'items' => ['exclude_unless:scope,part', 'required', 'string', 'max:3000'],
            // Honeypot: real visitors never see or fill this field.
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
            'name.not_regex' => 'Vul alleen je naam in, op één regel.',
            'email.required' => 'Vul je e-mailadres in.',
            'email.email' => 'Vul een geldig e-mailadres in.',
            'order_number.required' => 'Vul je bestelnummer in.',
            'order_number.not_regex' => 'Vul alleen je bestelnummer in, op één regel.',
            'scope.required' => 'Kies of je alles of een deel herroept.',
            'items.required' => 'Vul in welke artikelen je herroept.',
        ];
    }
}
