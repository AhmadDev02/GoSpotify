import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectSelectedTrack } from '../../redux/selectedTrackSlice';
import { getDuration } from '../../libs/helpers';
import AddToPlaylist from '../../components/Modals/AddToPlaylist';
import {
  ChevronLeftIcon,
  DiscPlaceholder,
  ExternalIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
} from '../../components/Icons';
import './style.css';

interface TrackDetailProps {
  onBack?: () => void;
}

function TrackDetail({ onBack }: TrackDetailProps) {
  const selectedTrack = useSelector(selectSelectedTrack);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  if (!selectedTrack) {
    return (
      <div className="gs-state-box">
        <h2>No track selected</h2>
        <p>Select a track from Search or a Playlist to inspect its details.</p>
        {onBack && (
          <button type="button" className="gs-btn gs-btn-secondary" onClick={onBack}>
            <ChevronLeftIcon size={17} />
            <span>Back</span>
          </button>
        )}
      </div>
    );
  }

  const coverUrl = selectedTrack.album?.images?.[0]?.url || '';
  const artists = selectedTrack.artists?.map((a: any) => a.name).join(', ')
    || selectedTrack.album?.artists?.[0]?.name
    || 'Unknown artist';
  const previewUrl = selectedTrack.preview_url;

  function togglePreview() {
    if (!audioRef.current) return;
    if (isPlayingPreview) {
      audioRef.current.pause();
      setIsPlayingPreview(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlayingPreview(true);
    }
  }

  return (
    <div className="gs-track-detail">
      {showAddModal && (
        <AddToPlaylist
          setShowAddModal={setShowAddModal}
          selectedUris={[selectedTrack.uri]}
        />
      )}

      {onBack && (
        <div>
          <button type="button" className="gs-btn gs-btn-ghost" onClick={onBack}>
            <ChevronLeftIcon size={17} />
            <span>Back to tracks</span>
          </button>
        </div>
      )}

      <section className="gs-track-hero">
        <div className="gs-track-hero-cover">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={selectedTrack.album?.name || selectedTrack.name}
              width={260}
              height={260}
            />
          ) : (
            <div className="gs-track-hero-fallback" aria-hidden="true">
              <DiscPlaceholder size={48} />
            </div>
          )}
        </div>

        <div className="gs-track-hero-info">
          <p className="gs-track-kicker">Track details</p>
          <h1 className="gs-track-hero-title">{selectedTrack.name}</h1>
          <p className="gs-track-hero-artist">{artists}</p>

          <dl className="gs-track-specs">
            <div>
              <dt>Album</dt>
              <dd>{selectedTrack.album?.name || 'Single'}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd className="gs-tabular">{getDuration(selectedTrack.duration_ms)}</dd>
            </div>
            {selectedTrack.album?.release_date && (
              <div>
                <dt>Released</dt>
                <dd className="gs-tabular">{selectedTrack.album.release_date}</dd>
              </div>
            )}
          </dl>

          <div className="gs-track-actions">
            <a
              href={selectedTrack.external_urls?.spotify}
              target="_blank"
              rel="noopener noreferrer"
              className="gs-btn gs-btn-primary"
            >
              <ExternalIcon size={16} />
              <span>Open in Spotify</span>
            </a>

            <button
              type="button"
              className="gs-btn gs-btn-secondary"
              onClick={() => setShowAddModal(true)}
            >
              <PlusIcon size={16} />
              <span>Add to playlist</span>
            </button>

            {previewUrl && (
              <>
                <button
                  type="button"
                  className="gs-btn gs-btn-secondary"
                  onClick={togglePreview}
                >
                  {isPlayingPreview ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
                  <span>{isPlayingPreview ? 'Pause preview' : 'Play 30s preview'}</span>
                </button>
                <audio
                  ref={audioRef}
                  src={previewUrl}
                  onEnded={() => setIsPlayingPreview(false)}
                >
                  <track kind="captions" />
                </audio>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

TrackDetail.defaultProps = {
  onBack: undefined,
};

export default TrackDetail;
