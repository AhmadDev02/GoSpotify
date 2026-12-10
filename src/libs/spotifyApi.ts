import axios, { AxiosRequestConfig } from 'axios';
import { refreshSpotifyToken } from './auth';

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

export async function spotifyRequest<T = any>(
  token: string,
  path: string,
  config: AxiosRequestConfig = {},
): Promise<T> {
  const url = path.startsWith('http') ? path : `${SPOTIFY_API_BASE}${path}`;

  try {
    const response = await axios({
      url,
      ...config,
      headers: {
        ...(config.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (err: any) {
    if (err?.response?.status === 401) {
      const nextToken = await refreshSpotifyToken();
      if (nextToken) {
        const retryResponse = await axios({
          url,
          ...config,
          headers: {
            ...(config.headers || {}),
            Authorization: `Bearer ${nextToken}`,
          },
        });
        return retryResponse.data;
      }
    }
    throw err;
  }
}

export default spotifyRequest;
