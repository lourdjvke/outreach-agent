import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { dispatchNativeWhatsApp, isMachApkRuntime } from '../lib/machNotify';
import { type LiveWhatsAppLead } from '../lib/workerApi';
import { buzz } from '../utils/geometry';

type WhatsAppFilter = 'unattended' | 'attended' | 'all';

export function WhatsAppPage() {
  const {
    whatsappLeads,
    toggleWhatsAppAttended,
    alerts,
    resolveAlert,
    settings,
    installedLocalApps,
    accessibilityReady,
  } = useOutreach();
  const [filter, setFilter] = useState<WhatsAppFilter>('unattended');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [dispatchNotice, setDispatchNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  const inMachApk = isMachApkRuntime();
  const dupAlerts = alerts.filter((a) => !a.resolved && a.type === 'duplicate_whatsapp');
  const unattendedCount = whatsappLeads.filter((l) => !l.attended).length;
  const attendedCount = whatsappLeads.filter((l) => l.attended).length;

  const visibleLeads = whatsappLeads.filter((l) => {
    if (filter === 'unattended') return !l.attended;
    if (filter === 'attended') return Boolean(l.attended);
    return true;
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => {
        setCopiedId(id);
        buzz('toggleOn');
        window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
      },
      () => {
        buzz('detent');
      }
    );
  };

  const resolvePreferredWaTarget = (lead: LiveWhatsAppLead): { packageName?: string; channel: string } => {
    const installedIds = new Set(installedLocalApps.filter((a) => a.installed).map((a) => a.id));
    if (lead.targetChannel === 'whatsapp_business' && installedIds.has('whatsapp_business')) {
      return { packageName: 'com.whatsapp.w4b', channel: 'whatsapp_business' };
    }
    if (lead.targetChannel === 'whatsapp' && installedIds.has('whatsapp')) {
      return { packageName: 'com.whatsapp', channel: 'whatsapp' };
    }
    if (settings.whatsappAppPreference === 'business' && installedIds.has('whatsapp_business')) {
      return { packageName: 'com.whatsapp.w4b', channel: 'whatsapp_business' };
    }
    if (installedIds.has('whatsapp')) {
      return { packageName: 'com.whatsapp', channel: 'whatsapp' };
    }
    if (installedIds.has('whatsapp_business')) {
      return { packageName: 'com.whatsapp.w4b', channel: 'whatsapp_business' };
    }
    return { channel: 'whatsapp' };
  };

  const handleSendWhatsApp = async (lead: LiveWhatsAppLead, waHref: string) => {
    if (sendingId === lead.id) return;
    setSendingId(lead.id);
    setDispatchNotice(null);
    buzz('swooshUp');
    const cleanPhone = (lead.phone || '').replace(/[^\d]/g, '');
    try {
      if (inMachApk && cleanPhone) {
        const target = resolvePreferredWaTarget(lead);
        const nativeRes = await dispatchNativeWhatsApp({
          to: cleanPhone,
          sender: lead.name,
          text: lead.message,
          packageName: target.packageName,
          channel: target.channel,
          preferReply: true,
          assistAutoSend: accessibilityReady,
          returnToApp: settings.autoSendReturnToApp ?? true,
          cloudPhoneNumberId: settings.waCloudPhoneId,
          cloudAccessToken: settings.waCloudToken,
        });
        if (nativeRes.ok) {
          if (!lead.attended) {
            await toggleWhatsAppAttended(lead.id, true).catch(() => {});
          }
          if (nativeRes.status === 'sent_local_reply') {
            setDispatchNotice({ type: 'ok', text: `Replied silently to ${lead.name} in background without opening WhatsApp.` });
          } else if (nativeRes.status === 'sent_cloud_api') {
            setDispatchNotice({ type: 'ok', text: `Sent silently to ${lead.name} via WhatsApp Cloud API.` });
          } else {
            const appLabel = (nativeRes.package || target.packageName) === 'com.whatsapp.w4b' ? 'WhatsApp Business' : 'WhatsApp';
            setDispatchNotice({
              type: 'ok',
              text: nativeRes.assistClickedSend
                ? `Auto-sent via ${appLabel}.`
                : `Opened directly in ${appLabel}. Enable Android Accessibility in Settings for auto-tap Send.`,
            });
          }
          return;
        }
        setDispatchNotice({
          type: 'warn',
          text: nativeRes.error === 'requested_whatsapp_app_not_installed'
            ? 'Selected WhatsApp app is not installed. Pick your installed app in Settings -> Device Auto-Send.'
            : `Could not dispatch directly (${nativeRes.error || 'bridge_error'}). Check permissions in Settings -> Device Auto-Send.`,
        });
        return;
      }

      if (!lead.attended) {
        await toggleWhatsAppAttended(lead.id, true).catch(() => {});
      }
      const link = document.createElement('a');
      link.href = waHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setSendingId(null);
    }
  };

  const statusBadgeText = (lead: LiveWhatsAppLead): string => {
    if (lead.autoSent || lead.deliveryStatus === 'auto_sent') return 'Auto-sent';
    if (lead.deliveryStatus === 'queued' && !lead.attended) return 'Auto-send queued';
    if (lead.attended) return 'Attended';
    return 'Draft ready';
  };

  const filterTabs: { id: WhatsAppFilter; label: string; count: number }[] = [
    { id: 'unattended', label: 'Unattended', count: unattendedCount },
    { id: 'attended', label: 'Attended', count: attendedCount },
    { id: 'all', label: 'All', count: whatsappLeads.length },
  ];

  return (
    <section className="oa-view wa-bare-view" aria-label="WhatsApp">
      <h2 className="tactile-color-green wa-bare-title">Business contacts</h2>
      <div
        className="oa-group stats-window-switch wa-filter-group"
        role="tablist"
        aria-label="Filter WhatsApp contacts"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'on' : ''}
              onClick={() => {
                setFilter(tab.id);
                buzz('detent');
              }}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {dispatchNotice && (
        <div
          className="oa-alert-banner"
          role="status"
          style={dispatchNotice.type === 'ok' ? { background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.28)' } : undefined}
        >
          <span className={dispatchNotice.type === 'ok' ? 'ms tactile-color-green' : 'ms'}>
            {dispatchNotice.type === 'ok' ? 'check_circle' : 'settings'}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <small>{dispatchNotice.text}</small>
          </div>
          {dispatchNotice.type === 'warn' && (
            <Link to="/settings" className="settings-signout-btn" onClick={() => buzz('detent')}>
              Settings
            </Link>
          )}
        </div>
      )}

      {dupAlerts.length > 0 && (
        <div className="oa-alert-banner" role="alert">
          <span className="ms">warning</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b>{dupAlerts[0].title}</b>
            <small>{dupAlerts[0].detail}</small>
          </div>
          <button
            type="button"
            className="settings-signout-btn"
            onClick={() => {
              buzz('detent');
              void resolveAlert(dupAlerts[0].id, true);
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      {whatsappLeads.length === 0 ? (
        <p className="oa-empty-flat">
          No WhatsApp leads logged yet. Drafts generated by Abbadon appear here with duplicate-number protection built in.
        </p>
      ) : visibleLeads.length === 0 ? (
        <p className="oa-empty-flat">
          {filter === 'unattended'
            ? 'All caught up — no unattended WhatsApp leads right now.'
            : 'No attended WhatsApp leads yet.'}
        </p>
      ) : (
        <div className="wa-cards-grid">
          {visibleLeads.map((lead) => {
            const cleanPhone = (lead.phone || '').replace(/[^\d]/g, '');
            const waHref = cleanPhone
              ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lead.message)}`
              : `https://wa.me/?text=${encodeURIComponent(lead.message)}`;
            const isSending = sendingId === lead.id;
            return (
              <article className="lead wa-lead-card" key={lead.id}>
                <div className="lead-head-row">
                  <div className="wa-lead-meta">
                    <b>{lead.name}</b>
                    <small>
                      {lead.category || 'Lead'}
                      {cleanPhone ? ` · +${cleanPhone}` : ''} · {statusBadgeText(lead)}
                    </small>
                  </div>
                  <button
                    type="button"
                    aria-pressed={Boolean(lead.attended)}
                    aria-label={lead.attended ? 'Attended — tap to mark pending' : 'Mark as attended'}
                    title={lead.attended ? 'Attended' : 'Mark as attended'}
                    className={`wa-double-check-btn ${
                      lead.attended ? 'is-done tc tactile-bg-green' : ''
                    }`}
                    onClick={() => {
                      buzz(lead.attended ? 'detent' : 'toggleOn');
                      void toggleWhatsAppAttended(lead.id, !lead.attended);
                    }}
                  >
                    <span className="ms">done_all</span>
                  </button>
                </div>
                <p>{lead.message}</p>
                <div className="lead-actions">
                  <button
                    type="button"
                    disabled={isSending}
                    className={`send tc tactile-bg-green ${isSending ? 'is-sending' : ''}`}
                    onClick={() => void handleSendWhatsApp(lead, waHref)}
                  >
                    {isSending ? (
                      <span className="wa-spinner" aria-hidden="true" />
                    ) : (
                      <img src="./assets/tactile/whatsapp.svg" alt="" />
                    )}
                    <span>{isSending ? 'Sending…' : 'Send on WhatsApp'}</span>
                  </button>
                  <button
                    type="button"
                    className="copy-icon-btn wa-copy-btn"
                    aria-label={copiedId === lead.id ? 'Draft copied' : 'Copy draft'}
                    onClick={() => handleCopy(lead.id, lead.message)}
                  >
                    <span className="ms">
                      {copiedId === lead.id ? 'check' : 'content_copy'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
