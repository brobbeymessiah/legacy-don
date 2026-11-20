import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import './LegacyGiving.css';

type GivingConfig = {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
};
const config = (import.meta as ImportMeta & { env: GivingConfig }).env;

export function LegacyGivingPage({ donor = false }: { donor?: boolean }) {
  return (
    <main className="legacy-giving">
      <div className="legacy-giving-shell">
        <Link to="/" className="legacy-home"></Link>
        <img className="legacy-giving-logo" src="/images/legacy-50.jpeg" alt="50 — A Life Worth Reading" />
        <nav className="legacy-giving-tabs" aria-label="Giving">
          <NavLink to="/legacy-50/give" end>Details</NavLink>
          <NavLink to="/legacy-50/give/donor">Donor information</NavLink>
        </nav>
        {donor ? <DonorForm /> : <BankDetails />}
      </div>
    </main>
  );
}

function BankDetails() {
  return (
    <section className="legacy-giving-content">
      <h1></h1>
      <dl className="legacy-bank-card">
        <div><dt>Bank name</dt><dd>Republic Bank - Madina Branch</dd></div>
        <CopyableNumber label="Account number" number="0391070226301" />
        <div><dt>Account name</dt><dd>The Reframe Organization LBG</dd></div>
        <CopyableNumber label="Mobile Money" number="0559188700" />
      </dl>
    </section>
  );
}

function CopyableNumber({ label, number }: { label: string; number: string }) {
  const [message, setMessage] = useState('');
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(resetTimer.current);
  }, []);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(number);
      window.clearTimeout(resetTimer.current);
      setMessage('Copied.');
      resetTimer.current = window.setTimeout(() => setMessage(''), 2000);
    } catch {
      window.clearTimeout(resetTimer.current);
      setMessage('Could not copy automatically. Select the number to copy it manually.');
    }
  }

  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <div className="legacy-copy-row">
          <span>{number}</span>
          <button type="button" aria-label={`Copy ${label}`} onClick={copyNumber}>Copy</button>
        </div>
        <div className="legacy-copy-status" role="status">{message}</div>
      </dd>
    </div>
  );
}

function DonorForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');
  const [error, setError] = useState('');
  const ready = Boolean(config.VITE_SUPABASE_URL && config.VITE_SUPABASE_PUBLISHABLE_KEY);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const fullName = String(data.get('full_name') ?? '').trim();
    const amountText = String(data.get('amount') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const amount = Number(amountText);
    setError('');
    if (!fullName || !Number.isFinite(amount) || amount <= 0 || !/^\d+(\.\d{1,2})?$/.test(amountText)) {
      setError('Enter your full name and an amount greater than zero, with up to two decimal places.');
      return;
    }
    if (!phone && !email) {
      setError('Enter a phone number, an email address, or both.');
      return;
    }
    if (!ready) {
      setError('Submissions will be available soon. Please check back.');
      return;
    }
    setStatus('sending');
    try {
      const response = await fetch(config.VITE_SUPABASE_URL!.replace(/\/$/, '') + '/rest/v1/donor_intentions', {
        method: 'POST',
        headers: {
          apikey: config.VITE_SUPABASE_PUBLISHABLE_KEY!,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          full_name: fullName,
          intended_amount: amountText,
          currency: String(data.get('currency')),
          phone: phone || null,
          email: email || null,
        }),
      });
      if (!response.ok) throw new Error('Submission failed');
      setStatus('success');
    } catch {
      setStatus('idle');
      setError('We could not confirm your submission. Please check your connection and try again.');
    }
  }

  if (status === 'success') {
    return (
      <section className="legacy-giving-content legacy-giving-success" role="status">
        <h1>Thank you</h1>
        <p>Your giving details have been received.</p>
        <Link className="legacy-giving-button" to="/legacy-50/give">View bank details</Link>
      </section>
    );
  }

  return (
    <section className="legacy-giving-content">
      <form onSubmit={submit}>
        <fieldset disabled={status === 'sending'}>
          <label htmlFor="legacy-name">Full name</label>
          <input id="legacy-name" name="full_name" autoComplete="name" maxLength={160} required />
          <div className="legacy-amount-row">
            <div>
              <label htmlFor="legacy-amount">Intended amount</label>
              <input id="legacy-amount" name="amount" type="number" inputMode="decimal" min="0.01" max="9999999999.99" step="0.01" required />
            </div>
            <div>
              <label htmlFor="legacy-currency">Currency</label>
              <select id="legacy-currency" name="currency" defaultValue="GHS">
                <option value="GHS">GHS</option><option value="USD">USD</option><option value="GBP">GBP</option>
              </select>
            </div>
          </div>
          <label htmlFor="legacy-phone">Phone number</label>
          <input id="legacy-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} aria-describedby="legacy-contact-help" />
          <label htmlFor="legacy-email">Email address</label>
          <input id="legacy-email" name="email" type="email" autoComplete="email" maxLength={254} aria-describedby="legacy-contact-help" />
          <p id="legacy-contact-help" className="legacy-field-help">Enter a phone number, an email address, or both.</p>
          <p className="legacy-field-help">We will use these details to record and follow up on your intended gift.</p>
          {error && <p className="legacy-form-error" role="alert">{error}</p>}
          <button className="legacy-giving-button" type="submit" disabled={!ready || status === 'sending'}>
            {status === 'sending' ? 'Submitting…' : 'Submit details'}
          </button>
        </fieldset>
      </form>
    </section>
  );
}
