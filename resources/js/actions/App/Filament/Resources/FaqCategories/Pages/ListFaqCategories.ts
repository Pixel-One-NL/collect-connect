import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\FaqCategories\Pages\ListFaqCategories::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/ListFaqCategories.php:7
* @route '/dashboard/faq-categories'
*/
const ListFaqCategories = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListFaqCategories.url(options),
    method: 'get',
})

ListFaqCategories.definition = {
    methods: ["get","head"],
    url: '/dashboard/faq-categories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\FaqCategories\Pages\ListFaqCategories::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/ListFaqCategories.php:7
* @route '/dashboard/faq-categories'
*/
ListFaqCategories.url = (options?: RouteQueryOptions) => {
    return ListFaqCategories.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\FaqCategories\Pages\ListFaqCategories::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/ListFaqCategories.php:7
* @route '/dashboard/faq-categories'
*/
ListFaqCategories.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListFaqCategories.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\FaqCategories\Pages\ListFaqCategories::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/ListFaqCategories.php:7
* @route '/dashboard/faq-categories'
*/
ListFaqCategories.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListFaqCategories.url(options),
    method: 'head',
})

export default ListFaqCategories