import React from 'react';
import { ArrowDownToLine, Star } from 'lucide-react';
import { ModRelease } from '../types';
import { AppIcon } from './AppIcon';
import { formatDownloads } from '../utils/formatters';

interface ReleaseCardProps {
  release: ModRelease;
  onSelect: (release: ModRelease) => void;
  onQuickDownload: (release: ModRelease) => void;
}

export const ReleaseCard: React.FC<ReleaseCardProps> = ({
  release,
  onSelect,
  onQuickDownload,
}) => {
  return (
    <article className="group bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-slate-700">
      <div>
        <div
          onClick={() => onSelect(release)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(release);
            }
          }}
          className="flex items-start gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded-xl"
        >
          <AppIcon
            name={release.name}
            iconUrl={release.iconUrl}
            iconTheme={release.iconTheme}
            iconGlyph={release.iconGlyph}
            size="md"
          />

          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
              {release.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {release.developer}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1.5 truncate">
              <span>{release.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px]">{release.platform}</span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs font-medium text-emerald-700 dark:text-emerald-400 leading-relaxed line-clamp-1">
          {release.modSummary}
        </p>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums min-w-0">
          <span className="font-mono text-slate-700 dark:text-slate-300 truncate">
            v{release.version}
          </span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{release.size}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            {release.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickDownload(release);
          }}
          aria-label={`Download ${release.name} (${formatDownloads(release.downloads)} downloads)`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <ArrowDownToLine size={13} />
          <span>Get</span>
        </button>
      </div>
    </article>
  );
};
