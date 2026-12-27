import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\ShippingMethods\Pages\CreateShippingMethod::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/CreateShippingMethod.php:7
* @route '/dashboard/shipping-methods/create'
*/
const CreateShippingMethod = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateShippingMethod.url(options),
    method: 'get',
})

CreateShippingMethod.definition = {
    methods: ["get","head"],
    url: '/dashboard/shipping-methods/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\CreateShippingMethod::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/CreateShippingMethod.php:7
* @route '/dashboard/shipping-methods/create'
*/
CreateShippingMethod.url = (options?: RouteQueryOptions) => {
    return CreateShippingMethod.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\CreateShippingMethod::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/CreateShippingMethod.php:7
* @route '/dashboard/shipping-methods/create'
*/
CreateShippingMethod.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateShippingMethod.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\ShippingMethods\Pages\CreateShippingMethod::__invoke
* @see app/Filament/Resources/ShippingMethods/Pages/CreateShippingMethod.php:7
* @route '/dashboard/shipping-methods/create'
*/
CreateShippingMethod.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreateShippingMethod.url(options),
    method: 'head',
})

export default CreateShippingMethod