const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppState = require('./models/AppState');
const User = require('./models/User');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/billnow';
const JWT_SECRET = process.env.JWT_SECRET || 'billnow-dev-secret';
const APP_STATE_KEY = 'billnow-main-state';

app.use(cors());
app.use(express.json());

function createToken(user) {
  return jwt.sign(
    {
      userId: String(user._id),
      role: user.role,
      name: user.name,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;

    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'BillNow backend is running' });
});

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    // if (role && role !== 'Staff') {
    //   return res.status(403).json({ message: 'Admin account creation is not allowed' });
    // }

    const existingUser = await User.findOne({ email: email.toLowerCase() }).lean();
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'Staff',
    });

    const token = createToken(user);

    return res.status(201).json({
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Signup failed', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = createToken(user);

    return res.json({
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to verify session', error: error.message });
  }
});

app.get('/api/state', authMiddleware, async (req, res) => {
  try {
    let state = await AppState.findOne({ key: APP_STATE_KEY }).lean();

    // Backward compatibility: migrate existing per-user state to shared state once
    if (!state) {
      const previousState = await AppState.findOne({
        key: { $exists: false },
      })
        .sort({ updatedAt: -1 })
        .lean();

      if (previousState) {
        const { _id, userId, ...rest } = previousState;
        state = await AppState.findOneAndUpdate(
          { key: APP_STATE_KEY },
          { ...rest, key: APP_STATE_KEY },
          { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
        ).lean();
      }
    }

    if (!state) {
      return res.json({
        role: req.user.role,
        activePage: 'Dashboard',
        products: [],
        bills: [],
        currentInvoice: 1,
        revenue: 0,
        customerDetails: { customerName: '', phoneNumber: '' },
        currentBillItems: [],
      });
    }

    return res.json({ ...state, role: req.user.role });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch app state', error: error.message });
  }
});

app.put('/api/state', authMiddleware, async (req, res) => {
  try {
    const payload = req.body;

    const updatedState = await AppState.findOneAndUpdate(
      { key: APP_STATE_KEY },
      { ...payload, key: APP_STATE_KEY },
      { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json(updatedState);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to save app state', error: error.message });
  }
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    app.listen(PORT, () => {
      console.log(`BillNow API running on http://localhost:${PORT}`);
      console.log('Connected to MongoDB and using database: billnow');
    });
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}

startServer();
