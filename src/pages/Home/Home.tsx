import { useCallback, useEffect, useState } from 'react';
import SearchForm from '../Search/SearchForm';
import TrackDetail from '../Track/TrackDetail';

interface HomeProps {
  resetKey?: number;
  onNavigate?: Function;
}

function Home({ resetKey, onNavigate }: HomeProps) {
  const [view, setView] = useState('searchform');

  useEffect(() => {
    setView('searchform');
  }, [resetKey]);

  const handleBack = useCallback(() => {
    setView('searchform');
  }, []);

  return (
    <>
      {view === 'searchform' && (
        <SearchForm setView={setView} onNavigate={onNavigate} />
      )}
      {view === 'trackdetail' && (
        <TrackDetail onBack={handleBack} />
      )}
    </>
  );
}

Home.defaultProps = {
  resetKey: 0,
  onNavigate: undefined,
};

export default Home;
