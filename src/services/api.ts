import axios from 'axios';
import type { AxiosResponse } from 'axios';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface MovieSummary {
    imdbID: string;
    Title: string;
    Year: string;
    Poster: string;
    Type: string;
}

export interface SearchResponse {
    Search: MovieSummary[];
    totalResults: string;
    Response: string;
    Error?: string;
}

export interface MovieDetail {
    imdbID: string;
    Title: string;
    Year: string;
    Rated: string;
    Released: string;
    Runtime: string;
    Genre: string;
    Director: string;
    Writer: string;
    Actors: string;
    Plot: string;
    Poster: string;
    Ratings: { Source: string; Value: string }[];
    imdbRating: string;
    BoxOffice: string;
    Type: string;
    Response: string;
    Error?: string;
}

// ─── Axios Instance ───────────────────────────────────────────────────────────
const API_KEY = import.meta.env.VITE_OMDB_API_KEY as string;
const BASE_URL = import.meta.env.VITE_OMDB_BASE_URL as string;

const omdbClient = axios.create({
    baseURL: BASE_URL,
    params: { apikey: API_KEY },
});

// ─── Search movies by keyword ─────────────────────────────────────────────────
export async function searchMovies(query: string, page = 1): Promise<SearchResponse> {
    const res: AxiosResponse<SearchResponse> = await omdbClient.get('/', {
        params: { s: query, page },
    });
    return res.data;
}

// ─── Fetch full details by IMDb ID ────────────────────────────────────────────
export async function getMovieById(imdbID: string): Promise<MovieDetail> {
    const res: AxiosResponse<MovieDetail> = await omdbClient.get('/', {
        params: { i: imdbID, plot: 'full' },
    });
    return res.data;
}

// ─── Featured titles for the hero banner & default grid ───────────────────────
export const FEATURED_SEARCHES = [
    'Avengers',
    'Batman',
    'Inception',
    'Spider-Man',
    'Fast',
];
