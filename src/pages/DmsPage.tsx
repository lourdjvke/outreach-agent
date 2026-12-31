import { useState } from 'react';
import { useOutreach } from '../context/OutreachContext';
import { dispatchNativeLocalApp, isMachApkRuntime } from '../lib/machNotify';
import { type LiveLocalOutreachDraft } from '../lib/workerApi';
import { buzz } from '../utils/geometry';

function formatChannelName(raw: string): string {
  const k = raw.toLowerCase();
  if (k === 'whatsapp_business') return 'WhatsApp Business';
  if (k === 'whatsapp') return 'WhatsApp';
  if (k === 'linkedin') return 'LinkedIn';
  if (k === 'instagram') return 'Instagram';
  if (k === 'x' || k === 'twitter') return 'X (Twitter)';
  if (k === 'facebook') return 'Facebook';
  if (k === 'messenger') return 'Messenger';
  if (k === 'telegram') return 'Telegram';
  if (k === 'signal') return 'Signal';
  if (k === 'gmail') return 'Gmail';
  if (k === 'sms') return 'Messages';
  return raw || 'App';
}

export function DmsPage() {
  const {
    dms,
    localDrafts,
    settings,
    accessibilityReady,
    openItemSheet,
  } = useOutreach();
  const inMachApk = isMachApkRuntime();
  const [sendingDraftId, setSendingDraftId] = useState<string | null>(null);

  const handleSendDraft = async (draft: LiveLocalOutreachDraft) => {
    if (sendingDraftId === draft.id) return;
    setSendingDraftId(draft.id);
    buzz('swooshUp');
    try {
      if (inMachApk) {
        const res = await dispatchNativeLocalApp({
          channel: draft.channel,
          packageName: draft.packageName,
          to: draft.to,
          sender: draft.to,
          uri: draft.uri,
          subject: draft.subject,
          text: draft.message,
          preferReply: true,
          assistAutoSend: accessibilityReady,
          returnToApp: settings.autoSendReturnAfter !== false,
        });
        if (res.ok) return;
      }
      if (draft.uri && /^https?:\/\//i.test(draft.uri)) {
        const a = document.createElement('a');
        a.href = draft.uri;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } finally {
      setSendingDraftId(null);
    }
  };

  const draftStatusText = (d: LiveLocalOutreachDraft): string => {
    if (d.autoSent || d.deliveryStatus === 'auto_sent') return 'Auto-sent';
    if (d.status === 'dispatched') return 'Dispatched';
    if (d.status === 'queued' || d.deliveryMode === 'auto_send') return 'Auto-send queued';
    return 'Draft only';
  };

  return (
    <section className="oa-view" aria-label="DMs">
      {localDrafts.length > 0 && (
        <div className="oa-card">
          <h2 className="tactile-color-violet">Cloud drafts &amp; queue</h2>
          <div className="oa-list">
            {localDrafts.map((draft) => {
              const chLabel = formatChannelName(draft.channel);
              const statusLabel = draftStatusText(draft);
              const bg =
                draft.autoSent || draft.status === 'dispatched'
                  ? '#a9ecd4'
                  : draft.status === 'queued'
                  ? '#c9c3fb'
                  : '#eceafd';
              return (
                <div
                  key={draft.id}
                  className="oa-row"
                  style={{ alignItems: 'center', gap: 10 }}
                >
                  <button
                    type="button"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      flex: 1,
                      minWidth: 0,
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      textAlign: 'left',
                      color: 'inherit',
                      cursor: 'pointer',
                    }}
                    onClick={(e) =>
                      openItemSheet(
                        e.currentTarget,
                        {
                          id: draft.id,
                          icon: 'send',
                          title: draft.name,
                          meta: `${chLabel} · ${statusLabel}`,
                          bg,
                          detail: draft.message,
                        },
                        draft.uri ? { label: `Open ${chLabel}`, href: draft.uri } : undefined
                      )
                    }
                  >
                    <span className="oa-dot ms" style={{ background: bg }}>
                      send
                    </span>
                    <span className="oa-row-text">
                      <b>{draft.name}</b>
                      <small>{chLabel} · {statusLabel}</small>
                    </span>
                  </button>
                  {(inMachApk || draft.uri) && (
                    <button
                      type="button"
                      className="settings-signout-btn"
                      disabled={sendingDraftId === draft.id}
                      onClick={() => void handleSendDraft(draft)}
                    >
                      {sendingDraftId === draft.id ? 'Sending…' : inMachApk ? 'Send' : 'Open'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="oa-card">
        <h2 className="tactile-color-blue">Outbound DMs</h2>
        {dms.length === 0 ? (
          <p className="oa-empty-card">
            No outbound DMs logged yet. Messages sent or queued by Abbadon on LinkedIn, X, or Instagram appear here.
          </p>
        ) : (
          <div className="oa-list">
            {dms.map((dm) => {
              const status = dm.replied ? 'Replied' : dm.status || 'Sent';
              const bg = dm.replied ? '#a9ecd4' : '#c9c3fb';
              const meta = `${dm.platform || 'DM'} · ${status}`;
              return (
                <button
                  key={dm.id}
                  type="button"
                  className="oa-row"
                  onClick={(e) =>
                    openItemSheet(e.currentTarget, {
                      id: dm.id,
                      icon: 'forum',
                      title: dm.title,
                      meta,
                      bg,
                      detail: dm.detail || 'Logged by Abbadon.',
                    })
                  }
                >
                  <span className="oa-dot ms" style={{ background: bg }}>
                    forum
                  </span>
                  <span className="oa-row-text">
                    <b>{dm.title}</b>
                    <small>{meta}</small>
                  </span>
                  <span className="ms">chevron_right</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
