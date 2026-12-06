import argon from "argon2";
import { NotFoundError } from "../utils/error.js";
import JWT from "jsonwebtoken";
import pool from "../config/db.js";
import { InternalServerError } from "../utils/error.js";

class AuthService {
  async login(req, next) {
    try {
      const { phone, password } = req.body;

      let existUser = await pool.query("select * from admins where phone = $1", [
        phone,
      ]);
      if (!existUser.rows.length) {
        existUser = await pool.query("select * from teachers where phone = $1", [
          phone,
        ]);

        if (!existUser.rows.length) {
          return next(new NotFoundError(404, "User is not found, try again"));
        }
      }

      if (!(await argon.verify(existUser.rows[0].password, password))) {
        return next(new NotFoundError(404, "User is not found, try again"));
      }

      let user = existUser.rows[0];
      if (user.status === "inactive") {
        return next(new NotFoundError(404, "User is not found, try again"));
      }

      return {
        status: 200,
        message: "You are successfully logged in!",
        role: user.role,
        accessToken: JWT.sign(
          { id: user.id, phone: user.phone, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: "30m" },
        ),
        refreshToken: JWT.sign(
          { id: user.id, phone: user.phone, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: "24h" },
        ),
      };
    } catch (error) {
      return next(new InternalServerError(500, error));
    }
  }
}

const authService = new AuthService();
export default authService;
