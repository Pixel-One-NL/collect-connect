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
use Illuminate\Support\Facades\RateLimiter;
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

    /** Nobody can flood someone else's inbox through this form. */
    private const RECEIPTS_PER_HOUR = 3;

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
            ->block(5, function () use ($statement): Withdrawal {
                $withdrawal = $this->existing($statement) ?? $this->record($statement);
                $this->queueMails($withdrawal);

                return $withdrawal;
            });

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

        return Withdrawal::query()->create([
            ...$statement,
            'reference' => 'H-'.Str::upper((string) Str::ulid()),
            'order_id' => $order !== null && Str::lower($order->email) === $statement['email'] ? $order->id : null,
            'submitted_at' => now(),
        ]);
    }

    /**
     * Queues what was not queued yet. The statement is stored first and stays when the queue fails:
     * the customer then gets an error, and sending it again queues the missing mails.
     */
    private function queueMails(Withdrawal $withdrawal): void
    {
        $receiptKey = "withdrawal-receipt:{$withdrawal->reference}";
        $noticeKey = "withdrawal-notice:{$withdrawal->reference}";

        $receiptSent = Cache::get($receiptKey);
        if ($receiptSent === null) {
            $receiptSent = RateLimiter::attempt(
                'withdrawal-receipt:'.hash('sha256', $withdrawal->email),
                self::RECEIPTS_PER_HOUR,
                fn () => Mail::to($withdrawal->email)->queue(new WithdrawalReceivedMail($withdrawal)),
                3600,
            ) !== false;
            Cache::put($receiptKey, $receiptSent, now()->addDay());
        }

        if (Cache::missing($noticeKey)) {
            Mail::to(config('shop.contact.email') ?: config('mail.from.address'))->queue(new WithdrawalNotificationMail($withdrawal, (bool) $receiptSent));
            Cache::put($noticeKey, true, now()->addDay());
        }
    }

    private static function normaliseNumber(string $number): string
    {
        return Str::upper(trim($number));
    }
}
