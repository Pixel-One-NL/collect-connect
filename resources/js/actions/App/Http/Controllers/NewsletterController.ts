import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\NewsletterController::store
* @see app/Http/Controllers/NewsletterController.php:23
* @route '/nieuwsbrief'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/nieuwsbrief',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\NewsletterController::store
* @see app/Http/Controllers/NewsletterController.php:23
* @route '/nieuwsbrief'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\NewsletterController::store
* @see app/Http/Controllers/NewsletterController.php:23
* @route '/nieuwsbrief'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\NewsletterController::unsubscribe
* @see app/Http/Controllers/NewsletterController.php:42
* @route '/nieuwsbrief/afmelden'
*/
export const unsubscribe = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unsubscribe.url(options),
    method: 'get',
})

unsubscribe.definition = {
    methods: ["get","head"],
    url: '/nieuwsbrief/afmelden',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\NewsletterController::unsubscribe
* @see app/Http/Controllers/NewsletterController.php:42
* @route '/nieuwsbrief/afmelden'
*/
unsubscribe.url = (options?: RouteQueryOptions) => {
    return unsubscribe.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\NewsletterController::unsubscribe
* @see app/Http/Controllers/NewsletterController.php:42
* @route '/nieuwsbrief/afmelden'
*/
unsubscribe.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unsubscribe.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\NewsletterController::unsubscribe
* @see app/Http/Controllers/NewsletterController.php:42
* @route '/nieuwsbrief/afmelden'
*/
unsubscribe.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: unsubscribe.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\NewsletterController::requestUnsubscribe
* @see app/Http/Controllers/NewsletterController.php:50
* @route '/nieuwsbrief/afmelden'
*/
export const requestUnsubscribe = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestUnsubscribe.url(options),
    method: 'post',
})

requestUnsubscribe.definition = {
    methods: ["post"],
    url: '/nieuwsbrief/afmelden',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\NewsletterController::requestUnsubscribe
* @see app/Http/Controllers/NewsletterController.php:50
* @route '/nieuwsbrief/afmelden'
*/
requestUnsubscribe.url = (options?: RouteQueryOptions) => {
    return requestUnsubscribe.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\NewsletterController::requestUnsubscribe
* @see app/Http/Controllers/NewsletterController.php:50
* @route '/nieuwsbrief/afmelden'
*/
requestUnsubscribe.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestUnsubscribe.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\NewsletterController::confirmUnsubscribe
* @see app/Http/Controllers/NewsletterController.php:69
* @route '/nieuwsbrief/afmelden/{subscriber}'
*/
export const confirmUnsubscribe = (args: { subscriber: number | { id: number } } | [subscriber: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: confirmUnsubscribe.url(args, options),
    method: 'get',
})

confirmUnsubscribe.definition = {
    methods: ["get","head"],
    url: '/nieuwsbrief/afmelden/{subscriber}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\NewsletterController::confirmUnsubscribe
* @see app/Http/Controllers/NewsletterController.php:69
* @route '/nieuwsbrief/afmelden/{subscriber}'
*/
confirmUnsubscribe.url = (args: { subscriber: number | { id: number } } | [subscriber: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { subscriber: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { subscriber: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            subscriber: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        subscriber: typeof args.subscriber === 'object'
        ? args.subscriber.id
        : args.subscriber,
    }

    return confirmUnsubscribe.definition.url
            .replace('{subscriber}', parsedArgs.subscriber.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\NewsletterController::confirmUnsubscribe
* @see app/Http/Controllers/NewsletterController.php:69
* @route '/nieuwsbrief/afmelden/{subscriber}'
*/
confirmUnsubscribe.get = (args: { subscriber: number | { id: number } } | [subscriber: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: confirmUnsubscribe.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\NewsletterController::confirmUnsubscribe
* @see app/Http/Controllers/NewsletterController.php:69
* @route '/nieuwsbrief/afmelden/{subscriber}'
*/
confirmUnsubscribe.head = (args: { subscriber: number | { id: number } } | [subscriber: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: confirmUnsubscribe.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\NewsletterController::destroy
* @see app/Http/Controllers/NewsletterController.php:78
* @route '/nieuwsbrief/afmelden/{subscriber}'
*/
export const destroy = (args: { subscriber: number | { id: number } } | [subscriber: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(args, options),
    method: 'post',
})

destroy.definition = {
    methods: ["post"],
    url: '/nieuwsbrief/afmelden/{subscriber}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\NewsletterController::destroy
* @see app/Http/Controllers/NewsletterController.php:78
* @route '/nieuwsbrief/afmelden/{subscriber}'
*/
destroy.url = (args: { subscriber: number | { id: number } } | [subscriber: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { subscriber: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { subscriber: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            subscriber: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        subscriber: typeof args.subscriber === 'object'
        ? args.subscriber.id
        : args.subscriber,
    }

    return destroy.definition.url
            .replace('{subscriber}', parsedArgs.subscriber.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\NewsletterController::destroy
* @see app/Http/Controllers/NewsletterController.php:78
* @route '/nieuwsbrief/afmelden/{subscriber}'
*/
destroy.post = (args: { subscriber: number | { id: number } } | [subscriber: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(args, options),
    method: 'post',
})

const NewsletterController = { store, unsubscribe, requestUnsubscribe, confirmUnsubscribe, destroy }

export default NewsletterController