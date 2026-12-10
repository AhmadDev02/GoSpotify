export default function FooterPage() {
  return (
    <footer className="gs-footer">
      <div className="gs-footer-inner">
        <span>GoSpotify: Built with the Spotify Web API (PKCE OAuth)</span>
        <div className="gs-footer-links">
          <a
            href="https://developer.spotify.com/documentation/web-api"
            target="_blank"
            rel="noopener noreferrer"
          >
            Spotify Web API Docs
          </a>
          <a
            href="https://github.com/AhmadDev02/GoSpotify"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub Repository
          </a>
        </div>
      </div>
    </footer>
  );
}
