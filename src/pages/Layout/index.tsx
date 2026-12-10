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
      } catch (err: any) {
        if (active && err?.response?.status === 401) {
          history.replace('/logout');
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
