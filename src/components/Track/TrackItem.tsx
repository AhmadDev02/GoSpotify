import { useDispatch } from 'react-redux';
import { updateSelectedTrack } from '../../redux/selectedTrackSlice';
import { getDuration } from '../../libs/helpers';
import { trackItemType } from '../../libs/types';
import { DiscPlaceholder } from '../Icons';

function Track({
  imageUrl,
  trackTitle,
  artistName,
  albumName,
  duration,
  data,
  setView,
  selectMode,
  highlightTracks,
  setHighlightTracks,
}: trackItemType) {
  const dispatch = useDispatch();
  const trackUri = data?.uri || '';
  const isHighlight = Boolean(trackUri) && highlightTracks.includes(trackUri);

  function handleActivate() {
    if (selectMode) {
      if (!trackUri) return;
      if (isHighlight) {
        setHighlightTracks(highlightTracks.filter((uri: string) => uri !== trackUri));
      } else {
        setHighlightTracks([...highlightTracks, trackUri]);
      }
    } else {
      dispatch(updateSelectedTrack(data));
      setView('trackdetail');
    }
  }

  return (
    <button
      type="button"
      onClick={handleActivate}
      className={`gs-track-row${isHighlight ? ' is-selected' : ''}${selectMode ? ' is-selectable' : ''}`}
      aria-pressed={selectMode ? isHighlight : undefined}
    >
      <span className="gs-track-thumb-wrap">
        {imageUrl ? (
          <img
            src={imageUrl}
            title={albumName}
            alt={albumName}
            width={48}
            height={48}
            className="gs-track-thumb"
            loading="lazy"
          />
        ) : (
          <span className="gs-track-thumb gs-track-thumb-empty" aria-hidden="true">
            <DiscPlaceholder size={20} />
          </span>
        )}
      </span>

      <span className="gs-track-meta">
        <span className="gs-track-title">{trackTitle}</span>
        <span className="gs-track-artist">{artistName}</span>
      </span>

      <span className="gs-track-album">{albumName}</span>

      <span className="gs-track-right">
        <span className="gs-track-duration">{getDuration(duration)}</span>
        {selectMode && (
          <span className={`gs-select-box${isHighlight ? ' is-checked' : ''}`} aria-hidden="true">
            {isHighlight ? 'Selected' : 'Select'}
          </span>
        )}
      </span>
    </button>
  );
}

export default Track;
