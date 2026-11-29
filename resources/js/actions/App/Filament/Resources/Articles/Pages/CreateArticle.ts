import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Articles\Pages\CreateArticle::__invoke
* @see app/Filament/Resources/Articles/Pages/CreateArticle.php:7
* @route '/dashboard/articles/create'
*/
const CreateArticle = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateArticle.url(options),
    method: 'get',
})

CreateArticle.definition = {
    methods: ["get","head"],
    url: '/dashboard/articles/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Articles\Pages\CreateArticle::__invoke
* @see app/Filament/Resources/Articles/Pages/CreateArticle.php:7
* @route '/dashboard/articles/create'
*/
CreateArticle.url = (options?: RouteQueryOptions) => {
    return CreateArticle.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Articles\Pages\CreateArticle::__invoke
* @see app/Filament/Resources/Articles/Pages/CreateArticle.php:7
* @route '/dashboard/articles/create'
*/
CreateArticle.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateArticle.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Articles\Pages\CreateArticle::__invoke
* @see app/Filament/Resources/Articles/Pages/CreateArticle.php:7
* @route '/dashboard/articles/create'
*/
CreateArticle.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreateArticle.url(options),
    method: 'head',
})

export default CreateArticle