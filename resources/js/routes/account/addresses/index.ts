import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Account\AddressController::index
* @see app/Http/Controllers/Account/AddressController.php:21
* @route '/account/addresses'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/account/addresses',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Account\AddressController::index
* @see app/Http/Controllers/Account/AddressController.php:21
* @route '/account/addresses'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\AddressController::index
* @see app/Http/Controllers/Account/AddressController.php:21
* @route '/account/addresses'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Account\AddressController::index
* @see app/Http/Controllers/Account/AddressController.php:21
* @route '/account/addresses'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Account\AddressController::store
* @see app/Http/Controllers/Account/AddressController.php:29
* @route '/account/addresses'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/account/addresses',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Account\AddressController::store
* @see app/Http/Controllers/Account/AddressController.php:29
* @route '/account/addresses'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\AddressController::store
* @see app/Http/Controllers/Account/AddressController.php:29
* @route '/account/addresses'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Account\AddressController::update
* @see app/Http/Controllers/Account/AddressController.php:48
* @route '/account/addresses/{address}'
*/
export const update = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/account/addresses/{address}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Account\AddressController::update
* @see app/Http/Controllers/Account/AddressController.php:48
* @route '/account/addresses/{address}'
*/
update.url = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { address: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { address: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            address: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        address: typeof args.address === 'object'
        ? args.address.id
        : args.address,
    }

    return update.definition.url
            .replace('{address}', parsedArgs.address.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\AddressController::update
* @see app/Http/Controllers/Account/AddressController.php:48
* @route '/account/addresses/{address}'
*/
update.patch = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Account\AddressController::destroy
* @see app/Http/Controllers/Account/AddressController.php:65
* @route '/account/addresses/{address}'
*/
export const destroy = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/account/addresses/{address}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Account\AddressController::destroy
* @see app/Http/Controllers/Account/AddressController.php:65
* @route '/account/addresses/{address}'
*/
destroy.url = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { address: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { address: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            address: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        address: typeof args.address === 'object'
        ? args.address.id
        : args.address,
    }

    return destroy.definition.url
            .replace('{address}', parsedArgs.address.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\AddressController::destroy
* @see app/Http/Controllers/Account/AddressController.php:65
* @route '/account/addresses/{address}'
*/
destroy.delete = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Account\AddressController::defaultMethod
* @see app/Http/Controllers/Account/AddressController.php:79
* @route '/account/addresses/{address}/default'
*/
export const defaultMethod = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: defaultMethod.url(args, options),
    method: 'patch',
})

defaultMethod.definition = {
    methods: ["patch"],
    url: '/account/addresses/{address}/default',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Account\AddressController::defaultMethod
* @see app/Http/Controllers/Account/AddressController.php:79
* @route '/account/addresses/{address}/default'
*/
defaultMethod.url = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { address: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { address: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            address: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        address: typeof args.address === 'object'
        ? args.address.id
        : args.address,
    }

    return defaultMethod.definition.url
            .replace('{address}', parsedArgs.address.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\AddressController::defaultMethod
* @see app/Http/Controllers/Account/AddressController.php:79
* @route '/account/addresses/{address}/default'
*/
defaultMethod.patch = (args: { address: string | number | { id: string | number } } | [address: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: defaultMethod.url(args, options),
    method: 'patch',
})

const addresses = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
    default: Object.assign(defaultMethod, defaultMethod),
}

export default addresses