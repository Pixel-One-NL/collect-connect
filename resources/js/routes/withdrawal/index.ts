import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\WithdrawalController::create
* @see app/Http/Controllers/WithdrawalController.php:13
* @route '/herroepen'
*/
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/herroepen',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\WithdrawalController::create
* @see app/Http/Controllers/WithdrawalController.php:13
* @route '/herroepen'
*/
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\WithdrawalController::create
* @see app/Http/Controllers/WithdrawalController.php:13
* @route '/herroepen'
*/
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\WithdrawalController::create
* @see app/Http/Controllers/WithdrawalController.php:13
* @route '/herroepen'
*/
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\WithdrawalController::store
* @see app/Http/Controllers/WithdrawalController.php:18
* @route '/herroepen'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/herroepen',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\WithdrawalController::store
* @see app/Http/Controllers/WithdrawalController.php:18
* @route '/herroepen'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\WithdrawalController::store
* @see app/Http/Controllers/WithdrawalController.php:18
* @route '/herroepen'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

const withdrawal = {
    create: Object.assign(create, create),
    store: Object.assign(store, store),
}

export default withdrawal