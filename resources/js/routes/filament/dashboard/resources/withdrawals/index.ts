import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals::__invoke
* @see app/Filament/Resources/Withdrawals/Pages/ManageWithdrawals.php:7
* @route '/dashboard/withdrawals'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/withdrawals',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals::__invoke
* @see app/Filament/Resources/Withdrawals/Pages/ManageWithdrawals.php:7
* @route '/dashboard/withdrawals'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals::__invoke
* @see app/Filament/Resources/Withdrawals/Pages/ManageWithdrawals.php:7
* @route '/dashboard/withdrawals'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals::__invoke
* @see app/Filament/Resources/Withdrawals/Pages/ManageWithdrawals.php:7
* @route '/dashboard/withdrawals'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

const withdrawals = {
    index: Object.assign(index, index),
}

export default withdrawals