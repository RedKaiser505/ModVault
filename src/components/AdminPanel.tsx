import React, { useMemo, useState } from 'react';
import {
  Activity,
  Edit3,
  FolderPlus,
  LayoutGrid,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Star,
  Sun,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  AdminActivity,
  CategoryDefinition,
  IconThemeKey,
  ModRelease,
  PackageType,
  PlatformTarget,
} from '../types';
import { AppIcon } from './AppIcon';
import {
  formatDateShort,
  formatDownloads,
  generateDeterministicHash,
  slugify,
} from '../utils/formatters';

interface AdminPanelProps {
  releases: ModRelease[];
  categories: CategoryDefinition[];
  activityLog: AdminActivity[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSaveRelease: (release: ModRelease, isNew: boolean) => void;
  onDeleteRelease: (id: string) => void;
  onToggleTrending: (id: string) => void;
  onToggleFeatured: (id: string) => void;
  onAddCategory: (category: CategoryDefinition) => void;
  onDeleteCategory: (id: string) => void;
  onResetDefaults: () => void;
}

type AdminTab = 'catalog' | 'form' | 'categories' | 'activity';

const ICON_THEMES: IconThemeKey[] = [
  'emerald',
  'amber',
  'cobalt',
  'crimson',
  'slate',
  'teal',
  'indigo',
  'bronze',
];

const ICON_GLYPHS = [
  'gauge',
  'shield',
  'sliders',
  'layers',
  'play',
  'compass',
  'lock',
  'terminal',
  'aperture',
  'zap',
  'file',
  'activity',
];

const PLATFORMS: PlatformTarget[] = [
  'Android APK',
  'Android XAPK',
  'Windows',
  'macOS',
  'Linux',
  'Cross-Platform',
];

interface FormState {
  id?: string;
  name: string;
  developer: string;
  packageId: string;
  type: PackageType;
  category: string;
  version: string;
  size: string;
  platform: PlatformTarget;
  architecture: string;
  minOs: string;
  modSummary: string;
  modFeaturesText: string;
  description: string;
  whatsNewText: string;
  iconTheme: IconThemeKey;
  iconGlyph: string;
  iconUrl: string;
  trending: boolean;
  featured: boolean;
}

const createEmptyForm = (categories: CategoryDefinition[]): FormState => {
  const defaultType: PackageType = 'Game';
  const firstCat =
    categories.find((c) => c.type === defaultType)?.name || 'Action RPG';
  return {
    name: '',
    developer: '',
    packageId: '',
    type: defaultType,
    category: firstCat,
    version: '1.0.0',
    size: '85 MB',
    platform: 'Android APK',
    architecture: 'ARM64-v8a',
    minOs: 'Android 10+',
    modSummary: 'Pro Unlocked · Ad-Free',
    modFeaturesText:
      'All premium features unlocked\nAdvertisements and trackers removed',
    description: '',
    whatsNewText: 'Initial verified release on ModVault',
    iconTheme: 'emerald',
    iconGlyph: 'zap',
    iconUrl: '',
    trending: false,
    featured: false,
  };
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  releases,
  categories,
  activityLog,
  theme,
  onToggleTheme,
  onSaveRelease,
  onDeleteRelease,
  onToggleTrending,
  onToggleFeatured,
  onAddCategory,
  onDeleteCategory,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<PackageType | 'All'>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [formState, setFormState] = useState<FormState>(() =>
    createEmptyForm(categories)
  );
  const [formError, setFormError] = useState<string | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<PackageType>('Game');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [catError, setCatError] = useState<string | null>(null);

  const totalDownloads = useMemo(
    () => releases.reduce((sum, r) => sum + r.downloads, 0),
    [releases]
  );

  const trendingCount = useMemo(
    () => releases.filter((r) => r.trending).length,
    [releases]
  );

  const filteredReleases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return releases.filter((item) => {
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.developer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.packageId.toLowerCase().includes(q)
      );
    });
  }, [releases, searchQuery, typeFilter]);

  const availableCategoriesForForm = useMemo(
    () => categories.filter((c) => c.type === formState.type),
    [categories, formState.type]
  );

  const openCreateForm = () => {
    setFormState(createEmptyForm(categories));
    setFormError(null);
    setActiveTab('form');
  };

  const openEditForm = (release: ModRelease) => {
    setFormState({
      id: release.id,
      name: release.name,
      developer: release.developer,
      packageId: release.packageId,
      type: release.type,
      category: release.category,
      version: release.version,
      size: release.size,
      platform: release.platform,
      architecture: release.architecture,
      minOs: release.minOs,
      modSummary: release.modSummary,
      modFeaturesText: release.modFeatures.join('\n'),
      description: release.description,
      whatsNewText: release.whatsNew.join('\n'),
      iconTheme: release.iconTheme,
      iconGlyph: release.iconGlyph,
      iconUrl: release.iconUrl || '',
      trending: release.trending,
      featured: release.featured,
    });
    setFormError(null);
    setActiveTab('form');
  };

  const handleTypeChangeInForm = (nextType: PackageType) => {
    const matchingCats = categories.filter((c) => c.type === nextType);
    const defaultPlatform: PlatformTarget =
      nextType === 'Software' ? 'Cross-Platform' : 'Android APK';
    const defaultMinOs =
      nextType === 'Software' ? 'Windows 11 / macOS 14' : 'Android 10+';
    const defaultArch =
      nextType === 'Software' ? 'x64 / ARM64' : 'ARM64-v8a';

    setFormState((prev) => ({
      ...prev,
      type: nextType,
      category: matchingCats[0]?.name || prev.category,
      platform: prev.id ? prev.platform : defaultPlatform,
      minOs: prev.id ? prev.minOs : defaultMinOs,
      architecture: prev.id ? prev.architecture : defaultArch,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.developer.trim()) {
      setFormError('Release name and developer are required.');
      return;
    }
    if (!formState.version.trim() || !formState.size.trim()) {
      setFormError('Version and file size are required.');
      return;
    }

    const existing = formState.id
      ? releases.find((r) => r.id === formState.id)
      : undefined;

    const today = new Date().toISOString().slice(0, 10);
    const modFeatures = formState.modFeaturesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const whatsNew = formState.whatsNewText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const slug = slugify(formState.name) || `pkg-${Date.now()}`;
    const pkgId =
      formState.packageId.trim() || `com.modvault.${slug.replace(/-/g, '')}`;

    const nextVersions = existing
      ? existing.version === formState.version.trim()
        ? existing.versions
        : [
            {
              version: formState.version.trim(),
              date: today,
              size: formState.size.trim(),
              notes: whatsNew[0] || 'Updated release package',
            },
            ...existing.versions,
          ]
      : [
          {
            version: formState.version.trim(),
            date: today,
            size: formState.size.trim(),
            notes: whatsNew[0] || 'Initial verified build',
          },
        ];

    const payload: ModRelease = {
      id: existing ? existing.id : `rel-${slug}-${Date.now().toString(36)}`,
      name: formState.name.trim(),
      slug,
      developer: formState.developer.trim(),
      packageId: pkgId,
      type: formState.type,
      category: formState.category,
      version: formState.version.trim(),
      size: formState.size.trim(),
      platform: formState.platform,
      architecture: formState.architecture.trim() || 'Universal',
      minOs: formState.minOs.trim() || 'Android 10+',
      downloads: existing ? existing.downloads : 120,
      rating: existing ? existing.rating : 4.8,
      ratingCount: existing ? existing.ratingCount : 12,
      trending: formState.trending,
      featured: formState.featured,
      modSummary: formState.modSummary.trim() || 'Verified Modified Release',
      modFeatures:
        modFeatures.length > 0
          ? modFeatures
          : ['Verified clean modified release'],
      description:
        formState.description.trim() ||
        `${formState.name.trim()} verified release maintained on ModVault.`,
      whatsNew:
        whatsNew.length > 0 ? whatsNew : ['Performance and stability updates'],
      sha256: existing
        ? existing.sha256
        : generateDeterministicHash(`${pkgId}-${formState.version}`),
      updatedAt: today,
      iconUrl: formState.iconUrl.trim() || undefined,
      iconTheme: formState.iconTheme,
      iconGlyph: formState.iconGlyph,
      versions: nextVersions,
    };

    onSaveRelease(payload, !existing);
    setActiveTab('catalog');
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCatName.trim();
    if (!cleanName) {
      setCatError('Category name is required.');
      return;
    }
    const duplicate = categories.some(
      (c) =>
        c.type === newCatType &&
        c.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      setCatError(`"${cleanName}" already exists under ${newCatType}.`);
      return;
    }

    onAddCategory({
      id: `cat-${slugify(cleanName)}-${Date.now().toString(36)}`,
      name: cleanName,
      type: newCatType,
      description:
        newCatDesc.trim() ||
        `Curated ${cleanName} packages for ${newCatType}.`,
    });
    setNewCatName('');
    setNewCatDesc('');
    setCatError(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Sidebar Navigation (240px–260px) */}
        <aside className="w-full lg:w-64 shrink-0 bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-6">
          <div className="px-2">
            <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Admin Console
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Catalog & Release Control
            </p>
          </div>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'catalog'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <LayoutGrid size={15} />
              <span>Catalog Library</span>
            </button>

            <button
              type="button"
              onClick={openCreateForm}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'form'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <Plus size={15} />
              <span>{formState.id ? 'Edit Release' : 'Add New Release'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'categories'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <FolderPlus size={15} />
              <span>Categories</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('activity')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'activity'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <Activity size={15} />
              <span>Activity Log</span>
            </button>
          </nav>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                <span>Appearance</span>
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {theme === 'dark' ? 'Dark' : 'Light'}
              </span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>Restore Demo Catalog</span>
              </button>
            ) : (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 space-y-2">
                <p className="text-[11px] text-rose-800 dark:text-rose-300">
                  Reset all items and categories to defaults?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDefaults();
                      setConfirmReset(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Workspace Viewport */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Breadcrumb & Primary Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span>Admin</span>
              <span className="mx-1.5">/</span>
              <span className="text-slate-900 dark:text-white font-semibold">
                {activeTab === 'catalog'
                  ? 'Catalog Library'
                  : activeTab === 'form'
                  ? formState.id
                    ? 'Edit Release'
                    : 'Add New Release'
                  : activeTab === 'categories'
                  ? 'Categories'
                  : 'Activity Log'}
              </span>
            </div>

            {activeTab !== 'form' && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus size={15} />
                <span>Add Release</span>
              </button>
            )}
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Total Releases
              </span>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {releases.length}
              </p>
            </div>
            <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Total Downloads
              </span>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {formatDownloads(totalDownloads)}
              </p>
            </div>
            <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Trending Slots
              </span>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {trendingCount}
              </p>
            </div>
            <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Categories
              </span>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {categories.length}
              </p>
            </div>
          </div>

          {/* Tab 1: Catalog Management Table */}
          {activeTab === 'catalog' && (
            <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter packages by name, ID, developer..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F14]">
                  {(['All', 'Game', 'App', 'Software'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        typeFilter === t
                          ? 'bg-white dark:bg-[#1A222E] text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {filteredReleases.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    No matching releases found
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Adjust your search filter or publish a new package to the hub.
                  </p>
                  <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add First Release</span>
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Package</th>
                        <th className="py-3 px-3">Type</th>
                        <th className="py-3 px-3">Version</th>
                        <th className="py-3 px-3 text-right">Downloads</th>
                        <th className="py-3 px-3 text-center">Trending</th>
                        <th className="py-3 px-3 text-center">Spotlight</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                      {filteredReleases.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-[#171F2B] transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <AppIcon
                                name={item.name}
                                iconUrl={item.iconUrl}
                                iconTheme={item.iconTheme}
                                iconGlyph={item.iconGlyph}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 dark:text-white truncate">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {item.category} · {item.platform}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {item.type}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                            v{item.version}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                            {formatDownloads(item.downloads)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => onToggleTrending(item.id)}
                              title="Toggle Trending status"
                              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
                                item.trending
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <TrendingUp size={15} />
                            </button>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => onToggleFeatured(item.id)}
                              title="Set as Homepage Spotlight"
                              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
                                item.featured
                                  ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-500'
                                  : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Star
                                size={15}
                                className={item.featured ? 'fill-amber-400' : ''}
                              />
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {confirmDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteRelease(item.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditForm(item)}
                                  aria-label={`Edit ${item.name}`}
                                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={`Delete ${item.name}`}
                                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Create / Edit Release Form */}
          {activeTab === 'form' && (
            <form
              onSubmit={handleFormSubmit}
              className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {formState.id ? `Edit ${formState.name}` : 'Publish New Release'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Configure metadata, mod features, and target platform.
                  </p>
                </div>
                <AppIcon
                  name={formState.name || 'Preview'}
                  iconUrl={formState.iconUrl || undefined}
                  iconTheme={formState.iconTheme}
                  iconGlyph={formState.iconGlyph}
                  size="md"
                />
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Release Title *
                  </span>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. HyperWave Synth Pro"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Developer / Publisher *
                  </span>
                  <input
                    type="text"
                    required
                    value={formState.developer}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, developer: e.target.value }))
                    }
                    placeholder="e.g. AudioCraft Studio"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Hub Section
                  </span>
                  <select
                    value={formState.type}
                    onChange={(e) =>
                      handleTypeChangeInForm(e.target.value as PackageType)
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  >
                    <option value="Game">Game</option>
                    <option value="App">App</option>
                    <option value="Software">Software</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Category
                  </span>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, category: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  >
                    {availableCategoriesForForm.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Version *
                  </span>
                  <input
                    type="text"
                    required
                    value={formState.version}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, version: e.target.value }))
                    }
                    placeholder="2.4.1"
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    File Size *
                  </span>
                  <input
                    type="text"
                    required
                    value={formState.size}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, size: e.target.value }))
                    }
                    placeholder="142 MB"
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Target Platform
                  </span>
                  <select
                    value={formState.platform}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        platform: e.target.value as PlatformTarget,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  >
                    {PLATFORMS.map((plat) => (
                      <option key={plat} value={plat}>
                        {plat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Architecture & Min OS
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={formState.architecture}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          architecture: e.target.value,
                        }))
                      }
                      placeholder="ARM64-v8a"
                      className="w-full px-3 py-2.5 text-xs font-mono rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                    <input
                      type="text"
                      value={formState.minOs}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, minOs: e.target.value }))
                      }
                      placeholder="Android 10+"
                      className="w-full px-3 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Package Identifier
                  </span>
                  <input
                    type="text"
                    value={formState.packageId}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, packageId: e.target.value }))
                    }
                    placeholder="com.developer.appname"
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mod Summary Headline
                  </span>
                  <input
                    type="text"
                    value={formState.modSummary}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, modSummary: e.target.value }))
                    }
                    placeholder="Pro Unlocked · Ad-Free · Offline Mode"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Overview Description
                </span>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe the app, game, or software capabilities..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mod Features (one per line)
                  </span>
                  <textarea
                    rows={4}
                    value={formState.modFeaturesText}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        modFeaturesText: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Changelog / What&apos;s New (one per line)
                  </span>
                  <textarea
                    rows={4}
                    value={formState.whatsNewText}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        whatsNewText: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </label>
              </div>

              {/* Icon Style Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Icon Color Theme
                  </span>
                  <select
                    value={formState.iconTheme}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        iconTheme: e.target.value as IconThemeKey,
                      }))
                    }
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  >
                    {ICON_THEMES.map((t) => (
                      <option key={t} value={t}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Icon Emblem Glyph
                  </span>
                  <select
                    value={formState.iconGlyph}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, iconGlyph: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  >
                    {ICON_GLYPHS.map((g) => (
                      <option key={g} value={g}>
                        {g.charAt(0).toUpperCase() + g.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.trending}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, trending: e.target.checked }))
                    }
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>Show in Trending Downloads</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.featured}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, featured: e.target.checked }))
                    }
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>Set as Homepage Spotlight</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                >
                  {formState.id ? 'Save Changes' : 'Publish Release'}
                </button>
              </div>
            </form>
          )}

          {/* Tab 3: Categories Manager */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleCreateCategory}
                className="lg:col-span-5 bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Add Category
                </h2>
                {catError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {catError}
                  </p>
                )}
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Section
                  </span>
                  <select
                    value={newCatType}
                    onChange={(e) =>
                      setNewCatType(e.target.value as PackageType)
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Game">Game</option>
                    <option value="App">App</option>
                    <option value="Software">Software</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Category Name
                  </span>
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. Simulation, Emulators"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Description
                  </span>
                  <textarea
                    rows={2}
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short summary for users browsing this category..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#0B0F14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  Create Category
                </button>
              </form>

              <div className="lg:col-span-7 bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Active Categories ({categories.length})
                  </h2>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {categories.map((cat) => {
                    const count = releases.filter(
                      (r) => r.type === cat.type && r.category === cat.name
                    ).length;
                    return (
                      <div
                        key={cat.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                            <span>{cat.name}</span>
                            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                              · {cat.type}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {cat.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {count}
                          </span>
                          {count === 0 && (
                            <button
                              type="button"
                              onClick={() => onDeleteCategory(cat.id)}
                              aria-label={`Remove ${cat.name}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Activity Log */}
          {activeTab === 'activity' && (
            <div className="bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Recent Admin Changes
                </h2>
              </div>
              {activityLog.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  No catalog edits recorded in this session yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {activityLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="px-6 py-3.5 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          {entry.action}
                        </span>
                        <span className="text-slate-900 dark:text-slate-100 truncate">
                          {entry.targetName}
                        </span>
                      </div>
                      <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                        {formatDateShort(entry.timestamp.slice(0, 10))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
