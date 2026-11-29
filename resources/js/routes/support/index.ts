import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\SupportController::index
* @see app/Http/Controllers/SupportController.php:21
* @route '/klantenservice'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/klantenservice',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SupportController::index
* @see app/Http/Controllers/SupportController.php:21
* @route '/klantenservice'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SupportController::index
* @see app/Http/Controllers/SupportController.php:21
* @route '/klantenservice'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SupportController::index
* @see app/Http/Controllers/SupportController.php:21
* @route '/klantenservice'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\SupportController::track
* @see app/Http/Controllers/SupportController.php:45
* @route '/klantenservice/bestelling-volgen'
*/
export const track = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: track.url(options),
    method: 'post',
})

track.definition = {
    methods: ["post"],
    url: '/klantenservice/bestelling-volgen',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SupportController::track
* @see app/Http/Controllers/SupportController.php:45
* @route '/klantenservice/bestelling-volgen'
*/
track.url = (options?: RouteQueryOptions) => {
    return track.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SupportController::track
* @see app/Http/Controllers/SupportController.php:45
* @route '/klantenservice/bestelling-volgen'
*/
track.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: track.url(options),
    method: 'post',
})

const support = {
    index: Object.assign(index, index),
    track: Object.assign(track, track),
}

export default support