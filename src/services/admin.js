import pool from "../config/db.js";
import argon from "argon2";

class AdminServices {
  
  async createAdmin(req) {
    const { fullname, phone, password } = req.body;

    const existAdmin = await pool.query(
      "select * from admins where phone = $1",
      [phone],
    );

    if (existAdmin.rows.length) {
      return {
        status: 409,
        message: "This admin was already created!",
      };
    }

    const hashPassword = await argon.hash(password);

    await pool.query(
      "insert into admins(fullname, phone, password) values ($1, $2, $3)",
      [fullname, phone, hashPassword],
    );

    return {
      status: 201,
      message: "Admin successfully created!",
    };
  }

  async getAllAdmins() {
    const admins = await pool.query(
      "select id, fullname, phone, photo, status, role, created_at from admins",
    );

    return {
      status: 200,
      data: admins.rows,
    };
  }

  async updateAdmin(req) {
    const { adminId } = req.params;
    const { fullname, phone, password } = req.body;
    const upAdmin = await pool.query("select * from admins where id = $1", [
      adminId,
    ]);

    if (upAdmin.rows.length === 0) {
      return {
        status: 404,
        message: "Admin is not found with this id!",
      };
    }

    if (!fullname && !phone && !password) {
      return {
        status: 400,
        message: "No data provided for update!",
      };
    }

    const fields = [];
    const values = [];
    if (fullname) {
      fields.push(`fullname = $${values.length + 1}`);
      values.push(fullname);
    }
    if (phone) {
      const duplicate = await pool.query(
        "select id from admins where phone = $1 and id <> $2",
        [phone, adminId],
      );
      if (duplicate.rows.length) {
        return { status: 409, message: "This phone number is already in use!" };
      }
      fields.push(`phone = $${values.length + 1}`);
      values.push(phone);
    }
    if (password) {
      fields.push(`password = $${values.length + 1}`);
      values.push(await argon.hash(password));
    }
    values.push(adminId);

    await pool.query(
      `update admins set ${fields.join(", ")} where id = $${values.length}`,
      values,
    );

    return { status: 200, message: "Admin updated" };
  }

  async deleteAdmin(req) {
    const { adminId } = req.params;

    let delAdmin = await pool.query("select * from admins where id = $1", [
      adminId,
    ]);

    if (delAdmin.rows.length === 0) {
      return {
        status: 404,
        message: "Admin is not found with this id!",
      };
    }

    await pool.query("update admins set status='inactive' where id=$1", [adminId]);

    return {
      status: 200,
      message: "Admin is successfully deleted!",
    };
  }
}

const adminService = new AdminServices();

export default adminService;
