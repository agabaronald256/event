import { Request, Response } from 'express';
import { db } from '../utils/db';
import { User } from '../types/database';
import { CommissionReportingService } from '../services/CommissionReportingService';
import { getLogger } from '../utils/logger';

const log = getLogger('analyticsController.ts');

interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export const getUserAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    const tickets = await db.find('tickets', { user_id: userId }, {
      select: '*, event:event_id(date, category, title)'
    });
    const orders = await db.find('orders', { user_id: userId });

    const totalTickets = tickets.length;
    const totalSpent = orders.reduce((sum: number, order: any) => sum + Number(order.total_ugx ?? order.total ?? 0), 0);

    const now = new Date();
    const upcomingEvents = tickets.filter((ticket: any) =>
      new Date(ticket.event?.date) > now
    ).length;

    const pastEvents = tickets.filter((ticket: any) =>
      new Date(ticket.event?.date) <= now
    ).length;

    const monthlySpending: any[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const monthOrders = orders.filter((order: any) =>
        new Date(order.created_at) >= monthStart && new Date(order.created_at) <= monthEnd
      );

      const monthTotal = monthOrders.reduce((sum: number, order: any) => sum + Number(order.total_ugx ?? order.total ?? 0), 0);

      monthlySpending.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        amount: monthTotal,
        orders: monthOrders.length
      });
    }

    const categoryStats: any = {};
    tickets.forEach((ticket: any) => {
      const category = ticket.event?.category || 'Other';
      categoryStats[category] = (categoryStats[category] || 0) + 1;
    });

    res.json({
      success: true,
      analytics: {
        overview: {
          totalTickets,
          upcomingEvents,
          pastEvents,
          totalSpent
        },
        monthlySpending,
        categoryStats,
        recentActivity: tickets.slice(0, 5).map((ticket: any) => ({
          id: ticket.id,
          eventTitle: ticket.event?.title,
          date: ticket.event?.date,
          amount: ticket.total_price,
          createdAt: ticket.created_at
        }))
      }
    });
  } catch (error: any) {
    log.error('Get user analytics error', { error });
    res.status(500).json({
      message: 'Failed to fetch user analytics',
      error: error.message
    });
  }
};

export const getAgencyAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    const events = await db.find('events', { organizer_id: userId });
    const eventIds = events.map((event: any) => event.id);

    const tickets = await db.find('tickets', { event_id: eventIds }, {
      select: '*, event:event_id(title, date)'
    });
    const orders = await db.find('orders', { event_id: eventIds });

    const totalEvents = events.length;
    const totalTicketsSold = tickets.length;
    const totalRevenue = orders.reduce((sum: number, order: any) => sum + Number(order.total_ugx ?? order.total ?? 0), 0);
    const platformFees = totalRevenue * 0.035;
    const netRevenue = totalRevenue - platformFees;

    const now = new Date();
    const activeEvents = events.filter((event: any) =>
      new Date(event.date) > now && event.status === 'published'
    ).length;

    const monthlyRevenue: any[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const monthOrders = orders.filter((order: any) =>
        new Date(order.created_at) >= monthStart && new Date(order.created_at) <= monthEnd
      );

      const monthTotal = monthOrders.reduce((sum: number, order: any) => sum + Number(order.total_ugx ?? order.total ?? 0), 0);
      const monthTickets = tickets.filter((ticket: any) =>
        new Date(ticket.created_at) >= monthStart && new Date(ticket.created_at) <= monthEnd
      ).length;

      monthlyRevenue.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        revenue: monthTotal,
        tickets: monthTickets,
        events: monthOrders.length
      });
    }

    const eventPerformance = events.map((event: any) => {
      const eventTickets = tickets.filter((ticket: any) => ticket.event_id === event.id);
      const eventOrders = orders.filter((order: any) => order.event_id === event.id);
      const eventRevenue = eventOrders.reduce((sum: number, order: any) => sum + (order.total || 0), 0);

      const totalCapacity = (event.ticket_types || []).reduce((sum: number, type: any) => sum + (type.quantity || 0), 0);
      const soldTickets = eventTickets.length;
      const sellRate = totalCapacity > 0 ? (soldTickets / totalCapacity) * 100 : 0;

      return {
        id: event.id,
        title: event.title,
        date: event.date,
        status: event.status,
        soldTickets,
        totalCapacity,
        sellRate: Math.round(sellRate),
        revenue: eventRevenue
      };
    }).sort((a: any, b: any) => b.revenue - a.revenue);

    const topEvents = eventPerformance.slice(0, 5);

    res.json({
      success: true,
      analytics: {
        overview: {
          totalEvents,
          activeEvents,
          totalTicketsSold,
          totalRevenue,
          netRevenue,
          platformFees
        },
        monthlyRevenue,
        eventPerformance: topEvents,
        recentSales: tickets.slice(0, 10).map((ticket: any) => ({
          id: ticket.id,
          eventTitle: ticket.event?.title,
          customerName: `${ticket.customer_info?.firstName || ''} ${ticket.customer_info?.lastName || ''}`,
          amount: ticket.total_price,
          date: ticket.created_at
        }))
      }
    });
  } catch (error: any) {
    log.error('Get agency analytics error', { error });
    res.status(500).json({
      message: 'Failed to fetch agency analytics',
      error: error.message
    });
  }
};

