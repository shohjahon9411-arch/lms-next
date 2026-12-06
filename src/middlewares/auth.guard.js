import { BadRequestError, UnAuthorizationError } from "../utils/error.js";
import JWT from "jsonwebtoken";

export default (req, res, next) => {
  try {
    const tokenHeader = req.headers.authorization || req.headers.token;
    const token =
      typeof tokenHeader === "string" && tokenHeader.startsWith("Bearer ")
        ? tokenHeader.slice(7)
        : tokenHeader;

    if (!token) {
      return next(new UnAuthorizationError(401, "Unauthorized"));
    }

    const user = JWT.verify(token, process.env.JWT_SECRET);

    req.user = user
    return next()
  } catch (error) {
    return next(new BadRequestError(401, "Invalid or expired token"));
  }
};
