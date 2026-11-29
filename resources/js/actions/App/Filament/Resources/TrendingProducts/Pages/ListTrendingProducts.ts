import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\TrendingProducts\Pages\ListTrendingProducts::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/ListTrendingProducts.php:7
* @route '/dashboard/trending-products'
*/
const ListTrendingProducts = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListTrendingProducts.url(options),
    method: 'get',
})

ListTrendingProducts.definition = {
    methods: ["get","head"],
    url: '/dashboard/trending-products',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\ListTrendingProducts::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/ListTrendingProducts.php:7
* @route '/dashboard/trending-products'
*/
ListTrendingProducts.url = (options?: RouteQueryOptions) => {
    return ListTrendingProducts.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\ListTrendingProducts::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/ListTrendingProducts.php:7
* @route '/dashboard/trending-products'
*/
ListTrendingProducts.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListTrendingProducts.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\ListTrendingProducts::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/ListTrendingProducts.php:7
* @route '/dashboard/trending-products'
*/
ListTrendingProducts.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListTrendingProducts.url(options),
    method: 'head',
})

export default ListTrendingProducts