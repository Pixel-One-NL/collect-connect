import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
import simulateF8fcc6 from './simulate'
/**
* @see \App\Http\Controllers\PaymentSimulationController::simulate
* @see app/Http/Controllers/PaymentSimulationController.php:22
* @route '/checkout/betaling/{order}'
*/
export const simulate = (args: { order: string | number | { id: string | number } } | [order: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: simulate.url(args, options),
    method: 'get',
})

simulate.definition = {
    methods: ["get","head"],
    url: '/checkout/betaling/{order}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PaymentSimulationController::simulate
* @see app/Http/Controllers/PaymentSimulationController.php:22
* @route '/checkout/betaling/{order}'
*/
simulate.url = (args: { order: string | number | { id: string | number } } | [order: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { order: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { order: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            order: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        order: typeof args.order === 'object'
        ? args.order.id
        : args.order,
    }

    return simulate.definition.url
            .replace('{order}', parsedArgs.order.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PaymentSimulationController::simulate
* @see app/Http/Controllers/PaymentSimulationController.php:22
* @route '/checkout/betaling/{order}'
*/
simulate.get = (args: { order: string | number | { id: string | number } } | [order: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: simulate.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PaymentSimulationController::simulate
* @see app/Http/Controllers/PaymentSimulationController.php:22
* @route '/checkout/betaling/{order}'
*/
simulate.head = (args: { order: string | number | { id: string | number } } | [order: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: simulate.url(args, options),
    method: 'head',
})

const payment = {
    simulate: Object.assign(simulate, simulateF8fcc6),
}

export default payment