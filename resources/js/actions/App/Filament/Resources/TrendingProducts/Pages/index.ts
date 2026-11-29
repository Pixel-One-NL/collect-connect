import ListTrendingProducts from './ListTrendingProducts'
import CreateTrendingProduct from './CreateTrendingProduct'
import EditTrendingProduct from './EditTrendingProduct'

const Pages = {
    ListTrendingProducts: Object.assign(ListTrendingProducts, ListTrendingProducts),
    CreateTrendingProduct: Object.assign(CreateTrendingProduct, CreateTrendingProduct),
    EditTrendingProduct: Object.assign(EditTrendingProduct, EditTrendingProduct),
}

export default Pages