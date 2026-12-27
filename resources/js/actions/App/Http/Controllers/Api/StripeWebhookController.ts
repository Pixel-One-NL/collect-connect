import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\StripeWebhookController::__invoke
* @see app/Http/Controllers/Api/StripeWebhookController.php:40
* @route '/api/stripe/webhook'
*/
const StripeWebhookController = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StripeWebhookController.url(options),
    method: 'post',
})

StripeWebhookController.definition = {
    methods: ["post"],
    url: '/api/stripe/webhook',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\StripeWebhookController::__invoke
* @see app/Http/Controllers/Api/StripeWebhookController.php:40
* @route '/api/stripe/webhook'
*/
StripeWebhookController.url = (options?: RouteQueryOptions) => {
    return StripeWebhookController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\StripeWebhookController::__invoke
* @see app/Http/Controllers/Api/StripeWebhookController.php:40
* @route '/api/stripe/webhook'
*/
StripeWebhookController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StripeWebhookController.url(options),
    method: 'post',
})

export default StripeWebhookController