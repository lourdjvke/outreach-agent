import { useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { isMachApkRuntime } from '../lib/machNotify';
import { buzz, prefersReducedMotion } from '../utils/geometry';

export function OnboardingCvPage() {
  const navigate = useNavigate();
  const { about, setAbout, setPendingUpload, setReadyForAuth, user, uploadCvFile } = useOutreach();

  const [showSay, setShowSay] = useState(() => about.trim().length > 0);
  const [hearText, setHearText] = useState('');
  const [exiting, setExiting] = useState(false);

  const aboutRef = useRef<HTMLTextAreaElement | null>(null);
  const sayRef = useRef<HTMLDivElement | null>(null);

  const shake = (el: HTMLElement | null) => {
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
    buzz('detent');
  };

  const revealSay = () => {
    setShowSay(true);
    window.setTimeout(() => {
      sayRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  };

  const goGenerating = (uploaded: boolean, file?: File) => {
    setPendingUpload({ uploaded, file });
    setReadyForAuth(true);
    buzz('swooshUp');
    setExiting(true);
    const delay = prefersReducedMotion() ? 0 : 380;
    window.setTimeout(() => {
      navigate(isMachApkRuntime() ? '/onboarding/permissions' : '/onboarding/generating');
    }, delay);
  };

  const handleMic = () => {
    revealSay();
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const fallback = () =>
      setHearText('Voice isn’t available here. Type it instead.');
    if (!Rec) {
      fallback();
      return;
    }
    const rec = new Rec();
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript ?? '';
      setAbout(`${about} ${transcript}`.trim());
    };
    rec.onerror = fallback;
    rec.onend = () => {
      setHearText((prev) => (prev === 'Listening…' ? '' : prev));
    };
    setHearText('Listening…');
    try {
      rec.start();
    } catch {
      fallback();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (user) { void uploadCvFile(file).catch(() => {}); }
    goGenerating(true, file);
  };

  return (
    <div className={`step ${exiting ? 'out' : ''}`}>
      <h1>Do you have a CV?</h1>
      <div>
        <label className="oa-line tactile-border-violet">
          <Icon name="upload_file" size={18} className="tactile-color-violet" />
          Upload CV
          <input
            type="file"
            accept=".pdf,.doc,.docx,.md"
            hidden
            onChange={handleFileChange}
          />
        </label>
        <div className="oa-pair">
          <button
            type="button"
            className="oa-line tactile-border-violet"
            onClick={() => {
              revealSay();
              window.setTimeout(() => aboutRef.current?.focus(), 60);
            }}
          >
            Create CV
          </button>
          <button
            type="button"
            className="oa-line mic tactile-border-violet"
            aria-label="Say what you want"
            onClick={handleMic}
          >
            <Icon name="mic" size={18} className="tactile-color-violet" />
          </button>
        </div>
      </div>

      {showSay && (
        <div id="say" ref={sayRef}>
          <textarea
            ref={aboutRef}
            className="oa-in"
            rows={4}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            aria-label="About you"
            placeholder="Your work, skills and what you want next"
          />
          {hearText && <p>{hearText}</p>}
          <button
            type="button"
            className="go tc tactile-bg-violet"
            onClick={() =>
              about.trim() ? goGenerating(false) : shake(aboutRef.current)
            }
          >
            <span>Continue</span>
            <Icon name="arrow_forward" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
