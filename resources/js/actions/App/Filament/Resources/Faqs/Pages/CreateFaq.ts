import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Faqs\Pages\CreateFaq::__invoke
* @see app/Filament/Resources/Faqs/Pages/CreateFaq.php:7
* @route '/dashboard/faqs/create'
*/
const CreateFaq = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateFaq.url(options),
    method: 'get',
})

CreateFaq.definition = {
    methods: ["get","head"],
    url: '/dashboard/faqs/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Faqs\Pages\CreateFaq::__invoke
* @see app/Filament/Resources/Faqs/Pages/CreateFaq.php:7
* @route '/dashboard/faqs/create'
*/
CreateFaq.url = (options?: RouteQueryOptions) => {
    return CreateFaq.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Faqs\Pages\CreateFaq::__invoke
* @see app/Filament/Resources/Faqs/Pages/CreateFaq.php:7
* @route '/dashboard/faqs/create'
*/
CreateFaq.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateFaq.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Faqs\Pages\CreateFaq::__invoke
* @see app/Filament/Resources/Faqs/Pages/CreateFaq.php:7
* @route '/dashboard/faqs/create'
*/
CreateFaq.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreateFaq.url(options),
    method: 'head',
})

export default CreateFaq