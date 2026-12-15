import { Request, Response } from 'express';
import { db } from '../utils/db';
import { User } from '../types/database';
import { getLogger } from '../utils/logger';

const log = getLogger('userController.ts');

interface AuthRequest extends Request {
  user?: User;
}

function serializeUser(user: User) {
  return {
    id: user.id,
    _id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email,
    role: user.role,
    isVerified: user.is_verified,
    agencyDetails: user.agency_details,
    phone: user.phone,
    avatar: user.avatar,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const query: any = {};
    
    if (req.query.role) {
      query.role = req.query.role;
    }

    if (req.query.search) {
      const searchTerm = `%${req.query.search}%`;
      query.$or = [
        { first_name: searchTerm },
        { last_name: searchTerm },
        { email: searchTerm }
      ];
    }

    const rows = await db.find<User>('users', query, {
      sort: { column: 'created_at', ascending: false },
      range: [skip, skip + limit - 1]
    });
    const users = rows.map(serializeUser);

    const total = await db.count('users', query);

    res.json({
      success: true,
      users,
      pagination: {
        page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    log.error('Get all users error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUser = async (req: AuthRequest, res: Response) => {
  try {
    const user = await db.findById('users', req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.user?.id !== req.params.id && req.user?.role !== 'owner') {
      return res.status(403).json({ message: 'Not authorized to view this profile' });
    }

    res.json({
      success: true,
      user: serializeUser(user as User)
    });
  } catch (error) {
    log.error('Get user error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { firstName, lastName, phone, avatar, agencyDetails } = req.body;

    if (req.user?.id !== req.params.id && req.user?.role !== 'owner') {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    const updateData: any = { first_name: firstName, last_name: lastName, phone, avatar };
    
    if (agencyDetails && req.user?.role === 'agency') {
      updateData.agency_details = agencyDetails;
    }

    const user = await db.update('users', req.params.id, updateData);

    res.json({
      success: true,
      user: serializeUser(user as User)
    });
  } catch (error) {
    log.error('Update user error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await db.findById('users', req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await db.delete_('users', req.params.id);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    log.error('Delete user error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const approveAgency = async (req: Request, res: Response) => {
  try {
    const user = await db.findById('users', req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'agency') {
      return res.status(400).json({ message: 'User is not an agency' });
    }

    if (!user.agency_details) {
      return res.status(400).json({ message: 'Agency details not found' });
    }

    const updatedAgencyDetails = {
      ...(user.agency_details as any),
      isApproved: true
    };

    await db.update('users', req.params.id, { agency_details: updatedAgencyDetails });

    const updatedUser = await db.findById('users', req.params.id);

    res.json({
      success: true,
      message: 'Agency approved successfully',
      user: serializeUser(updatedUser as User)
    });
  } catch (error) {
    log.error('Approve agency error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const verifyUser = async (req: Request, res: Response) => {
  try {
    const user = await db.findById('users', req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await db.update('users', req.params.id, { is_verified: true });

    res.json({
      success: true,
      message: 'User verified successfully',
      user: serializeUser(await db.findById<User>('users', req.params.id) as User)
    });
  } catch (error) {
    log.error('Verify user error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};
