import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\ShippingMethods\Pages\EditShippingMethod::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/EditShippingMethod.php:7
* @route '/dashboard/shipping-methods/{record}/edit'
*/
const EditShippingMethod = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditShippingMethod.url(args, options),
    method: 'get',
})

EditShippingMethod.definition = {
    methods: ["get","head"],
    url: '/dashboard/shipping-methods/{record}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\EditShippingMethod::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/EditShippingMethod.php:7
* @route '/dashboard/shipping-methods/{record}/edit'
*/
EditShippingMethod.url = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return EditShippingMethod.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\EditShippingMethod::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/EditShippingMethod.php:7
* @route '/dashboard/shipping-methods/{record}/edit'
*/
EditShippingMethod.get = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditShippingMethod.url(args, options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\EditShippingMethod::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/EditShippingMethod.php:7
* @route '/dashboard/shipping-methods/{record}/edit'
*/
EditShippingMethod.head = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: EditShippingMethod.url(args, options),
    method: 'head',
})

export default EditShippingMethod