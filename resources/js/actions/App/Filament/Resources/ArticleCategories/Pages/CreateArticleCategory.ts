import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\ArticleCategories\Pages\CreateArticleCategory::__invoke
* @see app/Filament/Resources/ArticleCategories/Pages/CreateArticleCategory.php:7
* @route '/dashboard/article-categories/create'
*/
const CreateArticleCategory = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateArticleCategory.url(options),
    method: 'get',
})

CreateArticleCategory.definition = {
    methods: ["get","head"],
    url: '/dashboard/article-categories/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\ArticleCategories\Pages\CreateArticleCategory::__invoke
* @see app/Filament/Resources/ArticleCategories/Pages/CreateArticleCategory.php:7
* @route '/dashboard/article-categories/create'
*/
CreateArticleCategory.url = (options?: RouteQueryOptions) => {
    return CreateArticleCategory.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\ArticleCategories\Pages\CreateArticleCategory::__invoke
* @see app/Filament/Resources/ArticleCategories/Pages/CreateArticleCategory.php:7
* @route '/dashboard/article-categories/create'
*/
CreateArticleCategory.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateArticleCategory.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\ArticleCategories\Pages\CreateArticleCategory::__invoke
* @see app/Filament/Resources/ArticleCategories/Pages/CreateArticleCategory.php:7
* @route '/dashboard/article-categories/create'
*/
CreateArticleCategory.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreateArticleCategory.url(options),
    method: 'head',
})

export default CreateArticleCategory