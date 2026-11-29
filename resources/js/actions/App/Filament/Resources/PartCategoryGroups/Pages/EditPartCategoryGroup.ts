import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\EditPartCategoryGroup::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/EditPartCategoryGroup.php:7
* @route '/dashboard/part-category-groups/{record}/edit'
*/
const EditPartCategoryGroup = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditPartCategoryGroup.url(args, options),
    method: 'get',
})

EditPartCategoryGroup.definition = {
    methods: ["get","head"],
    url: '/dashboard/part-category-groups/{record}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\EditPartCategoryGroup::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/EditPartCategoryGroup.php:7
* @route '/dashboard/part-category-groups/{record}/edit'
*/
EditPartCategoryGroup.url = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return EditPartCategoryGroup.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\EditPartCategoryGroup::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/EditPartCategoryGroup.php:7
* @route '/dashboard/part-category-groups/{record}/edit'
*/
EditPartCategoryGroup.get = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditPartCategoryGroup.url(args, options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\EditPartCategoryGroup::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/EditPartCategoryGroup.php:7
* @route '/dashboard/part-category-groups/{record}/edit'
*/
EditPartCategoryGroup.head = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: EditPartCategoryGroup.url(args, options),
    method: 'head',
})

export default EditPartCategoryGroup