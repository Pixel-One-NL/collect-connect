<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\NewsletterSubscriberFactory;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\URL;

/**
 * An e-mail address that opted in to the newsletter (footer, blog, checkout
 * or account). Stored locally; export from the admin to a mailing tool.
 */
class NewsletterSubscriber extends Model
{
    /** @use HasFactory<NewsletterSubscriberFactory> */
    use HasFactory;

    protected $fillable = [
        'email',
        'user_id',
        'source',
        'unsubscribed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'unsubscribed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Subscribe an address (again), keeping the original source.
     */
    public static function subscribe(string $email, string $source, ?int $userId = null): self
    {
        $subscriber = self::query()->firstOrNew(['email' => strtolower(trim($email))]);
        $subscriber->source ??= $source;
        if ($subscriber->user_id === null && $userId !== null && $userId > 0) {
            $subscriber->user_id = $userId;
        }
        $subscriber->unsubscribed_at = null;
        $subscriber->save();

        return $subscriber;
    }

    public static function unsubscribe(string $email): void
    {
        self::query()->where('email', strtolower(trim($email)))->update(['unsubscribed_at' => now()]);
    }

    /**
     * Signed link to the unsubscribe page. Without an expiry it can go in the
     * newsletters sent from the external mailing tool.
     */
    public function unsubscribeUrl(?DateTimeInterface $expiration = null): string
    {
        return URL::signedRoute('newsletter.unsubscribe.confirm', ['subscriber' => $this], $expiration);
    }

    public static function isSubscribed(string $email): bool
    {
        return self::query()->where('email', strtolower(trim($email)))->whereNull('unsubscribed_at')->exists();
    }

    /**
     * Carries a subscription over when a customer changes their e-mail address.
     */
    public static function changeEmail(string $from, string $to): void
    {
        $old = self::query()->where('email', strtolower(trim($from)))->first();
        if ($old === null) {
            return;
        }

        $new = self::query()->where('email', strtolower(trim($to)))->first();
        if ($new === null) {
            $old->update(['email' => strtolower(trim($to))]);

            return;
        }

        if ($old->unsubscribed_at === null) {
            $new->update(['unsubscribed_at' => null]);
        }
        $old->delete();
    }
}
