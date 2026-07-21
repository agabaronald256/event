import { Request, Response } from 'express';
import { db } from '../utils/db';
import { User } from '../types/database';
import EscrowService from '../services/EscrowService';
import { getLogger } from '../utils/logger';

const log = getLogger('payoutController.ts');

interface AuthRequest extends Request {
  user?: User;
}

const escrowService = new EscrowService();

export const getOrganizerEarnings = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (req.user?.role !== 'agency') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only event organizers can view earnings' 
      });
    }

    const earnings = await escrowService.getOrganizerEarnings(userId);

    res.json({
      success: true,
      earnings
    });
  } catch (error: any) {
    log.error('Get organizer earnings error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get earnings' 
    });
  }
};

export const getPayoutHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (req.user?.role !== 'agency') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only event organizers can view payout history' 
      });
    }

    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const query: any = { organizer_id: userId };
    if (status) {
      query.status = status;
    }

    const payouts = await db.find('payouts', query, {
      select: '*, event:event_id(title, date)',
      sort: { column: 'created_at', ascending: false },
      range: [skip, skip + parseInt(limit as string) - 1]
    });

    const total = await db.count('payouts', query);

    res.json({
      success: true,
      payouts,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error: any) {
    log.error('Get payout history error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get payout history' 
    });
  }
};

export const getPayoutDetails = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { payoutId } = req.params;

    const payout = await db.findById('payouts', payoutId, '*, event:event_id(title, date, location)');

    if (!payout) {
      return res.status(404).json({ 
        success: false, 
        message: 'Payout not found' 
      });
    }

    const p = payout as any;
    if (p.organizer_id !== userId && req.user?.role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized to view this payout' 
      });
    }

    res.json({
      success: true,
      payout
    });
  } catch (error: any) {
    log.error('Get payout details error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get payout details' 
    });
  }
};

export const getEscrowTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (req.user?.role !== 'agency') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only event organizers can view escrow transactions' 
      });
    }

    const { status, eventId } = req.query;

    const query: any = { organizer_id: userId };
    if (status) {
      query.status = status;
    }
    if (eventId) {
      query.event_id = eventId;
    }

    const transactions = await db.find('escrow_transactions', query, {
      select: '*, event:event_id(title, date), order:order_id(order_number, total)',
      sort: { column: 'created_at', ascending: false }
    });

    res.json({
      success: true,
      transactions
    });
  } catch (error: any) {
    log.error('Get escrow transactions error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get escrow transactions' 
    });
  }
};

export const requestPayout = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (req.user?.role !== 'agency') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only event organizers can request payouts' 
      });
    }

    const { eventId } = req.body;

    if (!eventId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Event ID is required' 
      });
    }

    const payout = await escrowService.createPayoutForEvent(eventId, userId);

    res.json({
      success: true,
      message: 'Payout request created successfully',
      payout
    });
  } catch (error: any) {
    log.error('Request payout error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to request payout' 
    });
  }
};

export const getEarningsByEvent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (req.user?.role !== 'agency') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only event organizers can view earnings breakdown' 
      });
    }

    const transactions = await db.rpc('get_earnings_by_event', { p_organizer_id: userId });

    res.json({
      success: true,
      earnings: transactions || []
    });
  } catch (error: any) {
    log.error('Get earnings by event error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get earnings breakdown' 
    });
  }
};
