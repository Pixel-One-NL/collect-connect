import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\CreateNewsletterSubscriber::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/CreateNewsletterSubscriber.php:7
* @route '/dashboard/newsletter-subscribers/create'
*/
const CreateNewsletterSubscriber = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateNewsletterSubscriber.url(options),
    method: 'get',
})

CreateNewsletterSubscriber.definition = {
    methods: ["get","head"],
    url: '/dashboard/newsletter-subscribers/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\CreateNewsletterSubscriber::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/CreateNewsletterSubscriber.php:7
* @route '/dashboard/newsletter-subscribers/create'
*/
CreateNewsletterSubscriber.url = (options?: RouteQueryOptions) => {
    return CreateNewsletterSubscriber.definition.url + queryParams(options)
}

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\CreateNewsletterSubscriber::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/CreateNewsletterSubscriber.php:7
* @route '/dashboard/newsletter-subscribers/create'
*/
CreateNewsletterSubscriber.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: CreateNewsletterSubscriber.url(options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\CreateNewsletterSubscriber::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/CreateNewsletterSubscriber.php:7
* @route '/dashboard/newsletter-subscribers/create'
*/
CreateNewsletterSubscriber.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: CreateNewsletterSubscriber.url(options),
    method: 'head',
})

export default CreateNewsletterSubscriber