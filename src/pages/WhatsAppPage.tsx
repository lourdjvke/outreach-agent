import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Link } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { dispatchNativeWhatsApp, isMachApkRuntime } from '../lib/machNotify';
import { type LiveWhatsAppLead } from '../lib/workerApi';
import { buzz } from '../utils/geometry';

type WhatsAppFilter = 'unattended' | 'attended' | 'bad' | 'all';

function isBadLead(l: LiveWhatsAppLead): boolean {
  return Boolean(l.badLead || l.notOnWhatsapp || l.deliveryStatus === 'not_on_whatsapp' || l.deliveryStatus === 'bad_lead');
}

export function WhatsAppPage() {
  const {
    whatsappLeads,
    toggleWhatsAppAttended,
    updateWhatsAppLeadState,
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
  const badCount = whatsappLeads.filter(isBadLead).length;
  const unattendedCount = whatsappLeads.filter((l) => !l.attended && !isBadLead(l)).length;
  const attendedCount = whatsappLeads.filter((l) => l.attended && !isBadLead(l)).length;

  const visibleLeads = whatsappLeads.filter((l) => {
    if (filter === 'bad') return isBadLead(l);
    if (filter === 'unattended') return !l.attended && !isBadLead(l);
    if (filter === 'attended') return Boolean(l.attended) && !isBadLead(l);
    return true;
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => {
        setCopiedId(id);
        buzz('toggleOn');
        window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
      },
      () => buzz('detent')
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
          allowManualOpenWithoutA11y: true,
          skipIfExistingChat: true,
          returnToApp: settings.autoSendReturnAfter !== false,
        });

        if (nativeRes.notOnWhatsapp || nativeRes.badLead || nativeRes.status === 'not_on_whatsapp') {
          await updateWhatsAppLeadState(lead.id, {
            attended: true,
            badLead: true,
            notOnWhatsapp: true,
            deliveryStatus: 'not_on_whatsapp',
            lastError: 'Number is not registered on WhatsApp.',
          });
          setDispatchNotice({
            type: 'warn',
            text: `${lead.name} (+${cleanPhone}) is not on WhatsApp — marked as bad lead so it will not retry.`,
          });
          return;
        }

        if (nativeRes.alreadyContacted || nativeRes.status === 'already_contacted') {
          await updateWhatsAppLeadState(lead.id, {
            attended: true,
            alreadyContacted: true,
            deliveryStatus: 'already_contacted',
            lastError: 'Existing WhatsApp conversation found on this device.',
          });
          setDispatchNotice({
            type: 'ok',
            text: `Skipped ${lead.name} — existing WhatsApp chat found, marked as attended.`,
          });
          return;
        }

        if (nativeRes.ok) {
          const isSent =
            nativeRes.status === 'sent_local_reply' ||
            nativeRes.status === 'assisted_send_clicked' ||
            Boolean(nativeRes.assistClickedSend);
          await updateWhatsAppLeadState(lead.id, {
            attended: isSent,
            autoSent: isSent,
            sentPackage: nativeRes.package || target.packageName || '',
            deliveryStatus: isSent ? 'auto_sent' : 'opened_in_app',
          });
          if (nativeRes.status === 'sent_local_reply') {
            setDispatchNotice({ type: 'ok', text: `Replied silently to ${lead.name} without opening WhatsApp.` });
          } else {
            const appLabel = (nativeRes.package || target.packageName) === 'com.whatsapp.w4b' ? 'WhatsApp Business' : 'WhatsApp';
            setDispatchNotice({
              type: isSent ? 'ok' : 'warn',
              text: isSent
                ? `Auto-sent via ${appLabel} and marked attended.`
                : `Opened in ${appLabel}. Turn on Android Accessibility in Settings for hands-free auto-send.`,
            });
          }
          return;
        }

        setDispatchNotice({
          type: 'warn',
          text:
            nativeRes.error === 'requested_whatsapp_app_not_installed'
              ? 'Selected WhatsApp app is not installed. Pick your installed app in Settings.'
              : nativeRes.needsAccessibility
              ? 'Enable Android Accessibility in Settings to auto-send without hijacking your screen.'
              : `Could not dispatch (${nativeRes.error || 'send_failed'}). Check permissions in Settings.`,
        });
        return;
      }

      await updateWhatsAppLeadState(lead.id, {
        attended: true,
        deliveryStatus: 'opened_in_app',
      }).catch(() => {});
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

  const statusMeta = (lead: LiveWhatsAppLead): { label: string; tone: string } => {
    if (isBadLead(lead)) return { label: 'Not on WA · Bad lead', tone: 'is-bad' };
    if (lead.alreadyContacted || lead.deliveryStatus === 'already_contacted') return { label: 'Already contacted', tone: 'is-info' };
    if (lead.autoSent || lead.deliveryStatus === 'auto_sent') return { label: 'Auto-sent', tone: 'is-ok' };
    if (lead.deliveryStatus === 'needs_accessibility') return { label: 'Needs Accessibility', tone: 'is-warn' };
    if (lead.waitingForUnlock || lead.deliveryStatus === 'queued_unlock') return { label: 'Waiting for unlock', tone: 'is-info' };
    if (lead.deliveryStatus === 'send_failed') return { label: 'Send failed', tone: 'is-bad' };
    if (lead.deliveryStatus === 'opened_in_app') return { label: 'Opened in app', tone: 'is-info' };
    if (lead.deliveryStatus === 'queued' && !lead.attended) return { label: 'Queued · paced', tone: 'is-info' };
    if (lead.attended) return { label: 'Attended', tone: 'is-ok' };
    return { label: 'Draft ready', tone: 'is-neutral' };
  };

  const filterTabs: { id: WhatsAppFilter; label: string; count: number }[] = [
    { id: 'unattended', label: 'Pending', count: unattendedCount },
    { id: 'attended', label: 'Sent', count: attendedCount },
    { id: 'bad', label: 'Bad', count: badCount },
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
          <Icon name="warning" size={18} />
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
            ? 'All caught up — no pending WhatsApp leads right now.'
            : filter === 'bad'
            ? 'No bad leads detected.'
            : 'No leads in this view yet.'}
        </p>
      ) : (
        <div className="wa-cards-grid">
          {visibleLeads.map((lead) => {
            const cleanPhone = (lead.phone || '').replace(/[^\d]/g, '');
            const waHref = cleanPhone
              ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lead.message)}`
              : `https://wa.me/?text=${encodeURIComponent(lead.message)}`;
            const isSending = sendingId === lead.id;
            const bad = isBadLead(lead);
            const chip = statusMeta(lead);
            return (
              <article className="lead wa-lead-card" key={lead.id}>
                <div className="lead-head-row">
                  <div className="wa-lead-meta">
                    <b>{lead.name}</b>
                    <small>
                      {lead.category || 'Lead'}
                      {cleanPhone ? ` · +${cleanPhone}` : ''}
                    </small>
                    <span className={`wa-status-chip ${chip.tone}`}>{chip.label}</span>
                  </div>
                  <button
                    type="button"
                    aria-pressed={Boolean(lead.attended)}
                    aria-label={lead.attended ? 'Attended — tap to mark pending' : 'Mark as attended'}
                    title={lead.attended ? 'Attended' : 'Mark as attended'}
                    className={`wa-double-check-btn ${lead.attended ? 'is-done tc tactile-bg-green' : ''}`}
                    onClick={() => {
                      buzz(lead.attended ? 'detent' : 'toggleOn');
                      void toggleWhatsAppAttended(lead.id, !lead.attended);
                    }}
                  >
                    <Icon name="done_all" size={18} />
                  </button>
                </div>
                <p>{lead.message}</p>
                {lead.lastError && !lead.autoSent && (
                  <small className="wa-lead-note">{lead.lastError}</small>
                )}
                <div className="lead-actions">
                  {!bad && (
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
                      <span>{isSending ? 'Sending…' : lead.attended ? 'Open chat' : 'Send on WhatsApp'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="copy-icon-btn wa-copy-btn"
                    aria-label={copiedId === lead.id ? 'Draft copied' : 'Copy draft'}
                    onClick={() => handleCopy(lead.id, lead.message)}
                  >
                    <Icon name={copiedId === lead.id ? 'check' : 'content_copy'} size={18} />
                  </button>
                  {!bad && (
                    <button
                      type="button"
                      className="copy-icon-btn wa-flag-btn"
                      aria-label="Flag not on WhatsApp"
                      title="Mark as not on WhatsApp"
                      onClick={() => {
                        buzz('detent');
                        void updateWhatsAppLeadState(lead.id, {
                          attended: true,
                          badLead: true,
                          notOnWhatsapp: true,
                          deliveryStatus: 'not_on_whatsapp',
                          lastError: 'Flagged manually as not on WhatsApp.',
                        });
                      }}
                    >
                      <Icon name="person_off" size={18} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
