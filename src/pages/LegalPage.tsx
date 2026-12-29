import { useNavigate } from 'react-router-dom';
import { buzz } from '../utils/geometry';

interface LegalPageProps {
  kind: 'terms' | 'privacy';
}

export function LegalPage({ kind }: LegalPageProps) {
  const navigate = useNavigate();
  const isTerms = kind === 'terms';

  return (
    <div className="ob-page-shell legal-shell">
      <div className="legal-wrap">
        <button
          type="button"
          className="legal-back-btn"
          onClick={() => {
            buzz('detent');
            navigate(-1);
          }}
        >
          <span className="ms">arrow_back</span>
          <span>Back</span>
        </button>

        <h1>{isTerms ? 'Terms of Usage' : 'Privacy Policy'}</h1>
        <p className="legal-updated">Updated December 2026</p>

        {isTerms ? (
          <div className="legal-body">
            <section>
              <h2>1. What Outreach Agent does</h2>
              <p>
                Outreach Agent connects your personal direction, niche, CV, and dream-hire tags to your own autonomous AI agent. You stay in control of permissions, limits, and whether outreach runs or is paused.
              </p>
            </section>
            <section>
              <h2>2. Responsible outreach</h2>
              <p>
                You agree to follow applicable email, WhatsApp, social platform, and anti-spam laws when reviewing drafts or letting your agent send outreach on your behalf. Never use the app for harassment, deception, or unsolicited bulk abuse.
              </p>
            </section>
            <section>
              <h2>3. External platforms &amp; links</h2>
              <p>
                Social opportunities from X (Twitter), Facebook, Instagram, LinkedIn, and WhatsApp open directly in their respective apps or websites for your manual review. We do not guarantee responses, hiring outcomes, or third-party platform uptime.
              </p>
            </section>
            <section>
              <h2>4. Limits &amp; pause controls</h2>
              <p>
                When “Enforce limits” is turned on, daily email limits are strictly blocked by our API. When toggled off, softer warnings apply. Pausing the agent immediately blocks new API-triggered email sends.
              </p>
            </section>
          </div>
        ) : (
          <div className="legal-body">
            <section>
              <h2>1. Isolated per-user records</h2>
              <p>
                Every account’s onboarding data, dream-hire tags, opportunities, WhatsApp leads, social posts, alerts, and endpoint logs are stored strictly under your unique user ID in Firebase Realtime Database. Records from other accounts are never mixed with yours.
              </p>
            </section>
            <section>
              <h2>2. Email &amp; reply tracking</h2>
              <p>
                When your agent sends or logs an outreach email through our API, we record the recipient address, subject line, submission status, and reply tracking events (including webhook-style reply alerts and a short preview of the reply) so replies can jump straight to “Needs your attention” with a direct link to open Gmail.
              </p>
            </section>
            <section>
              <h2>3. Gmail credentials &amp; security</h2>
              <p>
                Your raw Google app password is never saved in plaintext inside your client-readable database profile—only a masked presence flag and last-4 hint are stored for display in Settings. Live SMTP sending occurs strictly through a server-side secret-protected email bridge.
              </p>
            </section>
            <section>
              <h2>4. WhatsApp, social &amp; notifications</h2>
              <p>
                Logged phone numbers are normalized solely to detect duplicate WhatsApp contacts and prevent contacting the same business twice. Push notifications can be turned off anytime in Settings.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
