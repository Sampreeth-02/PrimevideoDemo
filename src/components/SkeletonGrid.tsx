/**
 * Grid of skeleton placeholder cards shown while movies are loading.
 */
export function SkeletonGrid({ count = 10 }: { count?: number }) {
    return (
        <div className="movies-grid">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="skeleton skeleton-card" />
            ))}
        </div>
    );
}
