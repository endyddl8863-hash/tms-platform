import type { NavIconName } from "@/lib/navigation";

type IconProps = {
  name: NavIconName;
  className?: string;
};

export function NavIcon({ name, className = "h-5 w-5" }: IconProps) {
  const props = {
    className,
    fill: "none",
    viewBox: "0 0 24 24",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "organization":
      return (
        <svg {...props}>
          <path d="M12 3.5v4.5" />
          <rect x="8.5" y="8" width="7" height="5" rx="1.2" />
          <path d="M12 13v3.5" />
          <rect x="3.5" y="16.5" width="6" height="4" rx="1" />
          <rect x="14.5" y="16.5" width="6" height="4" rx="1" />
          <path d="M6.5 16.5V15a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 17.5 15v1.5" />
        </svg>
      );
    case "mp":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="3.25" />
          <path d="M5.5 19.5c1.4-3.2 3.7-4.8 6.5-4.8s5.1 1.6 6.5 4.8" />
          <path d="M17.5 7.5 20 5.5" />
          <path d="M17.5 10.5 20 12" />
        </svg>
      );
    case "customers":
      return (
        <svg {...props}>
          <circle cx="9" cy="8" r="2.75" />
          <circle cx="16.5" cy="9" r="2.25" />
          <path d="M3.5 19c1.1-3 3.1-4.5 5.5-4.5s4.4 1.5 5.5 4.5" />
          <path d="M14 14.7c1.1-.7 2.4-1 3.8-1 1.8 0 3.3.8 4.2 2.3" />
        </svg>
      );
    case "ai-assistant":
      return (
        <svg {...props}>
          <rect x="5" y="6" width="14" height="11" rx="3" />
          <circle cx="9.5" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
          <path d="M9 15.2c.8.7 1.7 1 3 1s2.2-.3 3-1" />
          <path d="M12 3.5v2.5M8 19.5h8" />
        </svg>
      );
    case "ai-branch-manager":
      return (
        <svg {...props}>
          <path d="M4.5 19.5V8.5L12 4l7.5 4.5v11" />
          <path d="M9 19.5v-5h6v5" />
          <path d="M9.5 11h.01M12 11h.01M14.5 11h.01" />
        </svg>
      );
    case "recruiting":
      return (
        <svg {...props}>
          <circle cx="10" cy="8" r="3" />
          <path d="M3.8 19c1.2-3.1 3.3-4.7 6.2-4.7 1.2 0 2.3.3 3.2.8" />
          <circle cx="17.5" cy="14.5" r="3" />
          <path d="M17.5 13v3M16 14.5h3" />
        </svg>
      );
    case "education":
      return (
        <svg {...props}>
          <path d="M3.5 9.5 12 5l8.5 4.5L12 14 3.5 9.5Z" />
          <path d="M7.5 11.5V16c0 .8 2 2.5 4.5 2.5s4.5-1.7 4.5-2.5v-4.5" />
          <path d="M20.5 9.5V15" />
        </svg>
      );
    case "kpi":
      return (
        <svg {...props}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="M8 15v-3.5" />
          <path d="M12 15V9" />
          <path d="M16 15V7.5" />
          <path d="M8.5 8.5 12 6l4 2.5" />
        </svg>
      );
    case "settings":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3.5v2.2M12 18.3v2.2M4.9 6.4l1.6 1.6M17.5 16l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.9 17.6l1.6-1.6M17.5 8l1.6-1.6" />
        </svg>
      );
  }
}

export function MenuIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
    >
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
    >
      <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function BellIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.5 16.5h11l-1.2-1.5V10a4.3 4.3 0 1 0-8.6 0v5l-1.2 1.5Z"
      />
      <path strokeLinecap="round" d="M10 18.5a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function SearchIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
    >
      <circle cx="11" cy="11" r="6.5" />
      <path strokeLinecap="round" d="m16.5 16.5 3.5 3.5" />
    </svg>
  );
}
