import { ForbiddenError } from "../utils/error.js"

export default (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new ForbiddenError(403, 'You do not have access'))
        }

        return next()
    }
}
