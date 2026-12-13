import type { ButtonHTMLAttributes, ReactNode } from "react";

export type PremiumIconName =
  | "add"
  | "apple"
  | "balance"
  | "calendar"
  | "check"
  | "chart"
  | "dumbbell"
  | "flame"
  | "play"
  | "refresh"
  | "save"
  | "search"
  | "sparkles"
  | "trophy"
  | "user"
  | "warning";

export function PremiumIcon({
  name,
  className = "size-4",
}: {
  name: PremiumIconName;
  className?: string;
}) {
  const paths: Record<PremiumIconName, ReactNode> = {
    add: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    apple: <><path d="M12 7c-3-3-8-1-8 4 0 5 4 9 8 9s8-4 8-9c0-5-5-7-8-4Z" /><path d="M12 7c0-2 1-4 4-4" /></>,
    balance: <><path d="M12 4v16" /><path d="M5 7h14" /><path d="m5 7-3 6h6L5 7Z" /><path d="m19 7-3 6h6l-3-6Z" /><path d="M8 20h8" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chart: <><path d="M4 19V5" /><path d="M4 19h16" /><path d="m7 15 4-4 3 2 5-6" /></>,
    dumbbell: <><path d="M6 9v6M18 9v6M3 10v4M21 10v4M6 12h12" /></>,
    flame: <path d="M13 3c1 4-2 5-2 8 0 1.5 1 2.5 2.5 2.5 2.3 0 3.5-2.2 2.5-4.5 3 2 4 4.2 4 6.5A8 8 0 0 1 4 15c0-4 2.5-7.5 7-11-.2 2.2.5 3.8 2 5" />,
    play: <path d="m9 6 9 6-9 6Z" />,
    refresh: <><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M6.1 9a7 7 0 0 1 11.5-2L20 12" /><path d="m4 12 2.4 5a7 7 0 0 0 11.5-2" /></>,
    save: <><path d="M5 4h12l2 2v14H5Z" /><path d="M8 4v6h8V4" /><path d="M8 20v-6h8v6" /></>,
    search: <><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></>,
    sparkles: <><path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z" /><path d="m19 14 .7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14Z" /><path d="m5 13 .7 2.3L8 16l-2.3.7L5 19l-.7-2.3L2 16l2.3-.7L5 13Z" /></>,
    trophy: <><path d="M8 4h8v4c0 4-1.8 6-4 6s-4-2-4-6Z" /><path d="M8 6H5v2c0 2 1 3 3 3M16 6h3v2c0 2-1 3-3 3M12 14v4M8 21h8M9 18h6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21c0-5 2.5-8 7-8s7 3 7 8" /></>,
    warning: <><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

export function PremiumCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`premium-card ${className}`}>{children}</div>;
}

type PremiumButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: PremiumIconName;
  variant?: "primary" | "success" | "secondary" | "danger" | "ghost";
};

export function PremiumButton({
  children,
  className = "",
  icon,
  variant = "primary",
  ...props
}: PremiumButtonProps) {
  return (
    <button
      className={`premium-button premium-button--${variant} ${className}`}
      {...props}
    >
      {icon ? <PremiumIcon name={icon} /> : null}
      <span>{children}</span>
    </button>
  );
}

export function PremiumBadge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  className?: string;
}) {
  return (
    <span className={`premium-badge premium-badge--${tone} ${className}`}>
      {children}
    </span>
  );
}

export function PremiumNotice({
  children,
  tone = "info",
  className = "",
}: {
  children: ReactNode;
  tone?: "info" | "success" | "warning" | "danger";
  className?: string;
}) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`premium-notice premium-notice--${tone} ${className}`}
    >
      {children}
    </div>
  );
}
