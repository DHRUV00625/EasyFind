import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import LocationPickerMap from '../components/LocationPickerMap';

export default function ItemDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messageError, setMessageError] = useState('');

  useEffect(() => {
    async function loadItem() {
      setLoading(true);
      setError('');
      try {
        const snapshot = await getDoc(doc(db, 'items', id));
        if (!snapshot.exists()) {
          setItem(null);
          return;
        }

        setItem({ id: snapshot.id, ...snapshot.data() });
      } catch {
        setError('Could not load item details');
      } finally {
        setLoading(false);
      }
    }

    loadItem();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="skeleton-neon h-5 w-28 rounded" />
        <div className="glow-border overflow-hidden rounded-xl bg-[#0b0b0b]">
          <div className="skeleton-neon h-64 w-full" />
          <div className="space-y-4 p-6">
            <div className="skeleton-neon h-8 w-2/3 rounded" />
            <div className="skeleton-neon h-16 w-full rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="glow-border rounded-lg bg-white/5 px-4 py-3 text-sm text-neutral-200">
          {error}
        </div>
        <Link to="/feed" className="text-sm font-medium text-neutral-300 hover:text-white">
          Back to Feed
        </Link>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="glow-border mx-auto max-w-3xl rounded-xl bg-[#0b0b0b] p-10 text-center">
        <p className="text-sm text-neutral-400">Item not found</p>
        <Link
          to="/feed"
          className="btn-neon mt-4 inline-block rounded-lg px-4 py-2 text-sm font-medium"
        >
          Back to Feed
        </Link>
      </div>
    );
  }

  const isLost = item.type === 'lost';
  const isOwner = user?.uid === item.ownerUid;
  const hasCoordinates =
    item.lat !== null &&
    item.lat !== undefined &&
    item.lng !== null &&
    item.lng !== undefined;

  async function handleSendMessage(event) {
    event.preventDefault();
    const trimmed = messageText.trim();
    if (!trimmed) return;
    if (trimmed.length > 500) {
      setMessageError('Message must be 500 characters or fewer');
      return;
    }

    setSendingMessage(true);
    setMessageError('');

    try {
      await addDoc(collection(db, 'messages'), {
        itemId: item.id,
        itemTitle: item.title,
        fromUid: user.uid,
        fromName: user.displayName || 'Student',
        toUid: item.ownerUid,
        text: trimmed,
        createdAt: serverTimestamp(),
      });
      navigate('/messages');
    } catch {
      setMessageError('Could not send message');
      setSendingMessage(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-8">
      <Link
        to="/feed"
        className="inline-block text-sm font-medium text-neutral-400 transition-colors hover:text-white"
      >
        &larr; Back to Feed
      </Link>

      <div className="glow-border overflow-hidden rounded-xl bg-[#0b0b0b]">
        {item.imageUrl && (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="max-h-80 w-full object-cover"
          />
        )}

        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-neutral-200">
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
            <span className="inline-flex items-center gap-2 text-xs font-medium capitalize text-neutral-400">
              <span
                className={`h-2 w-2 rounded-full ${
                  item.status === 'returned' ? 'bg-neutral-600' : 'bg-white'
                }`}
                aria-hidden="true"
              />
              {item.status}
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white glow-text">
              {item.title}
            </h1>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-300">
              {item.description}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-neutral-500">Category</dt>
              <dd className="mt-1 text-white">{item.category}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-500">Campus location</dt>
              <dd className="mt-1 text-white">{item.location}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-500">Date</dt>
              <dd className="mt-1 tabular-nums text-white">{item.date}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-neutral-500">Posted by</dt>
              <dd className="mt-1 text-white">{item.ownerName || 'Student'}</dd>
            </div>
            {item.contactPhone && (
              <div>
                <dt className="text-xs font-medium text-neutral-500">Phone</dt>
                <dd className="mt-1 tabular-nums text-white">{item.contactPhone}</dd>
              </div>
            )}
            {item.contactEmail && (
              <div>
                <dt className="text-xs font-medium text-neutral-500">Email</dt>
                <dd className="mt-1 text-white">{item.contactEmail}</dd>
              </div>
            )}
          </dl>

          {hasCoordinates && (
            <div className="space-y-3 border-t border-white/10 pt-5">
              <h2 className="text-sm font-medium text-neutral-300">Pinned location</h2>
              <LocationPickerMap lat={item.lat} lng={item.lng} readOnly />
            </div>
          )}

          {/* Contact poster box for other users */}
          {!isOwner && (
            <form
              onSubmit={handleSendMessage}
              className="space-y-3 border-t border-white/10 pt-5"
            >
              <h2 className="text-sm font-semibold text-white">Contact poster</h2>
              <textarea
                rows={3}
                maxLength={500}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Write a private message about this item"
                className="input-neon w-full rounded-lg px-3 py-2.5 text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs tabular-nums text-neutral-500">
                  {messageText.length}/500
                </span>
                <button
                  type="submit"
                  disabled={sendingMessage || !messageText.trim()}
                  className="btn-neon-solid rounded-lg px-4 py-2 text-sm font-semibold"
                >
                  {sendingMessage ? 'Sending...' : 'Send Message'}
                </button>
              </div>
              {messageError && (
                <p className="text-xs text-neutral-300">{messageError}</p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
