"use client";

import { useEffect, useMemo, useState, useRef } from "react";

const THEMES = {
  desert: {
    brand: "Sahara",
    tone: "Warm, minimal, expansive.",
    headline: "Built for heat, scale, and clarity.",
    subcopy:
      "When the environment signals desert, we shift to sun-washed neutrals and calm hierarchy.",
    badge: "Desert",
    palette: {
      bg1: "#0f1115",
      bg2: "#2a2016",
      glow: "#f4c96d",
      accent: "#f0b161",
      ink: "#f6f1e9",
      panel: "#151419",
    },
  },
  alpine: {
    brand: "Aurum",
    tone: "Crisp, quiet, focused.",
    headline: "Clean signal. Cold air. Clear story.",
    subcopy:
      "Alpine environments get brighter clarity with soft frost textures and sharp contrast.",
    badge: "Alpine",
    palette: {
      bg1: "#0b1118",
      bg2: "#132638",
      glow: "#b7d7ff",
      accent: "#78a9ff",
      ink: "#f2f7ff",
      panel: "#101a26",
    },
  },
  coastal: {
    brand: "Tide",
    tone: "Airy, fluid, modern.",
    headline: "A coastal glow, tuned to the tide.",
    subcopy:
      "We open the layout and lift color temperature for ocean-forward locations.",
    badge: "Coastal",
    palette: {
      bg1: "#0b1216",
      bg2: "#0e2f3a",
      glow: "#7ee6ff",
      accent: "#5fe3c4",
      ink: "#e9f9ff",
      panel: "#0f1d24",
    },
  },
  metro: {
    brand: "Grid",
    tone: "Precise, polished, fast.",
    headline: "Urban sharpness with local intelligence.",
    subcopy:
      "Dense metros call for bold type, tight rhythm, and electric accents.",
    badge: "Metro",
    palette: {
      bg1: "#0b0c10",
      bg2: "#1c1f2a",
      glow: "#c1b6ff",
      accent: "#9f8cff",
      ink: "#f4f3ff",
      panel: "#12131b",
    },
  },
  global: {
    brand: "Signal",
    tone: "Neutral base for any region.",
    headline: "Local intelligence, global brand presence.",
    subcopy:
      "We adapt the hero instantly using location signals while keeping your core identity intact.",
    badge: "Global",
    palette: {
      bg1: "#0b0e12",
      bg2: "#191f2a",
      glow: "#f5d56b",
      accent: "#8bb8ff",
      ink: "#f2f6ff",
      panel: "#12141c",
    },
  },
};

const EUROPE_CODES = new Set([
  "AL","AD","AT","BE","BA","BG","CH","CY","CZ","DE","DK","EE","ES","FI","FR",
  "GB","GR","HR","HU","IE","IS","IT","LI","LT","LU","LV","MC","MD","ME","MK",
  "MT","NL","NO","PL","PT","RO","RS","RU","SE","SI","SK","SM","TR","UA","VA",
]);

const ASIA_CODES = new Set([
  "AE","BD","CN","HK","ID","IN","JP","KR","LK","MY","PH","PK","SG","TH","TW","VN",
]);

const OCEANIA_CODES = new Set(["AU", "NZ", "FJ", "PG", "WS"]);

const DESERT_CODES = new Set([
  "SA","AE","QA","KW","OM","BH","JO","EG","DZ","LY","MA","TN","IQ",
]);
const ALPINE_CODES = new Set(["CH", "AT", "IS", "NO", "SE", "FI", "CA"]);
const COASTAL_CODES = new Set(["AU", "NZ", "PT", "ES", "GR", "IT", "HR"]);
const METRO_CODES = new Set(["US", "GB", "JP", "KR", "DE", "FR", "NL", "SG"]);

const DEFAULT_LOCATION = {
  city: "Unknown",
  region: "",
  country: "",
  countryCode: "",
  lat: null,
  lon: null,
  source: "",
};

const formatLocation = (location) => {
  const parts = [location.city, location.region, location.country].filter(Boolean);
  if (!parts.length && location.lat && location.lon) {
    return `Lat ${location.lat.toFixed(3)} / Lon ${location.lon.toFixed(3)}`;
  }
  return parts.join(", ");
};

