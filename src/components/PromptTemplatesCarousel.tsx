import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOutreach } from '../context/OutreachContext';
import {
  getGuideUrl,
  type PromptTemplate,
  type PromptTemplateColor,
  type PromptTemplateIcon,
  type PromptTemplateMode,
} from '../lib/workerApi';
import { buzz } from '../utils/geometry';
import { FloatingInput, FloatingTextarea } from './FloatingInput';
import { Icon } from './Icon';

const COLOR_OPTIONS: Array<{
  id: PromptTemplateColor;
  hex: string;
  label: string;
  pastelClass: string;
}> = [
  { id: 'violet', hex: '#4b39e8', label: 'Lavender', pastelClass: 'is-pastel-lavender' },
  { id: 'blue', hex: '#2563eb', label: 'Sky Blue', pastelClass: 'is-pastel-sky' },
  { id: 'coral', hex: '#e85a39', label: 'Peach', pastelClass: 'is-pastel-peach' },
  { id: 'green', hex: '#16a34a', label: 'Mint', pastelClass: 'is-pastel-mint' },
  { id: 'amber', hex: '#d97706', label: 'Blush Cream', pastelClass: 'is-pastel-blush' },
];

const ICON_OPTIONS: PromptTemplateIcon[] = ['briefcase', 'target', 'radar', 'code', 'sparkles', 'compass'];

const WIZARD_STEPS = [
  { id: 1, short: 'Mode' },
  { id: 2, short: 'Target' },
  { id: 3, short: 'Guide' },
  { id: 4, short: 'Style' },
] as const;

function colorMeta(id: string) {
  return COLOR_OPTIONS.find((c) => c.id === id) || COLOR_OPTIONS[0];
}

