<?php

declare(strict_types=1);

namespace App\Filament\Resources\ShippingMethods\Pages;

use App\Domain\Shipping\Actions\SaveShippingMethodAction;
use App\Filament\Resources\ShippingMethods\ShippingMethodResource;
use App\Models\ShippingMethod;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;

class CreateShippingMethod extends CreateRecord
{
    protected static string $resource = ShippingMethodResource::class;

    protected function handleRecordCreation(array $data): Model
    {
        return app(SaveShippingMethodAction::class)->handle(new ShippingMethod, $data);
    }
}
