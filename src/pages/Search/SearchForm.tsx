import {
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectToken } from '../../redux/tokenSlice';
import { selectUser } from '../../redux/userSlice';
import { selectQuery, updateQuery } from '../../redux/querySlice';
import { spotifyRequest } from '../../libs/spotifyApi';
import SearchHeader from '../../components/Track/SearchHeader';
import { searchFormType } from '../../libs/types';
import {
  CloseIcon,
  LibraryIcon,
  PlusIcon,
  SearchIcon,
} from '../../components/Icons';
import './style.css';

interface ExtendedSearchFormProps extends searchFormType {
  onNavigate?: Function;
}

const TIME_RANGES = [
  { id: 'short_term', label: 'Last 4 weeks' },
  { id: 'medium_term', label: '6 months' },
  { id: 'long_term', label: 'All time' },
];

function SearchForm({ setView, onNavigate }: ExtendedSearchFormProps) {
  const dispatch = useDispatch();
  const token = useSelector(selectToken);
  const user = useSelector(selectUser);
  const query = useSelector(selectQuery);

  const [searchVal, setSearchVal] = useState(query || '');
  const [tracks, setTracks] = useState<any[]>([]);
  const [topTracks, setTopTracks] = useState<any[]>([]);
  const [timeRange, setTimeRange] = useState('short_term');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setSearchVal(query || '');
  }, [query]);

  const fetchSearchResults = useCallback(async (searchQuery: string) => {
    if (!token || !searchQuery) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await spotifyRequest(
        token,
        `/search?q=${encodeURIComponent(searchQuery)}&type=track&limit=25`,
      );
      setTracks(data?.tracks?.items || []);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.error?.message || 'Unable to search Spotify tracks right now.',
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchTopTracks = useCallback(async (range: string) => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await spotifyRequest(
        token,
        `/me/top/tracks?time_range=${encodeURIComponent(range)}&limit=12`,
      );
      setTopTracks(data?.items || []);
    } catch (err: any) {
      if (err?.response?.status === 403) {
        setErrorMsg(
          'Spotify returned 403 Forbidden. Ensure this Spotify account is added under User Management in Spotify Developer Dashboard and the app owner has an active Premium plan.',
        );
      } else {
        setErrorMsg(
          err?.response?.data?.error?.message || 'Unable to load your top tracks from Spotify.',
        );
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (query) {
      fetchSearchResults(query);
    } else {
      fetchTopTracks(timeRange);
    }
  }, [query, timeRange, fetchSearchResults, fetchTopTracks]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    dispatch(updateQuery(searchVal.trim()));
  }

  function handleClear() {
    setSearchVal('');
    dispatch(updateQuery(''));
  }

  const activeList = query ? tracks : topTracks;
  const headingText = user?.display_name
    ? `Welcome back, ${user.display_name}`
    : 'Discover and organize tracks';

  return (
    <div className="gs-discover-page">
      <section className="gs-discover-hero" aria-labelledby="discover-heading">
        <div className="gs-discover-hero-copy">
          <h1 id="discover-heading" className="gs-page-title">
            {headingText}
          </h1>
          <p className="gs-page-subtitle">
            Search the Spotify catalog, open track details, or select multiple songs to add to a
            playlist.
          </p>
        </div>

        {onNavigate && (
          <div className="gs-discover-shortcuts">
            <button
              type="button"
              className="gs-btn gs-btn-secondary"
              onClick={() => onNavigate('playlists')}
            >
              <LibraryIcon size={17} />
              <span>Browse playlists</span>
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-primary"
              onClick={() => onNavigate('new_playlist')}
            >
              <PlusIcon size={17} />
              <span>New playlist</span>
            </button>
          </div>
        )}
      </section>

      <form className="gs-search-form" onSubmit={handleSubmit} role="search">
        <label htmlFor="track-search-input" className="gs-label gs-field">
          <span>Search tracks or artists</span>
          <div className="gs-search-controls">
            <div className="gs-search-input-wrap">
              <span className="gs-search-icon" aria-hidden="true">
                <SearchIcon size={18} />
              </span>
              <input
                id="track-search-input"
                className="gs-search-input"
                onChange={(e) => setSearchVal(e.currentTarget.value)}
                value={searchVal}
                type="text"
                placeholder="Type anything..."
              />
              {searchVal && (
                <button
                  type="button"
                  className="gs-search-clear"
                  onClick={handleClear}
                  aria-label="Clear search query"
                >
                  <CloseIcon size={16} />
                </button>
              )}
            </div>

            <button type="submit" className="gs-btn gs-btn-primary">
              Search
            </button>
          </div>
        </label>
      </form>

      <section className="gs-results-section" aria-live="polite">
        <div className="gs-results-header">
          <div>
            <h2 className="gs-section-heading">
              {query ? `Search results for "${query}"` : 'Your Top Tracks'}
            </h2>
            {!query && (
              <p className="gs-section-note">
                Pulled from your Spotify listening history.
              </p>
            )}
          </div>

          {query ? (
            <button
              type="button"
              className="gs-btn gs-btn-ghost"
              onClick={handleClear}
            >
              Back to Top Tracks
            </button>
          ) : (
            <div className="gs-range-tabs" role="tablist" aria-label="Top tracks time range">
              {TIME_RANGES.map((range) => {
                const selected = timeRange === range.id;
                return (
                  <button
                    key={range.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`gs-range-tab${selected ? ' is-active' : ''}`}
                    onClick={() => setTimeRange(range.id)}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {loading && (
          <div className="gs-skeleton-list" aria-busy="true">
            <p className="sr-only">Loading tracks from Spotify...</p>
            <div className="gs-skeleton-row" />
            <div className="gs-skeleton-row" />
            <div className="gs-skeleton-row" />
            <div className="gs-skeleton-row" />
          </div>
        )}

        {!loading && errorMsg && (
          <div className="gs-state-box is-error" role="alert">
            <h3>Unable to load tracks</h3>
            <p>{errorMsg}</p>
            <button
              type="button"
              className="gs-btn gs-btn-secondary"
              onClick={() => (query ? fetchSearchResults(query) : fetchTopTracks(timeRange))}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !errorMsg && token && activeList.length === 0 && (
          <div className="gs-state-box">
            <h3>{query ? 'No matching tracks found' : 'No top tracks available yet'}</h3>
            <p>
              {query
                ? `Spotify returned no tracks for "${query}". Try another song or artist.`
                : 'No listening history for this period yet. Use the search box above.'}
            </p>
            {query && (
              <button
                type="button"
                className="gs-btn gs-btn-secondary"
                onClick={handleClear}
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {!loading && !errorMsg && activeList.length > 0 && (
          <SearchHeader tracks={activeList} setView={setView} />
        )}
      </section>
    </div>
  );
}

SearchForm.defaultProps = {
  onNavigate: undefined,
};

export default SearchForm;
