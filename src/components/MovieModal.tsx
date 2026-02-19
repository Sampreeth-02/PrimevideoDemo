import { useState, useEffect, useCallback } from 'react';
import { getMovieById } from '../services/api';
import type { MovieDetail, MovieSummary } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface MovieModalProps {
    imdbID: string;
    onClose: () => void;
}

/**
 * Full-screen modal with detailed movie info fetched from OMDb.
 * Closes on overlay click or Escape key.
 */
export function MovieModal({ imdbID, onClose }: MovieModalProps) {
    const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useAuth();
    const [movie, setMovie] = useState<MovieDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const isAdded = isInWatchlist(imdbID);

    const toggleWatchlist = () => {
        if (!movie) return;
        if (isAdded) {
            removeFromWatchlist(imdbID);
        } else {
            const summary: MovieSummary = {
                imdbID: movie.imdbID,
                Title: movie.Title,
                Year: movie.Year,
                Poster: movie.Poster,
                Type: movie.Type,
            };
            addToWatchlist(summary);
        }
    };

    // Close on Escape key
    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); },
        [onClose]
    );
    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [handleKeyDown]);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);

        getMovieById(imdbID)
            .then((data) => {
                if (cancelled) return;
                if (data.Response === 'False') setError(data.Error ?? 'Movie not found.');
                else setMovie(data);
            })
            .catch(() => {
                if (!cancelled) setError('Failed to load movie details.');
            })
            .finally(() => { if (!cancelled) setLoading(false); });

        return () => { cancelled = true; };
    }, [imdbID]);

    const hasPoster = movie?.Poster && movie.Poster !== 'N/A';

    return (
        <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                {/* Close Button */}
                <button className="modal-close" onClick={onClose} aria-label="Close">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>

                {/* Loading state */}
                {loading && (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                        <div className="spinner" />
                    </div>
                )}

                {/* Error state */}
                {!loading && error && (
                    <div style={{ padding: 40, textAlign: 'center', color: '#b3b3b3' }}>
                        <p>{error}</p>
                    </div>
                )}

                {/* Movie content */}
                {!loading && movie && (
                    <>
                        {/* Hero image */}
                        <div className="modal-hero">
                            {hasPoster ? (
                                <img src={movie.Poster} alt={movie.Title} />
                            ) : (
                                <div style={{ width: '100%', height: '100%', background: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: '1.1rem' }}>
                                    No Poster Available
                                </div>
                            )}
                            <div className="modal-hero-overlay" />
                        </div>

                        {/* Body */}
                        <div className="modal-body slide-up">
                            <h2 className="modal-title">{movie.Title}</h2>

                            {/* Badges row */}
                            <div className="modal-meta">
                                <span className="modal-badge modal-badge-year">{movie.Year}</span>
                                {movie.Rated !== 'N/A' && (
                                    <span className="modal-badge modal-badge-rating">{movie.Rated}</span>
                                )}
                                {movie.Runtime !== 'N/A' && (
                                    <span className="modal-badge modal-badge-runtime">{movie.Runtime}</span>
                                )}
                                {movie.imdbRating !== 'N/A' && (
                                    <span style={{ color: '#f5c518', fontWeight: 700, fontSize: '0.9rem' }}>
                                        ★ {movie.imdbRating}
                                    </span>
                                )}

                                <button
                                    onClick={toggleWatchlist}
                                    className={`hero-btn ${isAdded ? 'hero-btn-secondary' : 'hero-btn-primary'}`}
                                    style={{ padding: '6px 16px', fontSize: '0.85rem', marginLeft: 'auto' }}
                                >
                                    {isAdded ? (
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: 6 }}>
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                    ) : (
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: 6 }}>
                                            <line x1="12" y1="5" x2="12" y2="19" />
                                            <line x1="5" y1="12" x2="19" y2="12" />
                                        </svg>
                                    )}
                                    {isAdded ? 'In My List' : 'Add to My List'}
                                </button>
                            </div>

                            {/* Plot */}
                            {movie.Plot !== 'N/A' && (
                                <p className="modal-plot">{movie.Plot}</p>
                            )}

                            {/* Detail grid */}
                            <div className="modal-detail-grid">
                                {movie.Genre !== 'N/A' && (
                                    <div>
                                        <p className="modal-detail-label">Genre</p>
                                        <p className="modal-detail-value">{movie.Genre}</p>
                                    </div>
                                )}
                                {movie.Director !== 'N/A' && (
                                    <div>
                                        <p className="modal-detail-label">Director</p>
                                        <p className="modal-detail-value">{movie.Director}</p>
                                    </div>
                                )}
                                {movie.Actors !== 'N/A' && (
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <p className="modal-detail-label">Cast</p>
                                        <p className="modal-detail-value">{movie.Actors}</p>
                                    </div>
                                )}
                                {movie.BoxOffice && movie.BoxOffice !== 'N/A' && (
                                    <div>
                                        <p className="modal-detail-label">Box Office</p>
                                        <p className="modal-detail-value">{movie.BoxOffice}</p>
                                    </div>
                                )}
                                {movie.Released !== 'N/A' && (
                                    <div>
                                        <p className="modal-detail-label">Released</p>
                                        <p className="modal-detail-value">{movie.Released}</p>
                                    </div>
                                )}
                            </div>

                            {/* Ratings */}
                            {movie.Ratings && movie.Ratings.length > 0 && (
                                <div className="modal-ratings">
                                    <p className="modal-detail-label" style={{ marginBottom: 8 }}>Ratings</p>
                                    {movie.Ratings.map((r) => (
                                        <div className="rating-item" key={r.Source}>
                                            <span className="rating-source">{r.Source}</span>
                                            <span className="rating-value">{r.Value}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
