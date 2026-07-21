import { db } from '../utils/db';
import { EscrowTransaction, Order, Payout, CommissionReport } from '../models';

export interface PlatformFinancialSummary {
  totalPlatformRevenue: number;
  totalGrossSales: number;
  currentEscrowBalance: number;
  pendingPayouts: number;
  averageCommissionRate: number;
}

export class CommissionReportingService {
  async generateCommissionReport(
    startDate: Date,
    endDate: Date,
    generatedBy: string | null
  ): Promise<CommissionReport> {
    const transactions = await db.find<EscrowTransaction>('escrow_transactions', {
      held_at: { $gte: startDate, $lte: endDate },
      status: ['held', 'released', 'paid_out']
    }, { select: '*, organizer:organizer_id(*)' });

    const totalGrossSales = transactions.reduce((sum, t) => sum + t.gross_amount, 0);
    const totalCommission = transactions.reduce((sum, t) => sum + t.platform_commission, 0);

    const refunds = await db.find<Order>('orders', {
      payment_status: 'refunded',
      refunded_at: { $gte: startDate, $lte: endDate }
    });
    const totalRefunds = refunds.reduce((sum, o) => sum + (o.refund_amount || 0), 0);

    const payouts = await db.find<Payout>('payouts', {
      completed_at: { $gte: startDate, $lte: endDate },
      status: 'completed'
    });
    const totalPayouts = payouts.reduce((sum, p) => sum + p.net_amount, 0);

    const totalEscrowBalance = await db.rpc<number>('sum_escrow_total', { p_statuses: ['held'] });

    const commissionByPlan = { starter: 0, professional: 0, enterprise: 0 };
    for (const transaction of transactions) {
      const rate = transaction.platform_commission_rate;
      if (rate === 0.035) {
        commissionByPlan.starter += transaction.platform_commission;
      } else if (rate === 0.029) {
        commissionByPlan.professional += transaction.platform_commission;
      } else if (rate === 0.025) {
        commissionByPlan.enterprise += transaction.platform_commission;
      }
    }

    const commissionByGateway = { flutterwave: totalCommission };
    const totalProcessingFees = transactions.reduce((sum, t) => sum + t.payment_processing_fee, 0);

    const uniqueOrganizers = new Set(transactions.map(t => t.organizer_id));

    const report = await db.create<CommissionReport>('commission_reports', {
      period_start: startDate.toISOString(),
      period_end: endDate.toISOString(),
      total_gross_sales: totalGrossSales,
      total_commission: totalCommission,
      total_payouts: totalPayouts,
      total_refunds: totalRefunds,
      total_escrow_balance: totalEscrowBalance,
      commission_by_plan: commissionByPlan,
      commission_by_gateway: commissionByGateway,
      total_processing_fees: totalProcessingFees,
      transaction_count: transactions.length,
      organizer_count: uniqueOrganizers.size,
      generated_at: new Date().toISOString(),
      generated_by: generatedBy
    });

    if (!report) {
      throw new Error('Failed to create commission report');
    }

    return report;
  }

  async getPlatformFinancialSummary(): Promise<PlatformFinancialSummary> {
    const allTransactions = await db.find<EscrowTransaction>('escrow_transactions', {});

    const totalRevenue = allTransactions.reduce((sum, t) => sum + t.platform_commission, 0);
    const totalGrossSales = allTransactions.reduce((sum, t) => sum + t.gross_amount, 0);

    const totalEscrowBalance = await db.rpc<number>('sum_escrow_total', { p_statuses: ['held'] });

    const payoutsByStatus = await db.rpc<{ status: string; total: number }[]>('sum_payouts_by_status', {
      p_statuses: ['pending', 'processing']
    });
    const pendingPayouts = payoutsByStatus.reduce((sum, p) => sum + p.total, 0);

    const averageCommissionRate = totalGrossSales > 0 ? totalRevenue / totalGrossSales : 0;

    return {
      totalPlatformRevenue: totalRevenue,
      totalGrossSales,
      currentEscrowBalance: totalEscrowBalance,
      pendingPayouts,
      averageCommissionRate
    };
  }

  async getCommissionBreakdownByPlan(
    startDate: Date,
    endDate: Date
  ): Promise<{ starter: number; professional: number; enterprise: number }> {
    const transactions = await db.find<EscrowTransaction>('escrow_transactions', {
      held_at: { $gte: startDate, $lte: endDate },
      status: ['held', 'released', 'paid_out']
    });

    const breakdown = { starter: 0, professional: 0, enterprise: 0 };

    for (const transaction of transactions) {
      const rate = transaction.platform_commission_rate;
      if (rate === 0.035) {
        breakdown.starter += transaction.platform_commission;
      } else if (rate === 0.029) {
        breakdown.professional += transaction.platform_commission;
      } else if (rate === 0.025) {
        breakdown.enterprise += transaction.platform_commission;
      }
    }

    return breakdown;
  }

  async getCommissionBreakdownByGateway(
    startDate: Date,
    endDate: Date
  ): Promise<{ flutterwave: number }> {
    const transactions = await db.find<EscrowTransaction>('escrow_transactions', {
      held_at: { $gte: startDate, $lte: endDate },
      status: ['held', 'released', 'paid_out']
    });

    const totalCommission = transactions.reduce((sum, t) => sum + t.platform_commission, 0);

    return { flutterwave: totalCommission };
  }

  async getCommissionReports(
    startDate?: Date,
    endDate?: Date
  ): Promise<CommissionReport[]> {
    const query: Record<string, any> = {};

    if (startDate) query.period_start = { $gte: startDate };
    if (endDate) {
      if (query.period_start) {
        query.period_start.$lte = endDate;
      } else {
        query.period_start = { $lte: endDate };
      }
    }

    return db.find<CommissionReport>('commission_reports', query, {
      select: '*, generated_by:generated_by(first_name, last_name, email)',
      sort: { column: 'period_start', ascending: false }
    });
  }

  async getCommissionReportById(reportId: string): Promise<CommissionReport | null> {
    return db.findById<CommissionReport>('commission_reports', reportId,
      '*, generated_by:generated_by(first_name, last_name, email)'
    );
  }
}
