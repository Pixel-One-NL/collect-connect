import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\ShippingMethods\Pages\ListShippingMethods::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/ListShippingMethods.php:7
* @route '/dashboard/shipping-methods'
*/
const ListShippingMethods = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListShippingMethods.url(options),
    method: 'get',
})

ListShippingMethods.definition = {
    methods: ["get","head"],
    url: '/dashboard/shipping-methods',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\ListShippingMethods::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/ListShippingMethods.php:7
* @route '/dashboard/shipping-methods'
*/
ListShippingMethods.url = (options?: RouteQueryOptions) => {
    return ListShippingMethods.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\ListShippingMethods::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/ListShippingMethods.php:7
* @route '/dashboard/shipping-methods'
*/
ListShippingMethods.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListShippingMethods.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\ListShippingMethods::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/ListShippingMethods.php:7
* @route '/dashboard/shipping-methods'
*/
ListShippingMethods.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListShippingMethods.url(options),
    method: 'head',
})

export default ListShippingMethods