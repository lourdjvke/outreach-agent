import { useEffect, useRef } from 'react';
import type { AppReleaseInfo } from '../lib/workerApi';
import { buzz } from '../utils/geometry';

interface UpdatePromptSheetProps {
  open: boolean;
  release: AppReleaseInfo | null;
  installedVersionName: string;
  installedVersionCode: number;
  onClose: () => void;
}

export function UpdatePromptSheet({
  open,
  release,
  installedVersionName,
  installedVersionCode,
  onClose,
}: UpdatePromptSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  if (!release) return null;

  const isForce = Boolean(release.forceUpdate || (release.minVersionCode && installedVersionCode < release.minVersionCode));

  const handleInstall = () => {
    buzz('toggleOn');
    const url = release.installUrl || release.apkUrl;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <dialog
      ref={dialogRef}
      className="m3-sheet-dialog"
      aria-labelledby="m3-update-title"
      onCancel={(e) => {
        if (isForce) {
          e.preventDefault();
          return;
        }
        onClose();
      }}
      onClick={(e) => {
        if (!isForce && e.target === dialogRef.current) onClose();
      }}
    >
      <div className="m3-sheet">
        <div className="m3-sheet-handle" aria-hidden="true" />
        <div className="m3-update-hero">
          <div className="m3-update-icon" aria-hidden="true">
            <span className="ms">system_update</span>
          </div>
          <div className="m3-update-meta">
            <span className="m3-tonal-badge">
              v{installedVersionName} → v{release.versionName}
            </span>
            <h2 id="m3-update-title">{release.title || `Abbadon ${release.versionName} is ready`}</h2>
          </div>
        </div>

        <p className="m3-sheet-lead">
          Install the latest APK update from your Abbadon install page for smoother background outreach and fixes.
        </p>

        {Array.isArray(release.releaseNotes) && release.releaseNotes.length > 0 && (
          <ul className="m3-release-notes">
            {release.releaseNotes.slice(0, 5).map((note, idx) => (
              <li key={idx}>
                <span className="ms" aria-hidden="true">check_circle</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="m3-sheet-actions">
          <button type="button" className="m3-btn-primary" onClick={handleInstall}>
            <span className="ms" aria-hidden="true">download</span>
            <span>Update now</span>
          </button>
          {!isForce && (
            <button
              type="button"
              className="m3-btn-tonal"
              onClick={() => {
                buzz('detent');
                onClose();
              }}
            >
              Later
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
