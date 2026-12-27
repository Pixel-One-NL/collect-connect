import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\StripeWebhookController::__invoke
* @see app/Http/Controllers/Api/StripeWebhookController.php:13
* @route '/api/stripe/webhook'
*/
export const webhook = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: webhook.url(options),
    method: 'post',
})

webhook.definition = {
    methods: ["post"],
    url: '/api/stripe/webhook',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\StripeWebhookController::__invoke
* @see app/Http/Controllers/Api/StripeWebhookController.php:13
* @route '/api/stripe/webhook'
*/
webhook.url = (options?: RouteQueryOptions) => {
    return webhook.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\StripeWebhookController::__invoke
* @see app/Http/Controllers/Api/StripeWebhookController.php:13
* @route '/api/stripe/webhook'
*/
webhook.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: webhook.url(options),
    method: 'post',
})

const stripe = {
    webhook: Object.assign(webhook, webhook),
}

export default stripe