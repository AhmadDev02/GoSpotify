import { useCallback, useEffect, useState } from 'react';
import PlaylistAll from './PlaylistAll';
import NewForm from './NewForm';
import PlaylistDetail from './PlaylistDetail';
import TrackDetail from '../Track/TrackDetail';
import './style.css';

interface PlaylistPageProps {
  resetKey?: number;
}

function PlaylistPage({ resetKey }: PlaylistPageProps) {
  const [view, setView] = useState('playlistall');
  const [playlistID, setPlaylistID] = useState('');

  useEffect(() => {
    setView('playlistall');
  }, [resetKey]);

  const handleBackToDetail = useCallback(() => {
    setView('playlistdetail');
  }, []);

  return (
    <>
      {view === 'playlistall' && (
        <PlaylistAll setView={setView} setPlaylistID={setPlaylistID} />
      )}

      {view === 'newplaylist' && <NewForm setView={setView} />}

      {view === 'playlistdetail' && (
        <PlaylistDetail setView={setView} playlistID={playlistID} />
      )}

      {view === 'trackdetail' && (
        <TrackDetail onBack={handleBackToDetail} />
      )}
    </>
  );
}

PlaylistPage.defaultProps = {
  resetKey: 0,
};

export default PlaylistPage;
