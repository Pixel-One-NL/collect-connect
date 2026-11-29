<?php

declare(strict_types=1);

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Http\Requests\Account\UpdatePasswordRequest;
use App\Http\Requests\Account\UpdateProfileRequest;
use App\Models\NewsletterSubscriber;
use App\Models\StockNotification;
use App\Support\Toast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user() ?? abort(401);

        return inertia('account/profile', [
            'profile' => $user->only(['name', 'email']),
            'preferences' => [
                'newsletter' => NewsletterSubscriber::isSubscribed($user->email),
                'restock_mail' => (bool) $user->restock_mail_opt_in,
            ],
            'pendingStockNotifications' => StockNotification::query()->where('email', $user->email)->whereNull('notified_at')->count(),
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $user = $request->user() ?? abort(401);
        $user->fill($request->validated());
        $previousEmail = $user->isDirty('email') ? (string) $user->getOriginal('email') : null;
        if ($previousEmail !== null) {
            $user->email_verified_at = null;
        }

        DB::transaction(function () use ($user, $previousEmail): void {
            $user->save();

            if ($previousEmail !== null) {
                NewsletterSubscriber::changeEmail($previousEmail, $user->email);
                $this->moveStockNotifications($previousEmail, $user->email);
            }
        });

        Toast::success('Je gegevens zijn opgeslagen.', 'Opgeslagen');

        return back();
    }

    public function password(UpdatePasswordRequest $request): RedirectResponse
    {
        ($request->user() ?? abort(401))->forceFill([
            'password' => $request->validated('password'),
            'remember_token' => Str::random(60),
        ])->save();
        $request->session()->regenerate();

        Toast::success('Je wachtwoord is gewijzigd.', 'Opgeslagen');

        return back();
    }

    /**
     * Pending "back in stock" requests follow the customer's new address.
     */
    private function moveStockNotifications(string $from, string $to): void
    {
        $pending = StockNotification::query()->where('email', $from)->whereNull('notified_at');
        $alreadyAtNew = StockNotification::query()->where('email', $to)->pluck('product_id');

        (clone $pending)->whereIn('product_id', $alreadyAtNew)->delete();
        $pending->update(['email' => $to]);
    }
}
