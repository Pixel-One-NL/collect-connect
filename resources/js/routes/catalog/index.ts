import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\CatalogController::parts
* @see app/Http/Controllers/CatalogController.php:24
* @route '/onderdelen'
*/
export const parts = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: parts.url(options),
    method: 'get',
})

parts.definition = {
    methods: ["get","head"],
    url: '/onderdelen',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CatalogController::parts
* @see app/Http/Controllers/CatalogController.php:24
* @route '/onderdelen'
*/
parts.url = (options?: RouteQueryOptions) => {
    return parts.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CatalogController::parts
* @see app/Http/Controllers/CatalogController.php:24
* @route '/onderdelen'
*/
parts.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: parts.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\CatalogController::parts
* @see app/Http/Controllers/CatalogController.php:24
* @route '/onderdelen'
*/
parts.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: parts.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\CatalogController::minifigs
* @see app/Http/Controllers/CatalogController.php:29
* @route '/minifiguren'
*/
export const minifigs = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: minifigs.url(options),
    method: 'get',
})

minifigs.definition = {
    methods: ["get","head"],
    url: '/minifiguren',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CatalogController::minifigs
* @see app/Http/Controllers/CatalogController.php:29
* @route '/minifiguren'
*/
minifigs.url = (options?: RouteQueryOptions) => {
    return minifigs.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CatalogController::minifigs
* @see app/Http/Controllers/CatalogController.php:29
* @route '/minifiguren'
*/
minifigs.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: minifigs.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\CatalogController::minifigs
* @see app/Http/Controllers/CatalogController.php:29
* @route '/minifiguren'
*/
minifigs.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: minifigs.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\CatalogController::search
* @see app/Http/Controllers/CatalogController.php:46
* @route '/zoeken'
*/
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/zoeken',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CatalogController::search
* @see app/Http/Controllers/CatalogController.php:46
* @route '/zoeken'
*/
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CatalogController::search
* @see app/Http/Controllers/CatalogController.php:46
* @route '/zoeken'
*/
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\CatalogController::search
* @see app/Http/Controllers/CatalogController.php:46
* @route '/zoeken'
*/
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\CatalogController::newMethod
* @see app/Http/Controllers/CatalogController.php:37
* @route '/nieuw'
*/
export const newMethod = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: newMethod.url(options),
    method: 'get',
})

newMethod.definition = {
    methods: ["get","head"],
    url: '/nieuw',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CatalogController::newMethod
* @see app/Http/Controllers/CatalogController.php:37
* @route '/nieuw'
*/
newMethod.url = (options?: RouteQueryOptions) => {
    return newMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CatalogController::newMethod
* @see app/Http/Controllers/CatalogController.php:37
* @route '/nieuw'
*/
newMethod.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: newMethod.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\CatalogController::newMethod
* @see app/Http/Controllers/CatalogController.php:37
* @route '/nieuw'
*/
newMethod.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: newMethod.url(options),
    method: 'head',
})

const catalog = {
    parts: Object.assign(parts, parts),
    minifigs: Object.assign(minifigs, minifigs),
    search: Object.assign(search, search),
    new: Object.assign(newMethod, newMethod),
}

export default catalog