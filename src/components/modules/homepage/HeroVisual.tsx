import { BarChart3, Home, List, Pencil, Plug, Share2 } from "lucide-react";

const gridDots = Array.from({ length: 28 * 17 }, (_, index) => {
  const x = 40 + (index % 28) * 52;
  const y = 90 + Math.floor(index / 28) * 48;
  const distance = Math.hypot(x - 1010, y - 600);
  const opacity = Math.max(0.04, 1 - distance / 760) * 0.85;
  const near = distance < 170;

  return {
    x,
    y,
    radius: near ? 3.6 : 2,
    color: near ? "var(--link)" : distance < 360 ? "var(--success)" : "#fff",
    opacity: opacity.toFixed(2),
  };
});

type Status = "Published" | "Failed" | "Partial" | "Retried";

function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`hero-status hero-status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

function PlatformBadge({
  platform,
  size = "regular",
}: {
  platform: "linkedin" | "facebook";
  size?: "regular" | "small";
}) {
  return (
    <span
      className={`hero-platform-badge hero-platform-${platform} hero-platform-${size}`}
    >
      {platform === "linkedin" ? "in" : "f"}
    </span>
  );
}

function Destination({
  platform,
  status,
}: {
  platform: "linkedin" | "facebook";
  status: Status;
}) {
  return (
    <span className="hero-destination">
      <PlatformBadge platform={platform} size="small" />
      <StatusPill status={status} />
    </span>
  );
}

const rows: {
  id: string;
  post: string;
  destinations: { platform: "linkedin" | "facebook"; status: Status }[];
  status: Status;
}[] = [
  {
    id: "#1042",
    post: "Spring update",
    destinations: [
      { platform: "linkedin", status: "Published" },
      { platform: "facebook", status: "Failed" },
    ],
    status: "Partial",
  },
  {
    id: "#1041",
    post: "Webinar reminder",
    destinations: [
      { platform: "linkedin", status: "Published" },
      { platform: "facebook", status: "Published" },
    ],
    status: "Published",
  },
  {
    id: "#1040",
    post: "Case study",
    destinations: [{ platform: "linkedin", status: "Published" }],
    status: "Published",
  },
  {
    id: "#1039",
    post: "Hiring post",
    destinations: [
      { platform: "linkedin", status: "Published" },
      { platform: "facebook", status: "Retried" },
    ],
    status: "Published",
  },
];

function DesktopWindow() {
  return (
    <div className="hero-desktop-window">
      <div className="hero-window-toolbar">
        <span />
        <span />
        <span />
        <div>content-automation.app</div>
      </div>
      <div className="hero-window-body">
        <aside className="hero-window-sidebar">
          <span>
            <Home aria-hidden="true" />
            Dashboard
          </span>
          <span>
            <Pencil aria-hidden="true" />
            New post
          </span>
          <span className="is-active">
            <List aria-hidden="true" />
            Executions
          </span>
          <span>
            <Plug aria-hidden="true" />
            Connections
          </span>
          <span>
            <BarChart3 aria-hidden="true" />
            Analytics
          </span>
        </aside>
        <div className="hero-window-main">
          <div className="hero-window-title">Executions</div>
          <div className="hero-execution-table">
            <div className="hero-table-head">
              <span>ID</span>
              <span>Post</span>
              <span>Destinations</span>
              <span>Status</span>
            </div>
            {rows.map((row) => (
              <div className="hero-table-row" key={row.id}>
                <span className="hero-table-id">{row.id}</span>
                <strong>{row.post}</strong>
                <span className="hero-table-destinations">
                  {row.destinations.map((destination) => (
                    <Destination
                      key={`${row.id}-${destination.platform}`}
                      platform={destination.platform}
                      status={destination.status}
                    />
                  ))}
                </span>
                <span>
                  <StatusPill status={row.status} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PhonePreview() {
  return (
    <div className="hero-phone">
      <div className="hero-phone-header">
        <strong>New post</strong>
        <Share2 aria-hidden="true" />
      </div>
      <div className="hero-phone-copy">
        Launching our spring update today — three new features, one place to
        publish them all.
      </div>
      <div className="hero-phone-platforms">
        <span>
          <PlatformBadge platform="linkedin" size="small" />
          LinkedIn
        </span>
        <span>
          <PlatformBadge platform="facebook" size="small" />
          Facebook
        </span>
      </div>
      <div className="hero-phone-publish">Publish</div>
      <div className="hero-phone-results">Results</div>
      <div className="hero-phone-result">
        <PlatformBadge platform="linkedin" />
        <strong>LinkedIn</strong>
        <StatusPill status="Published" />
      </div>
      <div className="hero-phone-result">
        <PlatformBadge platform="facebook" />
        <strong>Facebook Page</strong>
        <StatusPill status="Published" />
      </div>
    </div>
  );
}

function ResultChip({ platform }: { platform: "linkedin" | "facebook" }) {
  const name = platform === "linkedin" ? "LinkedIn" : "Facebook Page";
  return (
    <div className={`hero-result-chip hero-result-chip-${platform}`}>
      <PlatformBadge platform={platform} />
      <strong>{name}</strong>
      <StatusPill status="Published" />
    </div>
  );
}

export default function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="hero-visual-glow" />
      <div className="hero-visual-canvas">
        <svg
          aria-hidden="true"
          className="hero-dot-grid"
          viewBox="0 0 1440 900"
          fill="none"
        >
          {gridDots.map((dot) => (
            <circle
              key={`${dot.x}-${dot.y}`}
              cx={dot.x}
              cy={dot.y}
              r={dot.radius}
              fill={dot.color}
              opacity={dot.opacity}
            />
          ))}
          <circle
            cx="1010"
            cy="600"
            r="190"
            stroke="white"
            strokeOpacity="0.14"
          />
          <circle
            cx="1010"
            cy="600"
            r="330"
            stroke="white"
            strokeOpacity="0.09"
          />
        </svg>
        <svg
          aria-hidden="true"
          className="hero-connectors"
          viewBox="0 0 1440 900"
          fill="none"
        >
          <path
            d="M300 676 H470 V706 H960"
            stroke="var(--brand-linkedin)"
            strokeWidth="2"
          />
          <path
            d="M300 786 H470 V756 H960"
            stroke="var(--brand-facebook)"
            strokeWidth="2"
          />
          <circle
            cx="300"
            cy="676"
            r="10"
            fill="var(--brand-linkedin)"
            opacity="0.2"
          />
          <circle cx="300" cy="676" r="4.5" fill="var(--brand-linkedin)" />
          <circle
            cx="300"
            cy="786"
            r="10"
            fill="var(--brand-facebook)"
            opacity="0.2"
          />
          <circle cx="300" cy="786" r="4.5" fill="var(--brand-facebook)" />
        </svg>
        <DesktopWindow />
        <PhonePreview />
        <ResultChip platform="linkedin" />
        <ResultChip platform="facebook" />
      </div>
    </div>
  );
}
