import Application from '../models/Application.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { escapeRegex } from '../utils/dateUtils.js';

/**
 * POST /api/applications
 * Creates a new job application record.
 */
export const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create(req.validatedBody);

  res.status(201).json({
    success: true,
    data: application,
  });
});

/**
 * GET /api/applications
 * Lists job applications with optional search, status/jobType filters, and date sorting.
 */
export const getApplications = asyncHandler(async (req, res) => {
  const { search, status, jobType, sort } = req.validatedQuery;

  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (jobType) {
    filter.jobType = jobType;
  }

  if (search) {
    const escapedSearch = escapeRegex(search);
    filter.$or = [
      { companyName: { $regex: escapedSearch, $options: 'i' } },
      { jobRole: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  const sortOrder =
    sort === 'oldest'
      ? { applicationDate: 1, createdAt: 1 }
      : { applicationDate: -1, createdAt: -1 };

  const applications = await Application.find(filter).sort(sortOrder).lean();

  res.status(200).json({
    success: true,
    count: applications.length,
    data: applications,
  });
});

/**
 * GET /api/applications/:id
 * Retrieves a single job application by ID.
 */
export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).lean();

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

/**
 * PATCH /api/applications/:id
 * Partially updates an existing job application.
 */
export const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndUpdate(
    req.params.id,
    { $set: req.validatedBody },
    { new: true, runValidators: true }
  ).lean();

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

/**
 * DELETE /api/applications/:id
 * Deletes a single job application by ID.
 */
export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id).lean();

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
  });
});
