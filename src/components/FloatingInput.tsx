import { useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { buzz } from '../utils/geometry';
import { Icon, type IconName } from './Icon';

interface FloatingInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  icon: IconName | string;
  valid?: boolean;
  hint?: string;
  trailing?: ReactNode;
  accent?: 'violet' | 'green' | 'coral' | 'blue';
}

export function FloatingInput({
  label,
  icon,
  valid,
  hint,
  trailing,
  accent = 'violet',
  type = 'text',
  value,
  className = '',
  ...rest
}: FloatingInputProps) {
  const [showSecret, setShowSecret] = useState(false);
  const strVal = String(value ?? '');
  const isFilled = valid !== undefined ? valid : strVal.trim().length > 0;
  const isPassword = type === 'password';
  const effectiveType = isPassword && showSecret ? 'text' : type;

  return (
    <div className={`oa-float-field ${className}`.trim()}>
      {label && <span className="oa-float-label">{label}</span>}
      <div className={`oa-icon-shell is-accent-${accent} ${isFilled ? 'is-filled' : ''}`}>
        <span className="oa-float-icon" aria-hidden="true">
          <Icon name={icon} size={18} />
        </span>
        <input
          {...rest}
          type={effectiveType}
          value={value}
          className="oa-icon-native-input"
        />
        {isFilled && !trailing && !isPassword && (
          <span className="oa-float-check" aria-hidden="true">
            <Icon name="check" size={15} strokeWidth={2.5} />
          </span>
        )}
        {isPassword && (
          <button
            type="button"
            className="oa-float-trail-btn"
            aria-label={showSecret ? 'Hide' : 'Show'}
            onClick={() => {
              buzz('detent');
              setShowSecret((p) => !p);
            }}
          >
            <Icon name={showSecret ? 'visibility_off' : 'visibility'} size={17} />
          </button>
        )}
        {trailing}
      </div>
      <div className={`oa-icon-track is-accent-${accent} ${isFilled ? 'is-filled' : ''}`} aria-hidden="true">
        <span style={{ width: isFilled ? '100%' : '0%' }} />
      </div>
      {hint && <span className="oa-float-hint">{hint}</span>}
    </div>
  );
}

interface FloatingTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  icon: IconName | string;
  valid?: boolean;
  hint?: string;
  accent?: 'violet' | 'green' | 'coral' | 'blue';
}

export function FloatingTextarea({
  label,
  icon,
  valid,
  hint,
  accent = 'violet',
  value,
  className = '',
  ...rest
}: FloatingTextareaProps) {
  const strVal = String(value ?? '');
  const isFilled = valid !== undefined ? valid : strVal.trim().length > 0;

  return (
    <div className={`oa-float-field ${className}`.trim()}>
      {label && <span className="oa-float-label">{label}</span>}
      <div className={`oa-icon-shell is-textarea is-accent-${accent} ${isFilled ? 'is-filled' : ''}`}>
        <span className="oa-float-icon is-top" aria-hidden="true">
          <Icon name={icon} size={18} />
        </span>
        <textarea
          {...rest}
          value={value}
          className="oa-icon-native-input is-textarea"
        />
      </div>
      <div className={`oa-icon-track is-accent-${accent} ${isFilled ? 'is-filled' : ''}`} aria-hidden="true">
        <span style={{ width: isFilled ? '100%' : '0%' }} />
      </div>
      {hint && <span className="oa-float-hint">{hint}</span>}
    </div>
  );
}
