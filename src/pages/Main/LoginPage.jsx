import { useEffect, useState } from 'react';
import {
  buildSpotifyAuthorizeUrl,
  getOriginMismatchTarget,
} from '../../libs/auth';
import { applyTheme, getSavedTheme } from '../../libs/theme';
import ThemeControl from '../../components/Home/ThemeControl';
import { SpotifyMark } from '../../components/Icons';
import './style.css';

function LoginPage() {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    applyTheme(getSavedTheme());
    const mismatchTarget = getOriginMismatchTarget();
    if (mismatchTarget) {
      window.location.replace(mismatchTarget);
    }
  }, []);

  async function handleSpotifyLogin() {
    setAuthError('');
    setIsRedirecting(true);
    try {
      const authorizeUrl = await buildSpotifyAuthorizeUrl();
      window.location.assign(authorizeUrl);
    } catch (err) {
      setIsRedirecting(false);
      setAuthError(
        err?.message || 'Unable to start Spotify sign-in right now. Please try again.',
      );
    }
  }

  return (
    <div className="login-shell">
      <header className="login-navbar">
        <div className="login-navbar-inner">
          <a href="#login-heading" className="login-brand">
            <span className="login-brand-mark">
              <SpotifyMark size={20} />
            </span>
            <span className="login-brand-name gs-display">GoSpotify</span>
          </a>

          <nav className="login-nav-links" aria-label="Primary">
            <a href="#features" className="login-nav-link">
              Features
            </a>
            <ThemeControl compact={true} />
            <button
              type="button"
              className="login-nav-signin"
              onClick={handleSpotifyLogin}
              disabled={isRedirecting}
            >
              {isRedirecting ? 'Connecting...' : 'Sign in'}
            </button>
          </nav>
        </div>
      </header>

      <main className="login-main">
        <section className="login-editorial" aria-labelledby="login-heading">
          <p className="login-kicker">Music library &amp; playlist workspace</p>
          <h1 id="login-heading" className="login-title">
            Curate your Spotify library without the clutter.
          </h1>
          <p className="login-lead">
            Sign in with your Spotify account to search the catalog, inspect track details,
            and organize playlists in batches from one focused console.
          </p>

          <dl id="features" className="login-capabilities">
            <div className="login-cap-row">
              <dt>01 / Search &amp; Queue</dt>
              <dd>
                Find tracks by title or artist, select multiple results, and send them straight to
                a playlist.
              </dd>
            </div>
            <div className="login-cap-row">
              <dt>02 / Playlist Studio</dt>
              <dd>
                Browse your saved playlists, inspect tracklists, and create new collections with
                custom privacy.
              </dd>
            </div>
            <div className="login-cap-row">
              <dt>03 / Track Previews</dt>
              <dd>
                View album artwork, release details, durations, and listen to 30-second song
                previews when available.
              </dd>
            </div>
          </dl>
        </section>

        <section className="login-panel" aria-labelledby="signin-panel-title">
          <div className="login-panel-header">
            <h2 id="signin-panel-title" className="login-panel-title">
              Connect your Spotify account
            </h2>
            <p className="login-panel-subtitle">
              You will be taken to Spotify to approve access to your playlists and library, then
              returned directly to your dashboard.
            </p>
          </div>

          {authError && (
            <div className="login-alert" role="alert">
              <strong>Sign-in error:</strong>
              {' '}
              {authError}
            </div>
          )}

          <button
            type="button"
            className="login-spotify-btn"
            onClick={handleSpotifyLogin}
            disabled={isRedirecting}
          >
            <SpotifyMark size={20} />
            <span>{isRedirecting ? 'Redirecting to Spotify...' : 'Continue with Spotify'}</span>
          </button>

          <p className="login-panel-note">
            Your Spotify password is never entered or stored in GoSpotify.
          </p>
        </section>
      </main>
    </div>
  );
}

export default LoginPage;
