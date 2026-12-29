import { useState } from 'react';
import { WA_LEADS } from '../types/outreach';
import { buzz } from '../utils/geometry';

export function WhatsAppView() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, message: string) => {
    navigator.clipboard?.writeText(message).then(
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

  return (
    <section className="oa-view is-two-col" aria-label="WhatsApp">
      <div className="oa-card">
        <h2 className="tactile-color-green">Business contacts</h2>
        <p>Sample leads with drafts from your agent.</p>
        {WA_LEADS.map((lead) => (
          <div className="lead" key={lead.id}>
            <b>{lead.name}</b>
            <small>{lead.category} · Draft ready</small>
            <p>{lead.message}</p>
            <div className="lead-actions">
              <a
                className="send tc tactile-bg-green"
                target="_blank"
                rel="noopener noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(lead.message)}`}
                onClick={() => buzz('swooshUp')}
              >
                <img src="./assets/tactile/whatsapp.svg" alt="" />
                <span>Send on WhatsApp</span>
              </a>
              <button
                type="button"
                className="copy-icon-btn"
                aria-label={copiedId === lead.id ? 'Draft copied' : 'Copy draft'}
                onClick={() => handleCopy(lead.id, lead.message)}
              >
                <span className="ms">
                  {copiedId === lead.id ? 'check' : 'content_copy'}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
