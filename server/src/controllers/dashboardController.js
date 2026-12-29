import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import asyncHandler from '../utils/asyncHandler.js';

const RECENT_APPLICATIONS_LIMIT = 5;
const UPCOMING_INTERVIEWS_LIMIT = 10;

/**
 * GET /api/dashboard/stats
 * Computes aggregated placement metrics, status distribution,
 * recent applications, and upcoming interviews from MongoDB.
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();

  const [statusCounts, recentApplications, upcomingInterviews] = await Promise.all([
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.find()
      .sort({ applicationDate: -1, createdAt: -1 })
      .limit(RECENT_APPLICATIONS_LIMIT)
      .lean(),
    Application.find({
      interviewDate: { $ne: null, $gte: now },
      status: { $nin: ['Selected', 'Rejected'] },
    })
      .sort({ interviewDate: 1 })
      .limit(UPCOMING_INTERVIEWS_LIMIT)
      .lean(),
  ]);

  const countsByStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  for (const entry of statusCounts) {
    if (entry._id in countsByStatus) {
      countsByStatus[entry._id] = entry.count;
    }
  }

  const total = Object.values(countsByStatus).reduce((sum, count) => sum + count, 0);
  const selected = countsByStatus.Selected;
  const interview = countsByStatus.Interview;

  const successRate = total > 0 ? Number(((selected / total) * 100).toFixed(1)) : 0;
  // Current interview-stage rate (active Interview status / total), not historical conversion
  const interviewRate = total > 0 ? Number(((interview / total) * 100).toFixed(1)) : 0;

  const statusDistribution = APPLICATION_STATUSES.map((status) => ({
    status,
    count: countsByStatus[status],
  }));

  res.status(200).json({
    success: true,
    data: {
      summary: {
        total,
        applied: countsByStatus.Applied,
        assessment: countsByStatus.Assessment,
        interview: countsByStatus.Interview,
        selected: countsByStatus.Selected,
        rejected: countsByStatus.Rejected,
        successRate,
        interviewRate,
      },
      statusDistribution,
      recentApplications,
      upcomingInterviews,
    },
  });
});
