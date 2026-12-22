import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';

export default function MyPostsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    if (!user?.uid) return;

    const myItemsQuery = query(
      collection(db, 'items'),
      where('ownerUid', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      myItemsQuery,
      (snapshot) => {
        const myItems = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() ?? 0;
            const bTime = b.createdAt?.toMillis?.() ?? 0;
            return bTime - aTime;
          });

        setItems(myItems);
        setLoading(false);
        setError('');
      },
      () => {
        setError('Could not load your posts');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  async function handleMarkReturned(itemId) {
    setBusyId(itemId);
    setError('');
    try {
      await updateDoc(doc(db, 'items', itemId), { status: 'returned' });
    } catch {
      setError('Could not update item status');
    } finally {
      setBusyId('');
    }
  }

  async function handleDelete(itemId) {
    setBusyId(itemId);
    setError('');
    try {
      await deleteDoc(doc(db, 'items', itemId));
      setConfirmDeleteId('');
    } catch {
      setError('Could not delete item');
    } finally {
      setBusyId('');
    }
  }

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white glow-text sm:text-4xl">
          My Posts
        </h1>
        <p className="text-sm text-neutral-400">
          Manage the lost and found items you have reported
        </p>
      </div>

      {error && (
        <div className="glow-border rounded-lg bg-white/5 px-4 py-3 text-sm text-neutral-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="glow-border flex items-center gap-4 rounded-xl bg-[#0b0b0b] p-5">
              <div className="skeleton-neon h-20 w-20 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="skeleton-neon h-4 w-28 rounded" />
                <div className="skeleton-neon h-5 w-1/2 rounded" />
                <div className="skeleton-neon h-4 w-1/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="glow-border rounded-xl bg-[#0b0b0b] p-10 text-center">
          <p className="text-sm text-neutral-400">You have not posted any items yet</p>
          <Link
            to="/report"
            className="btn-neon-solid mt-5 inline-block rounded-lg px-5 py-2.5 text-sm font-semibold"
          >
            Report an Item
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const isLost = item.type === 'lost';
            const isReturned = item.status === 'returned';
            const isBusy = busyId === item.id;
            const isConfirming = confirmDeleteId === item.id;

            return (
              <div
                key={item.id}
                className="card-neon flex flex-col gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-20 w-20 shrink-0 rounded-lg border border-white/10 object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#101010] text-xs text-neutral-500">
                      No photo
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                      <span className="inline-flex items-center gap-2 text-neutral-200">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isLost
                              ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]'
                              : 'bg-neutral-500'
                          }`}
                          aria-hidden="true"
                        />
                        {isLost ? 'Lost' : 'Found'}
                      </span>
                      <span className="inline-flex items-center gap-2 capitalize text-neutral-400">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isReturned ? 'bg-neutral-600' : 'bg-white'
                          }`}
                          aria-hidden="true"
                        />
                        {item.status}
                      </span>
                    </div>

                    <Link
                      to={`/items/${item.id}`}
                      className="block text-base font-semibold text-white transition-colors hover:text-neutral-300"
                    >
                      {item.title}
                    </Link>

                    <p className="text-xs tabular-nums text-neutral-400">
                      {item.category} · {item.location} · {item.date}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isReturned && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleMarkReturned(item.id)}
                      className="btn-neon rounded-lg px-3 py-2 text-xs font-medium"
                    >
                      Mark as returned
                    </button>
                  )}

                  {isConfirming ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(item.id)}
                        className="btn-neon-solid rounded-lg px-3 py-2 text-xs font-semibold"
                      >
                        {isBusy ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId('')}
                        className="btn-neon rounded-lg px-3 py-2 text-xs font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="btn-neon rounded-lg px-3 py-2 text-xs font-medium text-neutral-300"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
