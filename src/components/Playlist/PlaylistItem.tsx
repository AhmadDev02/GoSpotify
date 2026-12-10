import { playlistItemType } from '../../libs/types';
import { DiscPlaceholder } from '../Icons';

interface ExtendedPlaylistItemProps extends playlistItemType {
  trackCount?: number;
  isPublic?: boolean;
}

function Playlist({
  id,
  image,
  name,
  desc,
  trackCount,
  isPublic,
  setView,
  setPlaylistID,
}: ExtendedPlaylistItemProps) {
  return (
    <button
      type="button"
      onClick={() => {
        setPlaylistID(id);
        setView('playlistdetail');
      }}
      className="gs-playlist-card"
    >
      <div className="gs-playlist-cover">
        {image ? (
          <img
            src={image}
            alt={name}
            width={240}
            height={240}
            loading="lazy"
          />
        ) : (
          <div className="gs-playlist-cover-empty" aria-hidden="true">
            <DiscPlaceholder size={36} />
          </div>
        )}
      </div>

      <div className="gs-playlist-meta">
        <span className="gs-playlist-name">{name}</span>
        {desc && <span className="gs-playlist-desc">{desc}</span>}
        <span className="gs-playlist-foot">
          {typeof trackCount === 'number' ? `${trackCount} tracks` : 'Playlist'}
          {typeof isPublic === 'boolean' ? ` · ${isPublic ? 'Public' : 'Private'}` : ''}
        </span>
      </div>
    </button>
  );
}

Playlist.defaultProps = {
  trackCount: undefined,
  isPublic: undefined,
};

export default Playlist;
