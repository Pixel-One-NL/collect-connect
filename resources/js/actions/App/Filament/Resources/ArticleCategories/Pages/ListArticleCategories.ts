import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\ArticleCategories\Pages\ListArticleCategories::__invoke
* @see app/Filament/Resources/ArticleCategories/Pages/ListArticleCategories.php:7
* @route '/dashboard/article-categories'
*/
const ListArticleCategories = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListArticleCategories.url(options),
    method: 'get',
})

ListArticleCategories.definition = {
    methods: ["get","head"],
    url: '/dashboard/article-categories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\ArticleCategories\Pages\ListArticleCategories::__invoke
* @see app/Filament/Resources/ArticleCategories/Pages/ListArticleCategories.php:7
* @route '/dashboard/article-categories'
*/
ListArticleCategories.url = (options?: RouteQueryOptions) => {
    return ListArticleCategories.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\ArticleCategories\Pages\ListArticleCategories::__invoke
* @see app/Filament/Resources/ArticleCategories/Pages/ListArticleCategories.php:7
* @route '/dashboard/article-categories'
*/
ListArticleCategories.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListArticleCategories.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\ArticleCategories\Pages\ListArticleCategories::__invoke
* @see app/Filament/Resources/ArticleCategories/Pages/ListArticleCategories.php:7
* @route '/dashboard/article-categories'
*/
ListArticleCategories.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListArticleCategories.url(options),
    method: 'head',
})

export default ListArticleCategories