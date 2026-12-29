import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import {
  validateCreateBody,
  validateIdParam,
  validateListQuery,
  validateUpdateBody,
} from '../middleware/validationMiddleware.js';

const router = Router();

router
  .route('/')
  .get(validateListQuery, getApplications)
  .post(validateCreateBody, createApplication);

router
  .route('/:id')
  .get(validateIdParam, getApplicationById)
  .patch(validateIdParam, validateUpdateBody, updateApplication)
  .delete(validateIdParam, deleteApplication);

export default router;
