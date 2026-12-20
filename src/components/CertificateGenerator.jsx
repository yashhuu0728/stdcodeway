import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Code2,
  Download,
  Lock,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function makeCertificateId(langId, name) {
  const base = `${langId}-${name || 'student'}-2026`.toUpperCase();
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = (hash * 31 + base.charCodeAt(i)) >>> 0;
  }
  const code = hash.toString(36).toUpperCase().slice(0, 6).padStart(6, '0');
  return `SCW-${langId.slice(0, 2).toUpperCase()}-${code}`;
}

function buildCertificateSvg({ recipientName, languageName, lessonCount, dateLabel, certId }) {
  const safeName = escapeXml(recipientName || 'Your Name');
  const safeLang = escapeXml(languageName);
  const safeDate = escapeXml(dateLabel);
  const safeId = escapeXml(certId);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1100" viewBox="0 0 1600 1100">
  <defs>
    <linearGradient id="accent" x1="0" y1="0" x2="1600" y2="1100" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2563EB" />
      <stop offset="50%" stop-color="#7C3AED" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>
    <linearGradient id="softBg" x1="0" y1="0" x2="1600" y2="1100" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F8FAFC" />
      <stop offset="50%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#F0FDF4" />
    </linearGradient>
  </defs>
  <rect width="1600" height="1100" fill="url(#softBg)" />
  <rect x="44" y="44" width="1512" height="1012" rx="36" fill="#FFFFFF" stroke="url(#accent)" stroke-width="10" />
  <rect x="70" y="70" width="1460" height="960" rx="24" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="10 8" />

  <!-- Top Brand Emblem -->
  <rect x="748" y="130" width="104" height="104" rx="28" fill="url(#accent)" />
  <path d="M786 164L766 182L786 200" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" />
  <path d="M814 164L834 182L814 200" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" />
  <path d="M806 156L794 208" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" />

  <text x="800" y="286" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="34" font-weight="800" fill="#0F172A">stdcodeway</text>
  <text x="800" y="346" text-anchor="middle" font-family="Inter, sans-serif" font-size="22" font-weight="700" letter-spacing="6" fill="#2563EB">CERTIFICATE OF COMPLETION</text>

  <text x="800" y="428" text-anchor="middle" font-family="Inter, sans-serif" font-size="26" fill="#64748B">This certifies that</text>
  <text x="800" y="520" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="72" font-weight="800" fill="#0F172A">${safeName}</text>
  <line x1="420" y1="556" x2="1180" y2="556" stroke="url(#accent)" stroke-width="4" stroke-linecap="round" />

  <text x="800" y="632" text-anchor="middle" font-family="Inter, sans-serif" font-size="27" fill="#475569">has successfully completed all ${lessonCount} interactive lessons in the</text>
  <text x="800" y="706" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="48" font-weight="800" fill="#7C3AED">${safeLang} Programming Track</text>
  <text x="800" y="766" text-anchor="middle" font-family="Inter, sans-serif" font-size="23" fill="#64748B">Demonstrating dedication, curiosity, and hands-on coding mastery.</text>

  <!-- Bottom Row -->
  <text x="290" y="906" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="24" font-weight="700" fill="#0F172A">${safeDate}</text>
  <line x1="160" y1="924" x2="420" y2="924" stroke="#94A3B8" stroke-width="2" />
  <text x="290" y="958" text-anchor="middle" font-family="Inter, sans-serif" font-size="18" fill="#64748B">DATE ISSUED</text>

  <circle cx="800" cy="912" r="56" fill="#ECFDF5" stroke="#10B981" stroke-width="4" />
  <path d="M776 912L793 929L826 894" stroke="#059669" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" />

  <text x="1310" y="906" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="24" font-weight="700" fill="#0F172A">${safeId}</text>
  <line x1="1180" y1="924" x2="1440" y2="924" stroke="#94A3B8" stroke-width="2" />
  <text x="1310" y="958" text-anchor="middle" font-family="Inter, sans-serif" font-size="18" fill="#64748B">CERTIFICATE ID</text>
</svg>`;
}

const ISSUED_DATE_LABEL = new Date().toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export default function CertificateGenerator({
  completedLessons,
  studentName,
  onNameChange,
}) {
  const trackStatuses = useMemo(
    () =>
      LANGUAGES.map((lang) => {
        const doneCount = lang.lessons.filter((l) => completedLessons.includes(l.id)).length;
        return {
          lang,
          doneCount,
          total: lang.lessons.length,
          pct: Math.round((doneCount / lang.lessons.length) * 100),
          unlocked: doneCount === lang.lessons.length,
        };
      }),
    [completedLessons]
  );

  const unlockedTracks = trackStatuses.filter((t) => t.unlocked);
  const [selectedLangId, setSelectedLangId] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const activeTrack =
    unlockedTracks.find((t) => t.lang.id === selectedLangId) || unlockedTracks[0] || null;

  const closestTrack = useMemo(() => {
    return [...trackStatuses].sort((a, b) => b.pct - a.pct)[0];
  }, [trackStatuses]);

  const certId = activeTrack ? makeCertificateId(activeTrack.lang.id, studentName) : '';
  const displayName = studentName.trim() || 'Your Name Here';

  const handleDownload = async () => {
    if (!activeTrack) return;
    setDownloading(true);
    const svgString = buildCertificateSvg({
      recipientName: studentName.trim() || 'stdcodeway Student',
      languageName: activeTrack.lang.name,
      lessonCount: activeTrack.total,
      dateLabel: ISSUED_DATE_LABEL,
      certId,
    });

    const filenameBase = `stdcodeway-${activeTrack.lang.id}-certificate`;

    try {
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });

      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1100;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, 1600, 1100);
      URL.revokeObjectURL(url);

      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${filenameBase}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      // Fallback: download crisp SVG directly
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      const a = document.createElement('a');
      a.href = svgUrl;
      a.download = `${filenameBase}.svg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(svgUrl);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      id="certificate-generator"
      aria-label="Certificate Generator"
      className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
            <Award className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Completion Certificates
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Finish 100% of any single language track to unlock a personalized, downloadable certificate.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            unlockedTracks.length > 0
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {unlockedTracks.length > 0 ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5" />
              {unlockedTracks.length} {unlockedTracks.length === 1 ? 'Certificate' : 'Certificates'} Unlocked
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" />
              Locked
            </>
          )}
        </span>
      </div>

      {/* Track Unlock Status Pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        {trackStatuses.map(({ lang, doneCount, total, unlocked }) => {
          const isSelected = activeTrack?.lang.id === lang.id;
          if (unlocked) {
            return (
              <button
                key={lang.id}
                id={`cert-track-${lang.id}`}
                type="button"
                onClick={() => setSelectedLangId(lang.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm dark:border-blue-500 dark:bg-blue-500'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {lang.name} (100%)
              </button>
            );
          }
          return (
            <Link
              key={lang.id}
              to={`/courses?lang=${lang.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
            >
              <Lock className="h-3 w-3 opacity-60" />
              {lang.name} ({doneCount}/{total})
            </Link>
          );
        })}
      </div>

      {/* Locked State */}
      {!activeTrack ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200/80 text-slate-500 dark:bg-slate-700 dark:text-slate-300">
            <Lock className="h-6 w-6" />
          </div>
          <h4 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            Finish One Language Track to Unlock
          </h4>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Your closest track is{' '}
            <strong className="text-slate-900 dark:text-white">{closestTrack.lang.name}</strong> at{' '}
            <strong className="text-blue-600 dark:text-blue-400">
              {closestTrack.doneCount}/{closestTrack.total} lessons ({closestTrack.pct}%)
            </strong>
            . Complete the remaining {closestTrack.total - closestTrack.doneCount}{' '}
            {closestTrack.total - closestTrack.doneCount === 1 ? 'lesson' : 'lessons'} to generate
            your certificate!
          </p>
          <Link
            to={`/courses?lang=${closestTrack.lang.id}`}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-blue-700"
          >
            <span>Continue {closestTrack.lang.name}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Student Name Input + Actions */}
          <div className="flex flex-col gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-end dark:bg-slate-800/50">
            <div className="flex-1">
              <label
                htmlFor="certificate-name-input"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Your Full Name on Certificate
              </label>
              <input
                id="certificate-name-input"
                type="text"
                value={studentName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                maxLength={48}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                id="download-certificate-btn"
                type="button"
                disabled={downloading}
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-blue-700 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>{downloading ? 'Preparing…' : 'Download PNG'}</span>
              </button>
              <button
                id="print-certificate-btn"
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition-all hover:-translate-y-0.5 hover:border-purple-400 hover:text-purple-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-purple-400/60"
              >
                <Printer className="h-4 w-4" />
                <span>Print</span>
              </button>
            </div>
          </div>

          {/* Live Styled Printable Certificate Preview */}
          <div
            id="printable-certificate"
            className="relative overflow-hidden rounded-3xl border-[6px] border-transparent bg-white p-6 text-center text-slate-900 shadow-xl sm:p-10"
            style={{
              backgroundImage:
                'linear-gradient(#ffffff, #ffffff), linear-gradient(135deg, #2563EB, #7C3AED 50%, #10B981)',
              backgroundOrigin: 'border-box',
              backgroundClip: 'padding-box, border-box',
            }}
          >
            <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 sm:px-10 sm:py-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-violet-600 to-emerald-500 text-white shadow-md">
                <Code2 className="h-6 w-6" />
              </div>
              <p className="mt-3 font-display text-lg font-extrabold tracking-tight text-slate-900">
                std<span className="text-blue-600">code</span>way
              </p>

              <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.28em] text-blue-600 sm:text-xs">
                Certificate of Completion
              </p>

              <p className="mt-5 text-sm text-slate-500">This certifies that</p>
              <p className="mt-2 break-words font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
                {displayName}
              </p>
              <div className="mx-auto mt-3 h-1 w-48 rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-500 sm:w-64" />

              <p className="mt-5 text-sm text-slate-600 sm:text-base">
                has successfully completed all <strong>{activeTrack.total}</strong> interactive
                lessons in the
              </p>
              <p className="mt-2 font-display text-2xl font-extrabold text-purple-600 sm:text-3xl">
                {activeTrack.lang.name} Programming Track
              </p>

              <div className="mt-8 grid grid-cols-1 items-center gap-6 border-t border-slate-200 pt-6 sm:grid-cols-3">
                <div>
                  <p className="font-display text-sm font-bold text-slate-900">{ISSUED_DATE_LABEL}</p>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Date Issued
                  </p>
                </div>

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-emerald-500 bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>

                <div>
                  <p className="font-mono text-sm font-bold text-slate-900">{certId}</p>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Certificate ID
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
