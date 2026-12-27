import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
import stripe from './stripe'
/**
* @see \App\Http\Controllers\Api\SearchController::__invoke
* @see app/Http/Controllers/Api/SearchController.php:31
* @route '/api/search'
*/
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/api/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\SearchController::__invoke
* @see app/Http/Controllers/Api/SearchController.php:31
* @route '/api/search'
*/
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\SearchController::__invoke
* @see app/Http/Controllers/Api/SearchController.php:31
* @route '/api/search'
*/
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\SearchController::__invoke
* @see app/Http/Controllers/Api/SearchController.php:31
* @route '/api/search'
*/
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

const api = {
    search: Object.assign(search, search),
    stripe: Object.assign(stripe, stripe),
}

export default api