import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Parts\Pages\ListParts::__invoke
* @see app/Filament/Resources/Parts/Pages/ListParts.php:7
* @route '/dashboard/parts'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/parts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Parts\Pages\ListParts::__invoke
* @see app/Filament/Resources/Parts/Pages/ListParts.php:7
* @route '/dashboard/parts'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Parts\Pages\ListParts::__invoke
* @see app/Filament/Resources/Parts/Pages/ListParts.php:7
* @route '/dashboard/parts'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Parts\Pages\ListParts::__invoke
* @see app/Filament/Resources/Parts/Pages/ListParts.php:7
* @route '/dashboard/parts'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Filament\Resources\Parts\Pages\EditPart::__invoke
* @see app/Filament/Resources/Parts/Pages/EditPart.php:7
* @route '/dashboard/parts/{record}/edit'
*/
export const edit = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/dashboard/parts/{record}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Parts\Pages\EditPart::__invoke
* @see app/Filament/Resources/Parts/Pages/EditPart.php:7
* @route '/dashboard/parts/{record}/edit'
*/
edit.url = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return edit.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Filament\Resources\Parts\Pages\EditPart::__invoke
* @see app/Filament/Resources/Parts/Pages/EditPart.php:7
* @route '/dashboard/parts/{record}/edit'
*/
edit.get = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Parts\Pages\EditPart::__invoke
* @see app/Filament/Resources/Parts/Pages/EditPart.php:7
* @route '/dashboard/parts/{record}/edit'
*/
edit.head = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

const parts = {
    index: Object.assign(index, index),
    edit: Object.assign(edit, edit),
}

export default parts