export interface Database {
  public: {
    Tables: {
      users: UsersTable;
      events: EventsTable;
      orders: OrdersTable;
      tickets: TicketsTable;
      subscriptions: SubscriptionsTable;
      escrow_transactions: EscrowTransactionsTable;
      payouts: PayoutsTable;
      commission_reports: CommissionReportsTable;
      payment_logs: PaymentLogsTable;
      event_analytics: EventAnalyticsTable;
      audit_logs: AuditLogsTable;
      email_queue: EmailQueueTable;
      gateway_health_checks: GatewayHealthChecksTable;
      system_alerts: SystemAlertsTable;
      team_members: TeamMembersTable;
    };
    Functions: {
      sum_escrow_by_status: { Args: { p_statuses: string[] }; Returns: { status: string; total: number }[] };
      sum_escrow_total: { Args: { p_statuses: string[] }; Returns: number };
      sum_payouts_by_status: { Args: { p_statuses: string[] }; Returns: { status: string; total: number }[] };
      sum_payouts_total: { Args: { p_statuses: string[] }; Returns: number };
      sum_order_revenue: { Args: { p_payment_status: string; p_start: string; p_end: string }; Returns: number };
      count_orders_by_status: { Args: { p_payment_status: string; p_start: string; p_end: string }; Returns: number };
      group_users_by_role: { Args: Record<string, never>; Returns: { role: string; count: number }[] };
      group_events_by_category: { Args: Record<string, never>; Returns: { category: string; count: number }[] };
      group_escrow_by_status: { Args: Record<string, never>; Returns: { status: string; total_amount: number; count: number }[] };
      top_organizers_by_revenue: { Args: { p_limit: number }; Returns: { organizer_id: string; total_revenue: number; event_count: number; transaction_count: number }[] };
      count_payouts_by_status: { Args: { p_status: string; p_start: string; p_end: string }; Returns: number };
      sum_payouts_by_status_range: { Args: { p_status: string; p_start: string; p_end: string }; Returns: number };
      auto_complete_events: { Args: Record<string, never>; Returns: number };
    };
  };
}

// =============================================================
// TABLE TYPES
// =============================================================

export interface UsersTable {
  Row: User;
  Insert: Omit<User, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<User, 'id'>>;
}

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: 'owner' | 'admin' | 'agency' | 'user';
  phone: string | null;
  avatar: string | null;
  is_verified: boolean;
  agency_details: AgencyDetails | null;
  created_at: string;
  updated_at: string;
}

export interface AgencyDetails {
  companyName?: string;
  businessRegistration?: string;
  address?: string;
  website?: string;
  description?: string;
  isApproved?: boolean;
  paymentStatus?: 'pending' | 'completed' | 'failed';
  paymentId?: string;
  subscriptionPlan?: 'basic' | 'premium' | 'enterprise';
  subscriptionExpiry?: string;
}

