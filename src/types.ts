export type PackageType = 'Game' | 'App' | 'Software';

export type PlatformTarget =
  | 'Android APK'
  | 'Android XAPK'
  | 'Windows'
  | 'macOS'
  | 'Linux'
  | 'Cross-Platform';

export type IconThemeKey =
  | 'emerald'
  | 'amber'
  | 'cobalt'
  | 'crimson'
  | 'slate'
  | 'teal'
  | 'indigo'
  | 'bronze';

export interface VersionEntry {
  version: string;
  date: string;
  size: string;
  notes: string;
}

export interface MirrorServer {
  id: string;
  label: string;
  region: string;
  speedLabel: string;
}

export interface ModRelease {
  id: string;
  name: string;
  slug: string;
  developer: string;
  packageId: string;
  type: PackageType;
  category: string;
  version: string;
  size: string;
  platform: PlatformTarget;
  architecture: string;
  minOs: string;
  downloads: number;
  rating: number;
  ratingCount: number;
  trending: boolean;
  featured: boolean;
  modSummary: string;
  modFeatures: string[];
  description: string;
  whatsNew: string[];
  sha256: string;
  updatedAt: string;
  iconUrl?: string;
  iconTheme: IconThemeKey;
  iconGlyph: string;
  versions: VersionEntry[];
}

export interface CategoryDefinition {
  id: string;
  name: string;
  type: PackageType;
  description: string;
}

export interface AdminActivity {
  id: string;
  action: 'Created' | 'Updated' | 'Deleted' | 'Featured' | 'Category Added' | 'Reset';
  targetName: string;
  timestamp: string;
}

export type SortOption = 'trending' | 'downloads' | 'recent' | 'rating';

export type ActiveRoute =
  | { view: 'home' }
  | { view: 'browse'; typeFilter: PackageType | 'All'; categoryFilter?: string }
  | { view: 'categories' }
  | { view: 'detail'; releaseId: string }
  | { view: 'admin' };
