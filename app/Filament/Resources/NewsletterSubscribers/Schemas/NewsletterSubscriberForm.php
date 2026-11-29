<?php

declare(strict_types=1);

namespace App\Filament\Resources\NewsletterSubscribers\Schemas;

use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class NewsletterSubscriberForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('email')->label('E-mailadres')->email()->required()->unique(ignoreRecord: true),
                TextInput::make('source')->label('Bron')->disabled(),
                DateTimePicker::make('unsubscribed_at')->label('Afgemeld op'),
            ]);
    }
}
