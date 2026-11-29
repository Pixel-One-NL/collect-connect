import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Users\Pages\ManageUsers::__invoke
* @see app/Filament/Resources/Users/Pages/ManageUsers.php:7
* @route '/dashboard/users'
*/
const ManageUsers = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ManageUsers.url(options),
    method: 'get',
})

ManageUsers.definition = {
    methods: ["get","head"],
    url: '/dashboard/users',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Users\Pages\ManageUsers::__invoke
* @see app/Filament/Resources/Users/Pages/ManageUsers.php:7
* @route '/dashboard/users'
*/
ManageUsers.url = (options?: RouteQueryOptions) => {
    return ManageUsers.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Users\Pages\ManageUsers::__invoke
* @see app/Filament/Resources/Users/Pages/ManageUsers.php:7
* @route '/dashboard/users'
*/
ManageUsers.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ManageUsers.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Users\Pages\ManageUsers::__invoke
* @see app/Filament/Resources/Users/Pages/ManageUsers.php:7
* @route '/dashboard/users'
*/
ManageUsers.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ManageUsers.url(options),
    method: 'head',
})

export default ManageUsers