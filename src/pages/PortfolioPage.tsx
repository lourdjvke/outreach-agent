import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FloatingInput, FloatingTextarea } from '../components/FloatingInput';
import { Icon } from '../components/Icon';
import { useOutreach } from '../context/OutreachContext';
import { isMachApkRuntime } from '../lib/machNotify';
import { buzz } from '../utils/geometry';

export function PortfolioPage() {
  const navigate = useNavigate();
  const {
    user,
    settings,
    updateSetting,
    installedLocalApps,
    accessibilityReady,
    accessibilityEnabled,
    listenerReady,
    portfolio,
    cvStatus,
    healthCheck,
    savePortfolio,
    uploadCvFile,
  } = useOutreach();

  const inApk = isMachApkRuntime();
  const installedIds = installedLocalApps.filter((a) => a.installed).map((a) => a.id);
  const waPref = settings.whatsappAppPreference || 'personal';
  const waAutoOn = Boolean(
    settings.autoSendWhatsapp ||
      settings.autoSendWhatsappBusiness ||
      settings.autoSendChannels?.whatsapp ||
      settings.autoSendChannels?.whatsapp_business
  );

  const [ownerName, setOwnerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [xProfileUrl, setXProfileUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [dribbbleUrl, setDribbbleUrl] = useState('');
  const [behanceUrl, setBehanceUrl] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [machAapEndpoint, setMachAapEndpoint] = useState('');
  const [machAapProjectSlug, setMachAapProjectSlug] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingMach, setSavingMach] = useState(false);
  const [savingWa, setSavingWa] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setOwnerName(portfolio?.ownerName || user?.displayName || '');
    if (!portfolio) return;
    setWhatsappNumber(portfolio.whatsappNumber || '');
    setPortfolioUrl(portfolio.portfolioUrl || '');
    setXProfileUrl(portfolio.xProfileUrl || '');
    setLinkedinUrl(portfolio.linkedinUrl || '');
    setGithubUrl(portfolio.githubUrl || '');
    setDribbbleUrl(portfolio.dribbbleUrl || '');
    setBehanceUrl(portfolio.behanceUrl || '');
    setHeadline(portfolio.headline || '');
    setBio(portfolio.bio || '');
    setMachAapEndpoint(portfolio.machAapEndpoint || '');
    setMachAapProjectSlug(portfolio.machAapProjectSlug || '');
  }, [portfolio, user?.displayName]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setErr(null);
    setMsg(null);
    try {
      await savePortfolio({
        ownerName: ownerName.trim(),
        portfolioUrl: portfolioUrl.trim(),
        xProfileUrl: xProfileUrl.trim(),
        linkedinUrl: linkedinUrl.trim(),
        githubUrl: githubUrl.trim(),
        dribbbleUrl: dribbbleUrl.trim(),
        behanceUrl: behanceUrl.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
      });
      buzz('toggleOn');
      setMsg('Portfolio & social profiles saved.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not save portfolio.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveMach = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMach(true);
    setErr(null);
    setMsg(null);
    try {
      await savePortfolio({
        ownerName: ownerName.trim(),
        machAapEndpoint: machAapEndpoint.trim(),
        machAapProjectSlug: machAapProjectSlug.trim(),
      });
      buzz('toggleOn');
      setMsg('Mach AAP connection saved — no token required.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not save Mach AAP settings.');
    } finally {
      setSavingMach(false);
    }
  };

  const handleSaveWhatsapp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWa(true);
    setErr(null);
    setMsg(null);
    try {
      await savePortfolio({
        whatsappNumber: whatsappNumber.trim(),
      });
      buzz('toggleOn');
      setMsg('WhatsApp outreach setup saved.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not save WhatsApp setup.');
    } finally {
      setSavingWa(false);
    }
  };

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCv(true);
    setErr(null);
    setMsg(null);
    try {
      const saved = await uploadCvFile(file);
      buzz('toggleOn');
      setMsg(`CV uploaded to GitHub storage: ${saved.fileName}`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not upload CV.');
    } finally {
      setUploadingCv(false);
      e.target.value = '';
    }
  };

  const readyCount = healthCheck?.readyScore ?? 0;
  const waStatusLabel = !inApk
    ? 'Open in Android APK'
    : waAutoOn && accessibilityReady
    ? 'Auto-send live'
    : waAutoOn && accessibilityEnabled
    ? 'Accessibility sleeping'
    : waAutoOn
    ? 'Needs Accessibility'
    : 'Draft only';

  return (
    <section className="oa-view is-two-col portfolio-view" aria-label="Portfolio">
      <div className="oa-col">
        {/* Readiness & CV Storage Card */}
        <div className="oa-card flat-card">
          <div className="oa-card-head-row">
            <h2>CV &amp; readiness</h2>
            <span className="pf-meta-inline">{readyCount}/4 ready</span>
          </div>
          <p>
            {cvStatus?.cvReady
              ? `Uploaded: ${cvStatus.fileName || 'CV file'} · verified for AI outreach.`
              : 'No CV file uploaded yet. Upload your CV so your AI never skips or guesses your background.'}
          </p>
          <div className="pf-cv-actions">
            <label className="m3-btn-primary pf-upload-label">
              <Icon name="upload_file" size={17} />
              <span>{uploadingCv ? 'Uploading…' : cvStatus?.cvReady ? 'Replace CV' : 'Upload CV'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.md"
                hidden
                disabled={uploadingCv}
                onChange={(e) => void handleCvUpload(e)}
              />
            </label>
            {cvStatus?.cvUrl && (
              <a
                href={cvStatus.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="m3-btn-tonal pf-view-link"
              >
                <Icon name="open_in_new" size={16} />
                <span>View CV</span>
              </a>
            )}
          </div>
        </div>

        {/* Mach AAP Connection Card — Token-free, AI picks slug from name */}
        <div className="oa-card flat-card">
          <div className="oa-card-head-row">
            <h2>Mach AAP</h2>
            <span className="pf-meta-inline">
              {portfolio?.machAapConfigured ? 'Connected' : 'Not connected'}
            </span>
          </div>
          <p>
            Paste your AAP URL only — no token needed. If no portfolio URL is set, your AI grabs a Framer template via framer-2-html or custom Dribbble &amp; Behance references, checks availability, and picks a slug from your name automatically.
          </p>
          <form className="pf-form" onSubmit={(e) => void handleSaveMach(e)}>
            <FloatingInput
              label="Your name (AI derives available slug)"
              icon="user"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Adaora Nwosu"
              hint="Used to pick your Mach AAP portfolio slug automatically"
            />
            <FloatingInput
              label="Mach AAP URL"
              icon="link"
              type="url"
              value={machAapEndpoint}
              onChange={(e) => setMachAapEndpoint(e.target.value)}
              placeholder="https://agent.getmach.cloud/aap/..."
            />
            <FloatingInput
              label="Preferred slug (optional)"
              icon="code"
              value={machAapProjectSlug}
              onChange={(e) => setMachAapProjectSlug(e.target.value)}
              placeholder="Leave blank — AI chooses based on availability"
            />
            <button type="submit" className="m3-btn-primary" disabled={savingMach}>
              <Icon name={portfolio?.machAapConfigured ? 'check' : 'link'} size={16} />
              <span>{savingMach ? 'Saving…' : 'Save Mach AAP'}</span>
            </button>
          </form>
        </div>

        {/* WhatsApp Setup & Status Card */}
        <div className="oa-card flat-card">
          <div className="oa-card-head-row">
            <h2>WhatsApp outreach</h2>
            <span className="pf-meta-inline">{waStatusLabel}</span>
          </div>
          <div className="pf-wa-status-grid">
            <div className="pf-wa-stat-tile">
              <span className="pf-wa-stat-icon"><Icon name="chat" size={16} /></span>
              <div>
                <small>Active app</small>
                <b>{waPref === 'business' ? 'WhatsApp Business' : 'WhatsApp'}</b>
              </div>
            </div>
            <div className="pf-wa-stat-tile">
              <span className="pf-wa-stat-icon"><Icon name={accessibilityReady ? 'verified_user' : 'accessibility_new'} size={16} /></span>
              <div>
                <small>Hands-free tap</small>
                <b>{inApk ? (accessibilityReady ? 'Running' : accessibilityEnabled ? 'Sleeping' : 'Off') : 'APK only'}</b>
              </div>
            </div>
            <div className="pf-wa-stat-tile">
              <span className="pf-wa-stat-icon"><Icon name={listenerReady ? 'mark_chat_read' : 'notifications'} size={16} /></span>
              <div>
                <small>Silent replies</small>
                <b>{inApk ? (listenerReady ? 'Active' : 'Off') : 'APK only'}</b>
              </div>
            </div>
            <div className="pf-wa-stat-tile">
              <span className="pf-wa-stat-icon"><Icon name="screen_lock_portrait" size={16} /></span>
              <div>
                <small>Detected apps</small>
                <b>
                  {inApk
                    ? installedIds.filter((i) => i.startsWith('whatsapp')).length > 0
                      ? installedIds.includes('whatsapp') && installedIds.includes('whatsapp_business')
                        ? 'Both ready'
                        : installedIds.includes('whatsapp_business')
                        ? 'WA Business'
                        : 'WhatsApp'
                      : 'None found'
                    : 'Browser'}
                </b>
              </div>
            </div>
          </div>

          <form className="pf-form" onSubmit={(e) => void handleSaveWhatsapp(e)}>
            <FloatingInput
              label="Your WhatsApp number"
              icon="phone"
              accent="green"
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+234 801 234 5678"
              hint="Shown to your AI when drafting & personalizing WhatsApp leads"
            />
            <div style={{ marginTop: 2 }}>
              <span className="oa-float-label" style={{ marginBottom: 6, display: 'block' }}>Preferred WhatsApp app</span>
              <div className="oa-group stats-window-switch" role="radiogroup" aria-label="Preferred WhatsApp app">
                <button
                  type="button"
                  role="radio"
                  aria-checked={waPref === 'personal'}
                  className={waPref === 'personal' ? 'on' : ''}
                  onClick={() => {
                    buzz('toggleOn');
                    void updateSetting('whatsappAppPreference', 'personal');
                  }}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={waPref === 'business'}
                  className={waPref === 'business' ? 'on' : ''}
                  onClick={() => {
                    buzz('toggleOn');
                    void updateSetting('whatsappAppPreference', 'business');
                  }}
                >
                  WA Business
                </button>
              </div>
            </div>
            <div className="pf-cv-actions" style={{ marginTop: 4 }}>
              <button type="submit" className="m3-btn-primary" disabled={savingWa}>
                <Icon name="check" size={16} />
                <span>{savingWa ? 'Saving…' : 'Save WhatsApp'}</span>
              </button>
              <button
                type="button"
                className="m3-btn-tonal"
                onClick={() => {
                  buzz('detent');
                  navigate('/permissions');
                }}
              >
                <Icon name="tune" size={16} />
                <span>Connectors</span>
              </button>
              <button
                type="button"
                className="m3-btn-tonal"
                onClick={() => {
                  buzz('detent');
                  navigate('/whatsapp');
                }}
              >
                <Icon name="chat" size={16} />
                <span>Leads</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="oa-col">
        {/* Portfolio & Social Profiles with Custom Floating-Icon Inputs */}
        <div className="oa-card flat-card">
          <h2>Portfolio &amp; socials</h2>
          <p>Your AI checks these daily before sending applications or client outreach.</p>
          <form className="pf-form" onSubmit={(e) => void handleSaveProfile(e)}>
            <FloatingInput
              label="Portfolio URL"
              icon="globe"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://yourname.com"
            />
            <FloatingInput
              label="X (Twitter) profile"
              icon="at_sign"
              type="url"
              value={xProfileUrl}
              onChange={(e) => setXProfileUrl(e.target.value)}
              placeholder="https://x.com/yourhandle"
            />
            <FloatingInput
              label="Headline"
              icon="sparkles"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Product Designer & Frontend Engineer"
            />
            <FloatingTextarea
              label="Short bio / work highlights"
              icon="file_text"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Key shipped work, companies, outcomes…"
            />
            <div className="pf-grid-2">
              <FloatingInput
                label="LinkedIn"
                icon="briefcase"
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
              />
              <FloatingInput
                label="GitHub"
                icon="code"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
              />
              <FloatingInput
                label="Dribbble"
                icon="palette"
                type="url"
                value={dribbbleUrl}
                onChange={(e) => setDribbbleUrl(e.target.value)}
                placeholder="https://dribbble.com/..."
              />
              <FloatingInput
                label="Behance"
                icon="layers"
                type="url"
                value={behanceUrl}
                onChange={(e) => setBehanceUrl(e.target.value)}
                placeholder="https://behance.net/..."
              />
            </div>
            {msg && <p className="pf-msg">{msg}</p>}
            {err && <p className="pf-err">{err}</p>}
            <button type="submit" className="m3-btn-tonal" disabled={savingProfile}>
              <Icon name="check" size={16} />
              <span>{savingProfile ? 'Saving…' : 'Save details'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
