import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\CartPageController::__invoke
* @see app/Http/Controllers/CartPageController.php:16
* @route '/cart'
*/
const CartPageController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CartPageController.url(options),
    method: 'get',
})

CartPageController.definition = {
    methods: ["get","head"],
    url: '/cart',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CartPageController::__invoke
* @see app/Http/Controllers/CartPageController.php:16
* @route '/cart'
*/
CartPageController.url = (options?: RouteQueryOptions) => {
    return CartPageController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CartPageController::__invoke
* @see app/Http/Controllers/CartPageController.php:16
* @route '/cart'
*/
CartPageController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CartPageController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\CartPageController::__invoke
* @see app/Http/Controllers/CartPageController.php:16
* @route '/cart'
*/
CartPageController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CartPageController.url(options),
    method: 'head',
})

export default CartPageController