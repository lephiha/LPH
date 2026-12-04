// Public archive only. Configure after confirming the folders may be published.
// The browser key must be restricted to your website referrers and Drive API.
export const DRIVE_CONFIG = Object.freeze({
  apiKey: 'AIzaSyAMst_ZSamNGWQCaVvP3QmKn6bjdEznTiM',
  rootFolderId: '1043w43d65NM94DNgz3rhtFMaENEhRmyJ',
  rootResourceKey: '',
  // true publishes year folders such as "2026" / "Album 2026" under the root.
  publishYearAlbums: true,
  // Explicitly approved top-level/special folders (Family, graduation, etc.).
  publicAlbumIds: [],
  // Exclusions apply at every depth. Music playlists are always excluded.
  excludedFolderIds: [],
  // For public link-shared folders whose URLs contain resourcekey=...
  resourceKeys: {},
  cacheTtlMs: 300000,
  requestTimeoutMs: 12000,
  maxConcurrentRequests: 4,
  maxFoldersPerAlbum: 300,
  maxDepth: 16,
  // Optional same-origin image proxy endpoint, e.g. /api/drive-image.
  // Receives id, width and resourceKey; its server must verify published folders.
  imageProxyUrl: '',
});

