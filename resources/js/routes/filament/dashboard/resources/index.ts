import articleCategories from './article-categories'
import articles from './articles'
import faqCategories from './faq-categories'
import faqs from './faqs'
import inventories from './inventories'
import minifigs from './minifigs'
import newsletterSubscribers from './newsletter-subscribers'
import orders from './orders'
import pages from './pages'
import partCategoryGroups from './part-category-groups'
import parts from './parts'
import shippingMethods from './shipping-methods'
import stockNotifications from './stock-notifications'
import syncRuns from './sync-runs'
import trendingProducts from './trending-products'
import users from './users'
import withdrawals from './withdrawals'

const resources = {
    articleCategories: Object.assign(articleCategories, articleCategories),
    articles: Object.assign(articles, articles),
    faqCategories: Object.assign(faqCategories, faqCategories),
    faqs: Object.assign(faqs, faqs),
    inventories: Object.assign(inventories, inventories),
    minifigs: Object.assign(minifigs, minifigs),
    newsletterSubscribers: Object.assign(newsletterSubscribers, newsletterSubscribers),
    orders: Object.assign(orders, orders),
    pages: Object.assign(pages, pages),
    partCategoryGroups: Object.assign(partCategoryGroups, partCategoryGroups),
    parts: Object.assign(parts, parts),
    shippingMethods: Object.assign(shippingMethods, shippingMethods),
    stockNotifications: Object.assign(stockNotifications, stockNotifications),
    syncRuns: Object.assign(syncRuns, syncRuns),
    trendingProducts: Object.assign(trendingProducts, trendingProducts),
    users: Object.assign(users, users),
    withdrawals: Object.assign(withdrawals, withdrawals),
}

export default resources