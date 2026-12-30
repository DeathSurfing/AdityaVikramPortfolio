'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckIcon,
  CopyIcon,
  Cross2Icon,
  ExclamationTriangleIcon,
  InfoCircledIcon,
  ReloadIcon,
} from '@radix-ui/react-icons';

export type StatePanelTone = 'empty' | 'error' | 'warning';

type StatePanelProps = {
  tone?: StatePanelTone;
  eyebrow?: string;
  title: string;
  description: string;
  diagnosticId?: string;
  diagnosticLabel?: string;
  actions?: React.ReactNode;
  compact?: boolean;
  role?: 'status' | 'alert';
};

export function DiagnosticIdBadge({
  id,
  label = 'Error ID',
}: {
  id: string;
  label?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (status === 'copying') return;
    setStatus('copying');
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(id);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus('idle'), 2400);
  }

  return (
    <div className="state-diagnostic">
      <span className="state-diagnostic-label">{label}:</span>
      <code className="state-diagnostic-code">{id}</code>
      <button
        type="button"
        onClick={handleCopy}
        disabled={status === 'copying'}
        data-state={status}
        className="state-diagnostic-copy"
        aria-label={
          status === 'copied'
            ? `${label} copied`
            : status === 'error'
              ? `Could not copy ${label}; select the ID to copy manually`
              : `Copy ${label} ${id}`
        }
      >
        {status === 'copied' ? (
          <>
            <CheckIcon className="size-3 shrink-0" aria-hidden />
            <span>Copied</span>
          </>
        ) : status === 'error' ? (
          <>
            <Cross2Icon className="size-3 shrink-0" aria-hidden />
            <span>Copy failed</span>
          </>
        ) : (
          <>
            <CopyIcon className="size-3 shrink-0" aria-hidden />
            <span>Copy ID</span>
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {status === 'copied'
          ? `${label} copied to clipboard.`
          : status === 'error'
            ? `Clipboard access failed. Select ${id} to copy it manually.`
            : ''}
      </span>
    </div>
  );
}

export function RetryButton({
  onClick,
  pending = false,
  label = 'Try again',
  pendingLabel = 'Retrying…',
  variant = 'primary',
}: {
  onClick: () => void;
  pending?: boolean;
  label?: string;
  pendingLabel?: string;
  variant?: 'primary' | 'ghost';
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-busy={pending || undefined}
      data-pending={pending ? 'true' : undefined}
      className={variant === 'primary' ? 'action-primary state-retry-btn' : 'action-ghost state-retry-btn'}
    >
      <ReloadIcon
        className={pending ? 'size-3.5 shrink-0 state-spin' : 'size-3.5 shrink-0'}
        aria-hidden
      />
      <span>{pending ? pendingLabel : label}</span>
    </button>
  );
}

export function StatePanel({
  tone = 'empty',
  eyebrow,
  title,
  description,
  diagnosticId,
  diagnosticLabel,
  actions,
  compact = false,
  role,
}: StatePanelProps) {
  const Icon = tone === 'empty' ? InfoCircledIcon : ExclamationTriangleIcon;
  const resolvedRole = role ?? (tone === 'error' ? 'alert' : 'status');

  return (
    <div
      role={resolvedRole}
      data-tone={tone}
      data-compact={compact ? 'true' : undefined}
      className="state-panel"
    >
      <div className="state-panel-head">
        <span className="state-panel-icon" data-tone={tone} aria-hidden>
          <Icon className="size-4 shrink-0" />
        </span>
        {eyebrow && <p className="eyebrow state-panel-eyebrow">{eyebrow}</p>}
      </div>
      <div className="state-panel-body">
        <h3 className="state-panel-title">{title}</h3>
        <p className="state-panel-desc">{description}</p>
      </div>
      {diagnosticId && (
        <DiagnosticIdBadge id={diagnosticId} label={diagnosticLabel} />
      )}
      {actions && <div className="state-panel-actions">{actions}</div>}
    </div>
  );
}
