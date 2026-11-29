import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\FaqCategories\Pages\CreateFaqCategory::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/CreateFaqCategory.php:7
* @route '/dashboard/faq-categories/create'
*/
const CreateFaqCategory = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateFaqCategory.url(options),
    method: 'get',
})

CreateFaqCategory.definition = {
    methods: ["get","head"],
    url: '/dashboard/faq-categories/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\FaqCategories\Pages\CreateFaqCategory::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/CreateFaqCategory.php:7
* @route '/dashboard/faq-categories/create'
*/
CreateFaqCategory.url = (options?: RouteQueryOptions) => {
    return CreateFaqCategory.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\FaqCategories\Pages\CreateFaqCategory::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/CreateFaqCategory.php:7
* @route '/dashboard/faq-categories/create'
*/
CreateFaqCategory.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateFaqCategory.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\FaqCategories\Pages\CreateFaqCategory::__invoke
* @see app/Filament/Resources/FaqCategories/Pages/CreateFaqCategory.php:7
* @route '/dashboard/faq-categories/create'
*/
CreateFaqCategory.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreateFaqCategory.url(options),
    method: 'head',
})

export default CreateFaqCategory