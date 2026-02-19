import { useState, useCallback } from 'react';
import { Navbar } from '../components/Navbar';
import { HeroBanner } from '../components/HeroBanner';
import { MovieCard } from '../components/MovieCard';
import { MovieModal } from '../components/MovieModal';
import { SkeletonGrid } from '../components/SkeletonGrid';
import { useDebounce } from '../hooks/useDebounce';
import { useMovies } from '../hooks/useMovies';
import { useAuth } from '../context/AuthContext';
import type { MovieSummary } from '../services/api';

const DEFAULT_QUERY = 'Avengers';

const CATEGORIES = [
    { label: 'Action & Adventure', query: 'action' },
    { label: 'Thriller', query: 'thriller' },
    { label: 'Sci-Fi', query: 'space' },
    { label: 'Animation', query: 'animation' },
];

/**
 * Main browse page shown to authenticated users.
 * - Hero banner at the top
 * - Debounced search bar
 * - Categorised or search-result movie grid
 * - Movie detail modal on card click
 */
export function BrowsePage() {
    const { watchlist } = useAuth();
    const [searchInput, setSearchInput] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const debouncedSearch = useDebounce(searchInput, 450);
    const isSearching = debouncedSearch.trim().length > 0;

    // Search results
    const { movies: searchResults, loading: searchLoading, error: searchError } =
        useMovies({ query: debouncedSearch, enabled: isSearching });

    // Default featured content
    const { movies: featuredMovies, loading: featuredLoading } =
        useMovies({ query: DEFAULT_QUERY, enabled: !isSearching });

    const handleCardClick = useCallback((movie: MovieSummary) => {
        setSelectedId(movie.imdbID);
    }, []);

    const handleModalClose = useCallback(() => setSelectedId(null), []);

    return (
        <>
            <Navbar />

            <main style={{ background: 'var(--netflix-dark)', minHeight: '100vh', paddingBottom: 60 }}>
                {/* Hero */}
                {!isSearching && (
                    <HeroBanner onMoreInfo={(id) => setSelectedId(id)} />
                )}

                {/* Search bar */}
                <section style={{
                    paddingTop: isSearching ? 100 : 32,
                    paddingBottom: 24,
                }}>
                    <div className="search-container">
                        <div className="search-input-wrapper">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input
                                id="movie-search"
                                type="search"
                                className="search-input"
                                placeholder="Search movies, series, episodes…"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                autoComplete="off"
                                aria-label="Search movies"
                            />
                            {searchInput && (
                                <button
                                    onClick={() => setSearchInput('')}
                                    style={{ background: 'none', border: 'none', color: '#b3b3b3', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                    aria-label="Clear search"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* ── Search Results ── */}
                    {isSearching && (
                        <div className="fade-in">
                            <h2 className="section-title">
                                {searchLoading ? 'Searching…' : `Results for "${debouncedSearch}"`}
                            </h2>
                            {searchLoading && <SkeletonGrid count={10} />}
                            {!searchLoading && searchError && (
                                <div className="search-container">
                                    <div className="error-state">
                                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                            <circle cx="12" cy="12" r="10" />
                                            <line x1="12" y1="8" x2="12" y2="12" />
                                            <line x1="12" y1="16" x2="12.01" y2="16" />
                                        </svg>
                                        <p style={{ fontSize: '1.1rem', marginBottom: 8 }}>{searchError}</p>
                                        <p style={{ fontSize: '0.85rem' }}>Try different keywords.</p>
                                    </div>
                                </div>
                            )}
                            {!searchLoading && !searchError && (
                                <div className="movies-grid">
                                    {searchResults.map((m) => (
                                        <MovieCard key={m.imdbID} movie={m} onClick={handleCardClick} />
                                    ))}
                                    {searchResults.length === 0 && (
                                        <div className="empty-state">
                                            <p>No results found. Try another search.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Default Browse (no search) ── */}
                    {!isSearching && (
                        <>
                            {/* Watchlist */}
                            {watchlist.length > 0 && (
                                <section style={{ marginBottom: 40 }}>
                                    <h2 className="section-title">My List</h2>
                                    <div className="movies-grid">
                                        {watchlist.map((m: MovieSummary) => (
                                            <MovieCard key={m.imdbID} movie={m} onClick={handleCardClick} />
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Featured / Trending */}
                            <section style={{ marginBottom: 40 }}>
                                <h2 className="section-title">Trending Now</h2>
                                {featuredLoading ? <SkeletonGrid count={10} /> : (
                                    <div className="movies-grid">
                                        {featuredMovies.map((m) => (
                                            <MovieCard key={m.imdbID} movie={m} onClick={handleCardClick} />
                                        ))}
                                    </div>
                                )}
                            </section>

                            {/* Category rows */}
                            {CATEGORIES.map((cat) => (
                                <CategoryRow
                                    key={cat.query}
                                    label={cat.label}
                                    query={cat.query}
                                    onCardClick={handleCardClick}
                                />
                            ))}
                        </>
                    )}
                </section>
            </main>

            {/* Movie detail modal */}
            {selectedId && (
                <MovieModal imdbID={selectedId} onClose={handleModalClose} />
            )}
        </>
    );
}

// ─── Category Row sub-component ───────────────────────────────────────────────
interface CategoryRowProps {
    label: string;
    query: string;
    onCardClick: (movie: MovieSummary) => void;
}

function CategoryRow({ label, query, onCardClick }: CategoryRowProps) {
    const { movies, loading } = useMovies({ query });
    return (
        <section style={{ marginBottom: 40 }}>
            <h2 className="section-title">{label}</h2>
            {loading ? <SkeletonGrid count={8} /> : (
                <div className="movies-grid">
                    {movies.map((m) => (
                        <MovieCard key={m.imdbID} movie={m} onClick={onCardClick} />
                    ))}
                </div>
            )}
        </section>
    );
}
