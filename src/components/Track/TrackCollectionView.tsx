import {
  Dispatch,
  SetStateAction,
  useCallback,
  useState,
} from 'react';
import Track from './TrackItem';
import AddToPlaylist from '../Modals/AddToPlaylist';
import './style.css';

export interface NormalizedTrackRow {
  id: string;
  imageUrl: string;
  trackTitle: string;
  artistName: string;
  albumName: string;
  duration: any;
  raw: any;
}

interface TrackCollectionViewProps {
  items: NormalizedTrackRow[];
  setView: Dispatch<SetStateAction<string>>;
  sectionTitle?: string;
}

function TrackCollectionView({
  items,
  setView,
  sectionTitle,
}: TrackCollectionViewProps) {
  const [selectMode, setSelectMode] = useState(false);
  const [highlightTracks, setHighlightTracks] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const exitSelectMode = useCallback(() => {
    setSelectMode(false);
    setHighlightTracks([]);
  }, []);

  const countText = `${items.length} ${items.length === 1 ? 'track' : 'tracks'}`;

  return (
    <div className="gs-track-collection">
      {showAddModal && (
        <AddToPlaylist
          setShowAddModal={setShowAddModal}
          selectedUris={highlightTracks}
          onSuccess={exitSelectMode}
        />
      )}

      {items.length > 0 && (
        <div className="gs-track-toolbar">
          <div className="gs-track-toolbar-info">
            {sectionTitle && <h2 className="gs-track-section-title">{sectionTitle}</h2>}
            <span className="gs-track-count">{countText}</span>
          </div>

          <div className="gs-track-toolbar-actions">
            {selectMode ? (
              <>
                <span className="gs-selected-counter">
                  {`${highlightTracks.length} selected`}
                </span>
                <button
                  type="button"
                  className="gs-btn gs-btn-primary"
                  disabled={highlightTracks.length === 0}
                  onClick={() => setShowAddModal(true)}
                >
                  Add to playlist
                </button>
                <button
                  type="button"
                  className="gs-btn gs-btn-secondary"
                  onClick={exitSelectMode}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                className="gs-btn gs-btn-secondary"
                onClick={() => setSelectMode(true)}
              >
                Select tracks
              </button>
            )}
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="gs-track-head" aria-hidden="true">
          <span>Track</span>
          <span>Album</span>
          <span>Time</span>
        </div>
      )}

      <div className="gs-track-list">
        {items.map((row) => (
          <Track
            key={row.id}
            imageUrl={row.imageUrl}
            trackTitle={row.trackTitle}
            artistName={row.artistName}
            albumName={row.albumName}
            duration={row.duration}
            data={row.raw}
            setView={setView}
            selectMode={selectMode}
            highlightTracks={highlightTracks}
            setHighlightTracks={setHighlightTracks}
          />
        ))}
      </div>
    </div>
  );
}

TrackCollectionView.defaultProps = {
  sectionTitle: undefined,
};

export default TrackCollectionView;
