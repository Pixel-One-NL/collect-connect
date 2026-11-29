import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Account\ProfileController::edit
* @see app/Http/Controllers/Account/ProfileController.php:17
* @route '/account/profile'
*/
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/account/profile',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Account\ProfileController::edit
* @see app/Http/Controllers/Account/ProfileController.php:17
* @route '/account/profile'
*/
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\ProfileController::edit
* @see app/Http/Controllers/Account/ProfileController.php:17
* @route '/account/profile'
*/
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Account\ProfileController::edit
* @see app/Http/Controllers/Account/ProfileController.php:17
* @route '/account/profile'
*/
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Account\ProfileController::update
* @see app/Http/Controllers/Account/ProfileController.php:22
* @route '/account/profile'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/account/profile',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Account\ProfileController::update
* @see app/Http/Controllers/Account/ProfileController.php:22
* @route '/account/profile'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\ProfileController::update
* @see app/Http/Controllers/Account/ProfileController.php:22
* @route '/account/profile'
*/
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Account\ProfileController::password
* @see app/Http/Controllers/Account/ProfileController.php:34
* @route '/account/password'
*/
export const password = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: password.url(options),
    method: 'put',
})

password.definition = {
    methods: ["put"],
    url: '/account/password',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Account\ProfileController::password
* @see app/Http/Controllers/Account/ProfileController.php:34
* @route '/account/password'
*/
password.url = (options?: RouteQueryOptions) => {
    return password.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\ProfileController::password
* @see app/Http/Controllers/Account/ProfileController.php:34
* @route '/account/password'
*/
password.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: password.url(options),
    method: 'put',
})

const ProfileController = { edit, update, password }

export default ProfileController