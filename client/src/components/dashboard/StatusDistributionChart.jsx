import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';
import { STATUS_META } from '../../utils/constants.js';

export function StatusDistributionChart({ distribution = [], total = 0 }) {
  const nonZeroData = distribution.filter((item) => item.count > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Application Status Distribution</CardTitle>
      </CardHeader>
      <CardBody>
        {total === 0 || nonZeroData.length === 0 ? (
          <EmptyState
            icon={PieChartIcon}
            title="No application data yet"
            description="Add your first job application to visualize your recruitment stage breakdown."
          />
        ) : (
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZeroData}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="45%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={2}
                >
                  {nonZeroData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_META[entry.status]?.color || '#2563eb'} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [
                    `${value} application${value === 1 ? '' : 's'}`,
                    name,
                  ]}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
