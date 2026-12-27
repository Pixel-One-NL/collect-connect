<?php

declare(strict_types=1);

namespace App\Filament\Resources\ShippingMethods\Pages;

use App\Domain\Shipping\Actions\SaveShippingMethodAction;
use App\Domain\Shipping\ShippingRateMapper;
use App\Filament\Resources\ShippingMethods\ShippingMethodResource;
use App\Models\ShippingMethod;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;

/**
 * @property ShippingMethod $record
 */
class EditShippingMethod extends EditRecord
{
    protected static string $resource = ShippingMethodResource::class;

    protected function mutateFormDataBeforeFill(array $data): array
    {
        return [...$data, ...ShippingRateMapper::toForm($this->record)];
    }

    /** @param ShippingMethod $record */
    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        return app(SaveShippingMethodAction::class)->handle($record, $data);
    }

    protected function getHeaderActions(): array
    {
        return [
            // Orders keep the id without a foreign key; a used method can only be deactivated.
            DeleteAction::make()->hidden(fn (ShippingMethod $record): bool => $record->orders()->exists()),
        ];
    }
}
