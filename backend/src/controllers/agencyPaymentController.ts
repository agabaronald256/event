import { Request, Response } from 'express';
import axios from 'axios';
import { db } from '../utils/db';
import { User } from '../types/database';
import { sendEmail } from '../utils/sendEmail';
import { getLogger } from '../utils/logger';
import { getFrontendUrl } from '../utils/frontendUrl';

const log = getLogger('agencyPaymentController.ts');

interface AuthRequest extends Request {
  user?: User;
}

const SUBSCRIPTION_PLANS: Record<string, { name: string; price: number; features: string[]; duration: number }> = {
  basic: {
    name: 'Basic Plan',
    price: 50000,
    features: ['Up to 5 events per month', 'Basic analytics', 'Email support'],
    duration: 30
  },
  premium: {
    name: 'Premium Plan', 
    price: 150000,
    features: ['Up to 20 events per month', 'Advanced analytics', 'Priority support', 'Featured event placement'],
    duration: 30
  },
  enterprise: {
    name: 'Enterprise Plan',
    price: 300000,
    features: ['Unlimited events', 'Full analytics suite', '24/7 support', 'Custom branding', 'API access'],
    duration: 30
  }
};

export const getSubscriptionPlans = async (req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      plans: SUBSCRIPTION_PLANS
    });
  } catch (error: any) {
    log.error('Get subscription plans error', { error });
    res.status(500).json({
      message: 'Failed to fetch subscription plans',
      error: error.message
    });
  }
};

export const initiateAgencyPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { plan } = req.body;
    const userId = req.user?.id;

    if (!SUBSCRIPTION_PLANS[plan]) {
      return res.status(400).json({
        message: 'Invalid subscription plan'
      });
    }

    const user = await db.findById('users', userId || '');
    if (!user || user.role !== 'agency') {
      return res.status(403).json({
        message: 'Access denied. Agency account required.'
      });
    }

    const selectedPlan = SUBSCRIPTION_PLANS[plan];
    
    const paymentReference = `AGY-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

    const paymentData = {
      reference: paymentReference,
      amount: selectedPlan.price,
      currency: 'UGX',
      customer: {
        email: user.email,
        name: `${user.first_name} ${user.last_name}`,
        phone: user.phone
      },
      plan: plan,
      redirect_url: getFrontendUrl('/agency/payment-callback'),
      payment_options: 'mobilemoney,card,banktransfer'
    };

    if (user.agency_details) {
      const updatedAgencyDetails = {
        ...(user.agency_details as any),
        paymentStatus: 'pending',
        subscriptionPlan: plan
      };
      await db.update('users', userId || '', { agency_details: updatedAgencyDetails });
    }

    res.json({
      success: true,
      message: 'Payment initiated successfully',
      paymentData,
      paymentUrl: `https://checkout.flutterwave.com/v3/hosted/pay/${paymentReference}`
    });

  } catch (error: any) {
    log.error('Initiate agency payment error', { error });
    res.status(500).json({
      message: 'Failed to initiate payment',
      error: error.message
    });
  }
};

