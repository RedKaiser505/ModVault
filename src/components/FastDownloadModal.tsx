import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ModRelease } from '../types';
import { DEFAULT_MIRRORS } from '../data/initialCatalog';
import { AppIcon } from './AppIcon';
import { triggerVerifiedPackageDownload } from '../utils/formatters';

interface FastDownloadModalProps {
  release: ModRelease | null;
  selectedVersion?: string;
  onClose: () => void;
  onDownloadComplete: (releaseId: string) => void;
}

export const FastDownloadModal: React.FC<FastDownloadModalProps> = ({
  release,
  selectedVersion,
  onClose,
  onDownloadComplete,
}) => {
  const [mirrorId, setMirrorId] = useState(DEFAULT_MIRRORS[0].id);
  const [status, setStatus] = useState<'ready' | 'preparing' | 'done'>('ready');
  const [progress, setProgress] = useState(0);
  const [copiedHash, setCopiedHash] = useState(false);

  useEffect(() => {
    setStatus('ready');
    setProgress(0);
    setCopiedHash(false);
    setMirrorId(DEFAULT_MIRRORS[0].id);
  }, [release, selectedVersion]);

  useEffect(() => {
    if (!release) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [release, onClose]);

  if (!release) return null;

  const activeVersion = selectedVersion || release.version;
  const activeVersionObj = release.versions.find((v) => v.version === activeVersion);
  const activeSize = activeVersionObj?.size || release.size;
  const activeMirror =
    DEFAULT_MIRRORS.find((m) => m.id === mirrorId) || DEFAULT_MIRRORS[0];

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(release.sha256);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 1800);
    } catch {
      setCopiedHash(false);
    }
  };

  const handleStartDownload = () => {
    if (status === 'preparing') return;
    setStatus('preparing');
    setProgress(12);

    const startTime = performance.now();
    const duration = 950;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        requestAnimationFrame(tick);
      } else {
        triggerVerifiedPackageDownload(release, activeVersion, activeMirror.label);
        setStatus('done');
        onDownloadComplete(release.id);
      }
    };

    requestAnimationFrame(tick);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <AppIcon
              name={release.name}
              iconUrl={release.iconUrl}
              iconTheme={release.iconTheme}
              iconGlyph={release.iconGlyph}
              size="sm"
            />
            <div className="min-w-0">
              <h2
                id="download-modal-title"
                className="font-display text-base font-bold text-slate-900 dark:text-white truncate"
              >
                {release.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                v{activeVersion} · {activeSize} · {release.platform}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close download dialog"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Security & Checksum Bar */}
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <ShieldCheck size={15} />
                Verified Package · Clean Signature
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-mono">
                {release.architecture}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <div className="min-w-0">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  SHA-256 Checksum
                </span>
                <code className="block text-xs font-mono text-slate-700 dark:text-slate-300 truncate">
                  {release.sha256}
                </code>
              </div>
              <button
                type="button"
                onClick={handleCopyHash}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
              >
                {copiedHash ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedHash ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Mirror Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select Fast Mirror
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEFAULT_MIRRORS.map((mirror) => {
                const selected = mirror.id === mirrorId;
                return (
                  <button
                    key={mirror.id}
                    type="button"
                    onClick={() => setMirrorId(mirror.id)}
                    disabled={status === 'preparing'}
                    className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 dark:border-emerald-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-[#0F141C]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <Server size={13} className="text-slate-400" />
                        {mirror.label}
                      </span>
                      <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                        {mirror.speedLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {mirror.region}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progress or Action */}
          {status === 'preparing' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Preparing direct stream from {activeMirror.label}...</span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-500 transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {status === 'done' && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-xs text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 size={17} className="shrink-0" />
              <span>
                Verified package bundle downloaded. Check your browser downloads folder.
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleStartDownload}
              disabled={status === 'preparing'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download size={15} />
              <span>
                {status === 'done'
                  ? 'Download Again'
                  : status === 'preparing'
                  ? 'Streaming...'
                  : `Start Fast Download (${activeSize})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
