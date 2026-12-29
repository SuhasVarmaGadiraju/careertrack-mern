import mongoose from 'mongoose';

export const JOB_TYPES = ['Internship', 'Full-time'];
export const APPLICATION_STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'];

const isValidHttpUrl = (value) => {
  if (value === null || value === undefined || value === '') {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [1, 'Company name cannot be empty'],
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      minlength: [1, 'Job role cannot be empty'],
      maxlength: [100, 'Job role cannot exceed 100 characters'],
    },
    jobType: {
      type: String,
      required: [true, 'Job type is required'],
      enum: {
        values: JOB_TYPES,
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}`,
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      minlength: [1, 'Location cannot be empty'],
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
    },
    status: {
      type: String,
      required: true,
      default: 'Applied',
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      },
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: isValidHttpUrl,
        message: 'Job URL must be a valid HTTP or HTTPS URL',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexes for commonly queried and sorted fields
applicationSchema.index({ status: 1 });
applicationSchema.index({ jobType: 1 });
applicationSchema.index({ applicationDate: -1, createdAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
