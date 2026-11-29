import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\ListNewsletterSubscribers::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/ListNewsletterSubscribers.php:7
* @route '/dashboard/newsletter-subscribers'
*/
const ListNewsletterSubscribers = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListNewsletterSubscribers.url(options),
    method: 'get',
})

ListNewsletterSubscribers.definition = {
    methods: ["get","head"],
    url: '/dashboard/newsletter-subscribers',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\ListNewsletterSubscribers::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/ListNewsletterSubscribers.php:7
* @route '/dashboard/newsletter-subscribers'
*/
ListNewsletterSubscribers.url = (options?: RouteQueryOptions) => {
    return ListNewsletterSubscribers.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\ListNewsletterSubscribers::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/ListNewsletterSubscribers.php:7
* @route '/dashboard/newsletter-subscribers'
*/
ListNewsletterSubscribers.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ListNewsletterSubscribers.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\ListNewsletterSubscribers::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/ListNewsletterSubscribers.php:7
* @route '/dashboard/newsletter-subscribers'
*/
ListNewsletterSubscribers.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ListNewsletterSubscribers.url(options),
    method: 'head',
})

export default ListNewsletterSubscribers