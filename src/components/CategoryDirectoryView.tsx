import React from 'react';
import { ArrowRight, FolderOpen, Gamepad2, Laptop, Smartphone } from 'lucide-react';
import { ActiveRoute, CategoryDefinition, ModRelease, PackageType } from '../types';

interface CategoryDirectoryViewProps {
  categories: CategoryDefinition[];
  releases: ModRelease[];
  onNavigate: (route: ActiveRoute) => void;
}

const SECTION_META: {
  type: PackageType;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  {
    type: 'Game',
    title: 'Modified Android Games',
    subtitle: 'Unlocked campaigns, 120 FPS patches, and offline builds across genres.',
    icon: <Gamepad2 size={18} className="text-emerald-600 dark:text-emerald-400" />,
  },
  {
    type: 'App',
    title: 'Modified Android Apps',
    subtitle: 'Ad-free media clients, pro audio suites, and privacy-hardened utilities.',
    icon: <Smartphone size={18} className="text-emerald-600 dark:text-emerald-400" />,
  },
  {
    type: 'Software',
    title: 'Desktop & Cross-Platform Software',
    subtitle: 'Creative studios, developer consoles, and portable productivity toolkits.',
    icon: <Laptop size={18} className="text-emerald-600 dark:text-emerald-400" />,
  },
];

export const CategoryDirectoryView: React.FC<CategoryDirectoryViewProps> = ({
  categories,
  releases,
  onNavigate,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white text-balance">
          Browse by Category
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
          Structured directories across mobile games, Android utilities, and desktop software.
        </p>
      </div>

      <div className="space-y-12">
        {SECTION_META.map((section) => {
          const sectionCats = categories.filter((c) => c.type === section.type);
          const totalInType = releases.filter((r) => r.type === section.type).length;

          return (
            <section key={section.type} className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center shrink-0 mt-0.5">
                    {section.icon}
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {section.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {section.subtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ view: 'browse', typeFilter: section.type })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View all {totalInType} releases</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {sectionCats.map((cat) => {
                  const count = releases.filter(
                    (r) => r.type === section.type && r.category === cat.name
                  ).length;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        onNavigate({
                          view: 'browse',
                          typeFilter: section.type,
                          categoryFilter: cat.name,
                        })
                      }
                      className="text-left bg-white dark:bg-[#121821] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-emerald-600/60 dark:hover:border-emerald-500/60 transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                          <FolderOpen
                            size={16}
                            className="text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                          />
                          {cat.name}
                        </span>
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {count} {count === 1 ? 'package' : 'packages'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-2.5 leading-relaxed">
                        {cat.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
