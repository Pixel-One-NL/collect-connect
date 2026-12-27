import SearchController from './SearchController'
import StripeWebhookController from './StripeWebhookController'

const Api = {
    SearchController: Object.assign(SearchController, SearchController),
    StripeWebhookController: Object.assign(StripeWebhookController, StripeWebhookController),
}

export default Api