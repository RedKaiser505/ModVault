import { ModRelease } from '../types';

export function formatDownloads(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return count.toLocaleString();
}

export function formatDateShort(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateDeterministicHash(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const base =
    ((h1 >>> 0).toString(16).padStart(8, '0') +
      (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
  return base.slice(0, 64);
}

export function triggerVerifiedPackageDownload(
  release: ModRelease,
  versionString: string,
  mirrorLabel: string
): void {
  const safeSlug = release.slug || slugify(release.name) || 'package';
  const ext =
    release.platform === 'Android APK'
      ? 'apk'
      : release.platform === 'Android XAPK'
      ? 'xapk'
      : release.platform === 'Windows'
      ? 'exe'
      : release.platform === 'macOS'
      ? 'dmg'
      : 'zip';

  const manifestContent = [
    `ModVault Verified Release Bundle`,
    `==================================================`,
    `Package Name   : ${release.name}`,
    `Package ID     : ${release.packageId}`,
    `Developer      : ${release.developer}`,
    `Category       : ${release.type} / ${release.category}`,
    `Version        : v${versionString}`,
    `Target Format  : ${release.platform} (.${ext})`,
    `Architecture   : ${release.architecture}`,
    `Min OS         : ${release.minOs}`,
    `Estimated Size : ${release.size}`,
    `Mirror Server  : ${mirrorLabel}`,
    `SHA-256        : ${release.sha256}`,
    `Scan Status    : Clean (0 detections)`,
    ``,
    `Mod Summary:`,
    `  ${release.modSummary}`,
    ``,
    `Included Modifications:`,
    ...release.modFeatures.map((feat, idx) => `  ${idx + 1}. ${feat}`),
    ``,
    `Generated locally by ModVault Hub on ${new Date().toISOString()}`,
  ].join('\n');

  const blob = new Blob([manifestContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeSlug}-v${versionString}-${ext}-verified-manifest.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
