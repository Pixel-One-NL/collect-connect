<?php

declare(strict_types=1);

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Http\Requests\Account\UpdatePreferencesRequest;
use App\Models\NewsletterSubscriber;
use App\Support\Toast;
use Illuminate\Http\RedirectResponse;

class PreferenceController extends Controller
{
    /**
     * Saves one or more mail preferences; the page autosaves each switch.
     */
    public function update(UpdatePreferencesRequest $request): RedirectResponse
    {
        $user = $request->user() ?? abort(401);

        if ($request->has('newsletter')) {
            $request->boolean('newsletter')
                ? NewsletterSubscriber::subscribe($user->email, 'account', $user->id)
                : NewsletterSubscriber::unsubscribe($user->email);
        }

        if ($request->has('restock_mail')) {
            $user->forceFill(['restock_mail_opt_in' => $request->boolean('restock_mail')])->save();
        }

        Toast::success('Je voorkeuren zijn opgeslagen.', 'Opgeslagen');

        return back();
    }
}
