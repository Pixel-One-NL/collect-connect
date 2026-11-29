import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\TrendingProducts\Pages\EditTrendingProduct::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/EditTrendingProduct.php:7
* @route '/dashboard/trending-products/{record}/edit'
*/
const EditTrendingProduct = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditTrendingProduct.url(args, options),
    method: 'get',
})

EditTrendingProduct.definition = {
    methods: ["get","head"],
    url: '/dashboard/trending-products/{record}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\EditTrendingProduct::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/EditTrendingProduct.php:7
* @route '/dashboard/trending-products/{record}/edit'
*/
EditTrendingProduct.url = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { record: args }
    }

    if (Array.isArray(args)) {
        args = {
            record: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        record: args.record,
    }

    return EditTrendingProduct.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\EditTrendingProduct::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/EditTrendingProduct.php:7
* @route '/dashboard/trending-products/{record}/edit'
*/
EditTrendingProduct.get = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditTrendingProduct.url(args, options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\TrendingProducts\Pages\EditTrendingProduct::__invoke
* @see app/Filament/Resources/TrendingProducts/Pages/EditTrendingProduct.php:7
* @route '/dashboard/trending-products/{record}/edit'
*/
EditTrendingProduct.head = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: EditTrendingProduct.url(args, options),
    method: 'head',
})

export default EditTrendingProduct