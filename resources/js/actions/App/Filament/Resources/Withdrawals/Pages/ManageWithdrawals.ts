import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals::__invoke
* @see app/Filament/Resources/Withdrawals/Pages/ManageWithdrawals.php:7
* @route '/dashboard/withdrawals'
*/
const ManageWithdrawals = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ManageWithdrawals.url(options),
    method: 'get',
})

ManageWithdrawals.definition = {
    methods: ["get","head"],
    url: '/dashboard/withdrawals',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals::__invoke
* @see app/Filament/Resources/Withdrawals/Pages/ManageWithdrawals.php:7
* @route '/dashboard/withdrawals'
*/
ManageWithdrawals.url = (options?: RouteQueryOptions) => {
    return ManageWithdrawals.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals::__invoke
* @see app/Filament/Resources/Withdrawals/Pages/ManageWithdrawals.php:7
* @route '/dashboard/withdrawals'
*/
ManageWithdrawals.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ManageWithdrawals.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals::__invoke
* @see app/Filament/Resources/Withdrawals/Pages/ManageWithdrawals.php:7
* @route '/dashboard/withdrawals'
*/
ManageWithdrawals.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ManageWithdrawals.url(options),
    method: 'head',
})

export default ManageWithdrawals