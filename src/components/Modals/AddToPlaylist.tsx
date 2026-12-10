import {
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useSelector } from 'react-redux';
import { selectToken } from '../../redux/tokenSlice';
import { spotifyRequest } from '../../libs/spotifyApi';
import { addToPlaylistType } from '../../libs/types';
import { CloseIcon } from '../Icons';

interface ExtendedAddProps extends addToPlaylistType {
  onSuccess?: () => void;
}

function AddToPlaylist({
  setShowAddModal,
  selectedUris,
  onSuccess,
}: ExtendedAddProps) {
  const token = useSelector(selectToken);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [selectedPlaylistID, setSelectedPlaylistID] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const selectRef = useRef<HTMLSelectElement | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setShowAddModal(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setShowAddModal]);

  const loadPlaylists = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await spotifyRequest(token, '/me/playlists?limit=50');
      const items = data?.items || [];
      setPlaylists(items);
      if (items.length > 0) {
        setSelectedPlaylistID(items[0].id);
      }
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.error?.message || 'Unable to load your Spotify playlists.',
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadPlaylists();
  }, [loadPlaylists]);

  useEffect(() => {
    if (!loading && selectRef.current) {
      selectRef.current.focus();
    }
  }, [loading]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedPlaylistID || selectedUris.length === 0) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      await spotifyRequest(token, `/playlists/${selectedPlaylistID}/tracks`, {
        method: 'POST',
        data: { uris: selectedUris },
      });
      const trackWord = selectedUris.length === 1 ? 'track' : 'tracks';
      setSuccessMsg(`Added ${selectedUris.length} ${trackWord} to the playlist.`);
      if (onSuccess) onSuccess();
      setTimeout(() => {
        setShowAddModal(false);
      }, 900);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.error?.message
          || 'Spotify could not add tracks. Make sure you own the playlist.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  const countLabel = `${selectedUris.length} ${selectedUris.length === 1 ? 'track' : 'tracks'}`;

  return (
    <div
      className="gs-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setShowAddModal(false);
        }
      }}
    >
      <div
        className="gs-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-to-playlist-title"
      >
        <div className="gs-modal-header">
          <h2 id="add-to-playlist-title" className="gs-modal-title">
            {`Add ${countLabel} to playlist`}
          </h2>
          <button
            type="button"
            className="gs-icon-btn"
            onClick={() => setShowAddModal(false)}
            aria-label="Close dialog"
          >
            <CloseIcon size={17} />
          </button>
        </div>

        {loading && (
          <div className="gs-state-box" aria-live="polite">
            <div className="gs-spinner" aria-hidden="true" />
            <p>Loading your playlists from Spotify...</p>
          </div>
        )}

        {!loading && errorMsg && (
          <div className="gs-state-box is-error" role="alert">
            <h3>Could not complete request</h3>
            <p>{errorMsg}</p>
            {playlists.length === 0 && (
              <button
                type="button"
                className="gs-btn gs-btn-secondary"
                onClick={loadPlaylists}
              >
                Retry
              </button>
            )}
          </div>
        )}

        {!loading && !errorMsg && playlists.length === 0 && (
          <div className="gs-state-box">
            <h3>No playlists found</h3>
            <p>
              Create a playlist first from Create Playlist in the sidebar, then add tracks here.
            </p>
          </div>
        )}

        {!loading && playlists.length > 0 && (
          <form onSubmit={handleSubmit} className="gs-field">
            <label htmlFor="target-playlist-select" className="gs-label">
              <span>Destination playlist</span>
              <select
                ref={selectRef}
                id="target-playlist-select"
                className="gs-select"
                style={{ marginTop: '0.45rem' }}
                value={selectedPlaylistID}
                onChange={(e) => setSelectedPlaylistID(e.currentTarget.value)}
              >
                {playlists.map((item: any) => (
                  <option key={item.id} value={item.id}>
                    {`${item.name} (${item.tracks?.total ?? 0} tracks)`}
                  </option>
                ))}
              </select>
            </label>

            {successMsg && (
              <p
                role="status"
                style={{ color: 'var(--accent)', margin: '0.5rem 0 0', fontWeight: 600 }}
              >
                {successMsg}
              </p>
            )}

            <div className="gs-modal-actions" style={{ marginTop: '1rem' }}>
              <button
                type="button"
                className="gs-btn gs-btn-secondary"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="gs-btn gs-btn-primary"
                disabled={submitting || !selectedPlaylistID}
              >
                {submitting ? 'Adding...' : 'Add tracks'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

AddToPlaylist.defaultProps = {
  onSuccess: undefined,
};

export default AddToPlaylist;
