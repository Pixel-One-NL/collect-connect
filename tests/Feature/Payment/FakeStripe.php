<?php

declare(strict_types=1);

namespace Tests\Feature\Payment;

use App\Models\Order;
use Closure;
use Stripe\Exception\ApiConnectionException;
use Stripe\HttpClient\ClientInterface;

/**
 * In-memory replacement for Stripe's HTTP API, limited to the endpoints the
 * shop uses.
 */
class FakeStripe implements ClientInterface
{
    /** @var array<string, array<string, mixed>> */
    public array $sessions = [];

    /** @var list<array{method: string, path: string, params: array<string, mixed>, idempotencyKey: string|null}> */
    public array $requests = [];

    /** @var array<string, array<string, mixed>> */
    public array $refunds = [];

    /** @var array<string, array{0: string, 1: int, 2: array<string, string>}> */
    private array $answers = [];

    public bool $refuseRefunds = false;

    public bool $isDown = false;

    /** Path fragment that answers with a server error. */
    public ?string $failOn = null;

    /** Runs before each request, to simulate something happening at the same time. */
    public ?Closure $beforeRequest = null;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function addSession(Order $order, array $attributes = []): string
    {
        $id = $attributes['id'] ?? $order->payment_reference ?? 'cs_test_'.(count($this->sessions) + 1);

        $this->sessions[$id] = [
            'id' => $id,
            'object' => 'checkout.session',
            'status' => 'open',
            'payment_status' => 'unpaid',
            'amount_total' => $order->total_cents,
            'currency' => 'eur',
            'payment_intent' => null,
            'url' => "https://checkout.stripe.com/c/pay/{$id}",
            'metadata' => ['order_id' => (string) $order->id, 'order_number' => $order->number],
            ...$attributes,
        ];

        return $id;
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function pay(string $sessionId, array $attributes = []): void
    {
        $this->sessions[$sessionId] = [
            ...$this->sessions[$sessionId],
            'status' => 'complete',
            'payment_status' => 'paid',
            'payment_intent' => ['id' => "pi_{$sessionId}", 'object' => 'payment_intent', 'status' => 'succeeded'],
            ...$attributes,
        ];
    }

    /**
     * @return list<array{method: string, path: string, params: array<string, mixed>, idempotencyKey: string|null}>
     */
    public function requestsTo(string $path): array
    {
        return array_values(array_filter($this->requests, fn (array $request): bool => $path === $request['method'].' '.$request['path']));
    }

    /**
     * @param  'delete'|'get'|'post'  $method
     * @param  string  $absUrl
     * @param  list<string>  $headers
     * @param  array<string, mixed>  $params
     * @param  bool  $hasFile
     * @param  'v1'|'v2'  $apiMode
     * @param  int|null  $maxNetworkRetries
     * @return array{0: string, 1: int, 2: array<string, string>}
     */
    public function request($method, $absUrl, $headers, $params, $hasFile, $apiMode = 'v1', $maxNetworkRetries = null): array
    {
        $path = (string) parse_url($absUrl, PHP_URL_PATH);
        $key = collect($headers)->first(fn (string $header): bool => str_starts_with($header, 'Idempotency-Key: '));
        $this->requests[] = ['method' => $method, 'path' => $path, 'params' => $params, 'idempotencyKey' => $key === null ? null : substr($key, 17)];

        if ($this->beforeRequest !== null) {
            ($this->beforeRequest)($method, $path);
        }
        if ($this->isDown) {
            throw new ApiConnectionException('Could not connect to Stripe.');
        }
        if ($this->failOn !== null && str_contains($path, $this->failOn)) {
            return $this->error(500, 'api_error');
        }
        if ($path === '/v1/refunds') {
            return $method === 'get'
                ? $this->respond(['object' => 'list', 'has_more' => false, 'url' => '/v1/refunds', 'data' => array_values(array_filter($this->refunds, fn (array $refund): bool => $refund['payment_intent'] === $params['payment_intent']))])
                : $this->createRefund($params, substr((string) $key, 17));
        }
        if ($path === '/v1/checkout/sessions') {
            $id = 'cs_test_'.(count($this->sessions) + 1);
            $this->sessions[$id] = [
                'id' => $id, 'object' => 'checkout.session', 'status' => 'open', 'payment_status' => 'unpaid', 'currency' => 'eur', 'payment_intent' => null,
                'amount_total' => array_sum(array_map(fn (array $line): int => $line['price_data']['unit_amount'], $params['line_items'])),
                'url' => "https://checkout.stripe.com/c/pay/{$id}", 'metadata' => $params['metadata'],
            ];

            return $this->respond($this->sessions[$id]);
        }

        [, , , , $id, $action] = array_pad(explode('/', $path), 6, null);

        if (! isset($this->sessions[$id])) {
            return $this->error(404, 'invalid_request_error');
        }
        if ($action === 'expire') {
            if ($this->sessions[$id]['status'] !== 'open') {
                return $this->error(400, 'invalid_request_error');
            }
            $this->sessions[$id]['status'] = 'expired';
        }

        return $this->respond($this->sessions[$id]);
    }

    /**
     * Repeats the stored answer for a known idempotency key, like Stripe does.
     *
     * @param  array<string, mixed>  $params
     * @return array{0: string, 1: int, 2: array<string, string>}
     */
    private function createRefund(array $params, string $key): array
    {
        if (! isset($this->answers[$key]) && $this->refuseRefunds) {
            $this->answers[$key] = $this->error(400, 'invalid_request_error');
        }
        if (! isset($this->answers[$key])) {
            $id = 're_'.(count($this->refunds) + 1);
            $this->refunds[$id] = ['id' => $id, 'object' => 'refund', 'status' => 'pending', 'amount' => (int) $params['amount'], 'payment_intent' => $params['payment_intent']];
            $this->answers[$key] = $this->respond($this->refunds[$id]);
        }

        return $this->answers[$key];
    }

    /**
     * @param  array<string, mixed>  $body
     * @return array{0: string, 1: int, 2: array<string, string>}
     */
    private function respond(array $body, int $status = 200): array
    {
        return [json_encode($body, JSON_THROW_ON_ERROR), $status, []];
    }

    /**
     * @return array{0: string, 1: int, 2: array<string, string>}
     */
    private function error(int $status, string $type): array
    {
        return $this->respond(['error' => ['type' => $type, 'message' => 'Fake error', ...($status === 404 ? ['code' => 'resource_missing'] : [])]], $status);
    }
}
