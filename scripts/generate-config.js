/**
 * Pre-build script to generate config.json for static (non-SSR) deployments.
 * Reads config/config.yml and merges with defaults to produce src/assets/config.json.
 */
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const configPath = path.join(__dirname, '..', 'config', 'config.yml');
const outputPath = path.join(__dirname, '..', 'src', 'assets', 'config.json');

// Read YAML config
let yamlConfig = {};
if (fs.existsSync(configPath)) {
  yamlConfig = yaml.load(fs.readFileSync(configPath, 'utf8'));
}

// Build rest baseUrl
const rest = yamlConfig.rest || { ssl: true, host: 'sandbox.dspace.org', port: 443, nameSpace: '/server' };
const restBaseUrl = [
  rest.ssl ? 'https://' : 'http://',
  rest.host,
  rest.port && rest.port !== 80 && rest.port !== 443 ? `:${rest.port}` : '',
  rest.nameSpace && rest.nameSpace.startsWith('/') ? rest.nameSpace : `/${rest.nameSpace}`,
].join('');

// Build UI config for Vercel (static deployment)
const ui = yamlConfig.ui || { ssl: true, host: 'localhost', port: 4000, nameSpace: '/' };
const uiBaseUrl = [
  ui.ssl ? 'https://' : 'http://',
  ui.host,
  ui.port && ui.port !== 80 && ui.port !== 443 ? `:${ui.port}` : '',
  ui.nameSpace && ui.nameSpace.startsWith('/') ? ui.nameSpace : `/${ui.nameSpace}`,
].join('');

const config = {
  production: true,
  debug: false,
  ui: {
    ssl: ui.ssl || false,
    host: ui.host || 'localhost',
    port: ui.port || 4000,
    nameSpace: ui.nameSpace || '/',
    baseUrl: uiBaseUrl,
    rateLimiter: { windowMs: 60000, limit: 500, ipv6Subnet: 56 },
    useProxies: true,
  },
  rest: {
    ssl: rest.ssl,
    host: rest.host,
    port: rest.port,
    nameSpace: rest.nameSpace,
    baseUrl: restBaseUrl,
  },
  actuators: { endpointPath: '/actuator/health' },
  cache: {
    msToLive: { default: 900000 },
    control: 'max-age=604800',
    autoSync: { defaultTime: 0, maxBufferSize: 100, timePerMethod: { 6: 3 } },
    serverSide: {
      debug: false,
      headers: ['Link'],
      botCache: { max: 1000, timeToLive: 86400000, allowStale: true },
      anonymousCache: { max: 0, timeToLive: 10000, allowStale: true },
    },
  },
  auth: {
    ui: { timeUntilIdle: 900000, idleGracePeriod: 300000 },
    rest: { timeLeftBeforeTokenRefresh: 120000 },
  },
  form: { spellCheck: true, validatorMap: { required: 'required', regex: 'pattern' } },
  notifications: {
    rtl: false,
    position: ['top', 'right'],
    maxStack: 8,
    timeOut: 5000,
    clickToClose: true,
    animate: 'scale',
  },
  submission: {
    autosave: { metadata: [], timer: 0 },
    duplicateDetection: { alwaysShowSection: false },
    typeBind: { field: 'dc.type' },
    icons: {
      metadata: [
        { name: 'dc.author', style: 'fas fa-user' },
        { name: 'default', style: '' },
      ],
      authority: {
        confidence: [
          { value: 600, style: 'text-success', icon: 'fa-circle-check' },
          { value: 500, style: 'text-info', icon: 'fa-gear' },
          { value: 400, style: 'text-warning', icon: 'fa-circle-question' },
          { value: 300, style: 'text-muted', icon: 'fa-circle-question' },
          { value: 200, style: 'text-muted', icon: 'fa-circle-exclamation' },
          { value: 100, style: 'text-muted', icon: 'fa-circle-stop' },
          { value: 0, style: 'text-muted', icon: 'fa-ban' },
          { value: -1, style: 'text-muted', icon: 'fa-circle-xmark' },
          { value: 'default', style: 'text-muted', icon: 'fa-circle-xmark' },
        ],
      },
    },
  },
  fallbackLanguage: 'en',
  languages: [
    { code: 'en', label: 'English', active: true },
    { code: 'es', label: 'Español', active: true },
  ],
  browseBy: {
    oneYearLimit: 10,
    fiveYearLimit: 30,
    defaultLowerLimit: 1900,
    showThumbnails: true,
    pageSize: 20,
  },
  communityList: { pageSize: 20 },
  homePage: {
    recentSubmissions: { pageSize: 5, sortField: 'dc.date.accessioned' },
    topLevelCommunityList: { pageSize: 5 },
    showDiscoverFilters: false,
  },
  item: {
    edit: { undoTimeout: 10000 },
    showAccessStatuses: false,
    bitstream: { pageSize: 5, showAccessStatuses: false },
  },
  community: {
    defaultBrowseTab: 'search',
    searchSection: { showSidebar: true },
  },
  collection: {
    defaultBrowseTab: 'search',
    searchSection: { showSidebar: true },
    edit: { undoTimeout: 10000 },
  },
  suggestion: [],
  themes: [
    {
      name: 'dspace',
      headTags: [
        { tagName: 'link', attributes: { rel: 'icon', href: 'assets/dspace/images/favicons/favicon.ico', sizes: 'any' } },
        { tagName: 'link', attributes: { rel: 'icon', href: 'assets/dspace/images/favicons/favicon.svg', type: 'image/svg+xml' } },
        { tagName: 'link', attributes: { rel: 'apple-touch-icon', href: 'assets/dspace/images/favicons/apple-touch-icon.png' } },
        { tagName: 'link', attributes: { rel: 'manifest', href: 'assets/dspace/images/favicons/manifest.webmanifest' } },
      ],
    },
  ],
  bundle: { standardBundles: ['ORIGINAL', 'THUMBNAIL', 'LICENSE'] },
  mediaViewer: { image: false, video: false },
  info: {
    enableEndUserAgreement: true,
    enablePrivacyStatement: true,
    enableCOARNotifySupport: true,
    enableCookieConsentPopup: true,
  },
  markdown: { enabled: false, mathjax: false },
  vocabularies: [{ filter: 'subject', vocabulary: 'srsc', enabled: false }],
  comcolSelectionSort: { sortField: 'dc.title', sortDirection: 'ASC' },
  qualityAssuranceConfig: {
    sourceUrlMapForProjectSearch: { openaire: 'https://explore.openaire.eu/search/project?projectId=' },
    pageSize: 5,
  },
  search: {
    advancedFilters: { enabled: false, filter: ['title', 'author', 'subject', 'entityType'] },
    filterPlaceholdersCount: 5,
  },
  notifyMetrics: [],
  liveRegion: { messageTimeOutDurationMs: 30000, isVisible: false },
  matomo: {},
  geospatialMapViewer: {
    spatialMetadataFields: ['dcterms.spatial'],
    spatialFacetDiscoveryConfiguration: 'geospatial',
    spatialPointFilterName: 'point',
    enableItemPageFields: false,
    enableSearchViewMode: false,
    enableBrowseMap: false,
    tileProviders: ['OpenStreetMap.Mapnik'],
    defaultCentrePoint: { lat: 41.015137, lng: 28.97953 },
  },
  accessibility: { cookieExpirationDuration: 7 },
};

fs.writeFileSync(outputPath, JSON.stringify(config, null, 2));
console.log(`Config generated at ${outputPath}`);
console.log(`REST API: ${restBaseUrl}`);