export interface EventsTable {
  Row: Event;
  Insert: Omit<Event, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<Event, 'id'>>;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: 'music' | 'sports' | 'business' | 'technology' | 'arts' | 'food' | 'health' | 'education' | 'other'
    | 'Music' | 'Sports' | 'Arts & Culture' | 'Business' | 'Food & Drink' | 'Health & Wellness'
    | 'Technology' | 'Education' | 'Community' | 'Nightlife' | 'Fashion' | 'Film & Media'
    | 'Charity' | 'Religion' | 'Family' | 'Other';
  event_type: 'physical' | 'online' | 'hybrid';
  date: string;
  end_date: string | null;
  time: string;
  location: EventLocation;
  organizer_id: string;
  featured_image: string;
  images: string[];
  ticket_types: TicketType[];
  status: 'draft' | 'published' | 'sold_out' | 'ended' | 'cancelled';
  visibility: 'public' | 'private';
  is_approved: boolean;
  tags: string[];
  analytics: EventAnalyticsSummary;
  audit_log: EventAuditLogEntry[];
  total_tickets: number;
  sold_tickets: number;
  revenue: number;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventLocation {
  venue?: string;
  address?: string;
  city?: string;
  state?: string;
  coordinates?: { lat: number; lng: number };
  onlineLink?: string;
}

export interface TicketType {
  id?: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  quantity: number;
  sold: number;
  available: number;
  saleStartDate?: string;
  saleEndDate?: string;
  benefits?: string[];
  isActive: boolean;
}

export interface EventAnalyticsSummary {
  views: number;
  uniqueViews: number;
  totalTicketsSold: number;
  revenue: number;
}

export interface EventAuditLogEntry {
  action: string;
  userId: string;
  oldStatus: string;
  newStatus: string;
  timestamp: string;
  reason?: string;
}

export interface OrdersTable {
  Row: Order;
  Insert: Omit<Order, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<Order, 'id'>>;
}

export interface Order {
  id: string;
  event_id: string;
  user_id: string;
  customer_info: CustomerInfo;
  tickets: OrderTicket[];
  subtotal: number;
  fees: number;
  total: number;
  subtotal_ugx: number | null;
  fees_ugx: number | null;
  total_ugx: number | null;
  currency: string;
  exchange_rate: number | null;
  payment_method: 'card' | 'mobile_money' | 'bank_transfer';
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_id: string | null;
  payment_gateway: 'flutterwave';
  status: 'pending' | 'confirmed' | 'cancelled';
  order_number: string;
  qr_codes: string[];
  refund_amount: number | null;
  refund_reason: string | null;
  refunded_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface OrderTicket {
  ticketType: string;
  quantity: number;
  price: number;
  name: string;
}

export interface TicketsTable {
  Row: Ticket;
  Insert: Omit<Ticket, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<Ticket, 'id'>>;
}

export interface Ticket {
  id: string;
  event_id: string;
  user_id: string;
  order_id: string;
  ticket_type: string;
  ticket_type_id: string | null;
  quantity: number;
  total_price: number;
  currency: string;
  status: 'active' | 'used' | 'cancelled' | 'expired';
  ticket_number: string;
  qr_code: string;
  check_in_data: CheckInData;
  is_used: boolean;
  used_at: string | null;
  payment_id: string | null;
  customer_info: CustomerInfo;
  created_at: string;
  updated_at: string;
}

export interface CheckInData {
  checkedIn: boolean;
  checkInTime?: string;
  checkInLocation?: string;
  checkInDevice?: string;
  checkInBy?: string;
  offlineSync?: boolean;
  syncConflicts?: SyncConflict[];
}

export interface SyncConflict {
  conflictTime: string;
  conflictDevice: string;
  resolution: 'first_scan_wins' | 'manual_review';
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface SubscriptionsTable {
  Row: Subscription;
  Insert: Omit<Subscription, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<Subscription, 'id'>>;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan: 'starter' | 'professional' | 'enterprise';
  status: 'trial' | 'active' | 'past_due' | 'cancelled' | 'expired' | 'scheduled';
  billing_cycle: 'monthly' | 'yearly';
  amount: number;
  currency: string;
  start_date: string;
  current_period_start: string;
  current_period_end: string;
  trial_start: string | null;
  trial_end: string | null;
  cancelled_at: string | null;
  cancel_at_period_end: boolean;
  payment_method: {
    type?: 'card' | 'mobile_money' | 'bank_transfer';
    last4?: string;
    brand?: string;
  } | null;
  stripe_subscription_id: string | null;
  flutterwave_subscription_id: string | null;
  metadata: {
    previousPlan?: string;
    upgradeDate?: string;
    downgradeDate?: string;
    [key: string]: any;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface EscrowTransactionsTable {
  Row: EscrowTransaction;
  Insert: Omit<EscrowTransaction, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<EscrowTransaction, 'id'>>;
}

export interface EscrowTransaction {
  id: string;
  order_id: string;
  event_id: string;
  organizer_id: string;
  gross_amount: number;
  platform_commission: number;
  platform_commission_rate: number;
  payment_processing_fee: number;
  net_amount: number;
  currency: string;
  status: 'held' | 'released' | 'refunded' | 'paid_out';
  held_at: string;
  released_at: string | null;
  paid_out_at: string | null;
  payout_reference: string | null;
  event_date: string;
  created_at: string;
  updated_at: string;
}

export interface PayoutsTable {
  Row: Payout;
  Insert: Omit<Payout, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<Payout, 'id'>>;
}

export interface Payout {
  id: string;
  organizer_id: string;
  event_id: string | null;
  escrow_transaction_ids: string[];
  gross_amount: number;
  total_commission: number;
  total_processing_fees: number;
  net_amount: number;
  currency: string;
  payment_method: 'mobile_money' | 'bank_transfer' | 'check';
  payment_details: {
    accountNumber?: string;
    accountName?: string;
    bankName?: string;
    phoneNumber?: string;
    provider?: string;
  } | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  payout_reference: string | null;
  gateway_response: Record<string, any> | null;
  attempts: number;
  last_attempt_at: string | null;
  completed_at: string | null;
  failure_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface CommissionReportsTable {
  Row: CommissionReport;
  Insert: Omit<CommissionReport, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<CommissionReport, 'id'>>;
}

export interface CommissionReport {
  id: string;
  period_start: string;
  period_end: string;
  total_gross_sales: number;
  total_commission: number;
  total_payouts: number;
  total_refunds: number;
  total_escrow_balance: number;
  commission_by_plan: { starter: number; professional: number; enterprise: number };
  commission_by_gateway: { flutterwave: number };
  total_processing_fees: number;
  transaction_count: number;
  organizer_count: number;
  generated_at: string;
  generated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentLogsTable {
  Row: PaymentLog;
  Insert: Omit<PaymentLog, 'id' | 'created_at'>;
  Update: never;
}

export interface PaymentLog {
  id: string;
  order_id: string;
  action: 'initiated' | 'verified' | 'completed' | 'failed' | 'refunded' | 'webhook_received';
  gateway: 'flutterwave';
  reference: string;
  amount: number;
  currency: string;
  status: string;
  gateway_response: Record<string, any> | null;
  error_message: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface EventAnalyticsTable {
  Row: EventAnalytics;
  Insert: Omit<EventAnalytics, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<EventAnalytics, 'id'>>;
}

export interface EventAnalytics {
  id: string;
  event_id: string;
  date: string;
  metrics: {
    views: number;
    uniqueViews: number;
    ticketsSold: number;
    revenue: number;
    conversionRate: number;
    topTrafficSources: { source: string; visits: number }[];
    demographicData: {
      ageGroups: { range: string; count: number }[];
      locations: { city: string; state: string; count: number }[];
    };
  };
  created_at: string;
  updated_at: string;
}

export interface AuditLogsTable {
  Row: AuditLog;
  Insert: Omit<AuditLog, 'id' | 'created_at'>;
  Update: never;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  user_id: string;
  ip: string;
  user_agent: string;
  method: string;
  path: string;
  params: Record<string, any> | null;
  body: Record<string, any> | null;
  status_code: number | null;
  error_message: string | null;
  created_at: string;
}

export interface EmailQueueTable {
  Row: EmailQueue;
  Insert: Omit<EmailQueue, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<EmailQueue, 'id'>>;
}

export interface EmailQueue {
  id: string;
  to_email: string;
  subject: string;
  template: string;
  data: Record<string, any>;
  status: 'pending' | 'sent' | 'failed';
  attempts: number;
  last_attempt: string | null;
  error: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GatewayHealthChecksTable {
  Row: GatewayHealthCheck;
  Insert: Omit<GatewayHealthCheck, 'id' | 'created_at'>;
  Update: never;
}

export interface GatewayHealthCheck {
  id: string;
  gateway: 'flutterwave';
  status: 'healthy' | 'degraded' | 'down';
  response_time: number;
  endpoint: string;
  status_code: number | null;
  error_message: string | null;
  metadata: Record<string, any> | null;
  checked_at: string;
  created_at: string;
}

export interface SystemAlertsTable {
  Row: SystemAlert;
  Insert: Omit<SystemAlert, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<SystemAlert, 'id'>>;
}

export interface SystemAlert {
  id: string;
  type: 'payment_failure' | 'webhook_failure' | 'payout_failure' | 'subscription_expiry' | 'gateway_health' | 'email_failure';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  metadata: Record<string, any> | null;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledged_by: string | null;
  acknowledged_at: string | null;
  resolved_by: string | null;
  resolved_at: string | null;
  notifications_sent: number;
  last_notification_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeamMembersTable {
  Row: TeamMember;
  Insert: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>;
  Update: Partial<Omit<TeamMember, 'id'>>;
}

export interface TeamMember {
  id: string;
  event_id: string;
  user_id: string;
  invited_by: string;
  role: 'admin' | 'finance' | 'checkin';
  permissions: string[];
  status: 'pending' | 'active' | 'inactive';
  invited_at: string;
  joined_at: string | null;
  invitation_token: string | null;
  created_at: string;
  updated_at: string;
}

export type TeamRole = TeamMember['role'];
export type Permission = 'view_analytics' | 'edit_event' | 'manage_tickets' | 'process_refunds' | 'checkin_attendees' | 'export_data' | 'manage_team';
