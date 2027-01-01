import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Moon,
  Search,
  SlidersHorizontal,
  Star,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ActiveRoute,
  AdminActivity,
  CategoryDefinition,
  ModRelease,
  PackageType,
  SortOption,
} from './types';
import {
  HERO_SHOWCASE_IMAGE,
  INITIAL_CATEGORIES,
  INITIAL_RELEASES,
} from './data/initialCatalog';
import { Header } from './components/Header';
import { ReleaseCard } from './components/ReleaseCard';
import { FastDownloadModal } from './components/FastDownloadModal';
import { DetailView } from './components/DetailView';
import { CategoryDirectoryView } from './components/CategoryDirectoryView';
import { AdminPanel } from './components/AdminPanel';
import { AppIcon } from './components/AppIcon';
import { formatDownloads } from './utils/formatters';

const STORAGE_KEYS = {
  releases: 'modvault_releases_v1',
  categories: 'modvault_categories_v1',
  theme: 'modvault_theme',
  ratings: 'modvault_user_ratings_v1',
  activity: 'modvault_admin_activity_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [releases, setReleases] = useState<ModRelease[]>(() =>
    readStorage<ModRelease[]>(STORAGE_KEYS.releases, INITIAL_RELEASES)
  );
  const [categories, setCategories] = useState<CategoryDefinition[]>(() =>
    readStorage<CategoryDefinition[]>(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [userRatings, setUserRatings] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(STORAGE_KEYS.ratings, {})
  );
  const [activityLog, setActivityLog] = useState<AdminActivity[]>(() =>
    readStorage<AdminActivity[]>(STORAGE_KEYS.activity, [])
  );

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'light' || saved === 'dark') return saved;
      if (
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      ) {
        return 'dark';
      }
    } catch {
      // Ignore storage error
    }
    return 'dark';
  });

  const [route, setRoute] = useState<ActiveRoute>({ view: 'home' });
  const [searchQuery, setSearchQuery] = useState('');
  const [homeTypeFilter, setHomeTypeFilter] = useState<PackageType | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('trending');
  const [heroBannerError, setHeroBannerError] = useState(false);

  const [downloadTarget, setDownloadTarget] = useState<{
    release: ModRelease;
    version?: string;
  } | null>(null);

  // Sync theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Persist catalog data
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.releases, JSON.stringify(releases));
    } catch {
      // Ignore
    }
  }, [releases]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // Ignore
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ratings, JSON.stringify(userRatings));
    } catch {
      // Ignore
    }
  }, [userRatings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(activityLog));
    } catch {
      // Ignore
    }
  }, [activityLog]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleNavigate = (nextRoute: ActiveRoute) => {
    setRoute(nextRoute);
    if (nextRoute.view === 'browse') {
      setHomeTypeFilter(nextRoute.typeFilter);
      setSelectedCategory(nextRoute.categoryFilter || 'All');
    } else if (nextRoute.view === 'home') {
      setSelectedCategory('All');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pushActivity = (
    action: AdminActivity['action'],
    targetName: string
  ) => {
    const entry: AdminActivity = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      targetName,
      timestamp: new Date().toISOString(),
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 40));
  };

  // Spotlight & Trending
  const spotlightRelease = useMemo(() => {
    return releases.find((r) => r.featured) || releases[0] || null;
  }, [releases]);

  const trendingReleases = useMemo(() => {
    return releases
      .filter((r) => r.trending)
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, 6);
  }, [releases]);

  // Active Type filter across home / browse
  const effectiveTypeFilter: PackageType | 'All' =
    route.view === 'browse' ? route.typeFilter : homeTypeFilter;

  const availableCategories = useMemo(() => {
    if (effectiveTypeFilter === 'All') return categories;
    return categories.filter((c) => c.type === effectiveTypeFilter);
  }, [categories, effectiveTypeFilter]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = releases.filter((item) => {
      if (effectiveTypeFilter !== 'All' && item.type !== effectiveTypeFilter) {
        return false;
      }
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.developer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.modSummary.toLowerCase().includes(q) ||
        item.modFeatures.some((f) => f.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'downloads') return b.downloads - a.downloads;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'recent') return b.updatedAt.localeCompare(a.updatedAt);
      // trending default
      if (a.trending !== b.trending) return a.trending ? -1 : 1;
      return b.downloads - a.downloads;
    });
  }, [releases, effectiveTypeFilter, selectedCategory, searchQuery, sortBy]);

  // Handlers
  const handleDownloadComplete = (releaseId: string) => {
    setReleases((prev) =>
      prev.map((item) =>
        item.id === releaseId
          ? { ...item, downloads: item.downloads + 1 }
          : item
      )
    );
  };

  const handleRateRelease = (releaseId: string, stars: number) => {
    const previousUserStar = userRatings[releaseId];
    setUserRatings((prev) => ({ ...prev, [releaseId]: stars }));
    setReleases((prev) =>
      prev.map((item) => {
        if (item.id !== releaseId) return item;
        const totalScore = item.rating * item.ratingCount;
        if (previousUserStar) {
          const nextAvg =
            (totalScore - previousUserStar + stars) / item.ratingCount;
          return { ...item, rating: Math.round(nextAvg * 10) / 10 };
        }
        const nextCount = item.ratingCount + 1;
        const nextAvg = (totalScore + stars) / nextCount;
        return {
          ...item,
          rating: Math.round(nextAvg * 10) / 10,
          ratingCount: nextCount,
        };
      })
    );
  };

  // Admin handlers
  const handleSaveRelease = (saved: ModRelease, isNew: boolean) => {
    setReleases((prev) => {
      let nextList = isNew
        ? [saved, ...prev]
        : prev.map((r) => (r.id === saved.id ? saved : r));

      if (saved.featured) {
        nextList = nextList.map((r) => ({
          ...r,
          featured: r.id === saved.id,
        }));
      }
      return nextList;
    });
    pushActivity(isNew ? 'Created' : 'Updated', `${saved.name} v${saved.version}`);
  };

  const handleDeleteRelease = (id: string) => {
    const target = releases.find((r) => r.id === id);
    setReleases((prev) => prev.filter((r) => r.id !== id));
    if (target) pushActivity('Deleted', target.name);
  };

  const handleToggleTrending = (id: string) => {
    const target = releases.find((r) => r.id === id);
    setReleases((prev) =>
      prev.map((r) => (r.id === id ? { ...r, trending: !r.trending } : r))
    );
    if (target) {
      pushActivity(
        'Updated',
        `${target.name} (${!target.trending ? 'Added to' : 'Removed from'} Trending)`
      );
    }
  };

  const handleToggleFeatured = (id: string) => {
    const target = releases.find((r) => r.id === id);
    setReleases((prev) =>
      prev.map((r) => ({
        ...r,
        featured: r.id === id ? !r.featured : false,
      }))
    );
    if (target) pushActivity('Featured', target.name);
  };

  const handleAddCategory = (category: CategoryDefinition) => {
    setCategories((prev) => [...prev, category]);
    pushActivity('Category Added', `${category.name} (${category.type})`);
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const handleResetDefaults = () => {
    setReleases(INITIAL_RELEASES);
    setCategories(INITIAL_CATEGORIES);
    setUserRatings({});
    pushActivity('Reset', 'Restored default catalog');
  };

  const activeDetailRelease =
    route.view === 'detail'
      ? releases.find((r) => r.id === route.releaseId) || null
      : null;

  const isSearchingOrFiltering =
    searchQuery.trim().length > 0 ||
    homeTypeFilter !== 'All' ||
    selectedCategory !== 'All';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0F14] dark:text-slate-100 transition-colors">
      <Header activeRoute={route} onNavigate={handleNavigate} />

      <main className="flex-1">
        {/* HOME & BROWSE VIEWS */}
        {(route.view === 'home' || route.view === 'browse') && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
            {/* Hero & Search Section */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* Left Hero Control Panel (7 cols) */}
              <div className="lg:col-span-7 bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {route.view === 'browse'
                        ? `${
                            effectiveTypeFilter === 'Software'
                              ? 'Desktop & Cross-Platform Software'
                              : `Modified Android ${effectiveTypeFilter}s`
                          }`
                        : 'Verified Android APKs · Games · Software'}
                    </span>

                    {/* Workspace Theme Switch */}
                    <div
                      className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F14] border border-slate-200/80 dark:border-slate-800"
                      role="group"
                      aria-label="Color theme"
                    >
                      <button
                        type="button"
                        onClick={() => setTheme('light')}
                        aria-label="Switch to light mode"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          theme === 'light'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <Sun size={13} />
                        <span>Light</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        aria-label="Switch to dark mode"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          theme === 'dark'
                            ? 'bg-[#1A222E] text-white shadow-xs'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <Moon size={13} />
                        <span>Dark</span>
                      </button>
                    </div>
                  </div>

                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] text-balance">
                    {route.view === 'browse'
                      ? effectiveTypeFilter === 'Software'
                        ? 'Clean software builds ready for direct download.'
                        : `Fast, verified modified ${effectiveTypeFilter.toLowerCase()}s.`
                      : 'Clean modified apps, games, and software in one fast hub.'}
                  </h1>

                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                    Every release includes transparent mod changelogs, SHA-256 verification, version archives, and direct multi-region mirrors with zero countdown clutter.
                  </p>
                </div>

                {/* Search & Type Switcher */}
                <div className="space-y-3.5">
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search apps, games, software, or mod features..."
                      aria-label="Search library"
                      className="w-full pl-11 pr-10 py-3.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 transition-colors"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F14] border border-slate-200/70 dark:border-slate-800">
                      {(['All', 'Game', 'App', 'Software'] as const).map(
                        (tab) => {
                          const active = effectiveTypeFilter === tab;
                          const label =
                            tab === 'All'
                              ? 'All Releases'
                              : tab === 'Software'
                              ? 'Software'
                              : `${tab}s`;
                          return (
                            <button
                              key={tab}
                              type="button"
                              onClick={() => {
                                if (route.view === 'browse') {
                                  handleNavigate({
                                    view: 'browse',
                                    typeFilter: tab,
                                  });
                                } else {
                                  setHomeTypeFilter(tab);
                                  setSelectedCategory('All');
                                }
                              }}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                active
                                  ? 'bg-white dark:bg-[#1A222E] text-slate-900 dark:text-white shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        }
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleNavigate({ view: 'categories' })}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>All Categories</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Spotlight Card (5 cols, matched height) */}
              {spotlightRelease && (
                <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 flex flex-col justify-end min-h-[300px]">
                  {!heroBannerError ? (
                    <img
                      src={HERO_SHOWCASE_IMAGE}
                      alt="Featured mobile and desktop showcase"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroBannerError(true)}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/20" />

                  <div className="relative z-10 p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-3.5">
                      <AppIcon
                        name={spotlightRelease.name}
                        iconUrl={spotlightRelease.iconUrl}
                        iconTheme={spotlightRelease.iconTheme}
                        iconGlyph={spotlightRelease.iconGlyph}
                        size="md"
                      />
                      <div className="min-w-0">
                        <span className="text-[11px] font-medium text-emerald-400">
                          Featured Release · {spotlightRelease.category}
                        </span>
                        <h2 className="font-display text-xl font-bold text-white truncate">
                          {spotlightRelease.name}
                        </h2>
                        <p className="text-xs text-slate-300 truncate">
                          {spotlightRelease.modSummary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/15">
                      <div className="flex items-center gap-2.5 text-xs text-slate-200 tabular-nums">
                        <span className="font-mono">v{spotlightRelease.version}</span>
                        <span aria-hidden="true">·</span>
                        <span>{spotlightRelease.size}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDownloads(spotlightRelease.downloads)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Star size={12} className="fill-amber-400 text-amber-400" />
                          {spotlightRelease.rating.toFixed(1)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleNavigate({
                              view: 'detail',
                              releaseId: spotlightRelease.id,
                            })
                          }
                          className="px-3 py-2 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDownloadTarget({ release: spotlightRelease })
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Download size={14} />
                          <span>Fast Get</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Trending Downloads Section (Homepage default) */}
            {route.view === 'home' && !isSearchingOrFiltering && trendingReleases.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <TrendingUp size={15} />
                      <span>Most Requested This Week</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      Trending Downloads
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleNavigate({ view: 'browse', typeFilter: 'All' })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore full catalog</span>
                    <ArrowRight size={13} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trendingReleases.map((item) => (
                    <ReleaseCard
                      key={item.id}
                      release={item}
                      onSelect={(rel) =>
                        handleNavigate({ view: 'detail', releaseId: rel.id })
                      }
                      onQuickDownload={(rel) =>
                        setDownloadTarget({ release: rel })
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Complete Library / Filtered Directory */}
            <section className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800/80">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {isSearchingOrFiltering
                      ? 'Matching Releases'
                      : route.view === 'browse'
                      ? `${
                          effectiveTypeFilter === 'All'
                            ? 'All'
                            : effectiveTypeFilter === 'Software'
                            ? 'Software'
                            : `${effectiveTypeFilter}s`
                        } Library`
                      : 'Complete Library'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    Showing {filteredCatalog.length}{' '}
                    {filteredCatalog.length === 1 ? 'package' : 'packages'}
                    {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <SlidersHorizontal size={14} />
                    <label htmlFor="sort-select" className="sr-only">
                      Sort releases
                    </label>
                    <select
                      id="sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="px-3 py-2 rounded-xl bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-600"
                    >
                      <option value="trending">Sort: Trending</option>
                      <option value="downloads">Sort: Most Downloaded</option>
                      <option value="recent">Sort: Recently Updated</option>
                      <option value="rating">Sort: Highest Rated</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Interactive Category Filter Row */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === 'All'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  All Categories
                </button>
                {availableCategories.map((cat) => {
                  const active = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-white font-semibold'
                          : 'bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              {/* Grid or Empty State */}
              {filteredCatalog.length === 0 ? (
                <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
                  <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                    No releases match your filter
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Try clearing your search query or switching to All Categories. You can also publish new packages from the Admin Panel.
                  </p>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setHomeTypeFilter('All');
                        setSelectedCategory('All');
                        if (route.view === 'browse') {
                          handleNavigate({ view: 'browse', typeFilter: 'All' });
                        }
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCatalog.map((item) => (
                    <ReleaseCard
                      key={item.id}
                      release={item}
                      onSelect={(rel) =>
                        handleNavigate({ view: 'detail', releaseId: rel.id })
                      }
                      onQuickDownload={(rel) =>
                        setDownloadTarget({ release: rel })
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* CATEGORIES VIEW */}
        {route.view === 'categories' && (
          <CategoryDirectoryView
            categories={categories}
            releases={releases}
            onNavigate={handleNavigate}
          />
        )}

        {/* DETAIL VIEW */}
        {route.view === 'detail' &&
          (activeDetailRelease ? (
            <DetailView
              release={activeDetailRelease}
              relatedReleases={releases
                .filter(
                  (r) =>
                    r.id !== activeDetailRelease.id &&
                    r.type === activeDetailRelease.type
                )
                .slice(0, 3)}
              userRating={userRatings[activeDetailRelease.id]}
              onRate={handleRateRelease}
              onOpenDownload={(rel, ver) =>
                setDownloadTarget({ release: rel, version: ver })
              }
              onNavigate={handleNavigate}
            />
          ) : (
            <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Release not found
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                This package may have been removed or renamed in the catalog.
              </p>
              <button
                type="button"
                onClick={() => handleNavigate({ view: 'home' })}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                Return to Hub
              </button>
            </div>
          ))}

        {/* ADMIN PANEL VIEW */}
        {route.view === 'admin' && (
          <AdminPanel
            releases={releases}
            categories={categories}
            activityLog={activityLog}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSaveRelease={handleSaveRelease}
            onDeleteRelease={handleDeleteRelease}
            onToggleTrending={handleToggleTrending}
            onToggleFeatured={handleToggleFeatured}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
            onResetDefaults={handleResetDefaults}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0E131B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <button
              type="button"
              onClick={() => handleNavigate({ view: 'home' })}
              className="font-display text-base font-bold text-slate-900 dark:text-white cursor-pointer"
            >
              ModVault
            </button>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Curated repository for modified Android packages and desktop software.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={() => handleNavigate({ view: 'browse', typeFilter: 'Game' })}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Games
            </button>
            <button
              type="button"
              onClick={() => handleNavigate({ view: 'browse', typeFilter: 'App' })}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Apps
            </button>
            <button
              type="button"
              onClick={() =>
                handleNavigate({ view: 'browse', typeFilter: 'Software' })
              }
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Software
            </button>
            <button
              type="button"
              onClick={() => handleNavigate({ view: 'categories' })}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => handleNavigate({ view: 'admin' })}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Admin Panel
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Fast Download Modal */}
      <FastDownloadModal
        release={downloadTarget?.release || null}
        selectedVersion={downloadTarget?.version}
        onClose={() => setDownloadTarget(null)}
        onDownloadComplete={handleDownloadComplete}
      />
    </div>
  );
}
