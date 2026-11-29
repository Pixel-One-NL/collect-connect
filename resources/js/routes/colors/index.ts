import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\ColorController::index
* @see app/Http/Controllers/ColorController.php:18
* @route '/kleuren'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/kleuren',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ColorController::index
* @see app/Http/Controllers/ColorController.php:18
* @route '/kleuren'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ColorController::index
* @see app/Http/Controllers/ColorController.php:18
* @route '/kleuren'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ColorController::index
* @see app/Http/Controllers/ColorController.php:18
* @route '/kleuren'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

const colors = {
    index: Object.assign(index, index),
}

export default colors