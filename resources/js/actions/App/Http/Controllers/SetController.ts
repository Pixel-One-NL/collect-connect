import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SetController::show
* @see app/Http/Controllers/SetController.php:23
* @route '/sets/{set}'
*/
export const show = (args: { set: number | { id: number } } | [set: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/sets/{set}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SetController::show
* @see app/Http/Controllers/SetController.php:23
* @route '/sets/{set}'
*/
show.url = (args: { set: number | { id: number } } | [set: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { set: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { set: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            set: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        set: typeof args.set === 'object'
        ? args.set.id
        : args.set,
    }

    return show.definition.url
            .replace('{set}', parsedArgs.set.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SetController::show
* @see app/Http/Controllers/SetController.php:23
* @route '/sets/{set}'
*/
show.get = (args: { set: number | { id: number } } | [set: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SetController::show
* @see app/Http/Controllers/SetController.php:23
* @route '/sets/{set}'
*/
show.head = (args: { set: number | { id: number } } | [set: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

const SetController = { show }

export default SetController