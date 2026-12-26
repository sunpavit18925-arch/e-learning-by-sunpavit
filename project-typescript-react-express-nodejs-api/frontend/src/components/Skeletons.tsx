'use client';

function Bone({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800 ${className}`}
      aria-hidden="true"
    />
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col">
      <div className="relative w-full h-48 bg-slate-200 dark:bg-slate-800 animate-pulse" />
      <div className="p-5 flex-1 flex flex-col gap-3">
        <Bone className="h-3 w-28" />
        <Bone className="h-5 w-4/5" />
        <div className="space-y-2 flex-1">
          <Bone className="h-3.5 w-full" />
          <Bone className="h-3.5 w-5/6" />
        </div>
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <Bone className="h-10 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function CourseGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      role="status"
      aria-label="กำลังโหลดคอร์สเรียน..."
    >
      {Array.from({ length: count }).map((_, i) => (
        <CourseCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function CourseDetailSkeleton() {
  return (
    <main
      className="max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full flex-1"
      role="status"
      aria-label="กำลังโหลดข้อมูลคอร์ส..."
    >
      <div className="flex items-center gap-2 mb-6">
        <Bone className="h-4 w-16" />
        <Bone className="h-4 w-24" />
        <Bone className="h-4 w-40" />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-700 mb-8">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <Bone className="w-full md:w-72 h-44 rounded-2xl shrink-0" />
          <div className="flex-1 w-full space-y-4">
            <div className="flex gap-2">
              <Bone className="h-6 w-24 rounded-full" />
              <Bone className="h-6 w-20 rounded-full" />
            </div>
            <Bone className="h-8 w-3/4" />
            <div className="space-y-2">
              <Bone className="h-4 w-full" />
              <Bone className="h-4 w-5/6" />
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
              <Bone className="h-9 w-32" />
              <Bone className="h-11 w-40 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>

      <Bone className="h-7 w-44 mb-5" />
      <div className="space-y-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 space-y-4"
          >
            <div className="flex justify-between items-center gap-3">
              <Bone className="h-6 w-56" />
              <Bone className="h-8 w-36 rounded-xl" />
            </div>
            <Bone className="w-full aspect-video max-w-3xl mx-auto rounded-2xl" />
          </div>
        ))}
      </div>
    </main>
  );
}

export function ListRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="กำลังโหลดข้อมูล...">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4"
        >
          <div className="space-y-2 flex-1">
            <Bone className="h-5 w-2/5" />
            <Bone className="h-3.5 w-3/5" />
          </div>
          <Bone className="h-9 w-24 rounded-xl shrink-0" />
        </div>
      ))}
    </div>
  );
}
