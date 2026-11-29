import Articles from './Articles'
import Inventories from './Inventories'
import Minifigs from './Minifigs'
import Orders from './Orders'
import Pages from './Pages'
import PartCategoryGroups from './PartCategoryGroups'
import Parts from './Parts'
import StockNotifications from './StockNotifications'
import SyncRuns from './SyncRuns'
import TrendingProducts from './TrendingProducts'
import Users from './Users'

const Resources = {
    Articles: Object.assign(Articles, Articles),
    Inventories: Object.assign(Inventories, Inventories),
    Minifigs: Object.assign(Minifigs, Minifigs),
    Orders: Object.assign(Orders, Orders),
    Pages: Object.assign(Pages, Pages),
    PartCategoryGroups: Object.assign(PartCategoryGroups, PartCategoryGroups),
    Parts: Object.assign(Parts, Parts),
    StockNotifications: Object.assign(StockNotifications, StockNotifications),
    SyncRuns: Object.assign(SyncRuns, SyncRuns),
    TrendingProducts: Object.assign(TrendingProducts, TrendingProducts),
    Users: Object.assign(Users, Users),
}

export default Resources