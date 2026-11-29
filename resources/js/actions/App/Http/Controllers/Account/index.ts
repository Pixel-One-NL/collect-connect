import ProfileController from './ProfileController'
import AddressController from './AddressController'
import OrderController from './OrderController'

const Account = {
    ProfileController: Object.assign(ProfileController, ProfileController),
    AddressController: Object.assign(AddressController, AddressController),
    OrderController: Object.assign(OrderController, OrderController),
}

export default Account