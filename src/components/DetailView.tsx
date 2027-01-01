import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  History,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { ActiveRoute, ModRelease } from '../types';
import { AppIcon } from './AppIcon';
import { ReleaseCard } from './ReleaseCard';
import { formatDateShort, formatDownloads } from '../utils/formatters';

interface DetailViewProps {
  release: ModRelease;
  relatedReleases: ModRelease[];
  userRating?: number;
  onRate: (releaseId: string, stars: number) => void;
  onOpenDownload: (release: ModRelease, version?: string) => void;
  onNavigate: (route: ActiveRoute) => void;
}

export const DetailView: React.FC<DetailViewProps> = ({
  release,
  relatedReleases,
  userRating,
  onRate,
  onOpenDownload,
  onNavigate,
}) => {
  const [hoverStar, setHoverStar] = useState<number | null>(null);
  const [copiedPkg, setCopiedPkg] = useState(false);
  const [copiedSha, setCopiedSha] = useState(false);

  const handleCopy = async (text: string, target: 'pkg' | 'sha') => {
    try {
      await navigator.clipboard.writeText(text);
      if (target === 'pkg') {
        setCopiedPkg(true);
        setTimeout(() => setCopiedPkg(false), 1600);
      } else {
        setCopiedSha(true);
        setTimeout(() => setCopiedSha(false), 1600);
      }
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight size={13} />
          <button
            type="button"
            onClick={() =>
              onNavigate({ view: 'browse', typeFilter: release.type })
            }
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            {release.type === 'Software' ? 'Software' : `${release.type}s`}
          </button>
          <ChevronRight size={13} />
          <button
            type="button"
            onClick={() =>
              onNavigate({
                view: 'browse',
                typeFilter: release.type,
                categoryFilter: release.category,
              })
            }
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            {release.category}
          </button>
          <ChevronRight size={13} />
          <span className="text-slate-900 dark:text-slate-200 font-medium truncate max-w-[200px]">
            {release.name}
          </span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Library</span>
        </button>
      </div>

      {/* Main 2-Column Contiguous Release Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Content (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          {/* Header Block */}
          <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <AppIcon
                name={release.name}
                iconUrl={release.iconUrl}
                iconTheme={release.iconTheme}
                iconGlyph={release.iconGlyph}
                size="xl"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{release.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{release.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Updated {formatDateShort(release.updatedAt)}</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1.5 text-balance">
                  {release.name}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  by {release.developer}
                </p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <Star size={14} className="fill-amber-400 text-amber-400" />
                    {release.rating.toFixed(1)}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      ({release.ratingCount.toLocaleString()} ratings)
                    </span>
                  </span>
                  <span>
                    {formatDownloads(release.downloads)} downloads
                  </span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400 font-medium">
                    v{release.version}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                {release.description}
              </p>
            </div>
          </div>

          {/* Mod Features */}
          <section className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Mod & Release Features
              </h2>
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {release.modSummary}
              </span>
            </div>

            <ul className="space-y-3 pt-1">
              {release.modFeatures.map((feature, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2
                    size={17}
                    className="text-emerald-600 dark:text-emerald-500 shrink-0 mt-0.5"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* What's New & Version History */}
          <section className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                What&apos;s New in v{release.version}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                {release.whatsNew.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-4">
                <History size={16} className="text-slate-400" />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Version Archive
                </h3>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {release.versions.map((ver, index) => (
                  <div
                    key={ver.version}
                    className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-[#0F141C]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 text-sm">
                        <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          v{ver.version}
                        </span>
                        {index === 0 && (
                          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            Latest
                          </span>
                        )}
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatDateShort(ver.date)} · {ver.size}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {ver.notes}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDownload(release, ver.version)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121821] text-slate-800 dark:text-slate-200 hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download size={13} />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Download & Technical Module (4 cols) */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                <ShieldCheck size={16} />
                Verified Clean Build
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {release.size}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenDownload(release)}
              className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download size={17} />
              <span>Fast Download ({release.platform})</span>
            </button>

            <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Version</dt>
                <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                  v{release.version}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Platform</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {release.platform}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Architecture</dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100">
                  {release.architecture}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Requires</dt>
                <dd className="text-slate-900 dark:text-slate-100">
                  {release.minOs}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">Package ID</dt>
                <dd className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-slate-700 dark:text-slate-300 truncate">
                    {release.packageId}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(release.packageId, 'pkg')}
                    aria-label="Copy package ID"
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-white shrink-0 cursor-pointer"
                  >
                    {copiedPkg ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">SHA-256</dt>
                <dd className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
                    {release.sha256}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(release.sha256, 'sha')}
                    aria-label="Copy SHA-256 checksum"
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-white shrink-0 cursor-pointer"
                  >
                    {copiedSha ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </dd>
              </div>
            </dl>

            {/* User Rating Widget */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {userRating ? `Your Rating: ${userRating}/5` : 'Rate this release'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {release.rating.toFixed(1)} avg
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (hoverStar ?? userRating ?? 0) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverStar(star)}
                      onMouseLeave={() => setHoverStar(null)}
                      onClick={() => onRate(release.id, star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Star
                        size={18}
                        className={
                          active
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Releases */}
      {relatedReleases.length > 0 && (
        <section className="pt-6 border-t border-slate-200 dark:border-slate-800/80 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              More in {release.type === 'Software' ? 'Software' : `${release.type}s`}
            </h2>
            <button
              type="button"
              onClick={() =>
                onNavigate({ view: 'browse', typeFilter: release.type })
              }
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedReleases.map((item) => (
              <ReleaseCard
                key={item.id}
                release={item}
                onSelect={(rel) =>
                  onNavigate({ view: 'detail', releaseId: rel.id })
                }
                onQuickDownload={(rel) => onOpenDownload(rel)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
