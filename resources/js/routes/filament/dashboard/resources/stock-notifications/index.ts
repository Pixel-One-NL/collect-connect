import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Filament\Resources\StockNotifications\Pages\ListStockNotifications::__invoke
* @see app/Filament/Resources/StockNotifications/Pages/ListStockNotifications.php:7
* @route '/dashboard/stock-notifications'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/stock-notifications',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\StockNotifications\Pages\ListStockNotifications::__invoke
* @see app/Filament/Resources/StockNotifications/Pages/ListStockNotifications.php:7
* @route '/dashboard/stock-notifications'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\StockNotifications\Pages\ListStockNotifications::__invoke
* @see app/Filament/Resources/StockNotifications/Pages/ListStockNotifications.php:7
* @route '/dashboard/stock-notifications'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\StockNotifications\Pages\ListStockNotifications::__invoke
* @see app/Filament/Resources/StockNotifications/Pages/ListStockNotifications.php:7
* @route '/dashboard/stock-notifications'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

const stockNotifications = {
    index: Object.assign(index, index),
}

export default stockNotifications