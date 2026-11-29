import articles from './articles'
import inventories from './inventories'
import minifigs from './minifigs'
import orders from './orders'
import pages from './pages'
import partCategoryGroups from './part-category-groups'
import parts from './parts'
import stockNotifications from './stock-notifications'
import syncRuns from './sync-runs'
import trendingProducts from './trending-products'
import users from './users'

const resources = {
    articles: Object.assign(articles, articles),
    inventories: Object.assign(inventories, inventories),
    minifigs: Object.assign(minifigs, minifigs),
    orders: Object.assign(orders, orders),
    pages: Object.assign(pages, pages),
    partCategoryGroups: Object.assign(partCategoryGroups, partCategoryGroups),
    parts: Object.assign(parts, parts),
    stockNotifications: Object.assign(stockNotifications, stockNotifications),
    syncRuns: Object.assign(syncRuns, syncRuns),
    trendingProducts: Object.assign(trendingProducts, trendingProducts),
    users: Object.assign(users, users),
}

export default resources