export const getAdminAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const totalUsers = await db.count('users', {});
    const totalEvents = await db.count('events', {});
    const totalTickets = await db.count('tickets', {});
    const totalOrders = await db.count('orders', {});

    const agencies = await db.count('users', { role: 'agency' });

    const approvedResult = await db.query(
      `SELECT COUNT(*)::bigint AS count FROM users
       WHERE role = 'agency' AND agency_details->>'isApproved' = 'true'`,
    );
    const approvedAgencies = Number(approvedResult.rows[0]?.count || 0);
    const pendingAgencies = agencies - approvedAgencies;

    const approvedEvents = await db.count('events', { is_approved: true });
    const pendingEvents = await db.count('events', { is_approved: false });

    const orders = await db.find('orders', { payment_status: 'completed' });
    const totalRevenue = orders.reduce((sum: number, order: any) => sum + Number(order.total_ugx ?? order.total ?? 0), 0);
    const platformRevenue = totalRevenue * 0.035;

    const monthlyGrowth: any[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      const startStr = monthStart.toISOString();
      const endStr = monthEnd.toISOString();

      const monthUsers = await db.count('users', {
        created_at: { $gte: startStr, $lte: endStr }
      });

      const monthEvents = await db.count('events', {
        created_at: { $gte: startStr, $lte: endStr }
      });

      const monthOrders = await db.find('orders', {
        payment_status: 'completed',
        created_at: { $gte: startStr, $lte: endStr }
      });

      const monthRevenue = monthOrders.reduce((sum: number, order: any) => sum + Number(order.total_ugx ?? order.total ?? 0), 0);

      monthlyGrowth.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        users: monthUsers,
        events: monthEvents,
        revenue: monthRevenue,
        orders: monthOrders.length
      });
    }

    const userRoles = await db.rpc('group_users_by_role');
    const eventCategories = await db.rpc('group_events_by_category');

    const recentUsers = await db.find('users', {}, {
      sort: { column: 'created_at', ascending: false },
      range: [0, 4]
    });

    const recentEvents = await db.find('events', {}, {
      sort: { column: 'created_at', ascending: false },
      range: [0, 4],
      select: 'title, organizer_id, status, created_at, organizer:organizer_id(first_name, last_name)'
    });

    res.json({
      success: true,
      analytics: {
        overview: {
          totalUsers,
          totalEvents,
          totalTickets,
          totalRevenue,
          platformRevenue,
          agencies,
          approvedAgencies: approvedAgencies || 0,
          pendingAgencies,
          approvedEvents,
          pendingEvents
        },
        monthlyGrowth,
        userRoles: (userRoles as any[] || []).reduce((acc: any, role: any) => {
          acc[role.role] = role.count;
          return acc;
        }, {}),
        eventCategories: (eventCategories as any[] || []).reduce((acc: any, cat: any) => {
          acc[cat.category] = cat.count;
          return acc;
        }, {}),
        recentActivity: {
          users: recentUsers,
          events: recentEvents
        }
      }
    });
  } catch (error: any) {
    log.error('Get admin analytics error', { error });
    res.status(500).json({
      message: 'Failed to fetch admin analytics',
      error: error.message
    });
  }
};

