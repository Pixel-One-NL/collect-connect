import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\EditNewsletterSubscriber::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/EditNewsletterSubscriber.php:7
* @route '/dashboard/newsletter-subscribers/{record}/edit'
*/
const EditNewsletterSubscriber = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditNewsletterSubscriber.url(args, options),
    method: 'get',
})

EditNewsletterSubscriber.definition = {
    methods: ["get","head"],
    url: '/dashboard/newsletter-subscribers/{record}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\EditNewsletterSubscriber::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/EditNewsletterSubscriber.php:7
* @route '/dashboard/newsletter-subscribers/{record}/edit'
*/
EditNewsletterSubscriber.url = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { record: args }
    }

    if (Array.isArray(args)) {
        args = {
            record: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        record: args.record,
    }

    return EditNewsletterSubscriber.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\EditNewsletterSubscriber::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/EditNewsletterSubscriber.php:7
* @route '/dashboard/newsletter-subscribers/{record}/edit'
*/
EditNewsletterSubscriber.get = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: EditNewsletterSubscriber.url(args, options),
    method: 'get',
})

/**
* @see \App\Filament\Resources\NewsletterSubscribers\Pages\EditNewsletterSubscriber::__invoke
* @see app/Filament/Resources/NewsletterSubscribers/Pages/EditNewsletterSubscriber.php:7
* @route '/dashboard/newsletter-subscribers/{record}/edit'
*/
EditNewsletterSubscriber.head = (args: { record: string | number } | [record: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: EditNewsletterSubscriber.url(args, options),
    method: 'head',
})

export default EditNewsletterSubscriber