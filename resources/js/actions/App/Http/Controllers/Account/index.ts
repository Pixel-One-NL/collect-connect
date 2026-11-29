import OverviewController from './OverviewController'
import ProfileController from './ProfileController'
import AddressController from './AddressController'
import PreferenceController from './PreferenceController'
import OrderController from './OrderController'

const Account = {
    OverviewController: Object.assign(OverviewController, OverviewController),
    ProfileController: Object.assign(ProfileController, ProfileController),
    AddressController: Object.assign(AddressController, AddressController),
    PreferenceController: Object.assign(PreferenceController, PreferenceController),
    OrderController: Object.assign(OrderController, OrderController),
}

export default Account