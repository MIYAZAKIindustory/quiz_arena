"use client";

interface DisplayMonitorFrameProps {
  children: React.ReactNode;
  className?: string;
}

/** メインモニター想定の 16:9 プレビュー枠 */
export function DisplayMonitorFrame({
  children,
  className = "",
}: DisplayMonitorFrameProps) {
  return (
    <div className={`flex flex-col p-3 ${className}`}>
      <div className="relative mx-auto w-full max-w-full">
        <div className="aspect-video w-full overflow-hidden rounded-lg border-2 border-slate-600 bg-[var(--main-bg,#f1f5f9)] shadow-inner">
          <div className="flex h-full w-full flex-col overflow-auto p-2 md:p-3">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
