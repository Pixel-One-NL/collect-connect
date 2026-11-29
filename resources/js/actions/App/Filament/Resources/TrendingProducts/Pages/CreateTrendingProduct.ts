import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\TrendingProducts\Pages\CreateTrendingProduct::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/CreateTrendingProduct.php:7
* @route '/dashboard/trending-products/create'
*/
const CreateTrendingProduct = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateTrendingProduct.url(options),
    method: 'get',
})

CreateTrendingProduct.definition = {
    methods: ["get","head"],
    url: '/dashboard/trending-products/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\CreateTrendingProduct::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/CreateTrendingProduct.php:7
* @route '/dashboard/trending-products/create'
*/
CreateTrendingProduct.url = (options?: RouteQueryOptions) => {
    return CreateTrendingProduct.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\CreateTrendingProduct::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/CreateTrendingProduct.php:7
* @route '/dashboard/trending-products/create'
*/
CreateTrendingProduct.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateTrendingProduct.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\CreateTrendingProduct::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/CreateTrendingProduct.php:7
* @route '/dashboard/trending-products/create'
*/
CreateTrendingProduct.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreateTrendingProduct.url(options),
    method: 'head',
})

export default CreateTrendingProduct