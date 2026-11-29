import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Users\Pages\ManageUsers::__invoke
* @see app/Filament/Resources/Users/Pages/ManageUsers.php:7
* @route '/dashboard/users'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/users',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Users\Pages\ManageUsers::__invoke
* @see app/Filament/Resources/Users/Pages/ManageUsers.php:7
* @route '/dashboard/users'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Users\Pages\ManageUsers::__invoke
* @see app/Filament/Resources/Users/Pages/ManageUsers.php:7
* @route '/dashboard/users'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Users\Pages\ManageUsers::__invoke
* @see app/Filament/Resources/Users/Pages/ManageUsers.php:7
* @route '/dashboard/users'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

const users = {
    index: Object.assign(index, index),
}

export default users