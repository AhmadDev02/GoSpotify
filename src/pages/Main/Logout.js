import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { removeToken } from '../../redux/tokenSlice';

function Logout() {
  const dispatch = useDispatch();
  const history = useHistory();

  useEffect(() => {
    dispatch(removeToken());
    history.replace('/login');
  }, [dispatch, history]);

  return null;
}

export default Logout;
