import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
import unsubscribeAffe48 from './unsubscribe'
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

const newsletter = {
    store: Object.assign(store, store),
    unsubscribe: Object.assign(unsubscribe, unsubscribeAffe48),
}

export default newsletter