const getThemeKey = (countryCode) => {
  if (!countryCode) return "global";
  if (DESERT_CODES.has(countryCode)) return "desert";
  if (ALPINE_CODES.has(countryCode)) return "alpine";
  if (COASTAL_CODES.has(countryCode)) return "coastal";
  if (METRO_CODES.has(countryCode)) return "metro";
  if (EUROPE_CODES.has(countryCode)) return "metro";
  if (ASIA_CODES.has(countryCode)) return "metro";
  if (OCEANIA_CODES.has(countryCode)) return "coastal";
  return "global";
};

const getEnvironmentLabel = ({ countryCode, lat }) => {
  if (!countryCode && lat == null) return "Unknown environment";
  if (DESERT_CODES.has(countryCode)) return "Desert climate";
  if (ALPINE_CODES.has(countryCode)) return "Alpine climate";
  if (COASTAL_CODES.has(countryCode)) return "Coastal climate";
  if (METRO_CODES.has(countryCode)) return "Metro density";
  if (lat != null) {
    return lat > 0 ? "Northern hemisphere" : "Southern hemisphere";
  }
  return "Global environment";
};

const formatFormula = (countryCode, label) => {
  if (!countryCode) return "IF location is unknown THEN use global brand";
  return `IF location is ${label} (${countryCode}) THEN swap hero formula`;
};

