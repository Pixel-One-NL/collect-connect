<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\Part;
use App\Models\Product;
use Illuminate\Database\Seeder;

/**
 * Sample blog articles for local previews (`php artisan db:seed --class=BlogDemoSeeder`).
 * Safe to repeat: articles are matched on slug.
 */
class BlogDemoSeeder extends Seeder
{
    /** @var list<array{title: string, category: string, description: string, content: string}> */
    private const ARTICLES = [
        [
            'title' => 'Zo vind je het onderdeelnummer op een steentje',
            'category' => 'Bouwtips',
            'description' => 'Op bijna elk LEGO® onderdeel staat een nummer. Zo vind je het, en zo gebruik je het om precies het juiste steentje te bestellen.',
            'content' => <<<'HTML'
                <p>Je mist één steentje en wilt zeker weten dat je het goede bestelt. Het onderdeelnummer is dan de snelste route. Dat nummer staat op het onderdeel zelf, je moet alleen weten waar je kijkt.</p>
                <h2>Waar staat het nummer?</h2>
                <p>Draai het onderdeel om. Bij bricks en plates staat het nummer meestal aan de binnenkant, tussen de buisjes of tegen de zijwand. Bij kleine onderdelen, zoals een plate 1 x 1, zijn de cijfers minuscuul.</p>
                <ul>
                    <li>Houd het steentje schuin onder een lamp, zodat de cijfers schaduw krijgen.</li>
                    <li>Maak met je telefoon een foto en zoom daarop in.</li>
                    <li>Bij transparante onderdelen helpt een donkere ondergrond.</li>
                </ul>
                <h2>Vorm en kleur zijn twee dingen</h2>
                <p>Het nummer op het steentje hoort bij de vorm, niet bij de kleur. Een brick 2 x 4 heeft altijd nummer 3001, of hij nu rood of blauw is. Kies de kleur dus apart.</p>
                <p>In de bouwinstructie staat achterin vaak een langer nummer. Dat hoort bij de combinatie van vorm én kleur, en is daarom een ander nummer dan wat je op het steentje leest.</p>
                <h2>Geen nummer te vinden?</h2>
                <p>Tel dan de noppen in de lengte en de breedte en zoek op de naam, bijvoorbeeld "plate 2 x 4". Vergelijk daarna de foto met je eigen onderdeel. Let op details zoals een groef aan de onderkant of een open nop.</p>
                HTML,
        ],
        [
            'title' => 'Je oude set van zolder weer compleet maken',
            'category' => 'Verzamelen',
            'description' => 'Een doos losse steentjes van vroeger? Met dit stappenplan ontdek je welke set het was en welke onderdelen je nog mist.',
            'content' => <<<'HTML'
                <p>Op zolder staat nog een doos LEGO® van vroeger. Alles zit door elkaar en de verpakking is allang weg. Toch is de kans groot dat je de set weer compleet krijgt.</p>
                <h2>Stap 1: ontdek welke set het is</h2>
                <p>Zoek eerst naar opvallende onderdelen: een bedrukt steentje, een bijzondere voorruit of een minifiguur. Die komen vaak maar in een paar sets voor. Heb je de bouwinstructie nog, dan staat het setnummer op de voorkant.</p>
                <h2>Stap 2: sorteer op soort, niet op kleur</h2>
                <p>Sorteren op kleur ziet er mooi uit, maar zoekt lastig. Een zwarte pin tussen honderd zwarte steentjes zie je niet. Leg daarom eerst de vormen bij elkaar en kijk daarna pas naar kleur.</p>
                <h2>Stap 3: bouw en noteer wat ontbreekt</h2>
                <p>Bouw de set met de instructie erbij en schrijf elk ontbrekend onderdeel op, met kleur en aantal. Stop niet bij het eerste gat, maar bouw door waar dat kan. Zo bestel je alles in één keer.</p>
                <h2>Let op oude kleuren</h2>
                <p>Rond 2004 veranderden de grijstinten en het bruin. Oud lichtgrijs is warmer dan het huidige grijs, en dat verschil zie je in een gebouwde set. Controleer bij oudere sets dus welke tint je nodig hebt.</p>
                HTML,
        ],
        [
            'title' => 'Plates, tiles en bricks: wat is het verschil?',
            'category' => 'Bouwtips',
            'description' => 'Bricks, plates, tiles en slopes uitgelegd in gewone taal, met de maten die je nodig hebt om het juiste onderdeel te kiezen.',
            'content' => <<<'HTML'
                <p>Wie onderdelen zoekt, komt al snel Engelse namen tegen. Gelukkig heb je met vier begrippen het grootste deel van je verzameling te pakken.</p>
                <h2>Brick: het gewone steentje</h2>
                <p>De brick is het klassieke bouwblok met noppen bovenop. De maat geeft het aantal noppen aan: een brick 2 x 4 is twee noppen breed en vier noppen lang.</p>
                <h2>Plate: een derde van de hoogte</h2>
                <p>Een plate heeft ook noppen, maar is veel platter. Drie plates op elkaar zijn precies even hoog als één brick. Handig als een bouwwerk net niet uitkomt.</p>
                <h2>Tile: glad van boven</h2>
                <p>Een tile is even hoog als een plate, maar heeft geen noppen. Je gebruikt tiles voor vloeren, tafelbladen en strakke gevels. De meeste tiles hebben onderaan een smalle groef, zodat je ze makkelijk weer loskrijgt.</p>
                <h2>Slope: met een schuine kant</h2>
                <p>Slopes maken daken, motorkappen en rotsen. In de naam staat vaak de hoek, zoals 45 graden. Hoe kleiner dat getal, hoe flauwer de helling.</p>
                HTML,
        ],
        [
            'title' => 'LEGO® schoonmaken zonder schade',
            'category' => 'Verzamelen',
            'description' => 'Stof, plak en vieze vingers: zo maak je gebruikte LEGO® schoon zonder dat prints, stickers of kleuren eronder lijden.',
            'content' => <<<'HTML'
                <p>Gebruikte steentjes zijn vaak nog prima, alleen niet zo fris. Met lauw water en een beetje geduld kom je een heel eind.</p>
                <h2>Wat je nodig hebt</h2>
                <ul>
                    <li>Een bak lauw water van maximaal 40 graden</li>
                    <li>Een scheutje mild afwasmiddel</li>
                    <li>Een zachte tandenborstel</li>
                    <li>Een vergiet en een droge handdoek</li>
                </ul>
                <h2>Zo pak je het aan</h2>
                <ol>
                    <li>Haal onderdelen met stickers, stof of elektronica eruit. Die mogen niet in bad.</li>
                    <li>Laat de rest een half uur weken en roer af en toe voorzichtig.</li>
                    <li>Borstel hardnekkig vuil weg. Sla bedrukte vlakken over.</li>
                    <li>Spoel alles af in het vergiet en laat het op de handdoek aan de lucht drogen.</li>
                </ol>
                <h2>Wat je beter niet doet</h2>
                <p>Gebruik geen vaatwasser, droger of föhn: door de hitte kunnen onderdelen kromtrekken. Leg steentjes ook niet in de volle zon te drogen, want van zonlicht kunnen vooral wit, grijs en blauw verkleuren.</p>
                HTML,
        ],
        [
            'title' => 'Je eerste eigen ontwerp: begin klein',
            'category' => 'Bouwtips',
            'description' => 'Zelf iets ontwerpen met LEGO®? Met deze vijf tips maak je van een los idee een bouwwerk dat blijft staan.',
            'content' => <<<'HTML'
                <p>Een eigen ontwerp heet onder bouwers een MOC, kort voor "my own creation". Je hebt er geen duizenden steentjes voor nodig. Een klein idee dat je afmaakt, leert je meer dan een kasteel dat half blijft liggen.</p>
                <h2>Kies eerst de schaal</h2>
                <p>Moet er een minifiguur in passen? Dan ligt de grootte van deuren en stoelen al vast. Zonder minifiguur kun je veel kleiner bouwen, en dus met minder onderdelen.</p>
                <h2>Bouw een ruwe versie</h2>
                <p>Let nog niet op kleur. Gebruik wat je hebt liggen tot de vorm klopt. Pas daarna kies je de definitieve kleuren en maak je een lijst van wat je mist.</p>
                <h2>Zorg voor stevigheid</h2>
                <p>Laat steentjes elkaar overlappen, net als bij een gemetselde muur. Naden die recht boven elkaar liggen, breken als eerste. Een laag plates onderin houdt het geheel bij elkaar.</p>
                <h2>Beperk je kleuren</h2>
                <p>Drie kleuren zijn genoeg voor een rustig resultaat: een hoofdkleur, een steunkleur en een accent. Bewaar het accent voor de plek waar je de blik naartoe wilt trekken.</p>
                <h2>Bestel een paar extra</h2>
                <p>Tijdens het bouwen verandert je plan bijna altijd. Neem van de kleine onderdelen er een paar meer dan je hebt geteld, dan hoef je niet te stoppen voor één tile.</p>
                HTML,
        ],
    ];

    public function run(): void
    {
        $categoryIds = [];
        foreach (['Bouwtips', 'Verzamelen'] as $index => $name) {
            $categoryIds[$name] = ArticleCategory::query()->firstOrCreate(['slug' => str($name)->slug()->toString()], ['name' => $name, 'sort_order' => $index])->id;
        }

        $featuredProducts = Product::query()->purchasable()->where('productable_type', (new Part)->getMorphClass())->orderByDesc('stock')->limit(3)->pluck('id')->all();

        foreach (self::ARTICLES as $index => $article) {
            Article::query()->updateOrCreate(
                ['slug' => str($article['title'])->slug()->toString()],
                [
                    'title' => $article['title'],
                    'meta_description' => $article['description'],
                    'content' => $article['content'],
                    'is_published' => true,
                    'published_at' => now()->subDays($index * 7),
                    'article_category_id' => $categoryIds[$article['category']],
                    'author_name' => 'Sanne de Vries',
                    'author_role' => 'Bouwer bij Collect2Connect',
                    'product_ids' => $featuredProducts,
                ],
            );
        }
    }
}
