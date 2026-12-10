import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useHistory } from 'react-router-dom';
import { setToken } from '../../redux/tokenSlice';
import { exchangeCodeForToken } from '../../libs/auth';
import { getHashParams } from '../../libs/helpers';

function Callback() {
  const dispatch = useDispatch();
  const history = useHistory();
  const [errorMsg, setErrorMsg] = useState('');
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    async function handleCallback() {
      const searchParams = new URLSearchParams(window.location.search);
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const authError = searchParams.get('error');

      if (authError) {
        setErrorMsg(`Spotify declined authorization (${authError}).`);
        return;
      }

      if (code) {
        try {
          const tokenData = await exchangeCodeForToken(code, state);
          dispatch(setToken(tokenData.access_token));
          history.replace('/');
        } catch (err) {
          const apiDetail = err?.response?.data?.error_description || err?.message || 'Failed to exchange Spotify authorization code.';
          setErrorMsg(apiDetail);
        }
        return;
      }

      const hashParams = getHashParams();
      if (hashParams.access_token) {
        dispatch(setToken(hashParams.access_token));
        history.replace('/');
        return;
      }

      setErrorMsg('No authorization code was returned by Spotify.');
    }

    handleCallback();
  }, [dispatch, history]);

  if (errorMsg) {
    return (
      <main className="auth-callback-shell">
        <section className="auth-callback-card" role="alert">
          <h1>Spotify sign-in could not finish</h1>
          <p>{errorMsg}</p>
          <Link to="/login" className="gs-btn gs-btn-primary">
            Back to sign in
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-callback-shell">
      <section className="auth-callback-card" aria-live="polite">
        <div className="gs-spinner" aria-hidden="true" />
        <h1>Completing Spotify sign-in</h1>
        <p>Connecting your Spotify library. You will be redirected in a moment.</p>
      </section>
    </main>
  );
}

export default Callback;
