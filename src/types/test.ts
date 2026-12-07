export type ExamType = "JEE" | "NEET";

export type SubjectName = "Physics" | "Chemistry" | "Maths" | "Biology";

export type QuestionStatus =
  | "not_visited"
  | "not_answered"
  | "answered"
  | "marked_review"
  | "answered_marked";

export interface Question {
  id: string;
  questionNumber: number;
  subject: SubjectName;
  topic: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  marks?: number;
}

export interface MockTest {
  id: string;
  title: string;
  subtitle: string;
  exam: ExamType;
  paperType?: "Mock" | "PYQ";
  pyqLevel?: "JEE Main" | "JEE Advanced" | "NEET UG";
  yearLabel?: string;
  isFree: boolean;
  price?: number;
  isActive?: boolean;
  difficulty: "Moderate" | "NTA Level" | "NCERT Focused";
  durationSeconds: number;
  totalQuestions: number;
  totalMarks: number;
  marksPerCorrect: number;
  negativeMarks: number;
  subjects: SubjectName[];
  questions: Question[];
  createdAt?: string;
}

export interface QuestionState {
  selectedOption: number | null;
  status: QuestionStatus;
}

export interface SubjectBreakdown {
  subject: SubjectName;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  marks: number;
  maxMarks: number;
  accuracy: number;
}

export interface ChapterBreakdown {
  subject: SubjectName;
  chapter: string;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  marks: number;
  maxMarks: number;
  accuracy: number;
  isWeak: boolean;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  exam: ExamType;
  submittedAt: string;
  timeTakenSeconds: number;
  durationSeconds: number;
  totalQuestions: number;
  totalMarks: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracy: number;
  estimatedRank: number;
  percentile: number;
  subjectBreakdown: SubjectBreakdown[];
  responses: Record<string, number | null>;
  userName?: string;
  userPhone?: string;
}

export interface DbUser {
  id: string;
  name: string;
  phone: string;
  studentClass: string;
  plan: "Free" | "Pro";
  isBlocked: boolean;
  xp: number;
  streakDays: number;
  lastClaimDate: string | null;
  quizzesPlayed: number;
  focusMinutes: number;
  createdAt: string;
  lastLoginAt: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  priceNumber: number;
  price: string;
  period: string;
  badge?: string;
  description: string;
  features: string[];
  ctaLabel: string;
}

export interface CouponRecord {
  id: string;
  code: string;
  discountPercent: number;
  expiryDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  userId?: string;
  userName: string;
  userPhone: string;
  planId: string;
  planName: string;
  amount: number;
  originalAmount: number;
  discountPercent: number;
  couponCode?: string;
  status: "paid";
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  logoLetter: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  announcementText: string;
}

export interface AdminNotice {
  id: string;
  title: string;
  message: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  exam: "JEE 2026" | "NEET 2026";
  tag: "Physics" | "Chemistry" | "Maths" | "Strategy";
  text: string;
  likes: number;
  replies: { author: string; text: string }[];
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalAttempts: number;
  totalRevenue: number;
  proUsers: number;
  activeTests: number;
}

export interface PublicSiteData {
  settings: SiteSettings;
  plans: PricingPlan[];
  notices: AdminNotice[];
  activeTests: MockTest[];
  stats: DashboardStats;
}
