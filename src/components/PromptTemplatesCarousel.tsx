import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOutreach } from '../context/OutreachContext';
import { getGuideUrl, type PromptTemplate, type PromptTemplateColor, type PromptTemplateIcon, type PromptTemplateMode } from '../lib/workerApi';
import { buzz } from '../utils/geometry';
import { FloatingInput, FloatingTextarea } from './FloatingInput';
import { Icon } from './Icon';

const COLOR_OPTIONS: Array<{ id: PromptTemplateColor; hex: string; label: string }> = [
  { id: 'violet', hex: '#4b39e8', label: 'Violet' },
  { id: 'coral', hex: '#e85a39', label: 'Coral' },
  { id: 'green', hex: '#16a34a', label: 'Green' },
  { id: 'blue', hex: '#2563eb', label: 'Blue' },
  { id: 'amber', hex: '#d97706', label: 'Amber' },
];

const ICON_OPTIONS: PromptTemplateIcon[] = ['briefcase', 'target', 'radar', 'code', 'sparkles', 'compass'];

function colorHex(id: string): string {
  return COLOR_OPTIONS.find((c) => c.id === id)?.hex || '#4b39e8';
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

  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<PromptTemplateMode>('job_hunt');
  const [color, setColor] = useState<PromptTemplateColor>('violet');
  const [icon, setIcon] = useState<PromptTemplateIcon>('briefcase');
  const [description, setDescription] = useState('');
  const [targetRolesOrIcp, setTargetRolesOrIcp] = useState('');
  const [instructions, setInstructions] = useState('');

  const maxAllowed = plan?.limits?.promptTemplates ?? 1;

  // Watch TactileGlass .gl-sheet visibility so tapping scrim or swiping down unmounts React portal cleanly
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
      // Fall through if TactileGlass failed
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
    setEditingId(null);
    setTitle('');
    setMode('job_hunt');
    setColor('violet');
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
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
        if (res.paywall) {
          closeSheet();
          return;
        }
        if (!res.ok) {
          setError(res.error || 'Could not save template.');
          fitSheet();
          return;
        }
      }
      buzz('toggleOn');
      closeSheet();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save template.');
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
      buzz('detent');
      closeSheet();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete template.');
      fitSheet();
    } finally {
      setSaving(false);
    }
  };

  const sheetBody = (
    <div className="sheet pt-tactile-body">
      <div className="pt-sheet-head">
        <div>
          <h2>{editingId ? 'Edit template' : 'New prompt template'}</h2>
          <p>Replaces the universal guide with a focused URL for your AI.</p>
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
          <Icon name="close" size={17} />
        </button>
      </div>

      <form className="pt-form" onSubmit={(e) => void handleSave(e)}>
        <div className="pt-mode-row" role="radiogroup" aria-label="Mode">
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'job_hunt'}
            className={`pt-mode-btn ${mode === 'job_hunt' ? 'is-on' : ''}`}
            onClick={() => {
              setMode('job_hunt');
              if (icon === 'target' || icon === 'radar') setIcon('briefcase');
              buzz('detent');
              fitSheet();
            }}
          >
            <Icon name="briefcase" size={15} />
            <span>Job Hunt</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'gtme'}
            className={`pt-mode-btn ${mode === 'gtme' ? 'is-on' : ''}`}
            onClick={() => {
              setMode('gtme');
              if (icon === 'briefcase') setIcon('target');
              buzz('detent');
              fitSheet();
            }}
          >
            <Icon name="target" size={15} />
            <span>GTME</span>
          </button>
        </div>

        {mode === 'gtme' && (
          <p className="pt-hint">
            Attaches the full GTM engineering skill manual, fmcrawl setup instructions, and strict lead-logging rules.
          </p>
        )}

        <FloatingInput
          label="Title"
          icon={icon}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={mode === 'gtme' ? 'Lagos SaaS founders outreach' : 'Senior product designer roles'}
          maxLength={80}
        />

        <FloatingInput
          label="Short guide text"
          icon="file_text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Shown on your home carousel card"
          maxLength={240}
        />

        <FloatingInput
          label={mode === 'gtme' ? 'Target ICP & signals' : 'Target roles & stack'}
          icon={mode === 'gtme' ? 'target' : 'compass'}
          value={targetRolesOrIcp}
          onChange={(e) => setTargetRolesOrIcp(e.target.value)}
          placeholder={mode === 'gtme' ? 'Seed–Series A founders hiring growth' : 'Remote React / Design Engineer, $80k+'}
          maxLength={400}
        />

        <FloatingTextarea
          label="Hyper-specific instructions"
          icon="sparkles"
          rows={3}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder={
            mode === 'gtme'
              ? 'Verify email + WhatsApp before sending, log complete leads to /leads…'
              : 'Tailor from my CV, check portfolio & X before applying…'
          }
          maxLength={3000}
        />

        <div className="pt-pickers">
          <div className="pt-picker-group">
            <span>Color tag</span>
            <div className="pt-colors">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.label}
                  className={`pt-color-dot ${color === c.id ? 'is-on' : ''}`}
                  style={{ background: c.hex }}
                  onClick={() => {
                    setColor(c.id);
                    buzz('detent');
                  }}
                />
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

        {error && <p className="pt-error">{error}</p>}

        <div className="pt-sheet-actions">
          {editingId && (
            <button
              type="button"
              className="pt-btn-ghost"
              disabled={saving}
              onClick={() => void handleDelete()}
            >
              <Icon name="trash" size={16} />
              <span>Delete</span>
            </button>
          )}
          {editingId && (
            <button
              type="button"
              className="pt-btn-tonal"
              onClick={() => void handleCopyLink(editingId)}
            >
              <Icon name={copiedId === editingId ? 'check' : 'link'} size={15} />
              <span>{copiedId === editingId ? 'Copied' : 'Copy URL'}</span>
            </button>
          )}
          <button type="submit" className="pt-btn-primary tc tactile-bg-violet" disabled={saving}>
            <span>{saving ? 'Saving…' : editingId ? 'Save guide' : 'Create guide'}</span>
          </button>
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
        <article className="pt-card" role="listitem">
          <div className="pt-card-top">
            <span className="pt-card-icon" style={{ color: '#4b39e8', background: 'rgba(75, 57, 232, 0.10)' }}>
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
            <svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
            <svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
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
          const accent = colorHex(tpl.color);
          const isCopied = copiedId === tpl.id;
          return (
            <article
              key={tpl.id}
              className="pt-card"
              role="listitem"
              onClick={(e) => openEdit(tpl, e.currentTarget)}
            >
              <div className="pt-card-top">
                <span
                  className="pt-card-icon"
                  style={{ color: accent, background: `${accent}1a` }}
                >
                  <Icon name={tpl.icon} size={16} />
                </span>
                <span className="pt-mode-text" style={{ color: accent }}>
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
                <svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
                <svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
                <button
                  type="button"
                  className="pt-corner-btn"
                  style={{ background: accent, color: '#ffffff' }}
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
              <p>Create a hyper-specific guide for Job Hunt or GTM engineering.</p>
            </div>
            <span className="pt-scoop">
              <svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
              <svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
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
