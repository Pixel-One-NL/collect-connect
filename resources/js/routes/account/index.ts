import profile from './profile'
import password from './password'
import addresses from './addresses'
import preferences from './preferences'
import orders from './orders'

const account = {
    profile: Object.assign(profile, profile),
    password: Object.assign(password, password),
    addresses: Object.assign(addresses, addresses),
    preferences: Object.assign(preferences, preferences),
    orders: Object.assign(orders, orders),
}

export default account