import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Parts\Pages\ListParts::__invoke
* @see app/Filament/Resources/Parts/Pages/ListParts.php:7
* @route '/dashboard/parts'
*/
const ListParts = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListParts.url(options),
    method: 'get',
})

ListParts.definition = {
    methods: ["get","head"],
    url: '/dashboard/parts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Parts\Pages\ListParts::__invoke
* @see app/Filament/Resources/Parts/Pages/ListParts.php:7
* @route '/dashboard/parts'
*/
ListParts.url = (options?: RouteQueryOptions) => {
    return ListParts.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Parts\Pages\ListParts::__invoke
* @see app/Filament/Resources/Parts/Pages/ListParts.php:7
* @route '/dashboard/parts'
*/
ListParts.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListParts.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Parts\Pages\ListParts::__invoke
* @see app/Filament/Resources/Parts/Pages/ListParts.php:7
* @route '/dashboard/parts'
*/
ListParts.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListParts.url(options),
    method: 'head',
})

export default ListParts