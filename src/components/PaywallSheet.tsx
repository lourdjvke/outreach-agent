import { useEffect, useRef, useState } from 'react';
import type { PlanSnapshot } from '../lib/workerApi';
import { buzz } from '../utils/geometry';

interface PaywallSheetProps {
  open: boolean;
  plan: PlanSnapshot | null;
  reason?: string;
  featureLabel?: string;
  onClose: () => void;
}

export function PaywallSheet({ open, plan, reason, featureLabel, onClose }: PaywallSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [selectedTier, setSelectedTier] = useState<'pro' | 'premium'>('pro');

  // Strict rule: do NOT render any upgrade/paywall UI unless the Cloudflare Worker
  // limiter flag (enforcementEnabled) is explicitly turned ON.
  const limiterActive = Boolean(plan?.enforcementEnabled);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && limiterActive && !dlg.open) {
      dlg.showModal();
    } else if ((!open || !limiterActive) && dlg.open) {
      dlg.close();
    }
  }, [open, limiterActive]);

  if (!limiterActive || !plan) return null;

  const pro = plan.plans?.pro || plan.proLimits;
  const premium = plan.plans?.premium || plan.premiumLimits || {
    tier: 'premium',
    label: 'Premium',
    priceNgn: 12000,
    priceLabel: '₦12,000/mo',
    dailyEmails: 500,
    dailyWhatsapp: 250,
    dailyDms: 250,
    totalLeads: 15000,
    autoSendEnabled: true,
    minSendIntervalSec: 35,
  };

  return (
    <dialog
      ref={dialogRef}
      className="m3-sheet-dialog"
      aria-labelledby="ab-paywall-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="ab-paywall-sheet">
        <div className="m3-sheet-handle" aria-hidden="true" />
        <p className="perm-eyebrow" style={{ marginBottom: 8 }}>UPGRADE</p>
        <h2 id="ab-paywall-title">
          {featureLabel ? `Unlock ${featureLabel}` : 'Choose your monthly plan'}
        </h2>
        <p className="ab-paywall-sub">
          {reason === 'daily_whatsapp_limit'
            ? 'You hit today’s Free WhatsApp allowance.'
            : reason === 'daily_email_limit'
            ? 'You hit today’s Free email allowance.'
            : reason === 'daily_dm_limit'
            ? 'You hit today’s Free DM allowance.'
            : 'Keep automated outreach running across Gmail, WhatsApp, and Telegram.'}
        </p>

        <div className="ab-tier-list" role="radiogroup" aria-label="Monthly plans in Nigerian Naira">
          <button
            type="button"
            role="radio"
            aria-checked={selectedTier === 'pro'}
            className={`ab-tier-row ${selectedTier === 'pro' ? 'is-selected' : ''}`}
            onClick={() => {
              buzz('detent');
              setSelectedTier('pro');
            }}
          >
            <div className="ab-tier-head">
              <strong>{pro.label || 'Pro'}</strong>
              <span className="ab-tier-price">{pro.priceLabel || '₦4,500/mo'}</span>
            </div>
            <p>
              {pro.dailyEmails} emails · {pro.dailyWhatsapp} WhatsApp · {pro.dailyDms} DMs/day
            </p>
            <span className="ab-tier-note">Auto-send across all connectors</span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={selectedTier === 'premium'}
            className={`ab-tier-row ${selectedTier === 'premium' ? 'is-selected' : ''}`}
            onClick={() => {
              buzz('detent');
              setSelectedTier('premium');
            }}
          >
            <div className="ab-tier-head">
              <strong>{premium.label || 'Premium'}</strong>
              <span className="ab-tier-price">{premium.priceLabel || '₦12,000/mo'}</span>
            </div>
            <p>
              {premium.dailyEmails} emails · {premium.dailyWhatsapp} WhatsApp · {premium.dailyDms} DMs/day
            </p>
            <span className="ab-tier-note">Highest volume + priority pacing</span>
          </button>
        </div>

        <div className="m3-sheet-actions">
          <button
            type="button"
            className="m3-btn-primary"
            onClick={() => {
              buzz('toggleOn');
              onClose();
            }}
          >
            Continue with {selectedTier === 'premium' ? (premium.priceLabel || '₦12,000/mo') : (pro.priceLabel || '₦4,500/mo')}
          </button>
          <button
            type="button"
            className="m3-btn-tonal"
            onClick={() => {
              buzz('detent');
              onClose();
            }}
          >
            Maybe later
          </button>
        </div>
      </div>
    </dialog>
  );
}
