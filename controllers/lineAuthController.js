const axios = require('axios');
const crypto = require('crypto');
const { User } = require('../models');
const jwt = require('jsonwebtoken');

// LINE OAuth URLs
const LINE_AUTH_BASE_URL = 'https://access.line.me/oauth2/v2.1/authorize';
const LINE_TOKEN_URL = 'https://api.line.me/oauth2/v2.1/token';
const LINE_PROFILE_URL = 'https://api.line.me/v2/profile';

// Generate LINE login URL
exports.getLineAuthUrl = (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  const nonce = crypto.randomBytes(16).toString('hex');
  
  // Save state in session or temporary storage for verification
  // For production, use Redis or database
  req.session = req.session || {};
  req.session.lineState = state;
  
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: process.env.LINE_CHANNEL_ID,
    redirect_uri: process.env.LINE_CALLBACK_URL,
    state: state,
    scope: 'profile openid email',
    nonce: nonce,
  });
  
  const authUrl = `${LINE_AUTH_BASE_URL}?${params}`;
  
  res.json({ authUrl });
};

// Handle LINE callback
exports.lineCallback = async (req, res) => {
  try {
    const { code, state } = req.query;
    
    // Verify state to prevent CSRF attacks
    if (!req.session || state !== req.session.lineState) {
      return res.status(400).json({ message: '不正なリクエストです' });
    }
    
    // Exchange code for access token
    const tokenResponse = await axios.post(LINE_TOKEN_URL, new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.LINE_CALLBACK_URL,
      client_id: process.env.LINE_CHANNEL_ID,
      client_secret: process.env.LINE_CHANNEL_SECRET,
    }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    
    const { access_token, id_token } = tokenResponse.data;
    
    // Get user profile
    const profileResponse = await axios.get(LINE_PROFILE_URL, {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    
    const lineProfile = profileResponse.data;
    
    // Find or create user
    let user = await User.findOne({
      where: { lineUserId: lineProfile.userId }
    });
    
    if (!user) {
      // Create new user with LINE account
      user = await User.create({
        name: lineProfile.displayName,
        email: `line_${lineProfile.userId}@manabilink.local`, // Placeholder email
        password: crypto.randomBytes(32).toString('hex'), // Random password
        lineUserId: lineProfile.userId,
        profileImageUrl: lineProfile.pictureUrl,
        role: 'participant',
        isActive: true,
      });
    } else {
      // Update existing user
      await user.update({
        name: lineProfile.displayName,
        profileImageUrl: lineProfile.pictureUrl,
      });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Redirect to frontend with token
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/line-callback?token=${token}`);
    
  } catch (error) {
    console.error('LINE callback error:', error);
    res.status(500).json({ message: 'LINE認証に失敗しました' });
  }
};

// Link existing account with LINE
exports.linkLineAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    const { code } = req.body;
    
    // Exchange code for access token
    const tokenResponse = await axios.post(LINE_TOKEN_URL, new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.LINE_CALLBACK_URL,
      client_id: process.env.LINE_CHANNEL_ID,
      client_secret: process.env.LINE_CHANNEL_SECRET,
    }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    
    const { access_token } = tokenResponse.data;
    
    // Get user profile
    const profileResponse = await axios.get(LINE_PROFILE_URL, {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    
    const lineProfile = profileResponse.data;
    
    // Check if LINE ID is already linked to another account
    const existingUser = await User.findOne({
      where: { lineUserId: lineProfile.userId }
    });
    
    if (existingUser && existingUser.id !== userId) {
      return res.status(400).json({ 
        message: 'このLINEアカウントは既に別のアカウントに連携されています' 
      });
    }
    
    // Update user with LINE ID
    const user = await User.findByPk(userId);
    await user.update({
      lineUserId: lineProfile.userId,
      profileImageUrl: user.profileImageUrl || lineProfile.pictureUrl,
    });
    
    res.json({ 
      message: 'LINEアカウントの連携が完了しました',
      lineDisplayName: lineProfile.displayName,
    });
    
  } catch (error) {
    console.error('Link LINE account error:', error);
    res.status(500).json({ message: 'LINE連携に失敗しました' });
  }
};

// Unlink LINE account
exports.unlinkLineAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findByPk(userId);
    if (!user.lineUserId) {
      return res.status(400).json({ message: 'LINEアカウントが連携されていません' });
    }
    
    await user.update({ lineUserId: null });
    
    res.json({ message: 'LINEアカウントの連携を解除しました' });
    
  } catch (error) {
    console.error('Unlink LINE account error:', error);
    res.status(500).json({ message: 'LINE連携解除に失敗しました' });
  }
};

// Send LINE notification
exports.sendLineNotification = async (userId, message) => {
  try {
    const user = await User.findByPk(userId);
    if (!user || !user.lineUserId) {
      console.log('User does not have LINE account linked');
      return false;
    }
    
    // This would require LINE Messaging API setup
    // For now, just log the attempt
    console.log(`Would send LINE message to user ${user.lineUserId}: ${message}`);
    
    // In production, implement LINE Messaging API
    // const response = await axios.post('https://api.line.me/v2/bot/message/push', {
    //   to: user.lineUserId,
    //   messages: [{ type: 'text', text: message }]
    // }, {
    //   headers: {
    //     'Authorization': `Bearer ${process.env.LINE_MESSAGING_API_TOKEN}`,
    //     'Content-Type': 'application/json'
    //   }
    // });
    
    return true;
  } catch (error) {
    console.error('Send LINE notification error:', error);
    return false;
  }
};