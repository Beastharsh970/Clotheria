import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ detail: 'No token provided' });
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);
      
      if (!user || !user.is_active) {
        return res.status(401).json({ detail: 'User not found or inactive' });
      }

      req.user = {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role
      };
      
      next();
    } catch (error) {
      return res.status(401).json({ detail: 'Invalid or expired token' });
    }
  } catch (error) {
    return res.status(500).json({ detail: 'Server error' });
  }
};

export const isVendor = (req, res, next) => {
  if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
    return res.status(403).json({ detail: 'Not authorized to access this resource' });
  }
  next();
};

export const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ detail: 'Admin access required' });
  }
  next();
};
