import { trackListType } from '../../libs/types';
import TrackCollectionView, { NormalizedTrackRow } from './TrackCollectionView';

function SearchHeader({ tracks, setView }: trackListType) {
  const normalized: NormalizedTrackRow[] = (tracks || [])
    .filter((item: any) => Boolean(item && item.id))
    .map((item: any) => ({
      id: item.id,
      imageUrl: item.album?.images?.[2]?.url || item.album?.images?.[0]?.url || '',
      trackTitle: item.name,
      artistName: item.artists?.map((a: any) => a.name).join(', ')
        || item.album?.artists?.[0]?.name
        || 'Unknown artist',
      albumName: item.album?.name || 'Single',
      duration: item.duration_ms,
      raw: item,
    }));

  return <TrackCollectionView items={normalized} setView={setView} />;
}

export default SearchHeader;
