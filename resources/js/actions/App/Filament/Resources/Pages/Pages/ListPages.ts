import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Pages\Pages\ListPages::__invoke
* @see app/Filament/Resources/Pages/Pages/ListPages.php:7
* @route '/dashboard/pages'
*/
const ListPages = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListPages.url(options),
    method: 'get',
})

ListPages.definition = {
    methods: ["get","head"],
    url: '/dashboard/pages',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Pages\Pages\ListPages::__invoke
* @see app/Filament/Resources/Pages/Pages/ListPages.php:7
* @route '/dashboard/pages'
*/
ListPages.url = (options?: RouteQueryOptions) => {
    return ListPages.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Pages\Pages\ListPages::__invoke
* @see app/Filament/Resources/Pages/Pages/ListPages.php:7
* @route '/dashboard/pages'
*/
ListPages.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListPages.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Pages\Pages\ListPages::__invoke
* @see app/Filament/Resources/Pages/Pages/ListPages.php:7
* @route '/dashboard/pages'
*/
ListPages.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListPages.url(options),
    method: 'head',
})

export default ListPages