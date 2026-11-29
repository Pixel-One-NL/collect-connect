<?php

declare(strict_types=1);

namespace App\Filament\Resources\Articles\Schemas;

use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\Product;
use App\Support\ImageVariant;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Infolists\Components\ImageEntry;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class ArticleForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')->required()->maxLength(255),
            TextInput::make('slug')->required()->maxLength(255)->regex('/^[a-z0-9]+(?:-[a-z0-9]+)*$/')->unique(ignoreRecord: true),
            Toggle::make('is_published')->default(false),
            DateTimePicker::make('published_at')->helperText('Leave empty to publish immediately when enabled.'),
            Select::make('article_category_id')
                ->label('Categorie')
                ->relationship('category', 'name')
                ->searchable()
                ->preload()
                ->createOptionForm([
                    TextInput::make('name')->label('Naam')->required()->maxLength(100)
                        ->live(onBlur: true)
                        ->afterStateUpdated(fn (Set $set, ?string $state) => $set('slug', Str::slug($state ?? ''))),
                    TextInput::make('slug')->required()->alphaDash()->unique(ArticleCategory::class)->maxLength(100),
                ]),
            TextInput::make('author_name')->label('Auteur')->maxLength(100),
            TextInput::make('author_role')->label('Functie auteur')->maxLength(100),
            TextInput::make('meta_title')->maxLength(255),
            Textarea::make('meta_description')->maxLength(500)->helperText('Also used as the excerpt on the blog overview.'),
            Section::make('Cover image')
                ->schema([
                    ImageEntry::make('current_cover')
                        ->label('Current cover')
                        ->state(fn (?Article $record): ?string => $record?->imageUrl(ImageVariant::Medium))
                        ->visible(fn (?Article $record): bool => $record?->hasCloudflareImage() ?? false),
                    FileUpload::make('cover_upload')
                        ->label(fn (?Article $record): string => $record?->hasCloudflareImage() ? 'Replace cover' : 'Upload cover')
                        ->image()
                        ->maxSize(10240)
                        ->disk('local')
                        ->directory('article-covers')
                        ->helperText('Shown on the blog overview and at the top of the article. Landscape (2:1) works best.'),
                    Toggle::make('remove_cover')
                        ->label('Remove current cover')
                        ->default(false)
                        ->visible(fn (?Article $record): bool => $record?->hasCloudflareImage() ?? false),
                ])
                ->columnSpanFull(),
            RichEditor::make('content')->fileAttachments(false)->required()->columnSpanFull(),
            Select::make('product_ids')
                ->label('Producten in dit artikel')
                ->helperText('Getoond onder het artikel, met een knop om direct te bestellen.')
                ->multiple()
                ->maxItems(8)
                ->searchable()
                ->getSearchResultsUsing(fn (string $search): array => self::productOptions(
                    Product::query()->whereHasMorph('productable', [Part::class, Minifig::class], fn (Builder $query) => $query
                        ->where('name', 'like', "%{$search}%")->orWhere('bricklink_id', 'like', "{$search}%"))->limit(30),
                ))
                ->getOptionLabelsUsing(fn (array $values): array => self::productOptions(Product::query()->whereKey($values)))
                ->columnSpanFull(),
        ]);
    }

    /**
     * @param  Builder<Product>  $query
     * @return array<int, string>
     */
    private static function productOptions(Builder $query): array
    {
        return $query->with(['productable', 'color'])->get()
            ->mapWithKeys(fn (Product $product): array => [$product->id => trim(($product->productable->bricklink_id ?? '').' '.($product->productable->name ?? 'Product').($product->color ? ' · '.$product->color->name : ''))])
            ->all();
    }
}