export const getAdminFinancialAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const commissionService = new CommissionReportingService();
    
    const financialSummary = await commissionService.getPlatformFinancialSummary();
    
    const allEscrowTransactions = await db.find('escrow_transactions', {}, {
      select: '*, organizer:organizer_id(first_name, last_name, agency_details), event:event_id(title, date)',
      sort: { column: 'held_at', ascending: false }
    });
    
    const commissionByPlan: Record<string, number> = {
      starter: 0,
      professional: 0,
      enterprise: 0
    };
    
    (allEscrowTransactions as any[]).forEach((transaction: any) => {
      const rate = transaction.platform_commission_rate;
      if (rate === 0.035) commissionByPlan.starter += transaction.platform_commission;
      else if (rate === 0.029) commissionByPlan.professional += transaction.platform_commission;
      else if (rate === 0.025) commissionByPlan.enterprise += transaction.platform_commission;
    });
    
    const orders = await db.find('orders', { payment_status: 'completed' });
    const commissionByGateway: any = {};
    
    for (const order of orders as any[]) {
      const gateway = order.payment_gateway || 'flutterwave';
      if (!commissionByGateway[gateway]) {
        commissionByGateway[gateway] = {
          totalGross: 0,
          totalCommission: 0,
          transactionCount: 0
        };
      }
      
      const escrow = await db.findOne('escrow_transactions', { order_id: order.id });
      if (escrow) {
        const e = escrow as any;
        commissionByGateway[gateway].totalGross += e.gross_amount;
        commissionByGateway[gateway].totalCommission += e.platform_commission;
        commissionByGateway[gateway].transactionCount += 1;
      }
    }
    
    const escrowByStatus = await db.rpc('group_escrow_by_status');
    
    const escrowBalances: Record<string, number> = {
      held: 0,
      released: 0,
      paid_out: 0,
      refunded: 0
    };
    
    (escrowByStatus as any[] || []).forEach((item: any) => {
      if (item.status in escrowBalances) {
        escrowBalances[item.status] = item.total_amount;
      }
    });
    
    const pendingPayouts = await db.find('payouts', {
      status: ['pending', 'processing']
    }, {
      select: '*, organizer:organizer_id(first_name, last_name, agency_details), event:event_id(title)',
      sort: { column: 'created_at', ascending: false }
    });
    
    const totalPendingPayouts = (pendingPayouts as any[]).reduce((sum, p) => sum + (p.net_amount || 0), 0);
    
    const failedPayouts = await db.find('payouts', { status: 'failed' }, {
      select: '*, organizer:organizer_id(first_name, last_name, agency_details, email), event:event_id(title)',
      sort: { column: 'last_attempt_at', ascending: false },
      range: [0, 9]
    });
    
    const monthlyCommission: any[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      const startStr = monthStart.toISOString();
      const endStr = monthEnd.toISOString();
      
      const monthTransactions = await db.find('escrow_transactions', {
        held_at: { $gte: startStr, $lte: endStr }
      });
      
      const monthGross = (monthTransactions as any[]).reduce((sum, t) => sum + (t.gross_amount || 0), 0);
      const monthCommissionAmt = (monthTransactions as any[]).reduce((sum, t) => sum + (t.platform_commission || 0), 0);
      
      const monthPayouts = await db.find('payouts', {
        completed_at: { $gte: startStr, $lte: endStr },
        status: 'completed'
      });
      const monthPayoutTotal = (monthPayouts as any[]).reduce((sum, p) => sum + (p.net_amount || 0), 0);
      
      monthlyCommission.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        grossSales: monthGross,
        commission: monthCommissionAmt,
        payouts: monthPayoutTotal,
        transactionCount: monthTransactions.length
      });
    }
    
    const recentReports = await db.find('commission_reports', {}, {
      sort: { column: 'generated_at', ascending: false },
      range: [0, 4],
      select: '*, generated_by:generated_by(id, first_name, last_name)'
    });
    
    const topOrganizers = await db.rpc('top_organizers_by_revenue', { p_limit: 10 });
    
    for (const org of (topOrganizers as any[] || [])) {
      const user = await db.findById('users', org.organizer_id);
      const u = user as any;
      org.organizerName = u?.agency_details?.companyName || `${u?.first_name || ''} ${u?.last_name || ''}`.trim();
    }
    
    res.json({
      success: true,
      financialAnalytics: {
        summary: {
          totalPlatformRevenue: (financialSummary as any)?.totalPlatformRevenue,
          totalGrossSales: (financialSummary as any)?.totalGrossSales,
          currentEscrowBalance: (financialSummary as any)?.currentEscrowBalance,
          pendingPayouts: (financialSummary as any)?.pendingPayouts,
          averageCommissionRate: (financialSummary as any)?.averageCommissionRate,
          totalPendingPayoutAmount: totalPendingPayouts
        },
        commissionByPlan,
        commissionByGateway,
        escrowBalances,
        monthlyCommission,
        pendingPayouts: (pendingPayouts as any[]).map(p => ({
          id: p.id,
          organizerName: p.organizer?.agency_details?.companyName || 
                        `${p.organizer?.first_name || ''} ${p.organizer?.last_name || ''}`.trim(),
          eventTitle: p.event?.title,
          amount: p.net_amount,
          currency: p.currency,
          status: p.status,
          attempts: p.attempts,
          createdAt: p.created_at
        })),
        failedPayouts: (failedPayouts as any[]).map(p => ({
          id: p.id,
          organizerName: p.organizer?.agency_details?.companyName || 
                        `${p.organizer?.first_name || ''} ${p.organizer?.last_name || ''}`.trim(),
          organizerEmail: p.organizer?.email,
          eventTitle: p.event?.title,
          amount: p.net_amount,
          currency: p.currency,
          attempts: p.attempts,
          failureReason: p.failure_reason,
          lastAttemptAt: p.last_attempt_at
        })),
        recentReports: (recentReports as any[]).map(r => ({
          id: r.id,
          period: { start: r.period_start, end: r.period_end },
          totalCommission: r.total_commission,
          totalGrossSales: r.total_gross_sales,
          generatedAt: r.generated_at,
          generatedBy: `${r.generated_by?.first_name || ''} ${r.generated_by?.last_name || ''}`.trim()
        })),
        topOrganizers: (topOrganizers as any[] || []).map(o => ({
          organizerName: o.organizerName,
          totalGross: o.total_revenue,
          totalCommission: 0,
          totalNet: 0,
          transactionCount: o.transaction_count
        }))
      }
    });
  } catch (error: any) {
    log.error('Get admin financial analytics error', { error });
    res.status(500).json({
      message: 'Failed to fetch admin financial analytics',
      error: error.message
    });
  }
};

