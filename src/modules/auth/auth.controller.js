import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import App from './app.model.js';

// POST /oauth/apps — register a new developer app
export const registerApp = async (req, res, next) => {
  try {
    const { name, owner } = req.body;

    if (!name || !owner) {
      return res.status(400).json({ error: 'name and owner are required' });
    }

    // Generate credentials
    const clientId = uuidv4();
    const clientSecret = uuidv4();

    // Hash the secret before storing
    const hashedSecret = await bcrypt.hash(clientSecret, 10);

    // Save app to DB
    const app = await App.create({
      name,
      owner,
      clientId,
      clientSecret: hashedSecret,
    });

    // Return the RAW secret once — developer must save it
    res.status(201).json({
      message: 'App registered successfully. Save your clientSecret — it will not be shown again.',
      appId: app._id,
      clientId,
      clientSecret, // raw, only returned once
    });

  } catch (err) {
    next(err);
  }
};

// POST /oauth/token — exchange credentials for access token
export const getToken = async (req, res, next) => {
  try {
    const { clientId, clientSecret } = req.body;

    if (!clientId || !clientSecret) {
      return res.status(400).json({ error: 'clientId and clientSecret are required' });
    }

    // Find the app
    const app = await App.findOne({ clientId });
    if (!app) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify secret
    const isValid = await bcrypt.compare(clientSecret, app.clientSecret);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate access token
    const token = jwt.sign(
      { appId: app._id, clientId: app.clientId },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      access_token: token,
      token_type: 'Bearer',
      expires_in: 3600,
    });

  } catch (err) {
    next(err);
  }
};