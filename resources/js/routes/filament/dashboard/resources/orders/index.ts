import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Orders\Pages\ManageOrders::__invoke
* @see app/Filament/Resources/Orders/Pages/ManageOrders.php:7
* @route '/dashboard/orders'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/orders',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Orders\Pages\ManageOrders::__invoke
* @see app/Filament/Resources/Orders/Pages/ManageOrders.php:7
* @route '/dashboard/orders'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Orders\Pages\ManageOrders::__invoke
* @see app/Filament/Resources/Orders/Pages/ManageOrders.php:7
* @route '/dashboard/orders'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Orders\Pages\ManageOrders::__invoke
* @see app/Filament/Resources/Orders/Pages/ManageOrders.php:7
* @route '/dashboard/orders'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

const orders = {
    index: Object.assign(index, index),
}

export default orders