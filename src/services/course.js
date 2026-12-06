import pool from "../config/db.js";
import { extname, join } from "path";
import fs from "fs";
import { InternalServerError, NotFoundError } from "../utils/error.js";

class CourseService {
  async addCourse(req, next) {
    try {
      const { banner, intro_video } = req.files;
      const { name, description, level, price, category_id } = req.body;
      let teacherId = req.user.id;

      const banner_name = `${Date.now()}-${banner.md5 || Math.random().toString(16).slice(2)}${extname(banner.name).toLowerCase()}`;
      const intro_name = `${Date.now()}-${intro_video.md5 || Math.random().toString(16).slice(2)}${extname(intro_video.name).toLowerCase()}`;

      const existCategory = await pool.query(
        "select * from categories where id = $1",
        [category_id],
      );
      if (!existCategory.rows.length) {
        return next(new NotFoundError(404, "Category not found with this id!"));
      }
      await pool.query(
        "insert into courses( banner, intro_video, teacher_id, name, description, level, price, category_id) values($1, $2, $3, $4, $5, $6, $7, $8)",
        [
          banner_name,
          intro_name,
          teacherId,
          name,
          description,
          level,
          price,
          category_id,
        ],
      );

      const imageDirectory = join(process.cwd(), "src", "uploads", "images");
      const videoDirectory = join(process.cwd(), "src", "uploads", "videos");
      fs.mkdirSync(imageDirectory, { recursive: true });
      fs.mkdirSync(videoDirectory, { recursive: true });
      await new Promise((resolve, reject) => {
        banner.mv(join(imageDirectory, banner_name), (error) => error ? reject(error) : resolve());
      });
      await new Promise((resolve, reject) => {
        intro_video.mv(join(videoDirectory, intro_name), (error) => error ? reject(error) : resolve());
      });

      return {
        status: 201,
        message: "Course added!",
      };
    } catch (error) {
      return next(new InternalServerError(500, error));
    }
  }

  async getAllCourses(req, next) {
    try {
      let courses = await pool.query("select * from courses");
      return {
        status: 200,
        data: courses.rows,
      };
    } catch (error) {
      return next(new InternalServerError(500, error));
    }
  }

  async updateCourse(req, next) {
    try {
      const { courseId } = req.params;
      const { name, description, level, price } = req.body;

      const existCourse = await pool.query(
        "select * from courses WHERE id = $1",
        [courseId],
      );

      if (!existCourse.rows.length) {
        return next(new NotFoundError(404, "Course not found with this id!"));
      }

      const oldCourse = existCourse.rows[0];

      if (req.user.role === "teacher" && oldCourse.teacher_id !== req.user.id) {
        return next(new NotFoundError(404, "Course not found with this id!"));
      }

      const updatedName = name || oldCourse.name;
      const updatedDescription = description || oldCourse.description;
      const updatedLevel = level || oldCourse.level;
      const updatedPrice = price || oldCourse.price;

      await pool.query(
        `update courses set name = $1, description = $2, level = $3, price = $4 where id = $5`,
        [
          updatedName,
          updatedDescription,
          updatedLevel,
          updatedPrice,
          courseId,
        ]
      );

      return {
        status: 200,
        message: "Course successfully updated!",
      };
    } catch (error) {
      return next(new InternalServerError(500, error));
    }
  }

  async deleteCourse(req, next) {
    try {
      const { courseId } = req.params;

      const delCourse = await pool.query(
        "select * from courses where id = $1",
        [courseId]
      );

      if (!delCourse.rows.length) {
        return next(new NotFoundError(404, "Course is not found with this id!"));
      }

      if (req.user.role === "teacher" && delCourse.rows[0].teacher_id !== req.user.id) {
        return next(new NotFoundError(404, "Course is not found with this id!"));
      }

      await pool.query("delete from courses where id = $1", [courseId]);

      return {
        status: 200,
        message: "Course is successfully deleted!",
      };
    } catch (error) {
      return next(new InternalServerError(500, error));
    }
  }
}

const courseService = new CourseService();
export default courseService;
