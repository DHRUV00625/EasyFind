import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { CATEGORIES, LOCATIONS } from '../constants';
import { db } from '../lib/firebase';
import ItemCard from '../components/ItemCard';

export default function FeedPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'items'),
      (snapshot) => {
        const openItems = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }))
          .filter((item) => item.status === 'open')
          .sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() ?? 0;
            const bTime = b.createdAt?.toMillis?.() ?? 0;
            return bTime - aTime;
          });

        setItems(openItems);
        setLoading(false);
        setError('');
      },
      () => {
        setError('Could not load items');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const query = searchText.trim().toLowerCase();

  const filteredItems = items.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) return false;
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (locationFilter !== 'all' && item.location !== locationFilter) return false;

    if (query) {
      const inTitle = item.title?.toLowerCase().includes(query);
      const inDesc = item.description?.toLowerCase().includes(query);
      if (!inTitle && !inDesc) return false;
    }

    return true;
  });

  function clearFilters() {
    setTypeFilter('all');
    setCategoryFilter('all');
    setLocationFilter('all');
    setSearchText('');
  }

  const hasActiveFilters =
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    locationFilter !== 'all' ||
    searchText.trim() !== '';

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white glow-text sm:text-4xl">
          Campus Feed
        </h1>
        <p className="text-sm text-neutral-400">
          Open lost and found items at ABES Engineering College
        </p>
      </div>

      {/* Filters */}
      <div className="glow-border grid grid-cols-1 gap-3 rounded-xl bg-[#0b0b0b] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search"
          className="input-neon w-full rounded-lg px-3 py-2 text-sm"
        />

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input-neon w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">All types</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-neon w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="input-neon w-full rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">All locations</option>
          {LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="glow-border rounded-lg bg-white/5 px-4 py-3 text-sm text-neutral-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glow-border overflow-hidden rounded-xl bg-[#0b0b0b]">
              <div className="skeleton-neon h-44 w-full" />
              <div className="space-y-3 p-5">
                <div className="skeleton-neon h-4 w-24 rounded" />
                <div className="skeleton-neon h-5 w-3/4 rounded" />
                <div className="skeleton-neon h-6 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="glow-border rounded-xl bg-[#0b0b0b] p-10 text-center">
          <p className="text-sm text-neutral-400">
            {hasActiveFilters
              ? 'No open items match your filters'
              : 'No open items reported yet'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="btn-neon mt-4 rounded-lg px-4 py-2 text-xs font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
