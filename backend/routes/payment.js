const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Plans: keep this in one place so frontend and backend stay in sync.
const PLANS = {
  starter: { label: 'Starter Pack', credits: 20, amountInr: 299 },
  pro: { label: 'Pro Pack', credits: 60, amountInr: 699 },
  unlimited: { label: 'Unlimited Monthly', credits: null, amountInr: 1499, setsPlan: 'unlimited' }
};

router.get('/plans', (req, res) => {
  res.json({ plans: PLANS });
});

// ---- Create a Razorpay order for the chosen plan ----
router.post('/create-order', requireAuth, async (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS[planId];
    if (!plan) return res.status(400).json({ error: 'Unknown plan.' });

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        error: 'Payments are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env'
      });
    }

    const order = await razorpay.orders.create({
      amount: plan.amountInr * 100, // paise
      currency: 'INR',
      receipt: `rcpt_${uuidv4().slice(0, 12)}`,
      notes: { userId: req.userId, planId }
    });

    db.insert('payments', {
      id: uuidv4(),
      userId: req.userId,
      orderId: order.id,
      paymentId: null,
      amount: plan.amountInr,
      status: 'created',
      plan: planId,
      createdAt: new Date().toISOString()
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      plan
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create order.', detail: err.message });
  }
});

// ---- Verify payment signature after Razorpay checkout completes ----
router.post('/verify', requireAuth, (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = req.body;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      db.updateOne('payments', (p) => p.orderId === razorpay_order_id, { status: 'failed' });
      return res.status(400).json({ error: 'Payment verification failed.' });
    }

    db.updateOne('payments', (p) => p.orderId === razorpay_order_id, {
      status: 'paid',
      paymentId: razorpay_payment_id
    });

    const plan = PLANS[planId];
    const user = db.findOne('users', (u) => u.id === req.userId);

    if (plan.setsPlan) {
      db.updateOne('users', (u) => u.id === req.userId, { plan: plan.setsPlan });
    } else {
      db.updateOne('users', (u) => u.id === req.userId, { credits: user.credits + plan.credits });
    }

    const updated = db.findOne('users', (u) => u.id === req.userId);
    res.json({ success: true, user: { credits: updated.credits, plan: updated.plan } });
  } catch (err) {
    res.status(500).json({ error: 'Verification error.', detail: err.message });
  }
});

module.exports = router;
