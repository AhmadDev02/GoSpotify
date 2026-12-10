const fallbackOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1:3000';

export const publicUrl = process.env.PUBLIC_URL || '';
export const rootUrl = (process.env.REACT_APP_ROOT_URL || fallbackOrigin).replace(/\/+$/, '');
export const redirectUri = process.env.REACT_APP_REDIRECT_URL || `${fallbackOrigin}/callback`;
export const clientID = process.env.REACT_APP_SPOTIFY_CLIENT_ID || '';
export const scope = [
  'playlist-modify-private',
  'playlist-modify-public',
  'user-read-private',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-top-read',
  'user-read-recently-played',
].join(' ');
