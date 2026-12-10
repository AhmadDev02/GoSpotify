import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { selectToken } from '../../redux/tokenSlice';
import { spotifyRequest } from '../../libs/spotifyApi';
import { applyTheme, getSavedTheme } from '../../libs/theme';
import { spotifyPageType } from '../../libs/types';
import Menu from '../../components/Home/Menu';
import Home from '../Home/Home';
import PlaylistPage from '../Playlist';
import NewForm from '../Playlist/NewForm';
import FooterPage from '../../components/footer/footer';

function Layout({ page }: spotifyPageType) {
  const token = useSelector(selectToken);
  const history = useHistory();
  const [view, setView] = useState(page);
  const [navEpoch, setNavEpoch] = useState(0);
  const [accessBlocked, setAccessBlocked] = useState(false);

  useEffect(() => {
    setView(page);
  }, [page]);

  useEffect(() => {
    applyTheme(getSavedTheme());
  }, []);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token) {
        history.replace('/login');
        return;
      }
      try {
        await spotifyRequest(token, '/me');
        if (active) setAccessBlocked(false);
      } catch (err: any) {
        if (!active) return;
        if (err?.response?.status === 401) {
          history.replace('/logout');
        } else if (err?.response?.status === 403) {
          setAccessBlocked(true);
        }
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [history, token]);

  const handleNavigate = useCallback((target: string) => {
    setView(target);
    setNavEpoch((prev) => prev + 1);
  }, []);

  const handleNewPlaylistView = useCallback((next: any) => {
    handleNavigate(next === 'playlistall' ? 'playlists' : next);
  }, [handleNavigate]);

  return (
    <div className="gs-shell">
      <Menu view={view} onNavigate={handleNavigate} />

      <div className="gs-main-column">
        <main id="main-workspace" className="gs-content">
          {accessBlocked && (
            <div
              className="gs-state-box is-error"
              role="alert"
              style={{ marginBottom: '1.25rem' }}
            >
              <h2>Spotify account access restricted (403)</h2>
              <p>
                This Spotify account cannot access the app yet. In Spotify Developer Dashboard,
                add this account email under User Management (and confirm the app owner has an
                active Spotify Premium plan), or switch to an approved Spotify account.
              </p>
              <button
                type="button"
                className="gs-btn gs-btn-primary"
                onClick={() => history.push('/logout')}
              >
                Switch Spotify account
              </button>
            </div>
          )}
          {view === 'home' && <Home resetKey={navEpoch} onNavigate={handleNavigate} />}
          {(view === 'playlists' || view === 'playlistall') && (
            <PlaylistPage resetKey={navEpoch} />
          )}
          {view === 'new_playlist' && (
            <NewForm setView={handleNewPlaylistView} />
          )}
        </main>

        <FooterPage />
      </div>
    </div>
  );
}

export default Layout;
