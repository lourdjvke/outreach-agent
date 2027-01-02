import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { useOutreach } from '../context/OutreachContext';
import { buzz } from '../utils/geometry';

export function PortfolioPage() {
  const {
    portfolio,
    cvStatus,
    healthCheck,
    savePortfolio,
    uploadCvFile,
  } = useOutreach();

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
  const [machAapToken, setMachAapToken] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingMach, setSavingMach] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!portfolio) return;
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
  }, [portfolio]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setErr(null);
    setMsg(null);
    try {
      await savePortfolio({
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
        machAapEndpoint: machAapEndpoint.trim(),
        machAapProjectSlug: machAapProjectSlug.trim(),
        ...(machAapToken.trim() ? { machAapToken: machAapToken.trim() } : {}),
      });
      setMachAapToken('');
      buzz('toggleOn');
      setMsg('Mach AAP connection saved.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not save Mach AAP settings.');
    } finally {
      setSavingMach(false);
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

  return (
    <section className="oa-view is-two-col portfolio-view" aria-label="Portfolio">
      <div className="oa-col">
        {/* Readiness & CV Storage Card (Zero box shadow) */}
        <div className="oa-card flat-card">
          <div className="oa-card-head-row">
            <h2>CV &amp; readiness</h2>
            <span className="pf-meta-inline">
              {readyCount}/4 ready
            </span>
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

        {/* Mach AAP Connection Card */}
        <div className="oa-card flat-card">
          <div className="oa-card-head-row">
            <h2>Mach AAP</h2>
            <span className="pf-meta-inline">
              {portfolio?.machAapConfigured ? 'Connected' : 'Not connected'}
            </span>
          </div>
          <p>
            Connect your Mach AAP so your AI can build and host a portfolio automatically from Framer templates (via framer-2-html) or custom Dribbble &amp; Behance references if no portfolio URL is set.
          </p>
          <form className="pf-form" onSubmit={handleSaveMach}>
            <label className="pf-label">
              AAP endpoint URL
              <input
                type="url"
                className="pf-input"
                value={machAapEndpoint}
                onChange={(e) => setMachAapEndpoint(e.target.value)}
                placeholder="https://agent.getmach.cloud/aap/..."
              />
            </label>
            <label className="pf-label">
              Project slug
              <input
                type="text"
                className="pf-input"
                value={machAapProjectSlug}
                onChange={(e) => setMachAapProjectSlug(e.target.value)}
                placeholder="my-portfolio"
              />
            </label>
            <label className="pf-label">
              Access token (optional, encrypted)
              <input
                type="password"
                className="pf-input"
                value={machAapToken}
                onChange={(e) => setMachAapToken(e.target.value)}
                placeholder={portfolio?.machAapHasToken ? 'Saved · enter to replace' : 'Paste token if required'}
              />
            </label>
            <button type="submit" className="m3-btn-primary" disabled={savingMach}>
              <Icon name={portfolio?.machAapConfigured ? 'check' : 'link'} size={16} />
              <span>{savingMach ? 'Saving…' : 'Save Mach AAP'}</span>
            </button>
          </form>
        </div>
      </div>

      <div className="oa-col">
        {/* Portfolio & Social Profiles */}
        <div className="oa-card flat-card">
          <h2>Portfolio &amp; socials</h2>
          <p>Your AI checks these daily before sending applications or client outreach.</p>
          <form className="pf-form" onSubmit={handleSaveProfile}>
            <label className="pf-label">
              Portfolio URL
              <input
                type="url"
                className="pf-input"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourname.com"
              />
            </label>
            <label className="pf-label">
              X (Twitter) profile
              <input
                type="url"
                className="pf-input"
                value={xProfileUrl}
                onChange={(e) => setXProfileUrl(e.target.value)}
                placeholder="https://x.com/yourhandle"
              />
            </label>
            <label className="pf-label">
              Headline
              <input
                type="text"
                className="pf-input"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Product Designer & Frontend Engineer"
              />
            </label>
            <label className="pf-label">
              Short bio / work highlights
              <textarea
                className="pf-textarea"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Key shipped work, companies, outcomes…"
              />
            </label>
            <div className="pf-grid-2">
              <label className="pf-label">
                LinkedIn
                <input
                  type="url"
                  className="pf-input"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </label>
              <label className="pf-label">
                GitHub
                <input
                  type="url"
                  className="pf-input"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                />
              </label>
              <label className="pf-label">
                Dribbble
                <input
                  type="url"
                  className="pf-input"
                  value={dribbbleUrl}
                  onChange={(e) => setDribbbleUrl(e.target.value)}
                  placeholder="https://dribbble.com/..."
                />
              </label>
              <label className="pf-label">
                Behance
                <input
                  type="url"
                  className="pf-input"
                  value={behanceUrl}
                  onChange={(e) => setBehanceUrl(e.target.value)}
                  placeholder="https://behance.net/..."
                />
              </label>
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
