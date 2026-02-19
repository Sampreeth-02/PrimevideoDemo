import type { MovieSummary } from '../services/api';

interface MovieCardProps {
    movie: MovieSummary;
    onClick: (movie: MovieSummary) => void;
}

/**
 * Individual movie card with Netflix-style hover effect.
 * Shows poster by default; reveals title, year, and type on hover.
 */
export function MovieCard({ movie, onClick }: MovieCardProps) {
    const hasPoster = movie.Poster && movie.Poster !== 'N/A';

    return (
        <article
            className="movie-card"
            onClick={() => onClick(movie)}
            title={movie.Title}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onClick(movie)}
            aria-label={`${movie.Title} (${movie.Year})`}
        >
            {hasPoster ? (
                <img
                    src={movie.Poster}
                    alt={movie.Title}
                    loading="lazy"
                    decoding="async"
                />
            ) : (
                <div className="no-poster">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                        <line x1="7" y1="2" x2="7" y2="22" />
                        <line x1="17" y1="2" x2="17" y2="22" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                        <line x1="2" y1="7" x2="7" y2="7" />
                        <line x1="2" y1="17" x2="7" y2="17" />
                        <line x1="17" y1="17" x2="22" y2="17" />
                        <line x1="17" y1="7" x2="22" y2="7" />
                    </svg>
                    <span>No Poster</span>
                </div>
            )}

            <div className="movie-card-overlay">
                <p className="movie-card-title">{movie.Title}</p>
                <p className="movie-card-meta">{movie.Year}</p>
                <span className="movie-card-type">{movie.Type}</span>
            </div>
        </article>
    );
}
