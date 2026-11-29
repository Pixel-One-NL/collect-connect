import profile from './profile'
import password from './password'
import addresses from './addresses'
import orders from './orders'

const account = {
    profile: Object.assign(profile, profile),
    password: Object.assign(password, password),
    addresses: Object.assign(addresses, addresses),
    orders: Object.assign(orders, orders),
}

export default account