import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Articles\Pages\ListArticles::__invoke
* @see app/Filament/Resources/Articles/Pages/ListArticles.php:7
* @route '/dashboard/articles'
*/
const ListArticles = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListArticles.url(options),
    method: 'get',
})

ListArticles.definition = {
    methods: ["get","head"],
    url: '/dashboard/articles',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Articles\Pages\ListArticles::__invoke
* @see app/Filament/Resources/Articles/Pages/ListArticles.php:7
* @route '/dashboard/articles'
*/
ListArticles.url = (options?: RouteQueryOptions) => {
    return ListArticles.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Articles\Pages\ListArticles::__invoke
* @see app/Filament/Resources/Articles/Pages/ListArticles.php:7
* @route '/dashboard/articles'
*/
ListArticles.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListArticles.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Articles\Pages\ListArticles::__invoke
* @see app/Filament/Resources/Articles/Pages/ListArticles.php:7
* @route '/dashboard/articles'
*/
ListArticles.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListArticles.url(options),
    method: 'head',
})

export default ListArticles