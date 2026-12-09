export const config = {
  owner: 'swibes',
  repository: 'Luma',
  github: 'https://github.com/swibes/Luma',
  releases: 'https://github.com/swibes/Luma/releases',
  issues: 'https://github.com/swibes/Luma/issues',
  developer: 'https://github.com/swibes',
  cacheKey: 'luma-public-releases-v1',
  cacheMs: 15 * 60 * 1000,
  // Fail closed when a future release changes its naming convention. Order is preference.
  windowsPatterns: [
    /^Luma-Setup-[\d.]+\.exe$/i,
    /^Luma-[\d.]+-portable\.zip$/i,
    /^Luma-[\d.]+-Windows\.zip$/i,
    /^Luma(?:-[\d.]+)?(?:-Setup)?\.exe$/i,
  ],
  installerPatterns: [/^Luma-Setup-[\d.]+\.exe$/i],
  portablePatterns: [/^Luma-[\d.]+-portable\.zip$/i, /^Luma-[\d.]+-Windows\.zip$/i],
  // The version this site describes. Until it is published, downloads stay on the newest published release.
  upcomingVersion: '3.0.0',
};
