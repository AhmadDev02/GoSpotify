import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectToken } from '../../redux/tokenSlice';
import { spotifyRequest } from '../../libs/spotifyApi';
import PlaylistHeader from '../../components/Track/PlaylistHeader';
import {
  ChevronLeftIcon,
  DiscPlaceholder,
  ExternalIcon,
} from '../../components/Icons';

function PlaylistDetail({ setView, playlistID }) {
  const token = useSelector(selectToken);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadPlaylistDetail = useCallback(async () => {
    if (!token || !playlistID) return;
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await spotifyRequest(token, `/playlists/${playlistID}`);
      setSelectedPlaylist(data);
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.error?.message || 'Unable to load playlist details from Spotify.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [playlistID, token]);

  useEffect(() => {
    loadPlaylistDetail();
  }, [loadPlaylistDetail]);

  if (isLoading) {
    return (
      <div className="gs-state-box" aria-busy="true">
        <div className="gs-spinner" aria-hidden="true" />
        <p>Loading playlist tracklist...</p>
      </div>
    );
  }

  if (errorMsg || !selectedPlaylist) {
    return (
      <div className="gs-state-box is-error" role="alert">
        <h2>Could not load playlist</h2>
        <p>{errorMsg || 'Playlist data was unavailable.'}</p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="gs-btn gs-btn-secondary"
            onClick={() => setView('playlistall')}
          >
            <ChevronLeftIcon size={17} />
            <span>Back to playlists</span>
          </button>
          <button
            type="button"
            className="gs-btn gs-btn-primary"
            onClick={loadPlaylistDetail}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const image = selectedPlaylist.images?.[0]?.url || '';
  const totalTracks = selectedPlaylist.tracks?.total ?? 0;
  const ownerName = selectedPlaylist.owner?.display_name || 'Spotify user';
  const trackLabel = `${totalTracks} ${totalTracks === 1 ? 'track' : 'tracks'}`;

  return (
    <div className="gs-playlist-detail">
      <div>
        <button
          type="button"
          className="gs-btn gs-btn-ghost"
          onClick={() => setView('playlistall')}
        >
          <ChevronLeftIcon size={17} />
          <span>Back to playlists</span>
        </button>
      </div>

      <section className="gs-playlist-hero">
        <div className="gs-playlist-hero-cover">
          {image ? (
            <img
              src={image}
              alt={selectedPlaylist.name}
              width={220}
              height={220}
            />
          ) : (
            <div className="gs-playlist-cover-empty" aria-hidden="true">
              <DiscPlaceholder size={46} />
            </div>
          )}
        </div>

        <div className="gs-playlist-hero-info">
          <p className="gs-track-kicker">
            {selectedPlaylist.public ? 'Public playlist' : 'Private playlist'}
          </p>
          <h1 className="gs-page-title">{selectedPlaylist.name}</h1>
          {selectedPlaylist.description && (
            <p className="gs-page-subtitle">{selectedPlaylist.description}</p>
          )}
          <p className="gs-playlist-owner-line">
            {`Curated by ${ownerName} · ${trackLabel}`}
          </p>

          {selectedPlaylist.external_urls?.spotify && (
            <div style={{ marginTop: '0.5rem' }}>
              <a
                href={selectedPlaylist.external_urls.spotify}
                target="_blank"
                rel="noopener noreferrer"
                className="gs-btn gs-btn-secondary"
              >
                <ExternalIcon size={16} />
                <span>Open in Spotify</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {totalTracks === 0 ? (
        <div className="gs-state-box">
          <h2>This playlist has no tracks yet</h2>
          <p>
            Use Search &amp; Top Tracks in the sidebar to find songs and add them to this
            playlist.
          </p>
        </div>
      ) : (
        <PlaylistHeader
          tracks={selectedPlaylist.tracks?.items || []}
          setView={setView}
        />
      )}
    </div>
  );
}

export default PlaylistDetail;
