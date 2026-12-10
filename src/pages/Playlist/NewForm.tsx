import { FormEvent, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectToken } from '../../redux/tokenSlice';
import { selectUser } from '../../redux/userSlice';
import { spotifyRequest } from '../../libs/spotifyApi';
import { newFormType } from '../../libs/types';
import { ChevronLeftIcon } from '../../components/Icons';

function NewForm({ setView }: newFormType) {
  const token = useSelector(selectToken);
  const user = useSelector(selectUser);

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedTitle = title.trim();
    const trimmedDesc = desc.trim();

    if (trimmedTitle.length < 3) {
      setErrorMsg('Playlist title must be at least 3 characters.');
      return;
    }
    if (trimmedDesc.length < 10) {
      setErrorMsg('Description must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      let userId = user?.id;
      if (!userId) {
        const me = await spotifyRequest(token, '/me');
        userId = me?.id;
      }

      await spotifyRequest(token, `/users/${userId}/playlists`, {
        method: 'POST',
        data: {
          name: trimmedTitle,
          description: trimmedDesc,
          public: isPublic,
          collaborative: false,
        },
      });

      setSuccessMsg(`Playlist "${trimmedTitle}" was created.`);
      setTimeout(() => {
        setView('playlistall');
      }, 700);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.error?.message || 'Unable to create playlist on Spotify.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="gs-new-playlist-page">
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

      <section className="gs-form-panel" aria-labelledby="new-playlist-heading">
        <div className="gs-form-panel-head">
          <h1 id="new-playlist-heading" className="gs-page-title">
            Create new playlist
          </h1>
          <p className="gs-page-subtitle">
            Creates a playlist directly on your connected Spotify account.
          </p>
        </div>

        {errorMsg && (
          <div className="gs-state-box is-error" role="alert">
            <p>{errorMsg}</p>
          </div>
        )}

        {successMsg && (
          <div className="gs-state-box" role="status">
            <p style={{ color: 'var(--accent)', fontWeight: 600 }}>{successMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="gs-new-playlist-form" noValidate>
          <div className="gs-field">
            <label htmlFor="playlist-title-input" className="gs-label gs-field">
              <span>Playlist title</span>
              <input
                id="playlist-title-input"
                name="title"
                type="text"
                className="gs-input"
                value={title}
                onChange={(e) => setTitle(e.currentTarget.value)}
                placeholder="Late Night Coding Mix"
                required
              />
            </label>
          </div>

          <div className="gs-field">
            <label htmlFor="playlist-desc-input" className="gs-label gs-field">
              <span>Description</span>
              <textarea
                id="playlist-desc-input"
                name="desc"
                className="gs-textarea"
                value={desc}
                onChange={(e) => setDesc(e.currentTarget.value)}
                placeholder="Describe the mood, genre, or purpose of this playlist..."
                required
              />
            </label>
          </div>

          <label htmlFor="playlist-public-toggle" className="gs-checkbox-row gs-label">
            <input
              id="playlist-public-toggle"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.currentTarget.checked)}
            />
            <span>Make playlist public on my Spotify profile</span>
          </label>

          <div className="gs-form-actions">
            <button
              type="button"
              className="gs-btn gs-btn-secondary"
              onClick={() => setView('playlistall')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="gs-btn gs-btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create playlist'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default NewForm;
