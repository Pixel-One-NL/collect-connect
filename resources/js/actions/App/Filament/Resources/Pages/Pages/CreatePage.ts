import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Pages\Pages\CreatePage::__invoke
* @see app/Filament/Resources/Pages/Pages/CreatePage.php:7
* @route '/dashboard/pages/create'
*/
const CreatePage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreatePage.url(options),
    method: 'get',
})

CreatePage.definition = {
    methods: ["get","head"],
    url: '/dashboard/pages/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Pages\Pages\CreatePage::__invoke
* @see app/Filament/Resources/Pages/Pages/CreatePage.php:7
* @route '/dashboard/pages/create'
*/
CreatePage.url = (options?: RouteQueryOptions) => {
    return CreatePage.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Pages\Pages\CreatePage::__invoke
* @see app/Filament/Resources/Pages/Pages/CreatePage.php:7
* @route '/dashboard/pages/create'
*/
CreatePage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreatePage.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Pages\Pages\CreatePage::__invoke
* @see app/Filament/Resources/Pages/Pages/CreatePage.php:7
* @route '/dashboard/pages/create'
*/
CreatePage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreatePage.url(options),
    method: 'head',
})

export default CreatePage