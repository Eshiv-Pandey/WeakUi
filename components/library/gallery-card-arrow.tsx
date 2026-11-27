import "../../styles/gallery-cards.css";

/** The second arrow enters as the first leaves the cropped action well. */
export function GalleryCardArrow() {
  return <span className="gallery-card-arrow" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <g>
        <path d="M3.5 12.5 12 4H5.5M12 4v6.5" />
        <path d="M3.5 12.5 12 4H5.5M12 4v6.5" transform="translate(-16 16)" />
      </g>
    </svg>
  </span>;
}
