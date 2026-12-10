import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { selectToken } from '../../redux/tokenSlice';
import { selectUser, setUser } from '../../redux/userSlice';
import { spotifyRequest } from '../../libs/spotifyApi';
import { ExternalIcon, LogoutIcon, UserIcon } from '../../components/Icons';
import './style.css';

function ProfilePage() {
  const dispatch = useDispatch();
  const history = useHistory();
  const token = useSelector(selectToken);
  const user = useSelector(selectUser);

  const [loading, setLoading] = useState(!user);
  const [errorMsg, setErrorMsg] = useState('');
  const [isForbidden, setIsForbidden] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    setIsForbidden(false);
    try {
      const profile = await spotifyRequest(token, '/me');
      dispatch(setUser(profile));
    } catch (err: any) {
      const status = err?.response?.status;
      const serverMsg = typeof err?.response?.data === 'string'
        ? err.response.data
        : err?.response?.data?.error?.message;
      if (status === 403) {
        setIsForbidden(true);
        setErrorMsg(
          serverMsg
            || 'Spotify blocked access (403). Spotify Personal tier requires an active Premium plan on the app owner account and User Management approval.',
        );
      } else {
        setErrorMsg(serverMsg || 'Unable to load your Spotify profile.');
      }
    } finally {
      setLoading(false);
    }
  }, [dispatch, token]);

  useEffect(() => {
    if (!user && token) {
      loadProfile();
    }
  }, [loadProfile, token, user]);

  if (loading && !user) {
    return (
      <div className="gs-profile-page">
        <div className="gs-state-box" aria-busy="true">
          <div className="gs-spinner" aria-hidden="true" />
          <h2>Loading Spotify profile</h2>
          <p>Fetching your display name and profile photo from Spotify.</p>
        </div>
      </div>
    );
  }

  if (errorMsg && !user) {
    return (
      <div className="gs-profile-page">
        <header className="gs-profile-header">
          <h1 className="gs-page-title">My Profile</h1>
          <p className="gs-page-subtitle">Your connected Spotify account details.</p>
        </header>

        <div className="gs-state-box is-error" role="alert">
          <h2>{isForbidden ? 'Spotify profile access blocked (403)' : 'Could not load profile'}</h2>
          <p>{errorMsg}</p>
          <div className="gs-profile-actions">
            <button type="button" className="gs-btn gs-btn-secondary" onClick={loadProfile}>
              Try again
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-primary"
              onClick={() => history.push('/logout')}
            >
              Switch Spotify account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayName = user?.display_name || 'Spotify User';
  const avatarUrl = user?.images?.[0]?.url || '';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="gs-profile-page">
      <header className="gs-profile-header">
        <div>
          <h1 className="gs-page-title">My Profile</h1>
          <p className="gs-page-subtitle">Connected Spotify account information.</p>
        </div>

        <button type="button" className="gs-btn gs-btn-secondary" onClick={loadProfile}>
          Refresh profile
        </button>
      </header>

      <section className="gs-profile-card" aria-labelledby="profile-display-name">
        <div className="gs-profile-avatar-wrap">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              width={132}
              height={132}
              className="gs-profile-photo"
            />
          ) : (
            <div className="gs-profile-photo-fallback" aria-hidden="true">
              {initial ? <span>{initial}</span> : <UserIcon size={40} />}
            </div>
          )}
        </div>

        <div className="gs-profile-info">
          <p className="gs-track-kicker">Spotify Account</p>
          <h2 id="profile-display-name" className="gs-profile-name">
            {displayName}
          </h2>

          <dl className="gs-profile-specs">
            {user?.id && (
              <div>
                <dt>User ID</dt>
                <dd>{user.id}</dd>
              </div>
            )}
            {user?.product && (
              <div>
                <dt>Plan</dt>
                <dd style={{ textTransform: 'capitalize' }}>{user.product}</dd>
              </div>
            )}
            {user?.country && (
              <div>
                <dt>Country</dt>
                <dd>{user.country}</dd>
              </div>
            )}
            {typeof user?.followers?.total === 'number' && (
              <div>
                <dt>Followers</dt>
                <dd className="gs-tabular">{user.followers.total}</dd>
              </div>
            )}
          </dl>

          <div className="gs-profile-actions">
            {user?.external_urls?.spotify && (
              <a
                href={user.external_urls.spotify}
                target="_blank"
                rel="noopener noreferrer"
                className="gs-btn gs-btn-primary"
              >
                <ExternalIcon size={16} />
                <span>Open Spotify profile</span>
              </a>
            )}
            <button
              type="button"
              className="gs-btn gs-btn-secondary"
              onClick={() => history.push('/logout')}
            >
              <LogoutIcon size={16} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProfilePage;
