import { useState } from 'react';
import { Icon } from '../components/Icon';
import { useOutreach } from '../context/OutreachContext';
import { type JobFilter } from '../types/outreach';
import { buzz } from '../utils/geometry';

const FILTERS: JobFilter[] = ['All', 'Contacts', 'Social'];

function SocialLogo({ platform }: { platform: string }) {
  const p = platform.toLowerCase();
  if (p === 'x' || p === 'twitter') {
    return (
      <svg viewBox="0 0 24 24" className="social-logo-svg" aria-hidden="true">
        <path
          fill="currentColor"
          d="M18.244 2H21l-6.52 7.452L22 22h-6.068l-4.75-6.212L5.744 22H2.986l6.973-7.97L2 2h6.222l4.294 5.676L18.244 2Zm-.968 18h1.527L7.345 3.9H5.706L17.276 20Z"
        />
      </svg>
    );
  }
  if (p === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" className="social-logo-svg" aria-hidden="true">
        <path
          fill="currentColor"
          d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z"
        />
      </svg>
    );
  }
  if (p === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" className="social-logo-svg" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 2.2c3.2 0 3.584.012 4.85.07 1.17.054 1.805.249 2.228.413a3.7 3.7 0 0 1 1.377.895 3.7 3.7 0 0 1 .895 1.377c.164.423.36 1.058.413 2.228.058 1.266.07 1.65.07 4.85s-.012 3.584-.07 4.85c-.054 1.17-.249 1.805-.413 2.228a3.9 3.9 0 0 1-2.272 2.272c-.423.164-1.058.36-2.228.413-1.266.058-1.65.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.054-1.805-.249-2.228-.413a3.7 3.7 0 0 1-1.377-.895 3.7 3.7 0 0 1-.895-1.377c-.164-.423-.36-1.058-.413-2.228C2.212 15.584 2.2 15.2 2.2 12s.012-3.584.07-4.85c.054-1.17.249-1.805.413-2.228a3.7 3.7 0 0 1 .895-1.377 3.7 3.7 0 0 1 1.377-.895c.423-.164 1.058-.36 2.228-.413C8.416 2.212 8.8 2.2 12 2.2Zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 8.58a3.38 3.38 0 1 1 0-6.76 3.38 3.38 0 0 1 0 6.76Zm6.6-8.78a1.22 1.22 0 1 1-2.44 0 1.22 1.22 0 0 1 2.44 0Z"
        />
      </svg>
    );
  }
  if (p === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" className="social-logo-svg" aria-hidden="true">
        <path
          fill="currentColor"
          d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.27-1.74-4.79-4.07-4.79-1.88 0-2.72 1.03-3.19 1.76V8.5H9.8c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1 1.85 2.48v5.89h3.42v-6.48Z"
        />
      </svg>
    );
  }
  return <Icon name="public" size={18} />;
}

function platformLabel(raw?: string): string {
  const p = (raw || '').toLowerCase();
  if (p === 'x' || p === 'twitter') return 'X (Twitter)';
  if (p === 'facebook') return 'Facebook';
  if (p === 'instagram') return 'Instagram';
  if (p === 'linkedin') return 'LinkedIn';
  return raw || 'Social';
}

function platformClass(raw?: string): string {
  const p = (raw || '').toLowerCase();
  if (p === 'x' || p === 'twitter') return 'social-x';
  if (p === 'facebook') return 'social-fb';
  if (p === 'instagram') return 'social-ig';
  if (p === 'linkedin') return 'social-li';
  return 'social-generic';
}

interface UnifiedContact {
  key: string;
  kind: 'email' | 'whatsapp' | 'opportunity';
  title: string;
  meta: string;
  detail: string;
  href?: string;
  actionLabel?: string;
}

