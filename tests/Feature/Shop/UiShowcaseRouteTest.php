<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use Tests\TestCase;

class UiShowcaseRouteTest extends TestCase
{
    public function test_component_showcase_is_not_registered_outside_local(): void
    {
        $this->get('/_ui')->assertNotFound();
    }
}
