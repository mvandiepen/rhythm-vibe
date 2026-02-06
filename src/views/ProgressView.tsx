import { Card, CardHeader, CardTitle } from '../components/ui';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

// Mock data for demonstration
const mockProgressData = [
  { date: 'Mon', score: 65, accuracy: 70, timing: 60 },
  { date: 'Tue', score: 68, accuracy: 72, timing: 65 },
  { date: 'Wed', score: 72, accuracy: 75, timing: 70 },
  { date: 'Thu', score: 70, accuracy: 73, timing: 68 },
  { date: 'Fri', score: 78, accuracy: 80, timing: 75 },
  { date: 'Sat', score: 82, accuracy: 85, timing: 80 },
  { date: 'Sun', score: 85, accuracy: 88, timing: 83 },
];

const mockCategoryData = [
  { category: 'Basic', sessions: 15, avgScore: 85 },
  { category: 'Syncopation', sessions: 8, avgScore: 72 },
  { category: 'Polyrhythms', sessions: 5, avgScore: 65 },
  { category: 'Independence', sessions: 3, avgScore: 58 },
];

export function ProgressView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-surface-100 mb-2">Your Progress</h1>
        <p className="text-surface-400">
          Track your improvement over time
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Sessions"
          value="31"
          change="+5 this week"
          positive
        />
        <StatCard
          label="Practice Time"
          value="4h 32m"
          change="+45m this week"
          positive
        />
        <StatCard
          label="Average Score"
          value="76.5"
          change="+8.2 pts"
          positive
        />
        <StatCard
          label="Best Streak"
          value="47"
          change="Personal best!"
          positive
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Progress Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Progress</CardTitle>
          </CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockProgressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis 
                  dataKey="date" 
                  stroke="#71717a"
                  tick={{ fill: '#71717a', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#71717a"
                  tick={{ fill: '#71717a', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#27272a',
                    border: '1px solid #3f3f46',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#fafafa' }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  dot={{ fill: '#0ea5e9', strokeWidth: 0 }}
                  name="Score"
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ fill: '#22c55e', strokeWidth: 0 }}
                  name="Accuracy"
                />
                <Line
                  type="monotone"
                  dataKey="timing"
                  stroke="#e879f9"
                  strokeWidth={2}
                  dot={{ fill: '#e879f9', strokeWidth: 0 }}
                  name="Timing"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Performance by Category</CardTitle>
          </CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockCategoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis 
                  type="number" 
                  stroke="#71717a"
                  tick={{ fill: '#71717a', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <YAxis 
                  type="category" 
                  dataKey="category" 
                  stroke="#71717a"
                  tick={{ fill: '#71717a', fontSize: 12 }}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#27272a',
                    border: '1px solid #3f3f46',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#fafafa' }}
                />
                <Bar 
                  dataKey="avgScore" 
                  fill="#0ea5e9" 
                  radius={[0, 4, 4, 0]}
                  name="Avg Score"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Sessions</CardTitle>
        </CardHeader>
        <div className="text-center py-12 text-surface-400">
          <svg className="w-16 h-16 mx-auto text-surface-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p>Complete some practice sessions to see your history here</p>
        </div>
      </Card>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  change: string;
  positive?: boolean;
}

function StatCard({ label, value, change, positive }: StatCardProps) {
  return (
    <Card>
      <div className="text-sm text-surface-400 mb-1">{label}</div>
      <div className="text-3xl font-bold text-surface-100 mb-1">{value}</div>
      <div className={positive ? 'text-sm text-success' : 'text-sm text-error'}>
        {change}
      </div>
    </Card>
  );
}
