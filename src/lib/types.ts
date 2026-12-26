export type ClientStatus = "lead" | "active" | "paused" | "archived";
export type ProjectStatus = "planning" | "active" | "review" | "completed" | "archived";
export type BillingType = "hourly" | "fixed" | "retainer";
export type TaskStatus = "backlog" | "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";
export type DocumentType = "note" | "proposal" | "agreement" | "brief" | "estimate";
export type DocumentStatus = "draft" | "shared" | "sent" | "accepted" | "changes_requested" | "signed";
export type DeliverableStatus = "pending" | "approved" | "changes_requested";
export type ShareKind =
  | "project"
  | "document"
  | "sign"
  | "notes"
  | "watch"
  | "preview"
  | "confirm"
  | "invite"
  | "portal";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "freelancer" | "client";
  avatarUrl?: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  businessName: string;
  businessEmail: string;
  businessAddress: string;
  taxId: string;
  defaultCurrency: string;
  defaultHourlyRateCents: number;
  monthlyIncomeGoalCents: number;
  plan: "trial" | "monthly" | "yearly";
  trialEndsAt: string;
  timezone: string;
  theme: "light" | "dark" | "system";
  aiInstructions: string;
  dateFormat?: "MM/DD/YYYY" | "DD/MM/YYYY" | "YYYY-MM-DD";
  startWeekOnMonday?: boolean;
  hideOnboarding?: boolean;
  hideSidebarPromo?: boolean;
  accentColor?: string;
  portalLogoUrl?: string;
  registrationNo?: string;
  country?: string;
  street?: string;
  city?: string;
  stateRegion?: string;
  zip?: string;
  defaultTaxRate?: number;
  bankName?: string;
  accountHolder?: string;
  iban?: string;
  bicSwift?: string;
  accountNumber?: string;
  routingCode?: string;
  sepaQrEnabled?: boolean;
  signatureDataUrl?: string;
  generateMeetingBriefs?: boolean;
  emailMeetingBriefs?: boolean;
  shareUsageData?: boolean;
  customProjectStages?: Array<{ id: string; label: string; color: string }>;
  notifications: {
    invoicePaid: boolean;
    clientApproved: boolean;
    meetingBriefReady: boolean;
    weeklyDigest: boolean;
    inAppComments?: boolean;
    inAppTasksDue?: boolean;
    emailComments?: boolean;
    emailTips?: boolean;
  };
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  website: string;
  status: ClientStatus;
  color: string;
  notes: string;
  hourlyRateCents: number;
  createdAt: string;
}

export interface Project {
  id: string;
  clientId: string | null;
  name: string;
  slug: string;
  description: string;
  status: ProjectStatus;
  color: string;
  billingType: BillingType;
  budgetCents: number;
  hourlyRateCents: number;
  startDate: string;
  dueDate: string;
  portalEnabled: boolean;
  createdAt: string;
}

export interface Phase {
  id: string;
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  color: string;
  position: number;
  status: "planned" | "in_progress" | "done";
}

export interface Milestone {
  id: string;
  projectId: string;
  phaseId: string | null;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface TaskSubtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskComment {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  phaseId: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  startDate?: string;
  scope?: string;
  extraPriceCents?: number;
  estimatedMinutes: number;
  isChangeRequest: boolean;
  clientVisible: boolean;
  position: number;
  subtasks?: TaskSubtask[];
  comments?: TaskComment[];
  createdAt: string;
}

export interface TimeEntry {
  id: string;
  projectId: string;
  taskId: string | null;
  description: string;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  billable: boolean;
  invoicedId: string | null;
  hourlyRateCents: number;
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPriceCents: number;
  amountCents: number;
}

export interface Invoice {
  id: string;
  clientId: string | null;
  projectId: string | null;
  number: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  currency: string;
  subtotalCents: number;
  discountPercent?: number;
  taxPercent: number;
  totalCents: number;
  poReference?: string;
  servicePeriod?: string;
  notes: string;
  lineItems: InvoiceLineItem[];
  paidAt: string | null;
  createdAt: string;
}

export interface DocumentLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPriceCents: number;
}