export const generateCommissionReport = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.body;
    const userId = req.user?.id;
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }

    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);
    if (Number.isNaN(parsedStartDate.getTime()) || Number.isNaN(parsedEndDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Start date and end date must be valid dates' });
    }
    if (parsedStartDate > parsedEndDate) {
      return res.status(400).json({ success: false, message: 'Start date must be on or before end date' });
    }
    
    const commissionService = new CommissionReportingService();
    const report = await commissionService.generateCommissionReport(
      parsedStartDate,
      parsedEndDate,
      userId || null
    );
    
    const r = report as any;
    
    res.json({
      success: true,
      report: {
        id: r.id,
        period: { start: r.period_start, end: r.period_end },
        totalGrossSales: r.total_gross_sales,
        totalCommission: r.total_commission,
        totalPayouts: r.total_payouts,
        totalRefunds: r.total_refunds,
        totalEscrowBalance: r.total_escrow_balance,
        commissionByPlan: r.commission_by_plan,
        commissionByGateway: r.commission_by_gateway,
        totalProcessingFees: r.total_processing_fees,
        transactionCount: r.transaction_count,
        organizerCount: r.organizer_count,
        generatedAt: r.generated_at
      }
    });
  } catch (error: any) {
    log.error('Generate commission report error', { error });
    res.status(500).json({
      message: 'Failed to generate commission report',
      error: error.message
    });
  }
};
