import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\SyncRuns\Pages\ListSyncRuns::__invoke
* @see app/Filament/Resources/SyncRuns/Pages/ListSyncRuns.php:7
* @route '/dashboard/sync-runs'
*/
const ListSyncRuns = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListSyncRuns.url(options),
    method: 'get',
})

ListSyncRuns.definition = {
    methods: ["get","head"],
    url: '/dashboard/sync-runs',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\SyncRuns\Pages\ListSyncRuns::__invoke
* @see app/Filament/Resources/SyncRuns/Pages/ListSyncRuns.php:7
* @route '/dashboard/sync-runs'
*/
ListSyncRuns.url = (options?: RouteQueryOptions) => {
    return ListSyncRuns.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\SyncRuns\Pages\ListSyncRuns::__invoke
* @see app/Filament/Resources/SyncRuns/Pages/ListSyncRuns.php:7
* @route '/dashboard/sync-runs'
*/
ListSyncRuns.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListSyncRuns.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\SyncRuns\Pages\ListSyncRuns::__invoke
* @see app/Filament/Resources/SyncRuns/Pages/ListSyncRuns.php:7
* @route '/dashboard/sync-runs'
*/
ListSyncRuns.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListSyncRuns.url(options),
    method: 'head',
})

export default ListSyncRuns