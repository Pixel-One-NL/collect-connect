import PasswordResetController from './PasswordResetController'
import SessionController from './SessionController'

const Auth = {
    PasswordResetController: Object.assign(PasswordResetController, PasswordResetController),
    SessionController: Object.assign(SessionController, SessionController),
}

export default Auth