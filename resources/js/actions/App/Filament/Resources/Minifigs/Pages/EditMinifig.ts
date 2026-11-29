import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Minifigs\Pages\EditMinifig::__invoke
* @see app/Filament/Resources/Minifigs/Pages/EditMinifig.php:7
* @route '/dashboard/minifigs/{record}/edit'
*/
const EditMinifig = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditMinifig.url(args, options),
    method: 'get',
})

EditMinifig.definition = {
    methods: ["get","head"],
    url: '/dashboard/minifigs/{record}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Minifigs\Pages\EditMinifig::__invoke
* @see app/Filament/Resources/Minifigs/Pages/EditMinifig.php:7
* @route '/dashboard/minifigs/{record}/edit'
*/
EditMinifig.url = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { record: args }
    }

    if (Array.isArray(args)) {
        args = {
            record: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        record: args.record,
    }

    return EditMinifig.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Filament\Resources\Minifigs\Pages\EditMinifig::__invoke
* @see app/Filament/Resources/Minifigs/Pages/EditMinifig.php:7
* @route '/dashboard/minifigs/{record}/edit'
*/
EditMinifig.get = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditMinifig.url(args, options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Minifigs\Pages\EditMinifig::__invoke
* @see app/Filament/Resources/Minifigs/Pages/EditMinifig.php:7
* @route '/dashboard/minifigs/{record}/edit'
*/
EditMinifig.head = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: EditMinifig.url(args, options),
    method: 'head',
})

export default EditMinifig