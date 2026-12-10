import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { selectToken } from '../../redux/tokenSlice';
import { spotifyRequest } from '../../libs/spotifyApi';
import Playlist from '../../components/Playlist/PlaylistItem';
import { playlistAllType } from '../../libs/types';
import { PlusIcon, SearchIcon } from '../../components/Icons';

function PlaylistAll({ setView, setPlaylistID }: playlistAllType) {
  const token = useSelector(selectToken);
  const history = useHistory();
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [filterQuery, setFilterQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isForbidden, setIsForbidden] = useState(false);

  const loadPlaylists = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    setIsForbidden(false);
    try {
      const data = await spotifyRequest(token, '/me/playlists?limit=50');
      setPlaylists(data?.items || []);
    } catch (err: any) {
      if (err?.response?.status === 403) {
        setIsForbidden(true);
        setErrorMsg(
          'Spotify returned 403 Forbidden. Make sure this account is listed under User Management in Spotify Developer Dashboard and the app owner has Premium.',
        );
      } else {
        setErrorMsg(
          err?.response?.data?.error?.message || 'Unable to load your playlists from Spotify.',
        );
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadPlaylists();
  }, [loadPlaylists]);

  const filtered = playlists.filter((item) => {
    if (!filterQuery.trim()) return true;
    const term = filterQuery.toLowerCase();
    return (
      (item.name || '').toLowerCase().includes(term)
      || (item.description || '').toLowerCase().includes(term)
    );
  });

  const countLabel = `${playlists.length} ${playlists.length === 1 ? 'playlist' : 'playlists'}`;

  return (
    <div className="gs-playlists-page">
      <div className="gs-playlists-header">
        <div>
          <h1 className="gs-page-title">My Playlists</h1>
          <p className="gs-page-subtitle">
            {loading
              ? 'Syncing playlists from your Spotify account...'
              : `${countLabel} in your library`}
          </p>
        </div>

        <button
          type="button"
          className="gs-btn gs-btn-primary"
          onClick={() => setView('newplaylist')}
        >
          <PlusIcon size={17} />
          <span>Create playlist</span>
        </button>
      </div>

      {!loading && !errorMsg && playlists.length > 0 && (
        <div className="gs-playlist-filter">
          <label htmlFor="playlist-filter-input" className="gs-label gs-field">
            <span>Filter your playlists</span>
            <div className="gs-search-input-wrap">
              <span className="gs-search-icon" aria-hidden="true">
                <SearchIcon size={17} />
              </span>
              <input
                id="playlist-filter-input"
                type="text"
                className="gs-search-input"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.currentTarget.value)}
                placeholder="Filter by playlist name..."
              />
            </div>
          </label>
        </div>
      )}

      {loading && (
        <div className="gs-playlist-grid" aria-busy="true">
          <p className="sr-only">Loading playlists...</p>
          <div className="gs-playlist-skeleton" />
          <div className="gs-playlist-skeleton" />
          <div className="gs-playlist-skeleton" />
          <div className="gs-playlist-skeleton" />
        </div>
      )}

      {!loading && errorMsg && (
        <div className="gs-state-box is-error" role="alert">
          <h2>Could not load playlists</h2>
          <p>{errorMsg}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <button
              type="button"
              className="gs-btn gs-btn-secondary"
              onClick={loadPlaylists}
            >
              Try again
            </button>
            {isForbidden && (
              <button
                type="button"
                className="gs-btn gs-btn-primary"
                onClick={() => history.push('/logout')}
              >
                Switch Spotify account
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && !errorMsg && playlists.length === 0 && (
        <div className="gs-state-box">
          <h2>No playlists yet</h2>
          <p>
            Your Spotify library has no playlists yet. Create your first playlist to organize
            tracks.
          </p>
          <button
            type="button"
            className="gs-btn gs-btn-primary"
            onClick={() => setView('newplaylist')}
          >
            <PlusIcon size={17} />
            <span>Create playlist</span>
          </button>
        </div>
      )}

      {!loading && !errorMsg && playlists.length > 0 && filtered.length === 0 && (
        <div className="gs-state-box">
          <h2>{`No playlists match "${filterQuery}"`}</h2>
          <p>Try another keyword or clear the filter.</p>
          <button
            type="button"
            className="gs-btn gs-btn-secondary"
            onClick={() => setFilterQuery('')}
          >
            Clear filter
          </button>
        </div>
      )}

      {!loading && !errorMsg && filtered.length > 0 && (
        <div className="gs-playlist-grid">
          {filtered.map((item: any) => (
            <Playlist
              key={item.id}
              id={item.id}
              image={item.images?.[0]?.url || ''}
              name={item.name}
              desc={item.description || ''}
              trackCount={item.tracks?.total}
              isPublic={item.public}
              setView={setView}
              setPlaylistID={setPlaylistID}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default PlaylistAll;