async function reverseGeocode(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`;
  const res = await fetch(url, { headers: { "Accept-Language": "en" } });
  if (!res.ok) throw new Error("Reverse geocode failed");
  const data = await res.json();
  const address = data.address || {};
  return {
    city: address.city || address.town || address.village || address.hamlet || "",
    region: address.state || address.region || "",
    country: address.country || "",
    countryCode: (address.country_code || "").toUpperCase(),
  };
}

async function ipLookup() {
  const res = await fetch("https://ipapi.co/json/");
  if (!res.ok) throw new Error("IP lookup failed");
  const data = await res.json();
  return {
    city: data.city || "",
    region: data.region || "",
    country: data.country_name || "",
    countryCode: data.country_code || "",
    lat: data.latitude || null,
    lon: data.longitude || null,
    source: "IP lookup",
  };
}

const SECTIONS = [
  { id: "hero", label: "Hero" },
  { id: "environments", label: "Environments" },
  { id: "footer", label: "Footer" },
];

export default function Page() {
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("hero");

  const themeKey = useMemo(
    () => getThemeKey(location.countryCode),
    [location.countryCode]
  );

  const theme = THEMES[themeKey];
  const environmentLabel = getEnvironmentLabel(location);
  const formula = formatFormula(location.countryCode, environmentLabel);

  const themeVars = {
    "--bg-1": theme.palette.bg1,
    "--bg-2": theme.palette.bg2,
    "--glow": theme.palette.glow,
    "--accent": theme.palette.accent,
    "--ink": theme.palette.ink,
    "--panel": theme.palette.panel,
  };

  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) return;
    import("@n8n/chat").then(({ createChat }) => {
      chatRef.current = createChat({
        webhookUrl:
          "https://n8n.bookedbycold.com/webhook/81e1418c-dd41-4157-932d-6f0967c422db/chat",
        mode: "window",
        showWelcomeScreen: false,
        loadPreviousSession: false,
        initialMessages: ["Hi! How can I help you today?"],
        i18n: {
          en: {
            title: "Chat with us",
            subtitle: "Ask me anything about your location or our services.",
            footer: "",
            getStarted: "Start Chat",
            inputPlaceholder: "Type your message...",
            closeButtonTooltip: "Close chat",
          },
        },
      });
    });
  }, []);

  const detectLocation = () => {
    setStatus("locating");
    setError("");

    if (!navigator.geolocation) {
      setStatus("fallback");
      ipLookup()
        .then((data) => setLocation({ ...DEFAULT_LOCATION, ...data }))
        .catch(() => setError("Unable to detect location."))
        .finally(() => setStatus("ready"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const reverse = await reverseGeocode(latitude, longitude);
          setLocation({
            ...DEFAULT_LOCATION,
            ...reverse,
            lat: latitude,
            lon: longitude,
            source: "GPS",
          });
          setStatus("ready");
        } catch {
          try {
            const fallback = await ipLookup();
            setLocation({ ...DEFAULT_LOCATION, ...fallback });
          } catch {
            setError("Unable to detect location.");
          } finally {
            setStatus("ready");
          }
        }
      },
      async () => {
        try {
          const fallback = await ipLookup();
          setLocation({ ...DEFAULT_LOCATION, ...fallback });
        } catch {
          setError("Location permission denied and IP lookup failed.");
        } finally {
          setStatus("ready");
        }
      },
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    detectLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const els = SECTIONS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    els.forEach((el) => obs.observe(el));

    const handleScroll = () => {
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 60;
      if (atBottom) setActiveSection("footer");
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className={`page theme-${themeKey}`} style={themeVars}>
      <div className="atmosphere" />

      <div className="layout">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            {SECTIONS.map(({ id, label }) => (
              <button
                key={id}
                className={`nav-item ${activeSection === id ? "nav-item--active" : ""}`}
                onClick={() => scrollTo(id)}
              >
                <span className="nav-dot" />
                <span className="nav-label">{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="main-content">
          <section id="hero" className="hero-section">
            <header className="hero">
              <div className="hero-copy">
                <div className="eyebrow">
                  <span className="brand">{theme.brand}</span>
                  <span className="divider" />
                  <span className="status">
                    {status === "locating" ? "Locating you..." : theme.badge}
                  </span>
                </div>
                <h1>{theme.headline}</h1>
                <p className="subcopy">{theme.subcopy}</p>
                <div className="pill-row">
                  <span className="pill">{environmentLabel}</span>
                  <span className="pill">{formatLocation(location) || "Unknown"}</span>
                  <span className="pill">{location.source || "Signal"}</span>
                </div>
                <div className="cta-row">
                  <button className="primary" onClick={detectLocation}>
                    Refresh location
                  </button>
                  <button className="ghost">View regional story</button>
                </div>
              </div>
              <div className="hero-visual">
                <div className="orb" />
                <div className="glass">
                  <p className="formula">{formula}</p>
                  <div className="swap-grid">
                    <div>
                      <span>Brand mode</span>
                      <strong>{theme.brand}</strong>
                    </div>
                    <div>
                      <span>Accent</span>
                      <strong>{theme.palette.accent}</strong>
                    </div>
                    <div>
                      <span>Layout shift</span>
                      <strong>Hero density +14%</strong>
                    </div>
                    <div>
                      <span>Copy tone</span>
                      <strong>Localized</strong>
                    </div>
                  </div>
                  {error ? <p className="error">{error}</p> : null}
                </div>
              </div>
            </header>
          </section>

          <section id="environments" className="environments">
            <div className="env-header">
              <p className="eyebrow">
                <span className="brand">Environments</span>
                <span className="divider" />
                <span className="status">Five modes</span>
              </p>
              <h2>One brand. Five formulas.</h2>
              <p className="subcopy">
                Location signals instantly trigger formula swaps across five distinct
                environment modes — each tuned to its own palette, copy, and density.
              </p>
            </div>
            <div className="env-grid">
              {Object.entries(THEMES).map(([key, t]) => (
                <div
                  key={key}
                  className={`env-card ${key === themeKey ? "env-card--active" : ""}`}
                  style={{
                    "--card-glow": t.palette.glow,
                    "--card-accent": t.palette.accent,
                    "--card-bg": t.palette.bg2,
                  }}
                >
                  <div className="env-orb" />
                  <span className="env-badge">{t.badge}</span>
                  <h3>{t.brand}</h3>
                  <p>{t.tone}</p>
                  {key === themeKey && <span className="env-active-tag">Active</span>}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <footer id="footer" className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="brand">{theme.brand}</span>
            <p>Location intelligence, brand precision.</p>
          </div>
          <nav className="footer-links">
            <a href="#">About</a>
            <a href="#">Contact</a>
            <a href="#">Privacy</a>
          </nav>
          <p className="footer-copy">
            © {new Date().getFullYear()} Adaptive Signal. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
