import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { setActiveMenu } from '../../redux/activeMenuSlice';
import { selectToken } from '../../redux/tokenSlice';
import { selectUser, setUser } from '../../redux/userSlice';
import { spotifyRequest } from '../../libs/spotifyApi';
import ThemeControl from './ThemeControl';
import {
  CloseIcon,
  LibraryIcon,
  LogoutIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
  SidebarToggleIcon,
  SpotifyMark,
  UserIcon,
} from '../Icons';

interface MenuProps {
  view: string;
  onNavigate: Function;
}

const NAV_ITEMS = [
  {
    id: 'home',
    label: 'Search & Top Tracks',
    shortLabel: 'Discover',
    icon: SearchIcon,
  },
  {
    id: 'playlists',
    label: 'My Playlists',
    shortLabel: 'Playlists',
    icon: LibraryIcon,
  },
  {
    id: 'new_playlist',
    label: 'Create Playlist',
    shortLabel: 'New',
    icon: PlusIcon,
  },
  {
    id: 'profile',
    label: 'My Profile',
    shortLabel: 'Profile',
    icon: UserIcon,
  },
];

function Menu({ view, onNavigate }: MenuProps) {
  const dispatch = useDispatch();
  const history = useHistory();
  const token = useSelector(selectToken);
  const user = useSelector(selectUser);

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileLoading, setProfileLoading] = useState(!user);
  const [profileError, setProfileError] = useState(false);

  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    dispatch(setActiveMenu(view));
  }, [dispatch, view]);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!token) return;
      setProfileLoading(true);
      setProfileError(false);
      try {
        const profile = await spotifyRequest(token, '/me');
        if (active) {
          dispatch(setUser(profile));
        }
      } catch (err) {
        if (active) {
          setProfileError(true);
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [dispatch, token]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    if (drawerCloseRef.current) {
      drawerCloseRef.current.focus();
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        if (menuTriggerRef.current) {
          menuTriggerRef.current.focus();
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  function handleSelect(target: string) {
    dispatch(setActiveMenu(target));
    onNavigate(target);
    if (drawerOpen) {
      setDrawerOpen(false);
    }
  }

  function handleLogout() {
    history.push('/logout');
  }

  function renderUserSection(isCompact: boolean) {
    if (profileLoading && !user) {
      return (
        <div className="gs-user-card" aria-busy="true">
          <div className="gs-avatar-fallback" aria-hidden="true">...</div>
          {!isCompact && (
            <div className="gs-user-meta">
              <p className="gs-user-name">Loading profile</p>
              <p className="gs-user-sub">Spotify session</p>
            </div>
          )}
        </div>
      );
    }

    const displayName = user?.display_name || (profileError ? 'Spotify Listener' : 'Account');
    const avatarUrl = user?.images?.[0]?.url || '';
    const initial = displayName.charAt(0).toUpperCase();

    return (
      <div className="gs-user-card">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            width={36}
            height={36}
            className="gs-avatar"
          />
        ) : (
          <div className="gs-avatar-fallback" aria-hidden="true">
            {initial}
          </div>
        )}

        {!isCompact && (
          <button
            type="button"
            className="gs-user-meta gs-user-profile-btn"
            onClick={() => handleSelect('profile')}
            title="Open My Profile"
          >
            <span className="gs-user-name">{displayName}</span>
            <span className="gs-user-sub">
              {user?.product ? `Spotify ${user.product}` : 'View profile'}
            </span>
          </button>
        )}

        <button
          type="button"
          className="gs-logout-btn"
          onClick={handleLogout}
          aria-label="Log out of Spotify"
          title="Log out"
        >
          <LogoutIcon size={17} />
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Collapsible Rail */}
      <aside
        className={`gs-sidebar${collapsed ? ' is-collapsed' : ''}`}
        aria-label="Primary workspace navigation"
      >
        <div className="gs-sidebar-top">
          <div className="gs-sidebar-header">
            <a
              href="#main-workspace"
              className="gs-brand-link"
              onClick={(e) => {
                e.preventDefault();
                handleSelect('home');
              }}
              aria-label="GoSpotify home"
            >
              <span className="gs-brand-badge">
                <SpotifyMark size={19} />
              </span>
              {!collapsed && <span className="gs-brand-text gs-display">GoSpotify</span>}
            </a>

            <button
              type="button"
              className="gs-icon-btn"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <SidebarToggleIcon size={17} />
            </button>
          </div>

          <nav aria-label="Library destinations">
            {!collapsed && <p className="gs-nav-label">Library</p>}
            <ul className="gs-nav-list">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = view === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`gs-nav-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => handleSelect(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      title={item.label}
                    >
                      <Icon size={18} />
                      {!collapsed && <span>{item.label}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="gs-sidebar-bottom">
          <ThemeControl compact={collapsed} />
          {renderUserSection(collapsed)}
        </div>
      </aside>

      {/* Mobile / Tablet Sticky Top Bar */}
      <header className="gs-mobile-topbar">
        <div className="gs-mobile-topbar-left">
          <button
            ref={menuTriggerRef}
            type="button"
            className="gs-icon-btn"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon size={18} />
            <span>Menu</span>
          </button>

          <a
            href="#main-workspace"
            className="gs-brand-link"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('home');
            }}
          >
            <span className="gs-brand-badge">
              <SpotifyMark size={18} />
            </span>
            <span className="gs-brand-text gs-display">GoSpotify</span>
          </a>
        </div>

        <div className="gs-mobile-topbar-right">
          <ThemeControl compact={true} />
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div
          className="gs-mobile-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDrawerOpen(false);
              if (menuTriggerRef.current) menuTriggerRef.current.focus();
            }
          }}
        >
          <div
            id="mobile-nav-drawer"
            className="gs-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation menu"
          >
            <div className="gs-sidebar-top">
              <div className="gs-sidebar-header">
                <div className="gs-brand-link">
                  <span className="gs-brand-badge">
                    <SpotifyMark size={19} />
                  </span>
                  <span className="gs-brand-text gs-display">GoSpotify</span>
                </div>
                <button
                  ref={drawerCloseRef}
                  type="button"
                  className="gs-icon-btn"
                  onClick={() => {
                    setDrawerOpen(false);
                    if (menuTriggerRef.current) menuTriggerRef.current.focus();
                  }}
                  aria-label="Close navigation menu"
                >
                  <CloseIcon size={18} />
                </button>
              </div>

              <nav aria-label="Mobile library destinations">
                <p className="gs-nav-label">Library</p>
                <ul className="gs-nav-list">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = view === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`gs-nav-btn${isActive ? ' is-active' : ''}`}
                          onClick={() => handleSelect(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                        >
                          <Icon size={18} />
                          <span>{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="gs-sidebar-bottom">
              <ThemeControl compact={false} />
              {renderUserSection(false)}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav className="gs-mobile-bottom-nav" aria-label="Quick workspace tabs">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`gs-bottom-nav-btn${isActive ? ' is-active' : ''}`}
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

export default Menu;
