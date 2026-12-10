import { trackListType } from '../../libs/types';
import TrackCollectionView, { NormalizedTrackRow } from './TrackCollectionView';

function PlaylistHeader({ tracks, setView }: trackListType) {
  const normalized: NormalizedTrackRow[] = (tracks || [])
    .filter((entry: any) => Boolean(entry && entry.track && entry.track.id))
    .map((entry: any, idx: number) => ({
      id: `${entry.track.id}-${idx}`,
      imageUrl: entry.track.album?.images?.[2]?.url || entry.track.album?.images?.[0]?.url || '',
      trackTitle: entry.track.name,
      artistName: entry.track.artists?.map((a: any) => a.name).join(', ')
        || entry.track.album?.artists?.[0]?.name
        || 'Unknown artist',
      albumName: entry.track.album?.name || 'Single',
      duration: entry.track.duration_ms,
      raw: entry.track,
    }));

  return (
    <TrackCollectionView
      items={normalized}
      setView={setView}
      sectionTitle="Tracklist"
    />
  );
}

export default PlaylistHeader;
