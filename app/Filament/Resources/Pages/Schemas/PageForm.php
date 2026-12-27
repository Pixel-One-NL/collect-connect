<?php

declare(strict_types=1);

namespace App\Filament\Resources\Pages\Schemas;

use App\Models\FaqCategory;
use Filament\Forms\Components\Builder;
use Filament\Forms\Components\Builder\Block;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class PageForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')->required()->maxLength(255),
            TextInput::make('slug')->required()->maxLength(255)->regex('/^[a-z0-9]+(?:-[a-z0-9]+)*$/')->unique(ignoreRecord: true),
            Toggle::make('is_published')->default(false),
            DateTimePicker::make('published_at')->helperText('Leave empty to publish immediately when enabled.'),
            TextInput::make('meta_title')->maxLength(255),
            Textarea::make('meta_description')->maxLength(500),
            Builder::make('blocks')->columnSpanFull()
                ->helperText('Bedrijfsgegevens vul je automatisch in met bijvoorbeeld {{shop.email}}, {{shop.contact}}, {{shop.details}}, {{shop.return_address}} of {{shop.return_days}}.')
                ->blocks([
                    Block::make('legacy')->label('Existing layout')->schema([
                        Placeholder::make('notice')->content('Existing layout is preserved. Add new content blocks below, or remove this block to replace it.'),
                        Hidden::make('row'),
                    ]),
                    Block::make('heading')->schema([TextInput::make('text')->required()]),
                    Block::make('text')->schema([Textarea::make('text')->required()]),
                    Block::make('html')->label('Rich text')->schema([RichEditor::make('html')->fileAttachments(false)->required()]),
                    Block::make('image')->schema([
                        TextInput::make('src')->url()->required()->helperText('Public HTTPS image URL'),
                        TextInput::make('alt')->required(),
                    ]),
                    Block::make('toc')->label('Inhoudsopgave')->schema([
                        Placeholder::make('toc_notice')->content('Toont een inhoudsopgave van alle koppen op deze pagina naast de tekst.'),
                        Hidden::make('enabled')->default(true),
                    ]),
                    Block::make('callout')->label('Opvallend blok')->schema([
                        Select::make('tone')->label('Soort')->options(['info' => 'Info', 'success' => 'Tip', 'warning' => 'Let op'])->default('info')->required(),
                        TextInput::make('title')->label('Titel')->maxLength(120),
                        Textarea::make('text')->label('Tekst')->required()->maxLength(1000),
                    ]),
                    Block::make('table')->label('Tabel')->schema([
                        TextInput::make('caption')->label('Bijschrift')->maxLength(200),
                        TagsInput::make('headers')->label('Kolomkoppen')->required()->reorderable(),
                        Repeater::make('rows')->label('Rijen')->schema([
                            TagsInput::make('cells')->label('Cellen (in kolomvolgorde)')->required()->reorderable(),
                        ])->minItems(1)->defaultItems(1),
                    ]),
                    Block::make('shipping_rates')->label('Verzendkosten')->schema([
                        Placeholder::make('shipping_rates_notice')->content('Toont een tabel met de actieve verzendmethoden en hun prijzen.'),
                        Hidden::make('enabled')->default(true),
                    ]),
                    Block::make('faq')->label('Veelgestelde vragen')->schema([
                        TextInput::make('title')->label('Titel')->maxLength(120),
                        Select::make('faq_category_id')->label('Onderwerp')->options(fn (): array => FaqCategory::query()->orderBy('sort_order')->pluck('name', 'id')->all())
                            ->placeholder('Uitgelichte vragen')
                            ->helperText('Leeg laten voor de uitgelichte vragen.'),
                    ]),
                    Block::make('stats')->label('Cijfers')->schema([
                        Repeater::make('items')->label('Cijfers')->schema([
                            TextInput::make('value')->label('Waarde')->required()->maxLength(30),
                            TextInput::make('label')->label('Omschrijving')->required()->maxLength(80),
                        ])->columns(2)->minItems(1)->maxItems(4),
                    ]),
                    Block::make('steps')->label('Stappen')->schema([
                        TextInput::make('title')->label('Titel')->maxLength(120),
                        Repeater::make('items')->label('Stappen')->schema([
                            TextInput::make('title')->label('Titel')->required()->maxLength(120),
                            Textarea::make('text')->label('Tekst')->maxLength(400),
                        ])->minItems(1),
                    ]),
                    Block::make('cta')->label('Call to action')->schema([
                        TextInput::make('title')->label('Titel')->required()->maxLength(120),
                        Textarea::make('text')->label('Tekst')->maxLength(400),
                        TextInput::make('button_label')->label('Knoptekst')->required()->maxLength(40),
                        TextInput::make('button_url')->label('Link')->required()->maxLength(255)->regex('/^(\/|https:\/\/)/')->helperText('Pad op de site (bijv. /contact) of HTTPS-link.'),
                    ]),
                    Block::make('team')->label('Team')->schema([
                        TextInput::make('title')->label('Titel')->maxLength(120),
                        Repeater::make('members')->label('Teamleden')->schema([
                            TextInput::make('name')->label('Naam')->required()->maxLength(100),
                            TextInput::make('role')->label('Functie')->maxLength(100),
                            TextInput::make('photo')->label('Foto (HTTPS-URL)')->url()->maxLength(255),
                            Textarea::make('bio')->label('Over')->maxLength(400),
                        ])->columns(2)->minItems(1),
                    ]),
                ]),
        ]);
    }
}
