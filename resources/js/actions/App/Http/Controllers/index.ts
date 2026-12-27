import Api from './Api'
import HomeController from './HomeController'
import ContactController from './ContactController'
import SupportController from './SupportController'
import ColorController from './ColorController'
import Account from './Account'
import SitemapController from './SitemapController'
import NewsletterController from './NewsletterController'
import WithdrawalController from './WithdrawalController'
import BlogController from './BlogController'
import PageController from './PageController'
import CatalogController from './CatalogController'
import ProductController from './ProductController'
import StockNotificationController from './StockNotificationController'
import SetIndexController from './SetIndexController'
import SetController from './SetController'
import CartPageController from './CartPageController'
import CartController from './CartController'
import CheckoutController from './CheckoutController'
import PaymentSimulationController from './PaymentSimulationController'
import Auth from './Auth'

const Controllers = {
    Api: Object.assign(Api, Api),
    HomeController: Object.assign(HomeController, HomeController),
    ContactController: Object.assign(ContactController, ContactController),
    SupportController: Object.assign(SupportController, SupportController),
    ColorController: Object.assign(ColorController, ColorController),
    Account: Object.assign(Account, Account),
    SitemapController: Object.assign(SitemapController, SitemapController),
    NewsletterController: Object.assign(NewsletterController, NewsletterController),
    WithdrawalController: Object.assign(WithdrawalController, WithdrawalController),
    BlogController: Object.assign(BlogController, BlogController),
    PageController: Object.assign(PageController, PageController),
    CatalogController: Object.assign(CatalogController, CatalogController),
    ProductController: Object.assign(ProductController, ProductController),
    StockNotificationController: Object.assign(StockNotificationController, StockNotificationController),
    SetIndexController: Object.assign(SetIndexController, SetIndexController),
    SetController: Object.assign(SetController, SetController),
    CartPageController: Object.assign(CartPageController, CartPageController),
    CartController: Object.assign(CartController, CartController),
    CheckoutController: Object.assign(CheckoutController, CheckoutController),
    PaymentSimulationController: Object.assign(PaymentSimulationController, PaymentSimulationController),
    Auth: Object.assign(Auth, Auth),
}

export default Controllers