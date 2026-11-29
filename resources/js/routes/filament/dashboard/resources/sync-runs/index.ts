import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Filament\Resources\SyncRuns\Pages\ListSyncRuns::__invoke
* @see app/Filament/Resources/SyncRuns/Pages/ListSyncRuns.php:7
* @route '/dashboard/sync-runs'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/sync-runs',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\SyncRuns\Pages\ListSyncRuns::__invoke
* @see app/Filament/Resources/SyncRuns/Pages/ListSyncRuns.php:7
* @route '/dashboard/sync-runs'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\SyncRuns\Pages\ListSyncRuns::__invoke
* @see app/Filament/Resources/SyncRuns/Pages/ListSyncRuns.php:7
* @route '/dashboard/sync-runs'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\SyncRuns\Pages\ListSyncRuns::__invoke
* @see app/Filament/Resources/SyncRuns/Pages/ListSyncRuns.php:7
* @route '/dashboard/sync-runs'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

const syncRuns = {
    index: Object.assign(index, index),
}

export default syncRuns