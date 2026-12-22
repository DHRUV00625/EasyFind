import { Link } from 'react-router-dom';

export default function ItemCard({ item }) {
  const isLost = item.type === 'lost';

  return (
    <Link
      to={`/items/${item.id}`}
      className="card-neon flex flex-col overflow-hidden rounded-xl"
    >
      {item.imageUrl ? (
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-44 w-full object-cover"
        />
      ) : (
        <div className="flex h-44 w-full items-center justify-center bg-[#101010] text-xs text-neutral-500">
          No photo
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2">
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
          <span className="text-xs tabular-nums text-neutral-500">{item.date}</span>
        </div>

        <h2 className="line-clamp-1 text-base font-semibold text-white">
          {item.title}
        </h2>

        <div className="mt-auto flex flex-wrap gap-2 pt-1 text-xs text-neutral-300">
          <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1">
            {item.category}
          </span>
          <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1">
            {item.location}
          </span>
        </div>
      </div>
    </Link>
  );
}
