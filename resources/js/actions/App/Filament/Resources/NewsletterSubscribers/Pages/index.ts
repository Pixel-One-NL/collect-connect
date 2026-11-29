import ListNewsletterSubscribers from './ListNewsletterSubscribers'
import CreateNewsletterSubscriber from './CreateNewsletterSubscriber'
import EditNewsletterSubscriber from './EditNewsletterSubscriber'

const Pages = {
    ListNewsletterSubscribers: Object.assign(ListNewsletterSubscribers, ListNewsletterSubscribers),
    CreateNewsletterSubscriber: Object.assign(CreateNewsletterSubscriber, CreateNewsletterSubscriber),
    EditNewsletterSubscriber: Object.assign(EditNewsletterSubscriber, EditNewsletterSubscriber),
}

export default Pages