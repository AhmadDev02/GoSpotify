import {
  BrowserRouter,
  Switch,
  Route,
  Redirect,
} from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectToken } from '../redux/tokenSlice';
import Layout from '../pages/Layout';
import LoginPage from '../pages/Main/LoginPage';
import Callback from '../pages/Main/Callback';
import Logout from '../pages/Main/Logout';

function AppRouter() {
  const token = useSelector(selectToken);

  return (
    <BrowserRouter>
      <Switch>
        <Route path="/login" exact={true}>
          {token ? <Redirect to="/" /> : <LoginPage />}
        </Route>
        <Route path="/callback" exact={true} component={Callback} />
        <Route path="/logout" exact={true} component={Logout} />

        <Route path={['/', '/home']} exact={true}>
          {token ? <Layout page="home" /> : <Redirect to="/login" />}
        </Route>
        <Route path="/playlists" exact={true}>
          {token ? <Layout page="playlists" /> : <Redirect to="/login" />}
        </Route>
        <Route path="/new" exact={true}>
          {token ? <Layout page="new_playlist" /> : <Redirect to="/login" />}
        </Route>
        <Route path="/profile" exact={true}>
          {token ? <Layout page="profile" /> : <Redirect to="/login" />}
        </Route>
        <Route path="*">
          <Redirect to={token ? '/' : '/login'} />
        </Route>
      </Switch>
    </BrowserRouter>
  );
}

export default AppRouter;
