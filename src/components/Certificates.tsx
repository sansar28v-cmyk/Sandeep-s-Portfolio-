import React, { useEffect, useState } from "react";
import { Award, ExternalLink, Eye, FileText, FolderPlus, X } from "lucide-react";
import { CertificateGroup, CertificateItem, content } from "../data/content";
import { isPlaceholderToken, notifyPlaceholderClick } from "../utils/portraitFallback";
import { SplitHeading } from "./SplitHeading";
import { WireframeReveal } from "./WireframeReveal";

interface CertificatesProps {
  reducedMotion: boolean;
}

const CertificateGroupCard: React.FC<{
  group: CertificateGroup;
  emptyLabel: string;
  delay: number;
  reducedMotion: boolean;
  onView: (item: CertificateItem) => void;
}> = ({ group, emptyLabel, delay, reducedMotion, onView }) => {
  return (
    <WireframeReveal
      reducedMotion={reducedMotion}
      delay={delay}
      label="CERT_GROUP"
      className="h-full"
    >
      <div
        data-inspectable={`CERT_GROUP_${group.id.toUpperCase().replace(/-/g, "_")}`}
        data-build="card"
        className="flex h-full flex-col rounded-xl border border-[#262626] bg-[#141414] p-4 sm:p-6"
      >
        {/* Group heading + count badge */}
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#262626] pb-4 sm:mb-5 lg:min-h-[5.5rem]">
          <h3 className="font-display text-2xl uppercase tracking-tight text-[#f2efe6] sm:text-3xl">
            {group.heading}
          </h3>
          <span
            data-inspectable="CERT_COUNT_BADGE"
            className="accent-transition inline-flex h-7 min-w-[28px] shrink-0 items-center justify-center rounded-full bg-[var(--accent)] px-2.5 font-mono text-xs font-bold tabular-nums text-[#0a0a0a]"
          >
            {group.items.length}
          </span>
        </div>

        {group.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-[#2e2e2e] bg-[#0a0a0a]/60 px-5 py-12 text-center">
            <div className="accent-transition mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[var(--accent)]">
              <FolderPlus className="h-4 w-4" />
            </div>
            <p className="font-mono text-xs font-medium text-[#f2efe6] sm:text-sm">
              {emptyLabel}
            </p>
            <p className="mt-1.5 max-w-[230px] font-mono text-[10px] text-[#8a8a85]">
              Edit <code className="text-[#f2efe6]">src/data/content.ts</code> &amp; place files in{" "}
              <code className="text-[#f2efe6]">public/certificates/</code>
            </p>
          </div>
        ) : (
          <ul className="flex-1 space-y-3">
            {group.items.map((cert) => (
              <li
                key={cert.id}
                data-inspectable="CERT_ITEM"
                className="rounded-lg border border-[#262626] bg-[#0a0a0a] p-3.5 transition-colors hover:border-[var(--accent)] sm:p-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-start gap-2">
                      <Award className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <h4 className="break-words text-sm font-semibold leading-snug text-[#f2efe6] sm:text-base">
                        {cert.title}
                      </h4>
                    </div>
                    <p className="break-words text-xs leading-snug text-[#8a8a85] sm:text-sm">
                      {cert.issuer}
                    </p>
                    <p className="accent-transition font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                      {cert.date}
                    </p>
                    {cert.note && (
                      <p className="break-words text-xs leading-snug text-[#8a8a85]">
                        {cert.note}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isPlaceholderToken(cert.fileUrl)) {
                        notifyPlaceholderClick(cert.fileUrl);
                      } else {
                        onView(cert);
                      }
                    }}
                    aria-label={`View certificate: ${cert.title}`}
                    className="accent-transition inline-flex w-full sm:w-auto min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded bg-[var(--accent)] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0a0a0a] transition-transform hover:-translate-y-0.5"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </WireframeReveal>
  );
};

export const Certificates: React.FC<CertificatesProps> = ({ reducedMotion }) => {
  const { groups, emptyStateLabel } = content.certificatesSection;
  const [activeGroupId, setActiveGroupId] = useState<string>(groups[0]?.id ?? "");
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveCert(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeCert]);

  const isPdf = activeCert?.fileUrl.toLowerCase().endsWith(".pdf");

  return (
    <section
      id="certificates"
      data-build-section="certificates"
      className="relative border-b border-[#262626] py-16 md:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,64px)]">
        {/* Section header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:mb-16 md:flex-row md:items-end md:gap-6">
          <div className="space-y-3">
            <span
              data-inspectable="SECTION_TAG"
              className="accent-transition inline-block -rotate-1 rounded border border-[#262626] bg-[#141414] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]"
            >
              {content.certificatesSection.eyebrow}
            </span>
            <div data-build="heading">
              <SplitHeading
                lines={[content.certificatesSection.heading]}
                reducedMotion={reducedMotion}
                className="text-[2.65rem] min-[400px]:text-5xl text-[#f2efe6] sm:text-6xl md:text-7xl lg:text-8xl"
              />
            </div>
          </div>
          <p
            data-inspectable="CERTIFICATES_SUBLINE"
            className="max-w-md text-sm text-[#8a8a85] sm:text-base"
          >
            {content.certificatesSection.subline}
          </p>
        </div>

        {/* Phones: pick a category, see one group at a time */}
        <div
          role="tablist"
          aria-label="Certificate categories"
          className="mb-5 grid grid-cols-2 gap-2 md:hidden"
        >
          {groups.map((group) => {
            const active = group.id === activeGroupId;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveGroupId(group.id)}
                className={`accent-transition flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-mono text-[11px] font-semibold uppercase leading-tight tracking-[0.04em] ${
                  active
                    ? "border border-[var(--accent)] bg-[var(--accent)] text-[#0a0a0a]"
                    : "border border-[#262626] bg-[#141414] text-[#f2efe6]"
                }`}
              >
                <span>{group.heading}</span>
                <span
                  className={`tabular-nums ${
                    active ? "text-[#0a0a0a]/70" : "text-[var(--accent)]"
                  }`}
                >
                  {group.items.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tablet and up: every group, 2 then 3 per row */}
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group, idx) => (
            <div
              key={group.id}
              className={`h-full md:block ${
                group.id === activeGroupId ? "block" : "hidden"
              }`}
            >
              <CertificateGroupCard
                group={group}
                emptyLabel={emptyStateLabel}
                delay={(idx % 3) * 0.08}
                reducedMotion={reducedMotion}
                onView={setActiveCert}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Certificate image / PDF lightbox */}
      {activeCert && (
        <div
          data-no-inspect="true"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title}
          onClick={() => setActiveCert(null)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0a0a0a]/90 p-3 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#262626] bg-[#141414] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#262626] px-4 py-3 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <h3 className="break-words font-display text-lg uppercase leading-tight tracking-tight text-[#f2efe6] sm:text-2xl">
                  {activeCert.title}
                </h3>
                <p className="mt-1 break-words font-mono text-[11px] text-[#8a8a85] sm:text-xs">
                  {activeCert.issuer} · {activeCert.date}
                </p>
                {activeCert.note && (
                  <p className="mt-0.5 break-words text-xs text-[#8a8a85]">
                    {activeCert.note}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={activeCert.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open original file"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[#262626] bg-[#0a0a0a] px-3 font-mono text-xs text-[#f2efe6] hover:border-[var(--accent)]"
                >
                  {isPdf ? (
                    <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5 text-[var(--accent)]" />
                  )}
                  <span className="sm:hidden">Open</span>
                  <span className="hidden sm:inline">Open original</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  aria-label="Close certificate"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded border border-[#262626] bg-[#0a0a0a] text-[#f2efe6] hover:border-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex min-h-[200px] flex-1 items-center justify-center overflow-auto overscroll-contain bg-[#0a0a0a] p-2 sm:min-h-[320px] sm:p-4">
              {isPdf ? (
                <iframe
                  src={activeCert.fileUrl}
                  title={activeCert.title}
                  className="h-[70vh] w-full rounded border border-[#262626]"
                />
              ) : failedId === activeCert.id ? (
                <p className="max-w-sm p-6 text-center font-mono text-xs text-[#8a8a85]">
                  This certificate image could not be loaded. Check that{" "}
                  <code className="text-[#f2efe6]">public{activeCert.fileUrl}</code>{" "}
                  exists.
                </p>
              ) : (
                <img
                  key={activeCert.id}
                  src={activeCert.fileUrl}
                  alt={`${activeCert.title} certificate — ${activeCert.issuer}`}
                  onError={() => setFailedId(activeCert.id)}
                  className="max-h-[74vh] w-auto max-w-full rounded object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
