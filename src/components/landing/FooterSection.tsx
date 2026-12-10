import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Github, MapPin, Navigation } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { setRedirectAfterLogin } from '../../lib/bodyTypeMatching';
import {
  formatStudioHoursRange,
  isStudioOpenNow,
  SITE,
} from '../../lib/siteConfig';
import { BrandLogo } from '../ui/BrandLogo';

export { SITE };

export function FooterSection() {
  const { user, isAdmin } = useAuth();
  const primaryHref = user
    ? isAdmin
      ? '/admin'
      : '/app'
    : '/signup?redirect=%2Fapp%2Ftimetable';
  const primaryLabel = user ? 'Go to my dashboard' : 'Reserve a class';

  const openStatus = isStudioOpenNow(SITE.hours);
  const formattedHours = formatStudioHoursRange(SITE.hours);

  return (
    <footer className="py-24 sm:py-28">
      <div className="mx-auto max-w-[1200px] space-y-12 px-5 sm:px-8">
        {/* Location & Hours Dark Map Card */}
        <section
          aria-label="Studio location and hours"
          className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="grid lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 p-7 sm:p-10 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <p
                    className="text-xs font-medium uppercase tracking-[0.18em]"
                    style={{ color: 'var(--accent-ink)' }}
                  >
                    Visit the Studio
                  </p>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                      borderColor: openStatus.isOpen
                        ? 'rgba(74, 222, 128, 0.35)'
                        : 'var(--hairline)',
                      color: openStatus.isOpen ? '#4ade80' : 'var(--accent-ink)',
                      backgroundColor: openStatus.isOpen
                        ? 'rgba(74, 222, 128, 0.08)'
                        : 'var(--accent-soft)',
                    }}
                  >
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: openStatus.isOpen ? '#4ade80' : '#e07b5a',
                      }}
                      aria-hidden="true"
                    />
                    {openStatus.isOpen ? 'Open now' : openStatus.statusText}
                  </span>
                </div>

                <h2
                  className="font-editorial mt-2 font-normal"
                  style={{ fontSize: 'var(--text-h2)' }}
                >
                  {SITE.location.address}
                </h2>

                <div className="mt-5 space-y-2.5 text-sm" style={{ color: 'var(--muted)' }}>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Clock size={15} className="shrink-0" style={{ color: '#e07b5a' }} aria-hidden="true" />
                    <span className="tabular-nums whitespace-nowrap font-medium" style={{ color: 'var(--ink)' }}>
                      {formattedHours}
                    </span>
                    <span className="whitespace-nowrap text-xs">({SITE.hours.timezone})</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <MapPin size={15} className="shrink-0" style={{ color: '#e07b5a' }} aria-hidden="true" />
                    <span>{SITE.name} · City of Mati, Davao Oriental</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={SITE.location.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Get directions to SOLACE Movement Studio in Google Maps"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-medium transition-transform hover:scale-[1.02]"
                  style={{
                    backgroundColor: 'var(--accent-strong)',
                    color: 'var(--accent-on-strong)',
                  }}
                >
                  <Navigation size={14} strokeWidth={1.7} />
                  Get directions
                </a>
                <a
                  href={SITE.location.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open SOLACE Movement Studio location in Google Maps"
                  className="inline-flex min-h-[44px] items-center rounded-full border px-5 text-xs font-medium transition-colors hover:border-[#e07b5a] hover:text-[#e07b5a]"
                  style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  Open map view
                </a>
              </div>
            </div>

            {/* Dark-styled Studio Pin Map Preview (single studio coordinate view) */}
            <a
              href={SITE.location.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open City of Mati location pin in Google Maps"
              className="group relative flex min-h-[240px] items-center justify-center overflow-hidden border-t lg:col-span-6 lg:border-t-0 lg:border-l"
              style={{
                backgroundColor: '#141210',
                borderColor: 'var(--hairline)',
              }}
            >
              {/* Subtle topographic studio map grid */}
              <svg
                viewBox="0 0 600 320"
                className="h-full w-full opacity-75 transition-transform duration-500 group-hover:scale-[1.02]"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id="solace-map-grid"
                    width="40"
                    height="40"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="600" height="320" fill="url(#solace-map-grid)" />
                {/* Stylized road & bay contour lines */}
                <path
                  d="M0,210 Q180,170 330,155 T600,120"
                  fill="none"
                  stroke="rgba(224,123,90,0.22)"
                  strokeWidth="2"
                />
                <path
                  d="M190,0 Q235,140 300,160 T440,320"
                  fill="none"
                  stroke="rgba(255,255,255,0.10)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="300"
                  cy="155"
                  r="64"
                  fill="rgba(224,123,90,0.09)"
                  stroke="rgba(224,123,90,0.28)"
                  strokeWidth="1"
                />
                <circle
                  cx="300"
                  cy="155"
                  r="24"
                  fill="rgba(224,123,90,0.18)"
                />
              </svg>

              {/* Terracotta Location Pin Overlay */}
              <div className="pointer-events-none absolute flex flex-col items-center">
                <span
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full shadow-lg"
                  style={{
                    backgroundColor: '#e07b5a',
                    color: '#141311',
                    boxShadow: '0 0 0 8px rgba(224,123,90,0.22)',
                  }}
                >
                  <MapPin size={20} strokeWidth={2} />
                </span>
                <span
                  className="mt-2.5 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md"
                  style={{
                    backgroundColor: 'rgba(20, 18, 16, 0.85)',
                    borderColor: 'rgba(224, 123, 90, 0.35)',
                    color: '#f5efe8',
                  }}
                >
                  SOLACE · {SITE.location.lat.toFixed(4)}° N, {SITE.location.lng.toFixed(4)}° E
                </span>
              </div>
            </a>
          </div>
        </section>

        {/* Full-Width Closing CTA Band */}
        <div
          className="editorial-grain relative overflow-hidden rounded-[var(--radius-card)] border px-6 py-12 text-center sm:px-12 sm:py-16"
          style={{
            borderColor: 'rgba(224, 123, 90, 0.3)',
            background:
              'radial-gradient(circle at 50% 0%, rgba(224, 123, 90, 0.16) 0%, var(--surface-elevated) 72%)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <p
            className="text-xs font-medium uppercase tracking-[0.18em]"
            style={{ color: 'var(--accent-ink)' }}
          >
            Begin Today
          </p>
          <h2
            className="font-editorial mt-2 font-normal"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            Step onto the mat.
          </h2>
          <p
            className="mx-auto mt-3 max-w-lg text-sm leading-relaxed"
            style={{ color: 'var(--muted)' }}
          >
            Reserve your first session in seconds, track your monthly class
            cadence, and move with intention.
          </p>
          <div className="mt-7 flex justify-center">
            <Link
              to={primaryHref}
              onClick={() => {
                if (!user) setRedirectAfterLogin('/app/timetable');
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-8 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-on-strong)',
              }}
            >
              {primaryLabel}
              <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* Footer metadata */}
        <div
          className="border-t pt-8 text-xs"
          style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
        >
          <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center md:gap-6">
            {/* Left: Logo + Location link + Directions */}
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <BrandLogo size="sm" />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <a
                  href={SITE.location.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open SOLACE Movement Studio location in Google Maps"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-1 text-left transition-colors hover:text-[#e07b5a] hover:underline focus-visible:text-[#e07b5a] focus-visible:underline md:min-h-[32px]"
                >
                  <MapPin size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                  <span>{SITE.location.address}</span>
                </a>
                <a
                  href={SITE.location.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Get directions to SOLACE Movement Studio in Google Maps"
                  className="inline-flex min-h-[44px] items-center rounded-md px-1 opacity-80 transition-colors hover:text-[#e07b5a] hover:opacity-100 hover:underline focus-visible:text-[#e07b5a] focus-visible:underline md:min-h-[32px]"
                >
                  Get directions
                </a>
              </div>
            </div>

            {/* Right: Hours, Copyright & Dev Credit */}
            <div className="flex flex-col items-start gap-3 md:items-end md:gap-1.5">
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
                <span className="tabular-nums">{formattedHours}</span>
                <span>© {new Date().getFullYear()} {SITE.name}</span>
                <a
                  href={SITE.dev.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${SITE.dev.name} on GitHub`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-1 transition-colors hover:text-[#e07b5a] hover:underline focus-visible:text-[#e07b5a] focus-visible:underline md:min-h-[32px]"
                >
                  <Github size={16} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
                  <span>Developed by {SITE.dev.name}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
