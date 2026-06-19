import Joi from 'joi';

export default Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  API_VERSION: Joi.string().optional(),
  PORT: Joi.number().default(8000),

  ALLOWED_ORIGINS: Joi.string().when('NODE_ENV', {
    is: 'production',
    then: Joi.required(),
    otherwise: Joi.string().default('*'),
  }),

  COOKIE_SAMESITE: Joi.string()
    .valid('lax', 'none', 'strict')
    .default('lax')
    .when('NODE_ENV', {
      is: 'production',
      then: Joi.string().valid('lax', 'none', 'strict').default('none'),
    }),
  COOKIE_SECURE: Joi.boolean()
    .default(false)
    .when('NODE_ENV', {
      is: 'production',
      then: Joi.boolean().default(true),
    }),
  COOKIE_DOMAIN: Joi.string().optional(),

  DATABASE_URL: Joi.string().uri().required(),

  CLERK_SECRET_KEY: Joi.string().required(),
  CLERK_API_BASE_URL: Joi.string().uri().default('https://api.clerk.com'),
  FRONTEND_BASE_URL: Joi.string().uri().default('http://localhost:8000'),
  FRONTEND_SIGNUP_PATH: Joi.string().default('/sign-up'),
  GOOGLE_MAPS_API_KEY: Joi.string().optional(),
  CLERK_INVITE_EXPIRES_IN_DAYS: Joi.number()
    .integer()
    .min(1)
    .max(365)
    .default(7),
  CLERK_INVITE_NOTIFY: Joi.boolean().default(true),

  CLOUDINARY_CLOUD_NAME: Joi.string().required(),
  CLOUDINARY_API_KEY: Joi.string().required(),
  CLOUDINARY_API_SECRET: Joi.string().required(),
  CLOUDINARY_UPLOAD_FOLDER: Joi.string().optional(),
  CLOUDINARY_UPLOAD_RESOURCE_TYPE: Joi.string()
    .valid('image', 'video', 'raw', 'auto')
    .optional(),

  ENABLE_PARALLEL_INVOICE_CRON: Joi.boolean().default(false),
  INVOICE_CRON_CONCURRENCY: Joi.number().integer().min(1).max(32).default(8),
});
