import { useEffect, useRef } from 'react';
import type { PlanSnapshot } from '../lib/workerApi';
import { buzz } from '../utils/geometry';

interface PaywallSheetProps {
  open: boolean;
  plan: PlanSnapshot | null;
  reason?: string;
  featureLabel?: string;
  onClose: () => void;
}

export function PaywallSheet({
  open,
  plan,
  reason,
  featureLabel,
  onClose,
}: PaywallSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  const freeLimits = plan?.limits;
  const proLimits = plan?.proLimits;
  const usage = plan?.usage;
  const enforced = Boolean(plan?.enforcementEnabled);

  return (
    <dialog
      ref={dialogRef}
      className="m3-sheet-dialog"
      aria-labelledby="m3-paywall-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="m3-sheet">
        <div className="m3-sheet-handle" aria-hidden="true" />
        <div className="m3-update-hero">
          <div className="m3-update-icon is-pro" aria-hidden="true">
            <span className="ms">workspace_premium</span>
          </div>
          <div className="m3-update-meta">
            <span className="m3-tonal-badge is-pro">
              {enforced ? 'Upgrade available' : 'Limits preview · Not active yet'}
            </span>
            <h2 id="m3-paywall-title">
              {featureLabel ? `Unlock ${featureLabel}` : 'Abbadon Pro'}
            </h2>
          </div>
        </div>

        <p className="m3-sheet-lead">
          {reason ||
            (enforced
              ? 'You reached your daily Free tier allowance. Upgrade to Pro for higher outreach limits and faster pacing.'
              : 'Free accounts currently enjoy full access while plans are being finalized. Here is what Pro will include when activated.')}
        </p>

        <div className="m3-plan-compare">
          <div className="m3-plan-col">
            <div className="m3-plan-head">
              <b>Free</b>
              <span>{freeLimits?.priceLabel || '$0/mo'}</span>
            </div>
            <ul>
              <li>{freeLimits?.dailyEmails ?? 10} emails / day</li>
              <li>{freeLimits?.dailyWhatsapp ?? 5} WhatsApp / day</li>
              <li>{freeLimits?.dailyDms ?? 5} DMs / day</li>
              <li>{freeLimits?.totalLeads ?? 40} saved leads</li>
            </ul>
            {usage && (
              <small className="m3-usage-foot">
                Today: {usage.dailyEmails} email · {usage.dailyWhatsapp} WA · {usage.dailyDms} DM
              </small>
            )}
          </div>
          <div className="m3-plan-col is-pro">
            <div className="m3-plan-head">
              <b>Pro</b>
              <span>{proLimits?.priceLabel || '$9/mo'}</span>
            </div>
            <ul>
              <li>{proLimits?.dailyEmails ?? 200} emails / day</li>
              <li>{proLimits?.dailyWhatsapp ?? 100} WhatsApp / day</li>
              <li>{proLimits?.dailyDms ?? 100} DMs / day</li>
              <li>Auto-send + faster pacing</li>
            </ul>
            <small className="m3-usage-foot">
              Up to {proLimits?.totalLeads ?? 5000} saved leads
            </small>
          </div>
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
            <span className="ms" aria-hidden="true">auto_awesome</span>
            <span>{enforced ? 'Continue with Pro' : 'Got it — keep using Free'}</span>
          </button>
          {enforced && (
            <button
              type="button"
              className="m3-btn-tonal"
              onClick={() => {
                buzz('detent');
                onClose();
              }}
            >
              Not now
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
