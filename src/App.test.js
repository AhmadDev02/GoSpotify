import { TextEncoder } from 'util';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import store from './redux/store';
import { setUser } from './redux/userSlice';
import LoginPage from './pages/Main/LoginPage';
import Callback from './pages/Main/Callback';
import NewForm from './pages/Playlist/NewForm';
import ProfilePage from './pages/Profile/ProfilePage';
import { buildSpotifyAuthorizeUrl } from './libs/auth';

beforeAll(() => {
  if (!global.TextEncoder) {
    global.TextEncoder = TextEncoder;
  }
  if (!window.crypto) {
    Object.defineProperty(window, 'crypto', { value: {} });
  }
  if (!window.crypto.getRandomValues) {
    window.crypto.getRandomValues = (arr) => {
      for (let i = 0; i < arr.length; i += 1) {
        arr[i] = (i * 17 + 5) % 256;
      }
      return arr;
    };
  }
  if (!window.crypto.subtle) {
    window.crypto.subtle = {
      digest: async () => new Uint8Array(32).fill(7).buffer,
    };
  }
});

test('LoginPage renders navbar, theme toggle, and hides technical URL or token info', () => {
  localStorage.removeItem('theme');
  render(<LoginPage />);

  expect(screen.getByRole('heading', { name: /Curate your Spotify library/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Features/i })).toHaveAttribute('href', '#features');
  expect(screen.getByRole('button', { name: /^Sign in$/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Continue with Spotify/i })).toBeInTheDocument();
  expect(screen.queryByText(/Callback URI/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/PKCE/i)).not.toBeInTheDocument();

  const toggleBtn = screen.getByRole('button', { name: /Switch to Light Paper theme/i });
  fireEvent.click(toggleBtn);
  expect(document.documentElement.className).toBe('theme-light-paper');

  const toggleBackBtn = screen.getByRole('button', { name: /Switch to Dark Studio theme/i });
  fireEvent.click(toggleBackBtn);
  expect(document.documentElement.className).toBe('theme-dark-studio');
});

test('buildSpotifyAuthorizeUrl uses PKCE response_type=code and S256 challenge', async () => {
  const urlString = await buildSpotifyAuthorizeUrl();
  const parsed = new URL(urlString);

  expect(parsed.origin).toBe('https://accounts.spotify.com');
  expect(parsed.pathname).toBe('/authorize');
  expect(parsed.searchParams.get('response_type')).toBe('code');
  expect(parsed.searchParams.get('code_challenge_method')).toBe('S256');
  expect(parsed.searchParams.get('code_challenge')).toBeTruthy();
  expect(parsed.searchParams.get('state')).toBeTruthy();
});

test('Callback shows clear error state and Back to sign in link when code is missing', async () => {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/callback']}>
        <Callback />
      </MemoryRouter>
    </Provider>,
  );

  await waitFor(() => {
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
  expect(screen.getByText(/No authorization code was returned by Spotify/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Back to sign in/i })).toHaveAttribute('href', '/login');
});

test('NewForm validates title and description inline on submit', () => {
  const setView = jest.fn();
  render(
    <Provider store={store}>
      <NewForm setView={setView} />
    </Provider>,
  );

  fireEvent.click(screen.getByRole('button', { name: /Create playlist/i }));
  expect(screen.getByRole('alert')).toHaveTextContent(/at least 3 characters/i);

  fireEvent.change(screen.getByLabelText(/Playlist title/i), { target: { value: 'Study Mix' } });
  fireEvent.click(screen.getByRole('button', { name: /Create playlist/i }));
  expect(screen.getByRole('alert')).toHaveTextContent(/at least 10 characters/i);
});

test('ProfilePage displays user photo and display name', () => {
  store.dispatch(
    setUser({
      id: 'rell-dev',
      display_name: 'Rell',
      product: 'premium',
      country: 'ID',
      followers: { total: 12 },
      images: [{ url: 'https://example.com/avatar.jpg' }],
      external_urls: { spotify: 'https://open.spotify.com/user/rell-dev' },
    }),
  );

  render(
    <Provider store={store}>
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    </Provider>,
  );

  const img = screen.getByAltText('Rell');
  expect(img).toHaveAttribute('src', 'https://example.com/avatar.jpg');
  expect(screen.getByRole('heading', { name: 'Rell' })).toBeInTheDocument();
  expect(screen.getByText('ID')).toBeInTheDocument();
});
