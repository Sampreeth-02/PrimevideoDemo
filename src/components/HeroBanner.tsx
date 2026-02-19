import { useEffect, useState } from 'react';
import { getMovieById } from '../services/api';
import type { MovieDetail, MovieSummary } from '../services/api';
import { useAuth } from '../context/AuthContext';

const HERO_IDS = [
    'tt4154796', // Avengers: Endgame
    'tt1375666', // Inception
    'tt0468569', // The Dark Knight
    'tt0816692', // Interstellar
    'tt6751668', // Parasite
];

interface HeroBannerProps {
    onMoreInfo: (imdbID: string) => void;
}

/**
 * Rotating hero banner that cycles through featured films.
 * Shows a backdrop image, title, and plot snippet.
 */
export function HeroBanner({ onMoreInfo }: HeroBannerProps) {
    const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useAuth();
    const [movie, setMovie] = useState<MovieDetail | null>(null);
    const [currentIndex, setCurrentIndex] = useState(
        () => Math.floor(Math.random() * HERO_IDS.length)
    );

    const isAdded = movie ? isInWatchlist(movie.imdbID) : false;

    const toggleWatchlist = () => {
        if (!movie) return;
        if (isAdded) {
            removeFromWatchlist(movie.imdbID);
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

    useEffect(() => {
        let cancelled = false;
        getMovieById(HERO_IDS[currentIndex]).then((data) => {
            if (!cancelled && data.Response !== 'False') setMovie(data);
        }).catch(() => { });
        return () => { cancelled = true; };
    }, [currentIndex]);

    // Auto-cycle every 12 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentIndex((i) => (i + 1) % HERO_IDS.length);
        }, 12000);
        return () => clearInterval(timer);
    }, []);

    const hasPoster = movie?.Poster && movie.Poster !== 'N/A';

    return (
        <div className="hero">
            {hasPoster && (
                <img
                    className="hero-image fade-in"
                    key={movie?.imdbID}
                    src={movie?.Poster}
                    alt={movie?.Title}
                />
            )}
            {!hasPoster && (
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
                }} />
            )}
            <div className="hero-overlay" />

            <div className="hero-content slide-up" key={movie?.imdbID}>
                {movie?.Genre && <span className="hero-badge">{movie.Genre.split(',')[0]}</span>}
                <h1 className="hero-title">{movie?.Title ?? 'Loading...'}</h1>
                {movie?.Plot && movie.Plot !== 'N/A' && (
                    <p className="hero-plot">{movie.Plot}</p>
                )}
                <div>
                    <button
                        className="hero-btn hero-btn-primary"
                        onClick={() => movie && onMoreInfo(movie.imdbID)}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                        Play
                    </button>
                    <button
                        className="hero-btn hero-btn-secondary"
                        onClick={() => movie && onMoreInfo(movie.imdbID)}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        More Info
                    </button>
                    <button
                        className="hero-btn hero-btn-secondary"
                        onClick={toggleWatchlist}
                    >
                        {isAdded ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                        )}
                        {isAdded ? 'In My List' : 'My List'}
                    </button>
                </div>

                {/* Dot indicators */}
                <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
                    {HERO_IDS.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentIndex(i)}
                            style={{
                                width: i === currentIndex ? 24 : 8,
                                height: 8,
                                borderRadius: 4,
                                border: 'none',
                                background: i === currentIndex ? '#e50914' : 'rgba(255,255,255,0.4)',
                                cursor: 'pointer',
                                transition: 'all 0.3s',
                                padding: 0,
                            }}
                            aria-label={`Go to featured movie ${i + 1}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