export const handlePaymentCallback = async (req: AuthRequest, res: Response) => {
  try {
    const { reference, status, transaction_id } = req.body;

    if (status !== 'successful' || !transaction_id) {
      return res.status(400).json({
        message: 'Payment was not successful'
      });
    }

    const userId = req.user?.id;

    // Verify transaction with Flutterwave API
    try {
      const { data: verification } = await axios.get(
        `https://api.flutterwave.com/v3/transactions/${transaction_id}/verify`,
        {
          headers: {
            Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (verification.status !== 'success' || verification.data?.status !== 'successful') {
        return res.status(400).json({ message: 'Payment verification failed' });
      }

      if (verification.data.amount !== SUBSCRIPTION_PLANS[req.body.plan]?.price) {
        return res.status(400).json({ message: 'Payment amount mismatch' });
      }
    } catch (verifyError: any) {
      log.error('Payment verification error', { error: (verifyError as Error)?.message || verifyError });
      return res.status(400).json({ message: 'Payment verification failed' });
    }
    const user = await db.findById('users', userId || '');

    if (!user || !user.agency_details) {
      return res.status(404).json({
        message: 'User or agency details not found'
      });
    }

    const currentDate = new Date();
    const expiryDate = new Date(currentDate);
    const agencyDetails = user.agency_details as any;
    const plan = agencyDetails.subscriptionPlan;
    const planDuration = SUBSCRIPTION_PLANS[plan]?.duration || 30;
    expiryDate.setDate(currentDate.getDate() + planDuration);

    const updatedAgencyDetails = {
      ...agencyDetails,
      paymentStatus: 'completed',
      paymentId: transaction_id,
      isApproved: true,
      subscriptionExpiry: expiryDate.toISOString()
    };

    await db.update('users', userId || '', { agency_details: updatedAgencyDetails });

    try {
      const emailContent = `
        <h2>🎉 Agency Account Approved!</h2>
        <p>Dear ${user.first_name},</p>
        <p>Congratulations! Your agency account has been automatically approved after successful payment confirmation.</p>
        
        <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Account Details:</h3>
          <ul>
            <li><strong>Company:</strong> ${agencyDetails.companyName}</li>
            <li><strong>Plan:</strong> ${SUBSCRIPTION_PLANS[plan]?.name}</li>
            <li><strong>Subscription Expires:</strong> ${expiryDate.toLocaleDateString()}</li>
            <li><strong>Payment ID:</strong> ${transaction_id}</li>
          </ul>
        </div>

        <h3>What's Next?</h3>
        <ol>
          <li>Login to your dashboard</li>
          <li>Create your first event</li>
          <li>Start selling tickets immediately</li>
        </ol>

        <p>You can now create events and start selling tickets on the Evince Events platform!</p>
        
        <div style="margin: 30px 0;">
          <a href="${process.env.FRONTEND_URL}/dashboard" 
             style="background: #ea580c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Access Your Dashboard
          </a>
        </div>

        <p>If you have any questions, please contact our support team.</p>
        <p>Welcome to Evince Events!</p>
      `;

      await sendEmail({
        email: user.email,
        subject: '🎉 Agency Account Approved - Start Creating Events!',
        message: 'Your agency account has been approved!',
        html: emailContent
      });
    } catch (emailError) {
      log.error('Failed to send approval email', { error: emailError });
    }

    const updatedUser = await db.findById('users', userId || '');

    res.json({
      success: true,
      message: 'Payment confirmed and agency account approved automatically!',
      user: {
        id: updatedUser?.id,
        firstName: updatedUser?.first_name,
        lastName: updatedUser?.last_name,
        email: updatedUser?.email,
        role: updatedUser?.role,
        agencyDetails: (updatedUser as any)?.agency_details
      }
    });

  } catch (error: any) {
    log.error('Handle payment callback error', { error });
    res.status(500).json({
      message: 'Failed to process payment callback',
      error: error.message
    });
  }
};

export const getAgencySubscription = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const user = await db.findById('users', userId || '');

    if (!user || user.role !== 'agency' || !user.agency_details) {
      return res.status(403).json({
        message: 'Access denied. Agency account required.'
      });
    }

    const agencyDetails = user.agency_details as any;
    const now = new Date();
    const isExpired = agencyDetails.subscriptionExpiry && 
                     new Date(agencyDetails.subscriptionExpiry) < now;

    res.json({
      success: true,
      subscription: {
        plan: agencyDetails.subscriptionPlan,
        status: agencyDetails.paymentStatus,
        isApproved: agencyDetails.isApproved,
        expiryDate: agencyDetails.subscriptionExpiry,
        isExpired,
        daysRemaining: agencyDetails.subscriptionExpiry ? 
          Math.max(0, Math.ceil((new Date(agencyDetails.subscriptionExpiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : 0
      }
    });

  } catch (error: any) {
    log.error('Get agency subscription error', { error });
    res.status(500).json({
      message: 'Failed to fetch subscription details',
      error: error.message
    });
  }
};
