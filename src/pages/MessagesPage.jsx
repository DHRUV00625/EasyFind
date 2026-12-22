import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';

export default function MessagesPage() {
  const { user } = useAuth();
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loadingIncoming, setLoadingIncoming] = useState(true);
  const [loadingOutgoing, setLoadingOutgoing] = useState(true);
  const [error, setError] = useState('');

  const [replyTexts, setReplyTexts] = useState({});
  const [sendingKey, setSendingKey] = useState('');

  useEffect(() => {
    if (!user?.uid) return;

    const toMeQuery = query(
      collection(db, 'messages'),
      where('toUid', '==', user.uid)
    );
    const fromMeQuery = query(
      collection(db, 'messages'),
      where('fromUid', '==', user.uid)
    );

    const unsubIncoming = onSnapshot(
      toMeQuery,
      (snapshot) => {
        setIncoming(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoadingIncoming(false);
        setError('');
      },
      () => {
        setError('Could not load messages');
        setLoadingIncoming(false);
      }
    );

    const unsubOutgoing = onSnapshot(
      fromMeQuery,
      (snapshot) => {
        setOutgoing(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoadingOutgoing(false);
        setError('');
      },
      () => {
        setError('Could not load messages');
        setLoadingOutgoing(false);
      }
    );

    return () => {
      unsubIncoming();
      unsubOutgoing();
    };
  }, [user?.uid]);

  // Merge incoming and outgoing, deduplicate by id, and sort chronologically
  const allMap = new Map();
  for (const msg of [...incoming, ...outgoing]) {
    allMap.set(msg.id, msg);
  }
  const allMessages = [...allMap.values()].sort((a, b) => {
    const aTime = a.createdAt?.toMillis?.() ?? 0;
    const bTime = b.createdAt?.toMillis?.() ?? 0;
    return aTime - bTime;
  });

  // Group by item + other user
  const threadMap = new Map();
  for (const msg of allMessages) {
    const otherUid = msg.fromUid === user?.uid ? msg.toUid : msg.fromUid;
    const key = `${msg.itemId}__${otherUid}`;

    if (!threadMap.has(key)) {
      threadMap.set(key, {
        key,
        itemId: msg.itemId,
        itemTitle: msg.itemTitle || 'Item',
        otherUid,
        otherName: msg.fromUid !== user?.uid ? msg.fromName : 'Poster',
        messages: [],
      });
    }

    const thread = threadMap.get(key);
    if (msg.fromUid !== user?.uid && msg.fromName) {
      thread.otherName = msg.fromName;
    }
    thread.messages.push(msg);
  }

  // Sort threads by newest message first
  const threads = [...threadMap.values()].sort((a, b) => {
    const aLast = a.messages[a.messages.length - 1]?.createdAt?.toMillis?.() ?? 0;
    const bLast = b.messages[b.messages.length - 1]?.createdAt?.toMillis?.() ?? 0;
    return bLast - aLast;
  });

  async function handleReply(event, thread) {
    event.preventDefault();
    const text = (replyTexts[thread.key] || '').trim();
    if (!text || text.length > 500) return;

    setSendingKey(thread.key);
    setError('');

    try {
      await addDoc(collection(db, 'messages'), {
        itemId: thread.itemId,
        itemTitle: thread.itemTitle,
        fromUid: user.uid,
        fromName: user.displayName || 'Student',
        toUid: thread.otherUid,
        text,
        createdAt: serverTimestamp(),
      });
      setReplyTexts((prev) => ({ ...prev, [thread.key]: '' }));
    } catch {
      setError('Could not send reply');
    } finally {
      setSendingKey('');
    }
  }

  const loading = loadingIncoming || loadingOutgoing;

  return (
    <section className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white glow-text sm:text-4xl">
          Messages
        </h1>
        <p className="text-sm text-neutral-400">
          Private conversations about lost and found items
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
            <div key={n} className="glow-border space-y-4 rounded-xl bg-[#0b0b0b] p-6">
              <div className="skeleton-neon h-5 w-48 rounded" />
              <div className="skeleton-neon h-12 w-3/4 rounded-lg" />
              <div className="skeleton-neon h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : threads.length === 0 ? (
        <div className="glow-border rounded-xl bg-[#0b0b0b] p-10 text-center text-sm text-neutral-400">
          No messages yet. Open an item on the Feed to contact its poster
        </div>
      ) : (
        <div className="space-y-5">
          {threads.map((thread) => {
            const replyValue = replyTexts[thread.key] || '';
            const isSending = sendingKey === thread.key;

            return (
              <div
                key={thread.key}
                className="glow-border rounded-xl bg-[#0b0b0b] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <Link
                      to={`/items/${thread.itemId}`}
                      className="text-base font-semibold text-white glow-text hover:underline"
                    >
                      {thread.itemTitle}
                    </Link>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      With {thread.otherName}
                    </p>
                  </div>
                </div>

                <div className="my-5 space-y-3">
                  {thread.messages.map((msg) => {
                    const isMine = msg.fromUid === user?.uid;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isMine ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm ${
                            isMine
                              ? 'bg-white text-[#050505] shadow-[0_0_14px_rgba(255,255,255,0.2)]'
                              : 'border border-white/15 bg-white/5 text-neutral-200'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                        </div>
                        <span className="mt-1 text-xs text-neutral-500">
                          {isMine ? 'You' : msg.fromName || 'Student'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={(e) => handleReply(e, thread)}
                  className="flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row"
                >
                  <input
                    type="text"
                    maxLength={500}
                    value={replyValue}
                    onChange={(e) =>
                      setReplyTexts((prev) => ({
                        ...prev,
                        [thread.key]: e.target.value,
                      }))
                    }
                    placeholder="Write a reply"
                    className="input-neon flex-1 rounded-lg px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !replyValue.trim()}
                    className="btn-neon-solid rounded-lg px-4 py-2 text-sm font-semibold"
                  >
                    {isSending ? 'Sending...' : 'Reply'}
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