export interface DocumentItem {
  id: string;
  projectId: string | null;
  clientId: string | null;
  title: string;
  type: DocumentType;
  content: string;
  status: DocumentStatus;
  amountCents: number;
  lineItems?: DocumentLineItem[];
  coverColor?: string;
  footerLeft?: string;
  footerRight?: string;
  comments?: Array<{ id: string; authorName: string; body: string; createdAt: string }>;
  clientVisible: boolean;
  signedBy: string | null;
  signedAt: string | null;
  signatureDataUrl: string | null;
  signatureHash?: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface DeliverableVersion {
  id: string;
  version: string;
  url: string;
  fileName: string;
  fileDataUrl?: string;
  note: string;
  createdAt: string;
}

export interface Deliverable {
  id: string;
  projectId: string;
  title: string;
  description: string;
  url: string;
  fileName: string;
  fileDataUrl?: string;
  versions?: DeliverableVersion[];
  status: DeliverableStatus;
  feedback: string;
  clientVisible: boolean;
  createdAt: string;
}

export type DealStage = "lead" | "discovery" | "proposal" | "negotiation" | "won" | "lost";

export interface DealItem {
  id: string;
  clientId: string | null;
  title: string;
  company: string;
  valueCents: number;
  probability: number;
  stage: DealStage;
  expectedClose: string;
  notes: string;
  convertedProjectId?: string | null;
  createdAt: string;
}

export interface PendingMcpConfirmation {
  token: string;
  toolName: string;
  summary: string;
  args: Record<string, unknown>;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  resolvedAt?: string;
}

export interface MeetingActionItem {
  id: string;
  text: string;
  done: boolean;
  taskId?: string | null;
}

export interface Meeting {
  id: string;
  clientId: string | null;
  projectId: string | null;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  attendees: string[];
  summary: string;
  transcript: string;
  actionItems: MeetingActionItem[];
  brief: string;
  chatNotes: string;
  status: "upcoming" | "completed";
  createdAt: string;
}

export interface Recording {
  id: string;
  projectId: string | null;
  meetingId: string | null;
  title: string;
  kind: "screen" | "call" | "audio";
  mediaUrl: string;
  durationSeconds: number;
  transcript: string;
  summary: string;
  clientVisible: boolean;
  createdAt: string;
}

export interface ShareToken {
  id: string;
  token: string;
  kind: ShareKind;
  targetId: string;
  label: string;
  createdAt: string;
}

export interface OutboxEmail {
  id: string;
  toEmail: string;
  subject: string;
  body: string;
  actionUrl: string;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  projectId: string | null;
  actorName: string;
  verb: string;
  targetType: string;
  targetTitle: string;
  href: string;
  createdAt: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  pronunciation: string;
  category: string;
}

export interface ApiKeyItem {
  id: string;
  name: string;
  prefix: string;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface MockConnector {
  id: string;
  name: string;
  category: string;
  description: string;
  connected: boolean;
  lastSyncedAt: string | null;
}

export interface ActiveTimer {
  projectId: string;
  taskId: string | null;
  description: string;
  startedAt: string;
}

export interface LoopsiiState {
  user: User;
  workspace: Workspace;
  activeTimer: ActiveTimer | null;
  clients: Client[];
  projects: Project[];
  phases: Phase[];
  milestones: Milestone[];
  tasks: Task[];
  timeEntries: TimeEntry[];
  invoices: Invoice[];
  documents: DocumentItem[];
  deliverables: Deliverable[];
  meetings: Meeting[];
  recordings: Recording[];
  shareTokens: ShareToken[];
  outboxEmails: OutboxEmail[];
  activityEvents: ActivityEvent[];
  glossaryTerms: GlossaryTerm[];
  apiKeys: ApiKeyItem[];
  connectors: MockConnector[];
  deals?: DealItem[];
  pendingConfirmations?: PendingMcpConfirmation[];
}
