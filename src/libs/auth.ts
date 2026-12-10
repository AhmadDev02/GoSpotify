import axios from 'axios';
import { clientID, redirectUri, scope } from './values';

const VERIFIER_KEY = 'spotify_code_verifier';
const STATE_KEY = 'spotify_auth_state';
const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const EXPIRES_AT_KEY = 'token_expires_at';

function toBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function generateRandomString(length: number): string {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const values = new Uint8Array(length);
  window.crypto.getRandomValues(values);
  let result = '';
  for (let i = 0; i < values.length; i += 1) {
    result += charset[values[i] % charset.length];
  }
  return result;
}

export async function generateCodeChallenge(verifier: string): Promise<string> {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Browser Web Crypto API is unavailable. Use HTTPS or 127.0.0.1 / localhost.');
  }
  const data = new TextEncoder().encode(verifier);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return toBase64Url(digest);
}

export async function buildSpotifyAuthorizeUrl(): Promise<string> {
  if (!clientID) {
    throw new Error('Missing REACT_APP_SPOTIFY_CLIENT_ID in your .env configuration.');
  }

  const verifier = generateRandomString(64);
  const state = generateRandomString(24);
  const challenge = await generateCodeChallenge(verifier);

  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientID,
    scope,
    redirect_uri: redirectUri,
    state,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    show_dialog: 'true',
  });

  return `https://accounts.spotify.com/authorize?${params.toString()}`;
}

/* eslint-disable camelcase */
export interface SpotifyTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
}
/* eslint-enable camelcase */

export function saveAuthTokens(data: SpotifyTokenResponse): void {
  localStorage.setItem(TOKEN_KEY, data.access_token);
  if (data.refresh_token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh_token);
  }
  if (data.expires_in) {
    const expiresAt = Date.now() + data.expires_in * 1000;
    localStorage.setItem(EXPIRES_AT_KEY, String(expiresAt));
  }
}

export function clearAuthStorage(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(EXPIRES_AT_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
}

export async function exchangeCodeForToken(
  code: string,
  returnedState: string | null,
): Promise<SpotifyTokenResponse> {
  if (!clientID) {
    throw new Error('Missing REACT_APP_SPOTIFY_CLIENT_ID in .env.');
  }

  const expectedState = sessionStorage.getItem(STATE_KEY);
  if (expectedState && returnedState !== expectedState) {
    throw new Error('OAuth state mismatch. Please restart the Spotify sign-in flow.');
  }

  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  if (!verifier) {
    throw new Error('PKCE code verifier missing. Make sure your browser origin matches REACT_APP_REDIRECT_URL.');
  }

  const body = new URLSearchParams({
    client_id: clientID,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    code_verifier: verifier,
  });

  const response = await axios.post<SpotifyTokenResponse>(
    'https://accounts.spotify.com/api/token',
    body.toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
  );

  saveAuthTokens(response.data);
  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
  return response.data;
}

export async function refreshSpotifyToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken || !clientID) {
    return null;
  }

  const body = new URLSearchParams({
    client_id: clientID,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  try {
    const response = await axios.post<SpotifyTokenResponse>(
      'https://accounts.spotify.com/api/token',
      body.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );
    saveAuthTokens(response.data);
    return response.data.access_token;
  } catch (err) {
    clearAuthStorage();
    return null;
  }
}

export function getOriginMismatchTarget(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const targetUrl = new URL(redirectUri);
    const currentUrl = new URL(window.location.href);
    const isLocalCurrent = currentUrl.hostname === 'localhost' || currentUrl.hostname === '127.0.0.1';
    const isLocalTarget = targetUrl.hostname === 'localhost' || targetUrl.hostname === '127.0.0.1';
    const samePort = currentUrl.port === targetUrl.port;
    if (isLocalCurrent && isLocalTarget && samePort && currentUrl.host !== targetUrl.host) {
      currentUrl.protocol = targetUrl.protocol;
      currentUrl.host = targetUrl.host;
      return currentUrl.toString();
    }
  } catch (err) {
    return null;
  }
  return null;
}
