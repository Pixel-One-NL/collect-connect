import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SetIndexController::__invoke
* @see app/Http/Controllers/SetIndexController.php:14
* @route '/sets'
*/
const SetIndexController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: SetIndexController.url(options),
    method: 'get',
})

SetIndexController.definition = {
    methods: ["get","head"],
    url: '/sets',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SetIndexController::__invoke
* @see app/Http/Controllers/SetIndexController.php:14
* @route '/sets'
*/
SetIndexController.url = (options?: RouteQueryOptions) => {
    return SetIndexController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SetIndexController::__invoke
* @see app/Http/Controllers/SetIndexController.php:14
* @route '/sets'
*/
SetIndexController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: SetIndexController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SetIndexController::__invoke
* @see app/Http/Controllers/SetIndexController.php:14
* @route '/sets'
*/
SetIndexController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: SetIndexController.url(options),
    method: 'head',
})

export default SetIndexController