<?php

declare(strict_types=1);

namespace Tests\Feature\Domain\Shipping;

use App\Filament\Resources\ShippingMethods\Pages\CreateShippingMethod;
use App\Filament\Resources\ShippingMethods\Pages\EditShippingMethod;
use App\Filament\Resources\ShippingMethods\Pages\ListShippingMethods;
use App\Models\Order;
use App\Models\ShippingMethod;
use App\Models\User;
use Filament\Actions\DeleteAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class ShippingMethodResourceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $this->actingAs($admin);
    }

    public function test_a_method_with_rates_per_country_can_be_created(): void
    {
        Livewire::test(CreateShippingMethod::class)->fillForm([
            'name' => 'DHL', 'track_trace' => true, 'is_active' => true,
            'rates' => [
                ['country' => 'NL', 'weight_max' => 2000, 'price' => '4.95'],
                ['country' => 'BE', 'weight_max' => 2000, 'price' => '7.5'],
            ],
            'bricqer_id' => 12, 'bricqer_countries' => [['country' => 'NL', 'id' => 5]],
        ])->call('create')->assertHasNoFormErrors();

        $method = ShippingMethod::query()->sole();
        $this->assertTrue($method->isManual());
        $this->assertSame(12, (int) $method->bricqer_id);
        $this->assertEquals(['NL' => 5], $method->country_ids);
        $this->assertSame(['4.95', '7.50'], array_column($method->rate_bands, 'price'));
        Livewire::test(ListShippingMethods::class)->assertCanSeeTableRecords([$method]);
    }

    public function test_rates_are_required_and_unique_per_country_and_weight(): void
    {
        $form = Livewire::test(CreateShippingMethod::class);
        $form->fillForm(['name' => 'DHL', 'rates' => []])->call('create')->assertHasFormErrors(['rates']);
        $form->fillForm(['name' => 'DHL', 'rates' => [
            ['country' => 'NL', 'weight_max' => 2000, 'price' => '4.95'],
            ['country' => 'NL', 'weight_max' => '2000', 'price' => '5.95'],
        ]])->call('create')->assertHasFormErrors(['rates']);
        $this->assertDatabaseCount('shipping_methods', 0);
    }

    public function test_saving_an_imported_method_keeps_its_zones_and_makes_it_manual(): void
    {
        $method = ShippingMethod::factory()->imported()->create();

        Livewire::test(EditShippingMethod::class, ['record' => $method->id])
            ->fillForm(['name' => 'Eigen naam'])->call('save')->assertHasNoFormErrors();

        $saved = $method->fresh();
        $this->assertTrue($saved->isManual());
        $this->assertSame('Eigen naam', $saved->name);
        $this->assertEquals($method->rate_bands, $saved->rate_bands);
        $this->assertSame('EUR1', $saved->country_regions['BE']);
        $this->assertSame(2, $saved->country_ids['BE']);
    }

    public function test_a_bricqer_id_replaces_an_unused_import_but_not_a_used_method(): void
    {
        $method = ShippingMethod::factory()->create();
        $unused = ShippingMethod::factory()->imported()->create();
        $used = ShippingMethod::factory()->imported()->create();
        Order::factory()->create(['shipping_method_id' => $used->id]);

        Livewire::test(EditShippingMethod::class, ['record' => $method->id])
            ->fillForm(['bricqer_id' => $used->bricqer_id])->call('save')->assertHasFormErrors(['bricqer_id'])
            ->fillForm(['bricqer_id' => $unused->bricqer_id])->call('save')->assertHasNoFormErrors();

        $this->assertSame($unused->bricqer_id, $method->fresh()->bricqer_id);
        $this->assertModelMissing($unused);
        $this->assertModelExists($used);
    }

    public function test_only_unused_methods_can_be_deleted(): void
    {
        $used = ShippingMethod::factory()->create();
        Order::factory()->create(['shipping_method_id' => $used->id]);
        $unused = ShippingMethod::factory()->create();

        Livewire::test(EditShippingMethod::class, ['record' => $used->id])->assertActionHidden(DeleteAction::class);
        Livewire::test(EditShippingMethod::class, ['record' => $unused->id])->callAction(DeleteAction::class);
        $this->assertModelMissing($unused);
    }
}
