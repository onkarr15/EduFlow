export type AnalyticsRange = "7d" | "30d" | "90d" | "custom";

export interface AnalyticsOverview {
  totalMinutes: number;
  todayMinutes: number;
  weeklyMinutes: number;
  monthlyMinutes: number;
  completedTasks: number;
  currentStreakDays: number;
  longestStreakDays: number;
  averageDailyMinutes: number;
}

export interface DailyChartPoint {
  dateKey: string;
  label: string;
  hours: number;
  minutes: number;
  tasksCompleted: number;
}

export interface WeeklyTrendPoint {
  weekLabel: string;
  hours: number;
  sessions: number;
}

export interface MonthlyTrendPoint {
  monthLabel: string;
  hours: number;
  minutes: number;
}

export interface SubjectAnalyticsRow {
  id: string;
  name: string;
  color: string;
  totalMinutes: number;
  totalHours: number;
  sessionCount: number;
  avgSessionMinutes: number;
  completedTasks: number;
  sharePct: number;
}

export interface GoalCompletionPoint {
  title: string;
  completionPct: number;
  completedTasks: number;
  totalTasks: number;
}

export interface HeatmapDay {
  dateKey: string;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ProductivityInsight {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export interface AnalyticsData {
  configured: boolean;
  authenticated: boolean;
  error: string | null;
  timezone: string;
  range: AnalyticsRange;
  fromDate: string;
  toDate: string;
  minStreakMinutes: number;
  overview: AnalyticsOverview;
  dailySeries: DailyChartPoint[];
  weeklySeries: WeeklyTrendPoint[];
  monthlySeries: MonthlyTrendPoint[];
  subjectRows: SubjectAnalyticsRow[];
  goalCompletion: GoalCompletionPoint[];
  heatmapWeeks: HeatmapDay[][];
  insights: ProductivityInsight[];
}
