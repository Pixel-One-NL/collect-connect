import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\NewsletterController::store
* @see app/Http/Controllers/NewsletterController.php:17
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
* @see app/Http/Controllers/NewsletterController.php:17
* @route '/nieuwsbrief'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\NewsletterController::store
* @see app/Http/Controllers/NewsletterController.php:17
* @route '/nieuwsbrief'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

const newsletter = {
    store: Object.assign(store, store),
}

export default newsletter