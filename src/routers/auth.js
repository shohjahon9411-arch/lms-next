import express from 'express'
import authController from '../controllers/auth.js'
import Joi from 'joi'
import { BadRequestError } from '../utils/error.js'

const router = express.Router()
const loginSchema = Joi.object({
  phone: Joi.string().pattern(/^998[0-9]{9}$/).required(),
  password: Joi.string().required(),
})

router.post('/login', (req, res, next) => {
  const { error } = loginSchema.validate(req.body)
  if (error) {
    return next(new BadRequestError(400, error.message))
  }
  return next()
}, authController.login)

export default router