import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

function loadRazorpay() {
  return new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const PLAN_META = {
  starter: { icon: '🚀', highlight: false, tag: null },
  pro: { icon: '⚡', highlight: true, tag: 'Most Popular' },
  unlimited: { icon: '∞', highlight: false, tag: null }
};

export default function Pricing() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState(null);
  const [payingPlan, setPayingPlan] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.plans().then(d => setPlans(d.plans)).catch(() => {}); }, []);

  async function handleBuy(planId) {
    if (!user) { navigate('/signup'); return; }
    setError(''); setPayingPlan(planId);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Could not load Razorpay.');
      const order = await api.createOrder(planId);
      const rzp = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency,
        name: 'TailorFit AI', description: order.plan.label, order_id: order.orderId,
        theme: { color: '#6C63FF' },
        handler: async (response) => {
          const verify = await api.verifyPayment({ ...response, planId });
          refreshUser(verify.user);
          navigate('/dashboard');
        },
        modal: { ondismiss: () => setPayingPlan(null) }
      });
      rzp.open();
    } catch (err) { setError(err.message); setPayingPlan(null); }
  }

  return (
    <div className="container" style={{ padding: '60px 24px 96px' }}>
      <div style={{ textAlign: 'center', marginBottom: 52 }}>
        <p style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>PRICING</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: 700, marginBottom: 14 }}>
          Start free. Pay as you grow.
        </h1>
        <p style={{ color: 'var(--text-2)', fontSize: 16, maxWidth: 480, margin: '0 auto' }}>
          3 free credits on signup. Top up when you need more, or go unlimited during active job hunts.
        </p>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: 24 }}>{error}</div>}

      {!plans ? (
        <div style={{ textAlign: 'center', color: 'var(--text-3)', padding: 40 }}>Loading plans…</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, maxWidth: 900, margin: '0 auto' }}>
          {/* Free tier */}
          <div className="card">
            <div style={{ fontSize: 26, marginBottom: 12 }}>🎁</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Free</h3>
            <p style={{ fontFamily: 'monospace', fontSize: 30, fontWeight: 700, marginBottom: 6 }}>₹0</p>
            <p style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 20 }}>3 credits on signup</p>
            <ul style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 2, listStyle: 'none', marginBottom: 24 }}>
              <li>✓ 3 resume tailorings</li>
              <li>✓ ATS scoring</li>
              <li>✓ Career coach chat</li>
              <li>✓ Job finder</li>
            </ul>
            <Link to="/signup" className="btn btn-ghost btn-full">Get started free</Link>
          </div>

          {Object.entries(plans).map(([id, plan]) => {
            const meta = PLAN_META[id] || {};
            return (
              <div key={id} className="card" style={meta.highlight ? {
                border: '1px solid var(--accent)', position: 'relative'
              } : {}}>
                {meta.tag && (
                  <div style={{
                    position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                    background: 'var(--accent)', color: '#fff', fontSize: 11, fontWeight: 700,
                    padding: '3px 12px', borderRadius: 20, letterSpacing: '0.06em', whiteSpace: 'nowrap'
                  }}>{meta.tag}</div>
                )}
                <div style={{ fontSize: 26, marginBottom: 12 }}>{meta.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 6 }}>{plan.label}</h3>
                <p style={{ fontFamily: 'monospace', fontSize: 30, fontWeight: 700, marginBottom: 2 }}>
                  ₹{plan.amountInr}
                  {id === 'unlimited' && <span style={{ fontSize: 14, color: 'var(--text-3)' }}>/mo</span>}
                </p>
                <p style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 20 }}>
                  {id === 'unlimited' ? 'Unlimited tailorings' : `${plan.credits} credits`}
                </p>
                <ul style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 2, listStyle: 'none', marginBottom: 24 }}>
                  <li>✓ Resume tailoring</li>
                  <li>✓ ATS scoring + keywords</li>
                  <li>✓ Cover letter generation</li>
                  <li>✓ Career coach</li>
                  <li>✓ Job finder</li>
                </ul>
                <button className={`btn btn-full ${meta.highlight ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => handleBuy(id)} disabled={payingPlan === id}>
                  {payingPlan === id ? <><div className="spinner" />Opening…</> : `Choose ${plan.label}`}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
