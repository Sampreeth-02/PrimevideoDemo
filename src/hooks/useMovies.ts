import { useEffect, useState } from 'react';
import { searchMovies } from '../services/api';
import type { MovieSummary } from '../services/api';

interface UseMoviesOptions {
    query: string;
    enabled?: boolean;
}

interface UseMoviesResult {
    movies: MovieSummary[];
    loading: boolean;
    error: string | null;
}

/**
 * Fetches movies from OMDb whenever `query` changes.
 * Includes a simple in-memory cache to avoid redundant requests.
 */

const cache = new Map<string, MovieSummary[]>();

export function useMovies({ query, enabled = true }: UseMoviesOptions): UseMoviesResult {
    const [movies, setMovies] = useState<MovieSummary[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled || !query.trim()) {
            setMovies([]);
            setLoading(false);
            setError(null);
            return;
        }

        if (cache.has(query)) {
            setMovies(cache.get(query)!);
            setError(null);
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(null);

        searchMovies(query)
            .then((data) => {
                if (cancelled) return;
                if (data.Response === 'False') {
                    setError(data.Error ?? 'No results found.');
                    setMovies([]);
                } else {
                    const results = data.Search ?? [];
                    cache.set(query, results);
                    setMovies(results);
                }
            })
            .catch(() => {
                if (!cancelled) setError('Failed to fetch movies. Please check your connection.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [query, enabled]);

    return { movies, loading, error };
}
