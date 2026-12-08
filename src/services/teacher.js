import pool from "../config/db.js";
import argon from "argon2";

class TeacherService {
  async addTeacher(req) {
    const { fullname, phone, password, experience, job, site, description, facebook, telegram, instagram, linkedin, github } = req.body;

    const existTeacher = await pool.query(
      "select * from teachers where phone = $1",
      [phone],
    );

    if (existTeacher.rows.length) {
      return {
        status: 409,
        message: "This teacher was already created!",
      };
    }

    const hashPassword = await argon.hash(password);

    await pool.query(
      "insert into teachers(fullname, phone, password, experience, job, site, description, facebook, telegram, instagram, linkedin, github) values($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)",
      [
        fullname,
        phone,
        hashPassword,
        experience,
        job,
        site,
        description,
        facebook,
        telegram,
        instagram,
        linkedin,
        github,
      ],
    );

    return {
      status: 201,
      message: "Teacher is successfully created!",
    };
  }

  async getAllTeachers() {
    const teachers = await pool.query(
      "select id, fullname, phone, experience, job, site, created_at, role, status from teachers",
    );

    return {
      status: 200,
      data: teachers.rows,
    };
  }

  async myCourses(req, next) {
      const teacherId = req.user.id 

      const courses = await pool.query('select * from courses where teacher_id = $1', [teacherId])

      return {
        status: 200,
        data: courses.rows
      }
  }

  async updateTeacher(req) {
    const { teacherId } = req.params;
    const { fullname, phone, password } = req.body;

    let upTeacher = await pool.query("select * from teachers where id = $1", [
      teacherId,
    ]);

    if (upTeacher.rows.length === 0) {
      return {
        status: 404,
        message: "Teacher is not found with this id!",
      };
    }

    const values = [teacherId];
    const updates = [];
    if (fullname) {
      values.push(fullname);
      updates.push(`fullname=$${values.length}`);
    }
    if (phone) {
      values.push(phone);
      updates.push(`phone=$${values.length}`);
    }
    if (password) {
      values.push(await argon.hash(password));
      updates.push(`password=$${values.length}`);
    }
    if (!updates.length) {
      return { status: 400, message: "No data provided for update!" };
    }

    await pool.query(`update teachers set ${updates.join(", ")} where id=$1`, values);

    return { status: 200, message: "Teacher updated" };
  }

  async deleteTeacher(req) {
    const { teacherId } = req.params;

    let delTeacher = await pool.query("select * from teachers where id = $1", [
      teacherId,
    ]);

    if (delTeacher.rows.length === 0) {
      return {
        status: 404,
        message: "Teacher is not found with this id!",
      };
    }

    await pool.query("delete from teachers where id = $1", [teacherId]);

    return {
      status: 200,
      message: "Teacher is succesfully deleted!",
    };
  }
}

export default new TeacherService();
