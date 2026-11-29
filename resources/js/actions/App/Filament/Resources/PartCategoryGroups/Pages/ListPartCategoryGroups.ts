import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\ListPartCategoryGroups::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/ListPartCategoryGroups.php:7
* @route '/dashboard/part-category-groups'
*/
const ListPartCategoryGroups = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListPartCategoryGroups.url(options),
    method: 'get',
})

ListPartCategoryGroups.definition = {
    methods: ["get","head"],
    url: '/dashboard/part-category-groups',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\ListPartCategoryGroups::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/ListPartCategoryGroups.php:7
* @route '/dashboard/part-category-groups'
*/
ListPartCategoryGroups.url = (options?: RouteQueryOptions) => {
    return ListPartCategoryGroups.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\ListPartCategoryGroups::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/ListPartCategoryGroups.php:7
* @route '/dashboard/part-category-groups'
*/
ListPartCategoryGroups.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListPartCategoryGroups.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\PartCategoryGroups\Pages\ListPartCategoryGroups::__invoke
* @see app/Filament/Resources/PartCategoryGroups/Pages/ListPartCategoryGroups.php:7
* @route '/dashboard/part-category-groups'
*/
ListPartCategoryGroups.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListPartCategoryGroups.url(options),
    method: 'head',
})

export default ListPartCategoryGroups