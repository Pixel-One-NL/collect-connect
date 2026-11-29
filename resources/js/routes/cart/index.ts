import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
import items from './items'
/**
* @see \App\Http\Controllers\CartPageController::__invoke
* @see app/Http/Controllers/CartPageController.php:14
* @route '/cart'
*/
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/cart',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CartPageController::__invoke
* @see app/Http/Controllers/CartPageController.php:14
* @route '/cart'
*/
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CartPageController::__invoke
* @see app/Http/Controllers/CartPageController.php:14
* @route '/cart'
*/
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\CartPageController::__invoke
* @see app/Http/Controllers/CartPageController.php:14
* @route '/cart'
*/
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

const cart = {
    show: Object.assign(show, show),
    items: Object.assign(items, items),
}

export default cart