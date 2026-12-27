import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\CheckoutController::account
* @see app/Http/Controllers/CheckoutController.php:156
* @route '/checkout/bevestiging/{order}/account'
*/
export const account = (args: { order: number | { id: number } } | [order: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: account.url(args, options),
    method: 'post',
})

account.definition = {
    methods: ["post"],
    url: '/checkout/bevestiging/{order}/account',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::account
* @see app/Http/Controllers/CheckoutController.php:156
* @route '/checkout/bevestiging/{order}/account'
*/
account.url = (args: { order: number | { id: number } } | [order: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return account.definition.url
            .replace('{order}', parsedArgs.order.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::account
* @see app/Http/Controllers/CheckoutController.php:156
* @route '/checkout/bevestiging/{order}/account'
*/
account.post = (args: { order: number | { id: number } } | [order: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: account.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::pay
* @see app/Http/Controllers/CheckoutController.php:178
* @route '/checkout/bevestiging/{order}/betalen'
*/
export const pay = (args: { order: number | { id: number } } | [order: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(args, options),
    method: 'post',
})

pay.definition = {
    methods: ["post"],
    url: '/checkout/bevestiging/{order}/betalen',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::pay
* @see app/Http/Controllers/CheckoutController.php:178
* @route '/checkout/bevestiging/{order}/betalen'
*/
pay.url = (args: { order: number | { id: number } } | [order: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return pay.definition.url
            .replace('{order}', parsedArgs.order.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::pay
* @see app/Http/Controllers/CheckoutController.php:178
* @route '/checkout/bevestiging/{order}/betalen'
*/
pay.post = (args: { order: number | { id: number } } | [order: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(args, options),
    method: 'post',
})

const confirmation = {
    account: Object.assign(account, account),
    pay: Object.assign(pay, pay),
}

export default confirmation