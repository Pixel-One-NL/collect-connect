import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Minifigs\Pages\ListMinifigs::__invoke
* @see app/Filament/Resources/Minifigs/Pages/ListMinifigs.php:7
* @route '/dashboard/minifigs'
*/
const ListMinifigs = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListMinifigs.url(options),
    method: 'get',
})

ListMinifigs.definition = {
    methods: ["get","head"],
    url: '/dashboard/minifigs',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Minifigs\Pages\ListMinifigs::__invoke
* @see app/Filament/Resources/Minifigs/Pages/ListMinifigs.php:7
* @route '/dashboard/minifigs'
*/
ListMinifigs.url = (options?: RouteQueryOptions) => {
    return ListMinifigs.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Minifigs\Pages\ListMinifigs::__invoke
* @see app/Filament/Resources/Minifigs/Pages/ListMinifigs.php:7
* @route '/dashboard/minifigs'
*/
ListMinifigs.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListMinifigs.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Minifigs\Pages\ListMinifigs::__invoke
* @see app/Filament/Resources/Minifigs/Pages/ListMinifigs.php:7
* @route '/dashboard/minifigs'
*/
ListMinifigs.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListMinifigs.url(options),
    method: 'head',
})

export default ListMinifigs