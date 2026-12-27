<?php

declare(strict_types=1);

namespace Tests\Feature\Domain\Bricqer;

use App\Domain\Bricqer\Jobs\SyncBricqerInventoryJob;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Support\Facades\Queue;
use ReflectionClass;
use Symfony\Component\Finder\Finder;
use Tests\TestCase;

class UniqueJobLockTest extends TestCase
{
    public function test_a_killed_worker_does_not_block_the_stock_sync_forever(): void
    {
        Queue::fake();

        SyncBricqerInventoryJob::dispatch();
        SyncBricqerInventoryJob::dispatch();
        Queue::assertPushed(SyncBricqerInventoryJob::class, 1);

        // The worker died without releasing the lock.
        $this->travel(61)->minutes();
        SyncBricqerInventoryJob::dispatch();
        Queue::assertPushed(SyncBricqerInventoryJob::class, 2);
    }

    public function test_every_unique_job_has_an_expiring_lock(): void
    {
        $jobs = 0;

        foreach (Finder::create()->files()->in(app_path('Domain'))->path('Jobs')->name('*.php') as $file) {
            $class = 'App\\Domain\\'.str_replace(['/', '.php'], ['\\', ''], $file->getRelativePathname());
            $reflection = new ReflectionClass($class);

            if ($reflection->implementsInterface(ShouldBeUnique::class)) {
                $jobs++;
                $this->assertGreaterThan(0, $reflection->getDefaultProperties()['uniqueFor'] ?? 0, $class);
            }
        }

        $this->assertGreaterThan(0, $jobs);
    }
}
