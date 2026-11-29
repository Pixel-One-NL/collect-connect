import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Parts\Pages\EditPart::__invoke
* @see app/Filament/Resources/Parts/Pages/EditPart.php:7
* @route '/dashboard/parts/{record}/edit'
*/
const EditPart = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditPart.url(args, options),
    method: 'get',
})

EditPart.definition = {
    methods: ["get","head"],
    url: '/dashboard/parts/{record}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Parts\Pages\EditPart::__invoke
* @see app/Filament/Resources/Parts/Pages/EditPart.php:7
* @route '/dashboard/parts/{record}/edit'
*/
EditPart.url = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return EditPart.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Filament\Resources\Parts\Pages\EditPart::__invoke
* @see app/Filament/Resources/Parts/Pages/EditPart.php:7
* @route '/dashboard/parts/{record}/edit'
*/
EditPart.get = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditPart.url(args, options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Parts\Pages\EditPart::__invoke
* @see app/Filament/Resources/Parts/Pages/EditPart.php:7
* @route '/dashboard/parts/{record}/edit'
*/
EditPart.head = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: EditPart.url(args, options),
    method: 'head',
})

export default EditPart