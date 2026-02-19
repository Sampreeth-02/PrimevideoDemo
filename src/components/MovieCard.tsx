import type { MovieSummary } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface MovieCardProps {
    movie: MovieSummary;
    onClick: (movie: MovieSummary) => void;
}

/**
 * Individual movie card with Netflix-style hover effect.
 * Shows poster by default; reveals title, year, and type on hover.
 */
export function MovieCard({ movie, onClick }: MovieCardProps) {
    const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useAuth();
    const hasPoster = movie.Poster && movie.Poster !== 'N/A';
    const isAdded = isInWatchlist(movie.imdbID);

    const handleToggleWatchlist = (e: React.MouseEvent | React.KeyboardEvent) => {
        e.stopPropagation();
        if (isAdded) {
            removeFromWatchlist(movie.imdbID);
        } else {
            addToWatchlist(movie);
        }
    };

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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'auto' }}>
                    <button
                        onClick={handleToggleWatchlist}
                        onKeyDown={(e) => e.key === 'Enter' && handleToggleWatchlist(e)}
                        style={{
                            background: 'rgba(0,0,0,0.5)',
                            border: '1px solid rgba(255,255,255,0.4)',
                            borderRadius: '50%',
                            width: 32,
                            height: 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                        title={isAdded ? 'Remove from List' : 'Add to List'}
                    >
                        {isAdded ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                        )}
                    </button>
                </div>
                <p className="movie-card-title">{movie.Title}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <p className="movie-card-meta">{movie.Year}</p>
                    <span className="movie-card-type">{movie.Type}</span>
                </div>
            </div>
        </article>
    );
}
