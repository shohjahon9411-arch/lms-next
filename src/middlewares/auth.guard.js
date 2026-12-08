import { BadRequestError, UnAuthorizationError } from "../utils/error.js";
import JWT from "jsonwebtoken";

export default (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : req.headers.token;

    if (!token) {
      return next(new UnAuthorizationError(401, "Unauthorizated"));
    }

    const user = JWT.verify(token, process.env.JWT_SECRET);

    req.user = user
    return next()
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
        return next(new BadRequestError(400, error.message))
    }
    return next(error)
  }
};