export function PromptTemplatesCarousel() {
  const {
    user,
    settings,
    plan,
    promptTemplates,
    createPromptTemplate,
    updatePromptTemplate,
    deletePromptTemplate,
    openPaywall,
  } = useOutreach();

  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<PromptTemplateMode>('job_hunt');
  const [color, setColor] = useState<PromptTemplateColor>('blue');
  const [icon, setIcon] = useState<PromptTemplateIcon>('briefcase');
  const [description, setDescription] = useState('');
  const [targetRolesOrIcp, setTargetRolesOrIcp] = useState('');
  const [instructions, setInstructions] = useState('');

  const maxAllowed = plan?.limits?.promptTemplates ?? 1;

  useEffect(() => {
    if (!portalEl) return;
    const sheetEl = portalEl.closest('.gl-sheet') as HTMLElement | null;
    if (!sheetEl) return;
    const observer = new MutationObserver(() => {
      if (sheetEl.style.display === 'none') {
        setPortalEl(null);
      }
    });
    observer.observe(sheetEl, { attributes: true, attributeFilter: ['style', 'class'] });
    return () => observer.disconnect();
  }, [portalEl]);

  const closeSheet = useCallback(() => {
    try {
      (window.TactileGlass?.sheet as { close?: () => void } | undefined)?.close?.();
    } catch {
      // fallback
    }
    setPortalEl(null);
  }, []);

  const fitSheet = useCallback(() => {
    window.setTimeout(() => {
      try {
        (window.TactileGlass?.sheet as { fit?: () => void } | undefined)?.fit?.();
        window.TactileGlass?.hydrateTactileColors?.(document);
      } catch {
        // ignore
      }
    }, 35);
  }, []);

  useEffect(() => {
    if (portalEl) fitSheet();
  }, [step, mode, portalEl, fitSheet]);

  const openTactileSheet = (sourceEl: HTMLElement) => {
    try {
      if (window.TactileGlass?.sheet?.open) {
        window.TactileGlass.sheet.open(sourceEl, '<div class="pt-portal-root"></div>', {
          surface: 'frosted',
          grab: true,
          maxWidth: 480,
          onReady(bodyEl: HTMLElement) {
            const host = bodyEl.querySelector('.pt-portal-root') as HTMLElement | null;
            if (host) {
              setPortalEl(host);
              window.setTimeout(() => {
                (window.TactileGlass?.sheet as { fit?: () => void } | undefined)?.fit?.();
                window.TactileGlass?.hydrateTactileColors?.(document);
              }, 40);
            }
          },
        });
        return;
      }
    } catch {
      // Fall through if TactileGlass unavailable
    }
  };

  const openCreate = (sourceEl: HTMLElement) => {
    buzz('swooshUp');
    if (plan?.enforcementEnabled && promptTemplates.length >= maxAllowed) {
      openPaywall({
        reason: `Free plan includes ${maxAllowed} prompt template. Upgrade to Pro for up to 20 templates.`,
        featureLabel: 'Prompt Templates',
      });
      return;
    }
    const pastelCycle: PromptTemplateColor[] = ['blue', 'coral', 'green', 'violet', 'amber'];
    setEditingId(null);
    setStep(1);
    setTitle('');
    setMode('job_hunt');
    setColor(pastelCycle[promptTemplates.length % pastelCycle.length] || 'blue');
    setIcon('briefcase');
    setDescription('');
    setTargetRolesOrIcp('');
    setInstructions('');
    setError(null);
    openTactileSheet(sourceEl);
  };

  const openEdit = (tpl: PromptTemplate, sourceEl: HTMLElement) => {
    buzz('swooshUp');
    setEditingId(tpl.id);
    setStep(1);
    setTitle(tpl.title);
    setMode(tpl.mode);
    setColor(tpl.color);
    setIcon(tpl.icon);
    setDescription(tpl.description);
    setTargetRolesOrIcp(tpl.targetRolesOrIcp);
    setInstructions(tpl.instructions);
    setError(null);
    openTactileSheet(sourceEl);
  };

  const handleCopyLink = async (tplId?: string) => {
    if (!user) return;
    const url = getGuideUrl(user.uid, settings.agentUrl, tplId);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    buzz('toggleOn');
    setCopiedId(tplId || '__universal__');
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleNextStep = () => {
    if (step === 1 && !title.trim()) {
      setError('Give this prompt guide a clear name first.');
      buzz('detent');
      fitSheet();
      return;
    }
    setError(null);
    buzz('detent');
    setStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : 4));
  };

  const handlePrevStep = () => {
    setError(null);
    buzz('detent');
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : 1));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 4) {
      handleNextStep();
      return;
    }
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setStep(1);
      setError('Give this prompt template a title.');
      fitSheet();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: cleanTitle,
        mode,
        color,
        icon,
        description: description.trim(),
        targetRolesOrIcp: targetRolesOrIcp.trim(),
        instructions: instructions.trim(),
        needsGtmSkill: mode === 'gtme',
      };
      if (editingId) {
        await updatePromptTemplate(editingId, payload);
      } else {
        const res = await createPromptTemplate(payload);
        if (!res.ok) {
          setError(res.error || 'Could not create prompt guide.');
          fitSheet();
          return;
        }
      }
      buzz('toggleOn');
      closeSheet();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
      fitSheet();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingId) return;
    setSaving(true);
    try {
      await deletePromptTemplate(editingId);
      buzz('swooshDown');
      closeSheet();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete.');
      fitSheet();
    } finally {
      setSaving(false);
    }
  };

  const activeColor = colorMeta(color);

  const sheetBody = (
    <div className="pt-tactile-body">
      <div className="pt-sheet-head">
        <div>
          <h2>{editingId ? 'Edit prompt guide' : 'New prompt guide'}</h2>
          <p>Step {step} of 4 · {WIZARD_STEPS[step - 1].short}</p>
        </div>
        <button
          type="button"
          className="pt-close-btn"
          aria-label="Close"
          onClick={() => {
            buzz('detent');
            closeSheet();
          }}
        >
          <Icon name="close" size={18} />
        </button>
      </div>

      <nav className="pt-wizard-crumbs" aria-label="Guide setup steps">
        {WIZARD_STEPS.map((s) => {
          const isCurrent = step === s.id;
          const isDone = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              className={`pt-wizard-crumb ${isCurrent ? 'is-current' : ''} ${isDone ? 'is-done' : ''}`}
              onClick={() => {
                if (s.id > 1 && !title.trim()) {
                  setError('Add a title before jumping ahead.');
                  setStep(1);
                  return;
                }
                setError(null);
                buzz('detent');
                setStep(s.id);
              }}
            >
              <span className="pt-wizard-num">{isDone ? '✓' : s.id}</span>
              <span>{s.short}</span>
            </button>
          );
        })}
      </nav>

      <form className="pt-form" onSubmit={(e) => void handleSave(e)}>
        {step === 1 && (
          <div className="pt-step-pane" key="step-1">
            <div className="pt-mode-row" data-mode={mode} role="tablist" aria-label="Guide mode">
              <span className="pt-mode-thumb" aria-hidden="true" />
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'job_hunt'}
                className={`pt-mode-btn ${mode === 'job_hunt' ? 'is-on' : ''}`}
                onClick={() => {
                  setMode('job_hunt');
                  if (!editingId) setIcon('briefcase');
                  buzz('detent');
                }}
              >
                <Icon name="briefcase" size={16} />
                <span>Job Hunt</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'gtme'}
                className={`pt-mode-btn ${mode === 'gtme' ? 'is-on' : ''}`}
                onClick={() => {
                  setMode('gtme');
                  if (!editingId) setIcon('target');
                  buzz('detent');
                }}
              >
                <Icon name="target" size={16} />
                <span>GTME</span>
              </button>
            </div>
            <p className="pt-hint">
              {mode === 'gtme'
                ? 'GTME injects your full GTM skill manual (B2B & B2C readiness, fmcrawl / fxtwitter X lookup, and strict contact gates).'
                : 'Job Hunt locks onto your uploaded CV, portfolio URL, and preferred connectors.'}
            </p>
            <FloatingInput
              label="Guide name"
              icon="file_text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder={mode === 'gtme' ? 'e.g. Local Wedding Creators' : 'e.g. Senior React Remote'}
              maxLength={80}
              required
            />
          </div>
        )}

        {step === 2 && (
          <div className="pt-step-pane" key="step-2">
            <FloatingInput
              label="Short summary"
              icon="sparkles"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                mode === 'gtme'
                  ? 'Qualified prospects with active need & verified contact'
                  : 'Remote roles matching my CV and projects'
              }
              maxLength={240}
            />
            <FloatingInput
              label={mode === 'gtme' ? 'Ideal audience / ICP' : 'Target roles'}
              icon="target"
              value={targetRolesOrIcp}
              onChange={(e) => setTargetRolesOrIcp(e.target.value)}
              placeholder={
                mode === 'gtme'
                  ? 'Brides in Lagos, founders hiring GTM, seed SaaS...'
                  : 'Founding engineer, Full-stack developer, $100k+'
              }
              maxLength={400}
            />
          </div>
        )}

        {step === 3 && (
          <div className="pt-step-pane" key="step-3">
            <FloatingTextarea
              label="Instructions for your AI"
              icon="code"
              rows={4}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder={
                mode === 'gtme'
                  ? 'Skip B2B filters if targeting everyday buyers; verify phone/email & log complete leads to /leads…'
                  : 'Tailor from my CV, check portfolio & X before applying, prioritize warm intros…'
              }
              maxLength={3000}
            />
          </div>
        )}

        {step === 4 && (
          <div className="pt-step-pane" key="step-4">
            <div className="pt-pickers">
              <div className="pt-picker-group">
                <span>Card tint</span>
                <div className="pt-colors">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={c.label}
                      className={`pt-color-dot ${c.pastelClass} ${color === c.id ? 'is-on' : ''}`}
                      onClick={() => {
                        setColor(c.id);
                        buzz('detent');
                      }}
                    >
                      <span style={{ background: c.hex }} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-picker-group">
                <span>Icon</span>
                <div className="pt-icons">
                  {ICON_OPTIONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      aria-label={ic}
                      className={`pt-icon-pick ${icon === ic ? 'is-on' : ''}`}
                      onClick={() => {
                        setIcon(ic);
                        buzz('detent');
                      }}
                    >
                      <Icon name={ic} size={15} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className={`pt-review-pill ${activeColor.pastelClass}`}>
              <Icon name={icon} size={16} />
              <div>
                <strong>{title || 'Untitled guide'}</strong>
                <small>{mode === 'gtme' ? 'GTME Skill Mode' : 'Job Hunt Mode'} · {targetRolesOrIcp || description || 'Ready to copy & run'}</small>
              </div>
            </div>
          </div>
        )}

        {error && <p className="pt-error">{error}</p>}

        <div className="pt-sheet-actions">
          {step > 1 ? (
            <button type="button" className="pt-btn-tonal" onClick={handlePrevStep}>
              <Icon name="arrow_back" size={16} />
              <span>Back</span>
            </button>
          ) : editingId ? (
            <button
              type="button"
              className="pt-btn-ghost"
              disabled={saving}
              onClick={() => void handleDelete()}
            >
              <Icon name="trash" size={16} />
              <span>Delete</span>
            </button>
          ) : null}

          {editingId && step === 4 && (
            <button
              type="button"
              className="pt-btn-tonal"
              onClick={() => void handleCopyLink(editingId)}
            >
              <Icon name={copiedId === editingId ? 'check' : 'link'} size={15} />
              <span>{copiedId === editingId ? 'Copied' : 'URL'}</span>
            </button>
          )}

          {step < 4 ? (
            <button type="button" className="pt-btn-primary tc tactile-bg-violet" onClick={handleNextStep}>
              <span>Next</span>
              <Icon name="arrow_forward" size={16} />
            </button>
          ) : (
            <button type="submit" className="pt-btn-primary tc tactile-bg-violet" disabled={saving}>
              <span>{saving ? 'Saving…' : editingId ? 'Save guide' : 'Create guide'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );

  return (
    <section className="pt-section" aria-label="Prompt templates">
      <div className="pt-head">
        <span className="pt-eyebrow">Prompt guides</span>
        <span className="pt-count">
          {promptTemplates.length}/{maxAllowed}
        </span>
      </div>
      <div className="pt-carousel" role="list">
        <article className="pt-card is-pastel-sky" role="listitem">
          <div className="pt-card-top">
            <span className="pt-card-icon">
              <Icon name="sparkles" size={16} />
            </span>
            <span className="pt-mode-text">Universal · Default</span>
          </div>
          <div className="pt-card-body">
            <h3>All-purpose guide</h3>
            <p>Uses your CV, portfolio &amp; active connectors.</p>
          </div>
          <button
            type="button"
            className="pt-link-btn"
            aria-label="Copy universal guide URL"
            onClick={() => void handleCopyLink(undefined)}
          >
            <Icon name={copiedId === '__universal__' ? 'check' : 'link'} size={15} />
            <span>{copiedId === '__universal__' ? 'Copied' : 'Copy link'}</span>
          </button>
          <span className="pt-scoop">
            <svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true">
              <path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" />
            </svg>
            <svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true">
              <path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" />
            </svg>
            <button
              type="button"
              className="pt-corner-btn"
              aria-label="New prompt template"
              onClick={(e) => openCreate(e.currentTarget)}
            >
              <Icon name="plus" size={18} strokeWidth={2.4} />
            </button>
          </span>
        </article>

        {promptTemplates.map((tpl) => {
          const meta = colorMeta(tpl.color);
          const isCopied = copiedId === tpl.id;
          return (
            <article
              key={tpl.id}
              className={`pt-card ${meta.pastelClass}`}
              role="listitem"
              onClick={(e) => openEdit(tpl, e.currentTarget)}
            >
              <div className="pt-card-top">
                <span className="pt-card-icon">
                  <Icon name={tpl.icon} size={16} />
                </span>
                <span className="pt-mode-text">
                  {tpl.mode === 'gtme' ? 'GTME · Skill' : 'Job Hunt'}
                </span>
              </div>
              <div className="pt-card-body">
                <h3>{tpl.title}</h3>
                <p>{tpl.description || tpl.targetRolesOrIcp || 'Tap to edit guide instructions.'}</p>
              </div>
              <button
                type="button"
                className="pt-link-btn"
                aria-label={`Copy guide link for ${tpl.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  void handleCopyLink(tpl.id);
                }}
              >
                <Icon name={isCopied ? 'check' : 'link'} size={15} />
                <span>{isCopied ? 'Copied' : 'Copy link'}</span>
              </button>
              <span className="pt-scoop">
                <svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true">
                  <path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" />
                </svg>
                <svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true">
                  <path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" />
                </svg>
                <button
                  type="button"
                  className="pt-corner-btn"
                  style={{ background: meta.hex, color: '#ffffff' }}
                  aria-label={`Edit ${tpl.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    openEdit(tpl, e.currentTarget);
                  }}
                >
                  <Icon name="arrow_forward" size={16} strokeWidth={2.4} />
                </button>
              </span>
            </article>
          );
        })}

        {promptTemplates.length < 20 && (
          <article
            className="pt-card pt-card-add"
            role="listitem"
            onClick={(e) => openCreate(e.currentTarget)}
          >
            <div className="pt-add-mid">
              <p>Create a tailored guide for Job Hunt or GTM engineering.</p>
            </div>
            <span className="pt-scoop">
              <svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true">
                <path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" />
              </svg>
              <svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true">
                <path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" />
              </svg>
              <button
                type="button"
                className="pt-corner-btn"
                aria-label="Add prompt template"
                onClick={(e) => {
                  e.stopPropagation();
                  openCreate(e.currentTarget);
                }}
              >
                <Icon name="plus" size={18} strokeWidth={2.4} />
              </button>
            </span>
          </article>
        )}
      </div>
      {portalEl && createPortal(sheetBody, portalEl)}
    </section>
  );
}
