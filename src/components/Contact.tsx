import React from "react";
import { ArrowUpRight, FileDown, Mail, MousePointer } from "lucide-react";
import { content } from "../data/content";
import { isPlaceholderToken, notifyPlaceholderClick } from "../utils/portraitFallback";
import { SplitHeading } from "./SplitHeading";
import { WireframeReveal } from "./WireframeReveal";

interface ContactProps {
  reducedMotion: boolean;
  cursorCount: number;
  inspectedCount: number;
}

export const Contact: React.FC<ContactProps> = ({
  reducedMotion,
  cursorCount,
  inspectedCount,
}) => {
  const emailIsPlaceholder = isPlaceholderToken(content.links.email);
  const emailHref = emailIsPlaceholder
    ? "#email-placeholder"
    : content.links.email.startsWith("mailto:")
      ? content.links.email
      : `mailto:${content.links.email}`;

  const handleAction = (
    e: React.MouseEvent<HTMLAnchorElement>,
    rawValue: string
  ) => {
    if (isPlaceholderToken(rawValue)) {
      e.preventDefault();
      notifyPlaceholderClick(rawValue);
    }
  };

  return (
    <section
      aria-label="Contact"
      data-build-section="contact"
      className="relative flex min-h-[100svh] items-center bg-architectural-grid py-16 md:py-28"
    >
      <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,4vw,64px)]">
        <WireframeReveal
          reducedMotion={reducedMotion}
          delay={0.06}
          label="CONTACT_CTA"
        >
          <div className="rounded-2xl border border-[#262626] bg-[#141414]/95 p-5 sm:p-10 md:p-14 space-y-6 sm:space-y-8">
            <div className="space-y-3.5 sm:space-y-4">
              <span
                data-inspectable="SECTION_TAG"
                className="inline-block -rotate-1 rounded bg-[var(--accent)] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0a0a0a] accent-transition"
              >
                {content.contactSection.eyebrow}
              </span>

              <div data-build="heading">
                <SplitHeading
                  lines={[content.contactSection.heading]}
                  reducedMotion={reducedMotion}
                  className="text-[2.65rem] min-[400px]:text-5xl sm:text-7xl md:text-8xl lg:text-[7.2rem] text-[#f2efe6]"
                />
              </div>

              <p
                data-inspectable="CONTACT_SUBTEXT"
                className="max-w-2xl text-sm sm:text-lg md:text-xl text-[#8a8a85] leading-relaxed"
              >
                {content.contactSection.subtext}
              </p>

              {!emailIsPlaceholder && (
                <p className="font-mono text-xs sm:text-sm text-[#f2efe6]">
                  <a
                    href={emailHref}
                    className="inline-flex items-center gap-2 text-[var(--accent)] underline-offset-4 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span>{content.links.email}</span>
                  </a>
                </p>
              )}
            </div>

            {/* Action Buttons: full-width stack on tiny phones, 2x2 on mobile, centered/inline row on sm+ */}
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 sm:gap-3.5 pt-1 sm:pt-2">
              <a
                href={emailHref}
                onClick={(e) => handleAction(e, content.links.email)}
                data-inspectable="CONTACT_EMAIL_BTN"
                data-build="button"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-3.5 sm:px-6 py-3 sm:py-3.5 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#0a0a0a] accent-transition transition-transform duration-200 hover:-translate-y-1 hover:-rotate-1"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>{content.contactSection.emailButtonLabel}</span>
              </a>

              <a
                href={
                  isPlaceholderToken(content.links.linkedin)
                    ? "#linkedin-placeholder"
                    : content.links.linkedin
                }
                target={
                  isPlaceholderToken(content.links.linkedin)
                    ? undefined
                    : "_blank"
                }
                rel={
                  isPlaceholderToken(content.links.linkedin)
                    ? undefined
                    : "noopener noreferrer"
                }
                onClick={(e) => handleAction(e, content.links.linkedin)}
                data-inspectable="CONTACT_LINKEDIN_BTN"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#262626] bg-[#0a0a0a] px-3.5 sm:px-6 py-3 sm:py-3.5 font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#f2efe6] transition-all duration-200 hover:-translate-y-1 hover:rotate-1 hover:border-[var(--accent)]"
              >
                <span>{content.contactSection.linkedinButtonLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              </a>

              <a
                href={
                  isPlaceholderToken(content.links.github)
                    ? "#github-placeholder"
                    : content.links.github
                }
                target={
                  isPlaceholderToken(content.links.github)
                    ? undefined
                    : "_blank"
                }
                rel={
                  isPlaceholderToken(content.links.github)
                    ? undefined
                    : "noopener noreferrer"
                }
                onClick={(e) => handleAction(e, content.links.github)}
                data-inspectable="CONTACT_GITHUB_BTN"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#262626] bg-[#0a0a0a] px-3.5 sm:px-6 py-3 sm:py-3.5 font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#f2efe6] transition-all duration-200 hover:-translate-y-1 hover:-rotate-1 hover:border-[var(--accent)]"
              >
                <span>{content.contactSection.githubButtonLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              </a>

              <a
                href={
                  isPlaceholderToken(content.links.resume)
                    ? "#resume-placeholder"
                    : content.links.resume
                }
                download={
                  isPlaceholderToken(content.links.resume)
                    ? undefined
                    : "Sandeep_V_Resume.pdf"
                }
                onClick={(e) => handleAction(e, content.links.resume)}
                data-inspectable="CONTACT_RESUME_BTN"
                data-build="button"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#262626] bg-[#0a0a0a] px-3.5 sm:px-5 py-3 sm:py-3.5 font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#8a8a85] hover:text-[#f2efe6] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--accent)]"
              >
                <FileDown className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>{content.contactSection.resumeButtonLabel}</span>
              </a>
            </div>

            {/* Footer Inspect Hint + Live Counter of Cursors & Inspected Clicks */}
            <div className="mt-6 sm:mt-8 flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4 border-t border-[#262626] pt-5 sm:pt-6 font-mono text-xs text-[#8a8a85]">
              <p
                data-inspectable="FOOTER_INSPECT_HINT"
                className="flex items-center gap-2 text-[#f2efe6]"
              >
                <MousePointer className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
                <span>{content.contactSection.footerHint}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <span
                  data-inspectable="LIVE_CURSOR_COUNTER"
                  className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#0a0a0a] px-3 py-1 text-[11px]"
                >
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)] accent-transition" />
                  <span>
                    Active cursors:{" "}
                    <strong className="text-[#f2efe6] tabular-nums">
                      {cursorCount}
                    </strong>
                  </span>
                </span>

                <span
                  data-inspectable="INSPECT_CLICK_COUNTER"
                  className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#0a0a0a] px-3 py-1 text-[11px]"
                >
                  <span>
                    Inspected clicks:{" "}
                    <strong className="text-[var(--accent)] accent-transition tabular-nums">
                      {inspectedCount}
                    </strong>
                  </span>
                </span>
              </div>
            </div>
          </div>
        </WireframeReveal>
      </div>
    </section>
  );
};
