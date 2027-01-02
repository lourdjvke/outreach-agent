import { useEffect, useState } from 'react';
import { useOutreach } from '../context/OutreachContext';
import {
  getGuideUrl,
  type PromptTemplate,
  type PromptTemplateColor,
  type PromptTemplateIcon,
  type PromptTemplateMode,
} from '../lib/workerApi';
import { buzz } from '../utils/geometry';
import { Icon } from './Icon';

const COLOR_OPTIONS: Array<{ id: PromptTemplateColor; label: string; hex: string }> = [
  { id: 'violet', label: 'Violet', hex: '#4b39e8' },
  { id: 'coral', label: 'Coral', hex: '#ff6d4f' },
  { id: 'green', label: 'Green', hex: '#1faa55' },
  { id: 'blue', label: 'Blue', hex: '#2b7fff' },
  { id: 'amber', label: 'Amber', hex: '#d97706' },
  { id: 'slate', label: 'Slate', hex: '#475569' },
];

const ICON_OPTIONS: PromptTemplateIcon[] = [
  'briefcase',
  'target',
  'radar',
  'mail',
  'code',
  'sparkles',
  'globe',
  'compass',
];

function colorHex(c: string): string {
  return COLOR_OPTIONS.find((o) => o.id === c)?.hex || '#4b39e8';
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
  } = useOutreach();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sheet form state
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<PromptTemplateMode>('job_hunt');
  const [color, setColor] = useState<PromptTemplateColor>('violet');
  const [icon, setIcon] = useState<PromptTemplateIcon>('briefcase');
  const [description, setDescription] = useState('');
  const [targetRolesOrIcp, setTargetRolesOrIcp] = useState('');
  const [instructions, setInstructions] = useState('');

  const freeLocked = Boolean(plan?.enforcementEnabled && plan?.tier === 'free');
  const maxAllowed = freeLocked ? 1 : 20;

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setMode('job_hunt');
    setColor('violet');
    setIcon('briefcase');
    setDescription('');
    setTargetRolesOrIcp('');
    setInstructions('');
    setError(null);
    setSheetOpen(true);
    buzz('detent');
  };

  const openEdit = (tpl: PromptTemplate) => {
    setEditingId(tpl.id);
    setTitle(tpl.title);
    setMode(tpl.mode);
    setColor(tpl.color);
    setIcon(tpl.icon);
    setDescription(tpl.description);
    setTargetRolesOrIcp(tpl.targetRolesOrIcp);
    setInstructions(tpl.instructions);
    setError(null);
    setSheetOpen(true);
    buzz('detent');
  };

  const handleCopyLink = async (templateId?: string) => {
    if (!user) return;
    const url = getGuideUrl(user.uid, settings.agentUrl, templateId);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopiedId(templateId || '__universal__');
      buzz('toggleOn');
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      buzz('detent');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Give this template a short title.');
      buzz('detent');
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
          setSheetOpen(false);
          return;
        }
        if (!res.ok) {
          setError(res.error || 'Could not save template.');
          return;
        }
      }
      buzz('toggleOn');
      setSheetOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save template.');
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
      setSheetOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete template.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="pt-section" aria-label="Prompt templates">
      <div className="pt-head">
        <span className="pt-eyebrow">Prompt guides</span>
        <span className="pt-count">
          {promptTemplates.length}/{maxAllowed}
        </span>
      </div>

      <div className="pt-carousel" role="list">
        {/* Universal Guide Fallback Card (always available to copy link or start new template) */}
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
          <span className="pt-scoop"><svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg><svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
            <button
              type="button"
              className="pt-corner-btn"
              aria-label="New prompt template"
              onClick={openCreate}
            >
              <Icon name="plus" size={18} strokeWidth={2.4} />
            </button>
          </span>
        </article>

        {/* User Saved Prompt Templates */}
        {promptTemplates.map((tpl) => {
          const accent = colorHex(tpl.color);
          const isCopied = copiedId === tpl.id;
          return (
            <article key={tpl.id} className="pt-card" role="listitem" onClick={() => openEdit(tpl)}>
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
              <span className="pt-scoop"><svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg><svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
                <button
                  type="button"
                  className="pt-corner-btn"
                  style={{ background: accent, color: '#ffffff' }}
                  aria-label={`Edit ${tpl.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    openEdit(tpl);
                  }}
                >
                  <Icon name="arrow_forward" size={16} strokeWidth={2.4} />
                </button>
              </span>
            </article>
          );
        })}

        {/* Dedicated Add Template Card */}
        {promptTemplates.length < 20 && (
          <article className="pt-card pt-card-add" role="listitem" onClick={openCreate}>
            <div className="pt-add-mid">
              <p>Create a hyper-specific guide for Job Hunt or GTM engineering.</p>
            </div>
            <span className="pt-scoop"><svg className="pt-fillet-top" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg><svg className="pt-fillet-left" viewBox="0 0 22 22" aria-hidden="true"><path d="M22 0 V22 H0 A22 22 0 0 0 22 0 Z" fill="currentColor" /></svg>
              <button
                type="button"
                className="pt-corner-btn"
                aria-label="Add prompt template"
                onClick={(e) => {
                  e.stopPropagation();
                  openCreate();
                }}
              >
                <Icon name="plus" size={18} strokeWidth={2.4} />
              </button>
            </span>
          </article>
        )}
      </div>

      {/* Tactile Glass Bottom Sheet (Zero box shadow) */}
      {sheetOpen && (
        <div className="pt-sheet-backdrop" onClick={() => setSheetOpen(false)}>
          <div
            className="pt-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit prompt template' : 'New prompt template'}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-sheet-grab" aria-hidden="true" />
            <div className="pt-sheet-head">
              <div>
                <h2>{editingId ? 'Edit template' : 'New prompt template'}</h2>
                <p>Replaces the default guide with a focused URL for your AI.</p>
              </div>
              <button
                type="button"
                className="pt-close-btn"
                aria-label="Close"
                onClick={() => setSheetOpen(false)}
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <form className="pt-form" onSubmit={handleSave}>
              {/* Mode selector */}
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
                  }}
                >
                  <Icon name="target" size={15} />
                  <span>GTME</span>
                </button>
              </div>

              {mode === 'gtme' && (
                <p className="pt-hint">
                  Automatically attaches the full GTM engineering skill manual, fmcrawl setup instructions, and strict lead-logging rules.
                </p>
              )}

              <label className="pt-label">
                Title
                <input
                  type="text"
                  className="pt-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={mode === 'gtme' ? 'Lagos SaaS founders outreach' : 'Senior product designer roles'}
                  maxLength={80}
                />
              </label>

              <label className="pt-label">
                Short guide text
                <input
                  type="text"
                  className="pt-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Shown on your home carousel card"
                  maxLength={240}
                />
              </label>

              <label className="pt-label">
                {mode === 'gtme' ? 'Target ICP & signals' : 'Target roles & stack'}
                <input
                  type="text"
                  className="pt-input"
                  value={targetRolesOrIcp}
                  onChange={(e) => setTargetRolesOrIcp(e.target.value)}
                  placeholder={mode === 'gtme' ? 'Seed–Series A founders hiring GTM/growth' : 'Remote React / Design Engineer, $80k+'}
                  maxLength={400}
                />
              </label>

              <label className="pt-label">
                Hyper-specific instructions
                <textarea
                  className="pt-textarea"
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
              </label>

              {/* Color & Icon pickers */}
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
                <button type="submit" className="pt-btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Save' : 'Create guide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
