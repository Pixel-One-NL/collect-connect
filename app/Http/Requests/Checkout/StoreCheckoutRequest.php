<?php

declare(strict_types=1);

namespace App\Http\Requests\Checkout;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class StoreCheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<\Illuminate\Contracts\Validation\ValidationRule|\Illuminate\Contracts\Validation\Rule|\Illuminate\Validation\ConditionalRules|\Illuminate\Validation\Rules\RequiredIf|string>>
     */
    public function rules(): array
    {
        $createAccount = $this->boolean('create_account') && $this->user() === null;

        return [
            'checkout_token' => ['sometimes', 'uuid'],
            'save_address' => ['sometimes', 'boolean'],
            'house_number' => ['nullable', 'string', 'max:16'],
            'house_addition' => ['nullable', 'string', 'max:16'],
            'billing_same_as_shipping' => ['sometimes', 'boolean'],
            'billing' => ['exclude_unless:billing_same_as_shipping,false,0', 'array'],
            'billing.name' => ['exclude_unless:billing_same_as_shipping,false,0', 'required', 'string', 'max:255'],
            'billing.company' => ['exclude_unless:billing_same_as_shipping,false,0', 'nullable', 'string', 'max:255'],
            'billing.vat_number' => ['exclude_unless:billing_same_as_shipping,false,0', 'nullable', 'string', 'max:30', 'regex:/^[A-Z]{2}[A-Z0-9 ]{2,14}$/i'],
            'billing.line1' => ['exclude_unless:billing_same_as_shipping,false,0', 'required', 'string', 'max:255'],
            'billing.house_number' => ['exclude_unless:billing_same_as_shipping,false,0', 'nullable', 'string', 'max:16'],
            'billing.house_addition' => ['exclude_unless:billing_same_as_shipping,false,0', 'nullable', 'string', 'max:16'],
            'billing.postal_code' => ['exclude_unless:billing_same_as_shipping,false,0', 'required', 'string', 'max:20'],
            'billing.city' => ['exclude_unless:billing_same_as_shipping,false,0', 'required', 'string', 'max:120'],
            'billing.country_code' => ['exclude_unless:billing_same_as_shipping,false,0', 'required', 'string', 'size:2'],
            'customer_note' => ['nullable', 'string', 'max:300'],
            'newsletter' => ['sometimes', 'boolean'],
            'accept_terms' => ['accepted'],
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email:rfc,filter',
                'max:255',
                Rule::when($createAccount, ['unique:users,email']),
            ],
            'phone' => ['nullable', 'string', 'max:50'],
            'company' => ['nullable', 'string', 'max:255'],
            'line1' => ['required', 'string', 'max:255'],
            'line2' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['required', 'string', 'max:20'],
            'city' => ['required', 'string', 'max:120'],
            'country_code' => ['required', 'string', 'size:2'],
            'shipping_method_id' => ['required', 'integer'],
            'payment_method' => ['required', 'string', 'max:64'],
            'create_account' => ['sometimes', 'boolean'],
            'password' => [
                Rule::requiredIf($createAccount),
                'nullable',
                'confirmed',
                Password::defaults(),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.email' => 'Vul een volledig e-mailadres in, bijvoorbeeld naam@voorbeeld.nl.',
            'accept_terms.accepted' => 'Ga akkoord met de algemene voorwaarden en het privacybeleid om te bestellen.',
            'billing.vat_number.regex' => 'Vul een btw-nummer in met landcode, bijvoorbeeld NL123456789B01.',
            'customer_note.max' => 'Je opmerking mag maximaal 300 tekens zijn.',
        ];
    }
}
