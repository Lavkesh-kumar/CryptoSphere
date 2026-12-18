import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import dotenv from 'dotenv';

dotenv.config();
const SECRET_KEY = process.env.SECRET_KEY;

const auth = async (req, res, next) => {
  try {
    const header = req.header('Authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new Error('please authenticate');

    const decoded = jwt.verify(token, SECRET_KEY);

    const user = await User.findOne({ _id: decoded.userId });
    if (!user) throw new Error('please authenticate');

    // Reject tokens issued before the user's last logout.
    if (user.tokenValidAfter && decoded.iat * 1000 < user.tokenValidAfter.getTime()) {
      throw new Error('please authenticate');
    }

    req.token = token;
    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'please authenticate' });
  }
};

export default auth;
