export function OverviewSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm animate-pulse"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="h-3 w-20 bg-slate-200 rounded" />
            <div className="h-8 w-8 bg-slate-100 rounded-lg" />
          </div>
          <div className="h-7 w-16 bg-slate-200 rounded mb-2" />
          <div className="h-3 w-24 bg-slate-100 rounded" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ height = 'h-64' }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-6 shadow-sm animate-pulse ${height}`}>
      <div className="h-5 w-40 bg-slate-200 rounded mb-4" />
      <div className="h-4 w-3/4 bg-slate-100 rounded mb-3" />
      <div className="h-4 w-1/2 bg-slate-100 rounded mb-6" />
      <div className="h-32 w-full bg-slate-100 rounded-lg" />
    </div>
  );
}
