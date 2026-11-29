import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\StockNotifications\Pages\ListStockNotifications::__invoke
* @see app/Filament/Resources/StockNotifications/Pages/ListStockNotifications.php:7
* @route '/dashboard/stock-notifications'
*/
const ListStockNotifications = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListStockNotifications.url(options),
    method: 'get',
})

ListStockNotifications.definition = {
    methods: ["get","head"],
    url: '/dashboard/stock-notifications',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\StockNotifications\Pages\ListStockNotifications::__invoke
* @see app/Filament/Resources/StockNotifications/Pages/ListStockNotifications.php:7
* @route '/dashboard/stock-notifications'
*/
ListStockNotifications.url = (options?: RouteQueryOptions) => {
    return ListStockNotifications.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\StockNotifications\Pages\ListStockNotifications::__invoke
* @see app/Filament/Resources/StockNotifications/Pages/ListStockNotifications.php:7
* @route '/dashboard/stock-notifications'
*/
ListStockNotifications.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListStockNotifications.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\StockNotifications\Pages\ListStockNotifications::__invoke
* @see app/Filament/Resources/StockNotifications/Pages/ListStockNotifications.php:7
* @route '/dashboard/stock-notifications'
*/
ListStockNotifications.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListStockNotifications.url(options),
    method: 'head',
})

export default ListStockNotifications