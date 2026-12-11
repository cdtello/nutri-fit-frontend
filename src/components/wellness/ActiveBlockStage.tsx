import type { ReactNode } from "react";

export default function ActiveBlockStage({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-active-workout-stage={active || undefined}
      className={
        active
          ? "max-sm:fixed max-sm:inset-0 max-sm:z-[80] max-sm:h-[100dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:bg-[#070b14]"
          : "scroll-mt-20 sm:scroll-mt-24"
      }
    >
      {children}
    </div>
  );
}
