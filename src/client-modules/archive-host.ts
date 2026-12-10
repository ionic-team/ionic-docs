/**
 * Sends readers who leave an archived version to the live site.
 *
 * An archived version is served from its own host, such as
 * `ionic-docs-v7.vercel.app`, by a full build that also holds every version
 * that was live when it was built. Without this, the version dropdown, the logo
 * and links to current pages would open that build's out-of-date copy. On an
 * archive host, any path outside the archived version goes to the same path on
 * the live site, where the redirects in `vercel.json` decide where other
 * archived versions go.
 *
 * Does nothing on any other host. Runs before every client-side navigation,
 * which never reaches the server. A first load is redirected before it paints
 * by a head script in `docusaurus.config.js` that matches the same hosts.
 */
import type { ClientModule } from '@docusaurus/types';

/** An archive host, or the `-test` alias used to check a rebuild before moving the real one. */
const ARCHIVE_HOST = /^ionic-docs-(v\d+)(?:-test)?\.vercel\.app$/;

const LIVE_ORIGIN = 'https://ionicframework.com';

const archiveHost: ClientModule = {
  onRouteUpdate({ location: { pathname, search, hash } }) {
    const version = window.location.hostname.match(ARCHIVE_HOST)?.[1];
    if (!version) {
      return;
    }

    const versionPath = `/docs/${version}`;
    if (pathname === versionPath || pathname.startsWith(`${versionPath}/`)) {
      return;
    }

    window.location.replace(`${LIVE_ORIGIN}${pathname}${search}${hash}`);
  },
};

export default archiveHost;
