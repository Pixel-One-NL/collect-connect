import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\Faqs\Pages\ListFaqs::__invoke
* @see app/Filament/Resources/Faqs/Pages/ListFaqs.php:7
* @route '/dashboard/faqs'
*/
const ListFaqs = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListFaqs.url(options),
    method: 'get',
})

ListFaqs.definition = {
    methods: ["get","head"],
    url: '/dashboard/faqs',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\Faqs\Pages\ListFaqs::__invoke
* @see app/Filament/Resources/Faqs/Pages/ListFaqs.php:7
* @route '/dashboard/faqs'
*/
ListFaqs.url = (options?: RouteQueryOptions) => {
    return ListFaqs.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\Faqs\Pages\ListFaqs::__invoke
* @see app/Filament/Resources/Faqs/Pages/ListFaqs.php:7
* @route '/dashboard/faqs'
*/
ListFaqs.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListFaqs.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\Faqs\Pages\ListFaqs::__invoke
* @see app/Filament/Resources/Faqs/Pages/ListFaqs.php:7
* @route '/dashboard/faqs'
*/
ListFaqs.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListFaqs.url(options),
    method: 'head',
})

export default ListFaqs