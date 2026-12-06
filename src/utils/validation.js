import Joi from "joi";

export const AdminSchema = Joi.object({
  fullname: Joi.string().trim().required(),
  phone: Joi.string()
    .pattern(/^998[0-9]{9}$/)
    .required(),
  password: Joi.string().min(6).required(),
});


export const updateAdminSchema = Joi.object({
  fullname: Joi.string().trim(),
  phone: Joi.string().pattern(/^998[0-9]{9}$/),
  password: Joi.string().min(6),
});