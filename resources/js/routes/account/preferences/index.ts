import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Account\PreferenceController::update
* @see app/Http/Controllers/Account/PreferenceController.php:18
* @route '/account/preferences'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/account/preferences',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Account\PreferenceController::update
* @see app/Http/Controllers/Account/PreferenceController.php:18
* @route '/account/preferences'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Account\PreferenceController::update
* @see app/Http/Controllers/Account/PreferenceController.php:18
* @route '/account/preferences'
*/
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

const preferences = {
    update: Object.assign(update, update),
}

export default preferences