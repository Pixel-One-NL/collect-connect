import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Account\OverviewController::__invoke
* @see app/Http/Controllers/Account/OverviewController.php:20
* @route '/account'
*/
const OverviewController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: OverviewController.url(options),
    method: 'get',
})

OverviewController.definition = {
    methods: ["get","head"],
    url: '/account',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Account\OverviewController::__invoke
* @see app/Http/Controllers/Account/OverviewController.php:20
* @route '/account'
*/
OverviewController.url = (options?: RouteQueryOptions) => {
    return OverviewController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\OverviewController::__invoke
* @see app/Http/Controllers/Account/OverviewController.php:20
* @route '/account'
*/
OverviewController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: OverviewController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Account\OverviewController::__invoke
* @see app/Http/Controllers/Account/OverviewController.php:20
* @route '/account'
*/
OverviewController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: OverviewController.url(options),
    method: 'head',
})

export default OverviewController