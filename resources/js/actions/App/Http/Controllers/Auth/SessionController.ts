import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Auth\SessionController::create
* @see app/Http/Controllers/Auth/SessionController.php:20
* @route '/login'
*/
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/login',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Auth\SessionController::create
* @see app/Http/Controllers/Auth/SessionController.php:20
* @route '/login'
*/
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\SessionController::create
* @see app/Http/Controllers/Auth/SessionController.php:20
* @route '/login'
*/
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\SessionController::create
* @see app/Http/Controllers/Auth/SessionController.php:20
* @route '/login'
*/
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Auth\SessionController::store
* @see app/Http/Controllers/Auth/SessionController.php:25
* @route '/login'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Auth\SessionController::store
* @see app/Http/Controllers/Auth/SessionController.php:25
* @route '/login'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\SessionController::store
* @see app/Http/Controllers/Auth/SessionController.php:25
* @route '/login'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\SessionController::registerForm
* @see app/Http/Controllers/Auth/SessionController.php:55
* @route '/register'
*/
export const registerForm = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: registerForm.url(options),
    method: 'get',
})

registerForm.definition = {
    methods: ["get","head"],
    url: '/register',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Auth\SessionController::registerForm
* @see app/Http/Controllers/Auth/SessionController.php:55
* @route '/register'
*/
registerForm.url = (options?: RouteQueryOptions) => {
    return registerForm.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\SessionController::registerForm
* @see app/Http/Controllers/Auth/SessionController.php:55
* @route '/register'
*/
registerForm.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: registerForm.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\SessionController::registerForm
* @see app/Http/Controllers/Auth/SessionController.php:55
* @route '/register'
*/
registerForm.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: registerForm.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Auth\SessionController::register
* @see app/Http/Controllers/Auth/SessionController.php:60
* @route '/register'
*/
export const register = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: register.url(options),
    method: 'post',
})

register.definition = {
    methods: ["post"],
    url: '/register',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Auth\SessionController::register
* @see app/Http/Controllers/Auth/SessionController.php:60
* @route '/register'
*/
register.url = (options?: RouteQueryOptions) => {
    return register.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\SessionController::register
* @see app/Http/Controllers/Auth/SessionController.php:60
* @route '/register'
*/
register.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: register.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\SessionController::destroy
* @see app/Http/Controllers/Auth/SessionController.php:46
* @route '/logout'
*/
export const destroy = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(options),
    method: 'post',
})

destroy.definition = {
    methods: ["post"],
    url: '/logout',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Auth\SessionController::destroy
* @see app/Http/Controllers/Auth/SessionController.php:46
* @route '/logout'
*/
destroy.url = (options?: RouteQueryOptions) => {
    return destroy.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\SessionController::destroy
* @see app/Http/Controllers/Auth/SessionController.php:46
* @route '/logout'
*/
destroy.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(options),
    method: 'post',
})

const SessionController = { create, store, registerForm, register, destroy }

export default SessionController