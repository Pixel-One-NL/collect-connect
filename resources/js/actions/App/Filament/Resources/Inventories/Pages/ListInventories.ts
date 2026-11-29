import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Inventories\Pages\ListInventories::__invoke
* @see app/Filament/Resources/Inventories/Pages/ListInventories.php:7
* @route '/dashboard/inventories'
*/
const ListInventories = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListInventories.url(options),
    method: 'get',
})

ListInventories.definition = {
    methods: ["get","head"],
    url: '/dashboard/inventories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Inventories\Pages\ListInventories::__invoke
* @see app/Filament/Resources/Inventories/Pages/ListInventories.php:7
* @route '/dashboard/inventories'
*/
ListInventories.url = (options?: RouteQueryOptions) => {
    return ListInventories.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Inventories\Pages\ListInventories::__invoke
* @see app/Filament/Resources/Inventories/Pages/ListInventories.php:7
* @route '/dashboard/inventories'
*/
ListInventories.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListInventories.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Inventories\Pages\ListInventories::__invoke
* @see app/Filament/Resources/Inventories/Pages/ListInventories.php:7
* @route '/dashboard/inventories'
*/
ListInventories.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListInventories.url(options),
    method: 'head',
})

export default ListInventories