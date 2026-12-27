<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\WithdrawalRequest;
use App\Mail\WithdrawalNotificationMail;
use App\Mail\WithdrawalReceivedMail;
use App\Models\Order;
use App\Models\Withdrawal;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Online withdrawal function (art. 6:230oa BW): fill in, confirm, receipt by e-mail. No account needed.
 */
class WithdrawalController extends Controller
{
    /** Identical statements within this window are one statement, sent twice by accident. */
    private const DUPLICATE_WINDOW_MINUTES = 10;

    public function create(Request $request): Response
    {
        $user = $request->user();
        $number = $request->query('bestelling');
        $number = is_string($number) ? Str::limit(self::normaliseNumber($number), 50, '') : '';
        $order = $user !== null && $number !== '' ? $user->orders()->where('number', $number)->first() : null;

        return inertia('withdrawal/create', [
            'prefill' => [
                'name' => $order->name ?? $user->name ?? '',
                'email' => $order->email ?? $user->email ?? '',
                'order_number' => $number,
            ],
            'orderNumbers' => $user?->orders()->whereNotNull('paid_at')->latest()->limit(20)->pluck('number')->all() ?? [],
        ]);
    }

    /**
     * Records every statement, also a late one or one that matches no order, and always answers
     * the same: the response must not reveal whether an order exists. The shop checks it by hand.
     */
    public function store(WithdrawalRequest $request): RedirectResponse
    {
        $statement = [
            'name' => trim($request->string('name')->toString()),
            'email' => Str::lower(trim($request->string('email')->toString())),
            'order_number' => self::normaliseNumber($request->string('order_number')->toString()),
            'items' => $request->validated('items'),
        ];

        $withdrawal = Cache::lock('withdrawal:'.hash('sha256', (string) json_encode($statement)), 10)
            ->block(5, fn (): Withdrawal => $this->existing($statement) ?? $this->record($statement));

        Inertia::flash('withdrawal', [
            'reference' => $withdrawal->reference,
            'submitted_at' => $withdrawal->submitted_at->toIso8601String(),
        ]);

        return back();
    }

    /** @param  array{name: string, email: string, order_number: string, items: string|null}  $statement */
    private function existing(array $statement): ?Withdrawal
    {
        return Withdrawal::query()
            ->where($statement)
            ->where('submitted_at', '>=', now()->subMinutes(self::DUPLICATE_WINDOW_MINUTES))
            ->first();
    }

    /** @param  array{name: string, email: string, order_number: string, items: string|null}  $statement */
    private function record(array $statement): Withdrawal
    {
        $order = Order::query()->where('number', $statement['order_number'])->first();

        $withdrawal = Withdrawal::query()->create([
            ...$statement,
            'reference' => 'H-'.Str::upper((string) Str::ulid()),
            'order_id' => $order !== null && Str::lower($order->email) === $statement['email'] ? $order->id : null,
            'submitted_at' => now(),
        ]);

        Mail::to($withdrawal->email)->queue(new WithdrawalReceivedMail($withdrawal));
        Mail::to(config('shop.contact.email') ?: config('mail.from.address'))->queue(new WithdrawalNotificationMail($withdrawal));

        return $withdrawal;
    }

    private static function normaliseNumber(string $number): string
    {
        return Str::upper(trim($number));
    }
}
