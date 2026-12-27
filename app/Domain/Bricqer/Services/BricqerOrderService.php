<?php

declare(strict_types=1);

namespace App\Domain\Bricqer\Services;

use App\Domain\Order\Actions\MarkOrderShippedAction;
use App\Integrations\Bricqer\BricqerConnector;
use App\Integrations\Bricqer\Requests\Commerce\CreateContactRequest;
use App\Integrations\Bricqer\Requests\Commerce\CreateOrderRequest;
use App\Integrations\Bricqer\Requests\Commerce\GetOrderRequest;
use App\Integrations\Bricqer\Requests\Commerce\ListOrdersRequest;
use App\Models\Order;
use App\Models\ShippingMethod;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class BricqerOrderService
{
    private const int REMARKS_MAX_LENGTH = 255;

    /** Fulfilment statuses in the order in which an order moves through them. */
    private const array FULFILMENT_PROGRESS = ['unfulfilled' => 0, 'processing' => 1, 'packed' => 2, 'shipped' => 3, 'completed' => 4, 'delivered' => 4];

    public function __construct(private BricqerConnector $connector, private MarkOrderShippedAction $markShipped) {}

    public function export(Order $order): void
    {
        // "disabled" orders were paid while the export was off, or entered in Bricqer by hand.
        if ($order->paid_at === null || $order->bricqer_order_id !== null || $order->status === 'cancelled' || $order->sync_status === 'disabled') {
            return;
        }
        if (in_array($order->sync_status, ['submitting', 'ambiguous'], true)) {
            $this->reconcile($order);

            return;
        }
        $payload = $this->payload($order);
        if ($order->bricqer_contact_id === null) {
            $shipping = ShippingMethod::query()->findOrFail($order->shipping_method_id);
            $address = $order->shipping_address;
            $contact = $this->connector->send(new CreateContactRequest([
                'original_name' => $order->name, 'name' => $order->name,
                'original_address' => $order->shipping_line1,
                'street1' => $address['line1'] ?? $order->shipping_line1, 'street2' => $address['line2'] ?? '',
                'street_number' => $address['house_number'] ?? '', 'street_addition' => $address['house_addition'] ?? '',
                'postal_code' => $order->shipping_postal_code, 'city' => $order->shipping_city,
                'email' => $order->email, 'phone' => $order->phone,
                'country_id' => data_get($shipping->country_ids, $order->shipping_country_code),
                'remarks' => implode('; ', array_filter(['Collect2Connect '.$order->number, $address['company'] ?? null])),
            ]))->json();
            if (empty($contact['id'])) {
                throw new RuntimeException('Bricqer did not return a contact ID.');
            }
            $order->forceFill(['bricqer_contact_id' => $contact['id']])->save();
        }
        $payload['contact'] = $order->bricqer_contact_id;
        $order->forceFill(['sync_status' => 'submitting', 'sync_error' => null])->save();
        try {
            $response = $this->connector->send(new CreateOrderRequest($payload))->json();
            $id = $response['meta_id'] ?? null;
            if (! is_scalar($id) || ! ctype_digit((string) $id) || (int) $id < 1) {
                throw new RuntimeException('Bricqer accepted the request without a usable metadata ID; reconcile before retrying.');
            }
            $order->forceFill(['bricqer_order_id' => (string) $id, 'exported_at' => now(), 'sync_status' => 'exported'])->save();
            $this->sync($order);
        } catch (Throwable $exception) {
            $order->forceFill(['sync_status' => $order->bricqer_order_id ? 'exported' : 'ambiguous',
                'sync_error' => Str::limit($exception->getMessage(), 1000)])->save();
            throw $exception;
        }
    }

    /** @return array<string, mixed> */
    public function payload(Order $order): array
    {
        $order->loadMissing('items');
        $shipping = ShippingMethod::query()->find($order->shipping_method_id);
        if (! $shipping?->bricqer_id || ! isset($shipping->country_ids[$order->shipping_country_code])) {
            throw new RuntimeException('Import Bricqer shipping methods and countries before exporting orders.');
        }
        if (! $order->shipping_address || ! $order->billing_address) {
            throw new RuntimeException('Historical order has no complete address snapshots; automatic export is disabled.');
        }
        $items = [];
        foreach ($order->items as $item) {
            $allocations = $item->source_allocations ?? [];
            if (array_sum(array_column($allocations, 'quantity')) !== $item->quantity) {
                throw new RuntimeException('Order line '.$item->id.' has incomplete Bricqer source allocations.');
            }
            foreach ($allocations as $allocation) {
                if ($allocation['definition_id'] < 1 || $allocation['quantity'] < 1) {
                    throw new RuntimeException('Invalid Bricqer source allocation.');
                }
                $items[] = ['definition_id' => $allocation['definition_id'], 'quantity' => $allocation['quantity'],
                    'picked' => 0, 'price' => number_format($item->unit_price_cents / 100, 2, '.', ''),
                    'comment' => null, 'requires_attention' => false];
            }
        }
        if ($items === []) {
            throw new RuntimeException('Cannot export an empty order.');
        }

        // Bricqer knows one address per contact and caps remarks at 255
        // characters, so the full text goes with the first item when needed.
        $billing = $this->separateBillingAddress($order);
        $details = implode("\n", array_filter([
            $billing,
            filled($order->customer_note) ? 'Opmerking klant: '.$order->customer_note : null,
        ]));
        $remarks = trim('Collect2Connect '.$order->number."\n".$details);
        if ($billing !== null || mb_strlen($remarks) > self::REMARKS_MAX_LENGTH) {
            $items[0] = [...$items[0], 'comment' => $details, 'requires_attention' => true];
        }

        return ['shipping_method' => $shipping->bricqer_id, 'paid' => true, 'send_invoice_email' => false,
            'payment_method' => $this->paymentMethodLabel($order), 'custom_marketplace' => config('bricqer.marketplace'),
            'custom_marketplace_order_id' => $order->number, 'remarks' => Str::limit($remarks, self::REMARKS_MAX_LENGTH - 1, '…'),
            'enable_picker_mutations' => true,
            'batches' => [['definition_type' => 'lego', 'items' => $items]],
            'invoice_lines' => [['description' => $order->shipping_method_name, 'amount' => number_format($order->shipping_cents / 100, 2, '.', ''), 'vat' => true, 'shipping' => true]],
        ];
    }

    private function paymentMethodLabel(Order $order): string
    {
        $labels = array_column((array) config('payment.methods'), 'label', 'id');

        return mb_substr((string) ($labels[$order->payment_method ?? ''] ?? $order->payment_method ?? 'Online betaling'), 0, 64);
    }

    /** The billing address on one line, or null when it equals the shipping address. */
    private function separateBillingAddress(Order $order): ?string
    {
        $field = fn (?array $address, string $key): string => trim((string) ($address[$key] ?? ''));
        $keys = ['name', 'company', 'vat_number', 'line1', 'line2', 'house_number', 'house_addition', 'postal_code', 'city', 'country_code'];
        if (collect($keys)->every(fn (string $key): bool => $field($order->shipping_address, $key) === $field($order->billing_address, $key))) {
            return null;
        }
        $billing = fn (string ...$parts): string => implode(' ', array_filter(array_map(fn (string $key): string => $field($order->billing_address, $key), $parts), fn (string $value): bool => $value !== ''));
        $vatNumber = $billing('vat_number');

        return 'Afwijkend factuuradres: '.implode(', ', array_filter([
            $billing('company'), $vatNumber === '' ? '' : 'btw '.$vatNumber, $billing('name'),
            $billing('line1', 'house_number', 'house_addition'), $billing('line2'), $billing('postal_code', 'city'), $billing('country_code'),
        ]));
    }

    /**
     * Copy status, tracking and invoice from Bricqer. The first time Bricqer
     * reports the order as shipped, the customer is mailed.
     */
    public function sync(Order $order): void
    {
        if (! $order->bricqer_order_id) {
            $this->reconcile($order);

            return;
        }
        $data = $this->connector->send(new GetOrderRequest((int) $order->bricqer_order_id))->json();
        $status = (string) ($data['status'] ?? 'UNKNOWN');
        $fulfilment = match ($status) {
            'OPEN', 'PENDING', 'PAID' => 'unfulfilled',
            'UPDATED', 'PROCESSING', 'READY' => 'processing',
            'PACKED', 'PICKUP' => 'packed',
            'SHIPPED' => 'shipped',
            'RECEIVED', 'COMPLETED' => 'completed',
            'CANCELLED' => 'cancelled',
            default => 'requires_attention',
        };
        /** @var list<array<string, mixed>> $invoices */
        $invoices = $data['invoice_set'] ?? [];
        $invoice = collect($invoices)->first(fn (array $invoice): bool => ($invoice['invoice_type'] ?? '') === 'standard' && ! empty($invoice['document']));
        $trackingUrl = data_get($data, 'shipment.track_trace_url');
        $trackingUrl = is_string($trackingUrl) && preg_match('~^https?://~i', $trackingUrl) ? $trackingUrl : null;
        $trackingCode = data_get($data, 'shipment.tracking_code', $data['shipping_tracking_no'] ?? null) ?: null;
        $keepsLocalTracking = $trackingCode === null || $trackingCode === $order->tracking_code;
        $isClosed = $order->status === 'cancelled' || ($order->refunded_cents > 0 && $order->refundableCents() === 0);
        $localFulfilment = $order->fulfilment_status ?? 'unfulfilled';
        $remoteFulfilment = $fulfilment;
        $fulfilment = $this->nextFulfilment($order, $remoteFulfilment, $isClosed);
        $needsAttention = $remoteFulfilment === 'requires_attention' || ($remoteFulfilment === 'cancelled' && $fulfilment !== 'cancelled');
        $isFirstShipment = ! $isClosed && $order->shipped_at === null && $this->isShipped($fulfilment) && ! $this->isShipped($localFulfilment);
        $order->forceFill([
            'bricqer_status' => $status, 'fulfilment_status' => $isFirstShipment ? $localFulfilment : $fulfilment,
            'sync_status' => 'synced', 'synced_at' => now(), 'sync_error' => $needsAttention ? 'Bricqer status: '.$status : null,
            'tracking_code' => $trackingCode ?? $order->tracking_code,
            'tracking_url' => $trackingUrl ?? ($keepsLocalTracking ? $order->tracking_url : null),
            'tracking_carrier' => data_get($data, 'shipment.provider_id') ?? $order->tracking_carrier,
            'invoice_document_id' => $invoice['document'] ?? $order->invoice_document_id,
        ])->save();
        if ($isFirstShipment) {
            $this->markShipped->handle($order, $order->tracking_code, $order->tracking_url);
            $order->refresh();
            if ($fulfilment !== 'shipped') {
                $order->forceFill(['fulfilment_status' => $fulfilment])->save();
            }
        }
    }

    /**
     * An order that was shipped, cancelled or fully refunded in the webshop only follows
     * Bricqer forward; an older, cancelled or unknown Bricqer status is ignored.
     */
    private function nextFulfilment(Order $order, string $remote, bool $isClosed): string
    {
        $local = $order->fulfilment_status ?? 'unfulfilled';
        if ($order->shipped_at === null && ! $this->isShipped($local) && ! $isClosed) {
            return $remote;
        }
        $minimum = max(self::FULFILMENT_PROGRESS['shipped'], self::FULFILMENT_PROGRESS[$local] ?? 0);

        return (self::FULFILMENT_PROGRESS[$remote] ?? -1) >= $minimum && $local !== 'delivered' ? $remote : $local;
    }

    private function isShipped(string $fulfilment): bool
    {
        return (self::FULFILMENT_PROGRESS[$fulfilment] ?? 0) >= self::FULFILMENT_PROGRESS['shipped'];
    }

    /** An uncertain POST is never repeated automatically. */
    public function reconcile(Order $order): void
    {
        $matches = [];
        for ($page = 1; $page <= 100; $page++) {
            $result = $this->connector->send(new ListOrdersRequest($page, ($order->created_at ?? now())->copy()->subMinute()->toIso8601String()))->json();
            foreach ($result['results'] ?? [] as $candidate) {
                $data = $this->connector->send(new GetOrderRequest((int) $candidate['id']))->json();
                $source = is_array($data['order'] ?? null) ? $data['order'] : json_decode((string) ($data['order'] ?? '{}'), true);
                if (($data['custom_marketplace_order_id'] ?? $source['custom_marketplace_order_id'] ?? null) === $order->number
                    && ($data['custom_marketplace'] ?? $source['custom_marketplace'] ?? null) === config('bricqer.marketplace')) {
                    $matches[] = $candidate['id'];
                }
            }
            if (empty($result['next'])) {
                break;
            }
        }
        if (count($matches) === 1) {
            $order->forceFill(['bricqer_order_id' => (string) $matches[0], 'exported_at' => now(), 'sync_status' => 'exported'])->save();
            $this->sync($order);

            return;
        }
        $order->forceFill(['sync_status' => 'ambiguous', 'sync_error' => 'Remote creation could not be established uniquely. Check Bricqer before retrying; no duplicate order was submitted.'])->save();
    }
}
