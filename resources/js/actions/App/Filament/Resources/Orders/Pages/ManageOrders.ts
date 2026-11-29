import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Orders\Pages\ManageOrders::__invoke
* @see app/Filament/Resources/Orders/Pages/ManageOrders.php:7
* @route '/dashboard/orders'
*/
const ManageOrders = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ManageOrders.url(options),
    method: 'get',
})

ManageOrders.definition = {
    methods: ["get","head"],
    url: '/dashboard/orders',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Orders\Pages\ManageOrders::__invoke
* @see app/Filament/Resources/Orders/Pages/ManageOrders.php:7
* @route '/dashboard/orders'
*/
ManageOrders.url = (options?: RouteQueryOptions) => {
    return ManageOrders.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Orders\Pages\ManageOrders::__invoke
* @see app/Filament/Resources/Orders/Pages/ManageOrders.php:7
* @route '/dashboard/orders'
*/
ManageOrders.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ManageOrders.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Orders\Pages\ManageOrders::__invoke
* @see app/Filament/Resources/Orders/Pages/ManageOrders.php:7
* @route '/dashboard/orders'
*/
ManageOrders.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ManageOrders.url(options),
    method: 'head',
})

export default ManageOrders