import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\CreatePartCategoryGroup::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/CreatePartCategoryGroup.php:7
* @route '/dashboard/part-category-groups/create'
*/
const CreatePartCategoryGroup = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreatePartCategoryGroup.url(options),
    method: 'get',
})

CreatePartCategoryGroup.definition = {
    methods: ["get","head"],
    url: '/dashboard/part-category-groups/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\CreatePartCategoryGroup::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/CreatePartCategoryGroup.php:7
* @route '/dashboard/part-category-groups/create'
*/
CreatePartCategoryGroup.url = (options?: RouteQueryOptions) => {
    return CreatePartCategoryGroup.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\CreatePartCategoryGroup::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/CreatePartCategoryGroup.php:7
* @route '/dashboard/part-category-groups/create'
*/
CreatePartCategoryGroup.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreatePartCategoryGroup.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\CreatePartCategoryGroup::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/CreatePartCategoryGroup.php:7
* @route '/dashboard/part-category-groups/create'
*/
CreatePartCategoryGroup.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreatePartCategoryGroup.url(options),
    method: 'head',
})

export default CreatePartCategoryGroup