export function JobsPage() {
  const { opportunities, emails, whatsappLeads, openItemSheet } = useOutreach();
  const [filter, setFilter] = useState<JobFilter>('All');

  // Contactable entries: emailed contacts + WhatsApp leads with numbers + opportunities with email/phone
  const contactItems: UnifiedContact[] = [
    ...emails.map((em) => {
      const statusLabel = em.replied
        ? 'Replied'
        : em.opened
        ? 'Opened'
        : em.status
        ? em.status[0].toUpperCase() + em.status.slice(1)
        : 'Queued';
      return {
        key: `em-${em.id}`,
        kind: 'email' as const,
        title: em.subject || em.recipientName || em.to,
        meta: `${em.recipientName || em.to} · Email · ${statusLabel}`,
        detail: `${em.subject}\n\n${em.replyText || em.replyPreview || em.bodyText || em.bodyPreview || em.to}`,
        href:
          em.gmailUrl ||
          `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(em.subject || em.to)}`,
        actionLabel: 'Open Gmail app',
      };
    }),
    ...whatsappLeads.map((lead) => {
      const clean = (lead.phone || '').replace(/[^\d]/g, '');
      return {
        key: `wa-${lead.id}`,
        kind: 'whatsapp' as const,
        title: lead.name,
        meta: `WhatsApp${clean ? ` · +${clean}` : ''} · ${lead.attended ? 'Attended' : 'Draft ready'}`,
        detail: lead.message,
        href: clean
          ? `https://wa.me/${clean}?text=${encodeURIComponent(lead.message)}`
          : `https://wa.me/?text=${encodeURIComponent(lead.message)}`,
        actionLabel: 'Open WhatsApp',
      };
    }),
    ...opportunities
      .filter((o) => o.type !== 'social' && !o.socialType)
      .map((opp) => ({
        key: `opp-${opp.id}`,
        kind: 'opportunity' as const,
        title: opp.title,
        meta: [opp.company || opp.source || 'Discovered', opp.contactEmail || opp.contactPhone || opp.status]
          .filter(Boolean)
          .join(' · '),
        detail: opp.evaluationReason || opp.snippet || 'Logged by your outreach agent.',
        href: opp.url || (opp.contactEmail ? `mailto:${opp.contactEmail}` : undefined),
        actionLabel: opp.url ? 'Open listing' : opp.contactEmail ? 'Send email' : undefined,
      })),
  ];

  // Manual social outreach posts (X, Facebook, Instagram, LinkedIn)
  const socialItems = opportunities.filter((o) => o.type === 'social' || Boolean(o.socialType));

  const showContacts = filter === 'All' || filter === 'Contacts';
  const showSocial = filter === 'All' || filter === 'Social';
  const isEmpty =
    (showContacts && contactItems.length === 0) &&
    (showSocial && socialItems.length === 0);

  return (
    <section className="oa-view" aria-label="Contacts and social">
      <div className="oa-card">
        <h2 className="tactile-color-violet">Outreach feed</h2>
        <div className="oa-group">
          {FILTERS.map((label) => (
            <button
              key={label}
              type="button"
              className={filter === label ? 'on' : ''}
              onClick={() => {
                setFilter(label);
                buzz('toggleOn');
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {isEmpty || (filter === 'Contacts' && contactItems.length === 0) || (filter === 'Social' && socialItems.length === 0) ? (
          <p className="oa-empty-card">
            {filter === 'Social'
              ? 'No manual social posts logged yet. X (Twitter), Facebook, Instagram, and LinkedIn posts discovered by your agent appear here to tap straight into.'
              : filter === 'Contacts'
              ? 'No contactable leads yet. Emails sent/queued and WhatsApp numbers found by your agent appear here.'
              : 'Nothing logged yet. Once your agent runs via your guide URL, contactable leads and social posts appear here automatically.'}
          </p>
        ) : (
          <div className="oa-feed-stack">
            {showSocial &&
              socialItems.map((post) => {
                const plat = post.socialType || 'social';
                const href = post.postUrl || post.url || '';
                const pCls = platformClass(plat);
                return (
                  <a
                    key={`soc-${post.id}`}
                    href={href || '#'}
                    target={href ? '_blank' : undefined}
                    rel={href ? 'noopener noreferrer' : undefined}
                    className={`social-post-card ${pCls}`}
                    onClick={(e) => {
                      buzz('swooshUp');
                      if (!href) {
                        e.preventDefault();
                        openItemSheet(e.currentTarget, {
                          id: post.id,
                          icon: 'public',
                          title: post.title,
                          meta: platformLabel(plat),
                          bg: '#eceafd',
                          detail: post.snippet || 'Logged by your outreach agent.',
                        });
                      }
                    }}
                  >
                    <span className="social-badge">
                      <SocialLogo platform={plat} />
                    </span>
                    <span className="social-copy">
                      <small>{platformLabel(plat)}{post.company ? ` · ${post.company}` : ''}</small>
                      <b>{post.title}</b>
                      {post.snippet && <p>{post.snippet}</p>}
                    </span>
                    <Icon name="open_in_new" size={18} className="social-open-icon" />
                  </a>
                );
              })}

            {showContacts && contactItems.length > 0 && (
              <div className="oa-list">
                {contactItems.map((item) => {
                  const icon =
                    item.kind === 'email'
                      ? 'mail'
                      : item.kind === 'whatsapp'
                      ? 'chat'
                      : 'work';
                  const bg =
                    item.kind === 'email'
                      ? '#c9c3fb'
                      : item.kind === 'whatsapp'
                      ? '#a9ecd4'
                      : '#eceafd';
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className="oa-row"
                      onClick={(e) =>
                        openItemSheet(
                          e.currentTarget,
                          {
                            id: item.key,
                            icon,
                            title: item.title,
                            meta: item.meta,
                            bg,
                            detail: item.detail,
                          },
                          item.href && item.actionLabel
                            ? { label: item.actionLabel, href: item.href }
                            : undefined
                        )
                      }
                    >
                      <span className="oa-dot" style={{ background: bg }}><Icon name={icon} size={18} /></span>
                      <span className="oa-row-text">
                        <b>{item.title}</b>
                        <small>{item.meta}</small>
                      </span>
                      <Icon name="chevron_right" size={18} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
