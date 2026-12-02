import React, { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { ArtworkVariant, content, ProjectItem } from "../data/content";
import { isPlaceholderToken, notifyPlaceholderClick } from "../utils/portraitFallback";
import { SplitHeading } from "./SplitHeading";
import { WireframeReveal } from "./WireframeReveal";

interface ProjectsProps {
  reducedMotion: boolean;
}

const ARTWORK_VARIANTS: ArtworkVariant[] = [
  "neural",
  "orbital",
  "waveform",
  "mesh",
  "pipeline",
  "matrix",
];

const ProjectIllustration: React.FC<{ variant: ArtworkVariant; featured?: boolean }> = ({
  variant,
  featured,
}) => {
  return (
    <div className="relative h-44 sm:h-48 w-full overflow-hidden border-b border-[#262626] bg-[#0d0d0d] flex items-center justify-center">
      {/* Subtle coordinate grid */}
      <div className="absolute inset-0 bg-architectural-grid opacity-60" />

      {variant === "neural" && (
        <svg
          viewBox="0 0 360 160"
          className={`relative z-10 h-full w-full p-4 transition-transform duration-500 ease-out group-hover:scale-105 ${
            featured ? "max-w-lg" : ""
          }`}
          fill="none"
        >
          {/* Edges */}
          <g stroke="#2c2c2c" strokeWidth="1.2">
            <line x1="64" y1="38" x2="180" y2="30" />
            <line x1="64" y1="38" x2="180" y2="80" />
            <line x1="64" y1="80" x2="180" y2="30" />
            <line x1="64" y1="80" x2="180" y2="80" />
            <line x1="64" y1="80" x2="180" y2="130" />
            <line x1="64" y1="122" x2="180" y2="80" />
            <line x1="64" y1="122" x2="180" y2="130" />
            <line x1="180" y1="30" x2="296" y2="56" />
            <line x1="180" y1="80" x2="296" y2="56" />
            <line x1="180" y1="80" x2="296" y2="106" />
            <line x1="180" y1="130" x2="296" y2="106" />
          </g>
          {/* Active signal path */}
          <path
            d="M64 80 L180 30 L296 56 M64 38 L180 80 L296 106"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeDasharray="5 5"
            className="transition-all duration-500 group-hover:stroke-[2.4]"
          />
          {/* Input nodes */}
          {[38, 80, 122].map((cy, i) => (
            <circle
              key={`in-${i}`}
              cx="64"
              cy={cy}
              r="7"
              fill="#0a0a0a"
              stroke="#f2efe6"
              strokeWidth="2"
            />
          ))}
          {/* Hidden layer nodes */}
          {[30, 80, 130].map((cy, i) => (
            <circle
              key={`hid-${i}`}
              cx="180"
              cy={cy}
              r="9"
              fill={i === 1 ? "var(--accent)" : "#141414"}
              stroke="var(--accent)"
              strokeWidth="2"
              className="transition-transform duration-300 group-hover:scale-110 origin-center"
            />
          ))}
          {/* Output nodes */}
          {[56, 106].map((cy, i) => (
            <rect
              key={`out-${i}`}
              x="288"
              y={cy - 8}
              width="16"
              height="16"
              rx="3"
              fill={i === 0 ? "var(--accent)" : "#f2efe6"}
            />
          ))}
        </svg>
      )}

      {variant === "orbital" && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 h-full w-full p-3 transition-transform duration-500 group-hover:scale-105"
          fill="none"
        >
          <g className="origin-center hover-spin-slow">
            <circle
              cx="140"
              cy="80"
              r="56"
              stroke="#2e2e2e"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <circle cx="140" cy="24" r="5" fill="var(--accent)" />
            <circle cx="196" cy="80" r="4" fill="#f2efe6" />
          </g>
          <ellipse
            cx="140"
            cy="80"
            rx="88"
            ry="34"
            transform="rotate(-16 140 80)"
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          <circle
            cx="140"
            cy="80"
            r="18"
            fill="var(--accent)"
            className="transition-transform duration-500 group-hover:scale-110 origin-center"
          />
          <circle cx="140" cy="80" r="7" fill="#0a0a0a" />
        </svg>
      )}

      {variant === "waveform" && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 h-full w-full p-5"
          fill="none"
        >
          {Array.from({ length: 17 }, (_, i) => {
            const h = 22 + Math.abs(Math.sin(i * 0.65)) * 86;
            const y = 80 - h / 2;
            const isAccent = i % 3 === 1;
            return (
              <rect
                key={i}
                x={26 + i * 14}
                y={y}
                width="7"
                height={h}
                rx="3.5"
                fill={isAccent ? "var(--accent)" : "#f2efe6"}
                fillOpacity={isAccent ? 1 : 0.25 + (i % 4) * 0.15}
                className="transition-transform duration-300 origin-center group-hover:scale-y-110"
              />
            );
          })}
          <line
            x1="16"
            y1="80"
            x2="264"
            y2="80"
            stroke="#262626"
            strokeWidth="1"
          />
        </svg>
      )}

      {variant === "mesh" && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 h-full w-full p-4 transition-transform duration-500 group-hover:scale-105"
          fill="none"
        >
          <rect
            x="44"
            y="28"
            width="76"
            height="44"
            rx="4"
            fill="#141414"
            stroke="#f2efe6"
            strokeWidth="1.5"
          />
          <rect
            x="160"
            y="28"
            width="76"
            height="44"
            rx="4"
            fill="#141414"
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          <rect
            x="102"
            y="94"
            width="76"
            height="40"
            rx="4"
            fill="var(--accent)"
          />
          <path
            d="M120 50 H160 M82 72 V114 H102 M198 72 V114 H178"
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          <circle cx="82" cy="50" r="4" fill="#f2efe6" />
          <circle cx="198" cy="50" r="4" fill="var(--accent)" />
          <rect x="118" y="110" width="44" height="8" rx="2" fill="#0a0a0a" />
        </svg>
      )}

      {variant === "pipeline" && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 h-full w-full p-4 transition-transform duration-500 group-hover:translate-x-1"
          fill="none"
        >
          <path
            d="M32 46 H124 L156 80 H248 M32 114 H124 L156 80"
            stroke="#3a3a3a"
            strokeWidth="2"
          />
          <path
            d="M32 46 H124 L156 80 H248"
            stroke="var(--accent)"
            strokeWidth="2.2"
            strokeDasharray="6 6"
          />
          <circle cx="48" cy="46" r="8" fill="var(--accent)" />
          <circle
            cx="48"
            cy="114"
            r="8"
            fill="#141414"
            stroke="#f2efe6"
            strokeWidth="2"
          />
          <polygon
            points="156,64 172,80 156,96 140,80"
            fill="#0a0a0a"
            stroke="var(--accent)"
            strokeWidth="2"
          />
          <rect
            x="222"
            y="66"
            width="28"
            height="28"
            rx="5"
            fill="#f2efe6"
          />
        </svg>
      )}

      {variant === "matrix" && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 h-full w-full p-5 transition-transform duration-500 group-hover:scale-105"
          fill="none"
        >
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 7 }, (_, c) => {
              const highlight = (r + c) % 4 === 0 || (r === 1 && c === 3);
              return (
                <rect
                  key={`${r}-${c}`}
                  x={48 + c * 28}
                  y={26 + r * 28}
                  width="18"
                  height="18"
                  rx="3"
                  fill={highlight ? "var(--accent)" : "#161616"}
                  stroke={highlight ? "var(--accent)" : "#2f2f2f"}
                  strokeWidth="1.2"
                />
              );
            })
          )}
        </svg>
      )}

      {/* Corner index stamp */}
      <span className="absolute bottom-2.5 right-3 font-mono text-[10px] uppercase tracking-widest text-[#8a8a85]/70">
        SVG // VECTOR
      </span>
    </div>
  );
};

export const Projects: React.FC<ProjectsProps> = ({ reducedMotion }) => {
  const projectsList: ProjectItem[] = useMemo(() => {
    if (content.projectsSection.projects.length > 0) {
      return content.projectsSection.projects;
    }
    return Array.from({ length: 6 }, (_, i) => ({
      id: `placeholder-${i + 1}`,
      title: `[[PROJECT_${i + 1}]]`,
      category: `[[PROJECT_${i + 1}_CATEGORY]]`,
      description: `[[PROJECT_${i + 1}_DESCRIPTION]]`,
      tech: [`[[PROJECT_${i + 1}_TECH]]`],
      liveUrl: `[[PROJECT_${i + 1}_LIVE_URL]]`,
      githubUrl: `[[PROJECT_${i + 1}_GITHUB_URL]]`,
      artwork: ARTWORK_VARIANTS[i % ARTWORK_VARIANTS.length],
      featured: i === 0,
    }));
  }, []);

  const handleCardEnter = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("portfolio:card-attract", {
        detail: {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          w: rect.width,
          h: rect.height,
        },
      })
    );
  };

  const handleCardLeave = () => {
    window.dispatchEvent(
      new CustomEvent("portfolio:card-attract", { detail: null })
    );
  };

  const linkProps = (url: string, fallbackHash: string) => {
    const placeholder = isPlaceholderToken(url);
    return {
      href: placeholder ? fallbackHash : url,
      target: placeholder ? undefined : "_blank",
      rel: placeholder ? undefined : "noopener noreferrer",
      onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (placeholder) {
          e.preventDefault();
          notifyPlaceholderClick(url);
        }
      },
    };
  };

  return (
    <section
      id="work"
      data-build-section="work"
      className="relative border-b border-[#262626] py-16 md:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,64px)]">
        {/* Heading + Subline */}
        <div className="mb-8 sm:mb-12 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
          <div className="space-y-3">
            <span
              data-inspectable="SECTION_TAG"
              className="inline-block rotate-1 rounded border border-[#262626] bg-[#141414] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] accent-transition"
            >
              {content.projectsSection.eyebrow}
            </span>
            <div data-build="heading">
              <SplitHeading
                lines={[content.projectsSection.heading]}
                reducedMotion={reducedMotion}
                className="text-[2.65rem] min-[400px]:text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-[#f2efe6]"
              />
            </div>
          </div>
          <p
            data-inspectable="PROJECTS_SUBLINE"
            className="max-w-md text-sm sm:text-base text-[#8a8a85]"
          >
            {content.projectsSection.subline}
          </p>
        </div>

        {/* 3-column grid (2 on tablet, 1 on mobile). A project marked featured spans 2 columns. */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {projectsList.map((project, idx) => {
            const rotationAngles = [
              "-rotate-2",
              "rotate-2",
              "-rotate-1",
              "rotate-1",
              "-rotate-2",
              "rotate-2",
            ];
            const pillAngle = rotationAngles[idx % rotationAngles.length];

            return (
              <WireframeReveal
                key={project.id}
                reducedMotion={reducedMotion}
                delay={(idx % 3) * 0.08}
                label={`PROJECT_0${idx + 1}`}
                className={project.featured ? "lg:col-span-2" : ""}
              >
                <article
                  data-inspectable={`PROJECT_CARD_${idx + 1}`}
                  data-build="card"
                  onMouseEnter={handleCardEnter}
                  onMouseLeave={handleCardLeave}
                  className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#262626] bg-[#141414] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[var(--accent)] hover:shadow-[0_18px_40px_-18px_rgba(var(--accent-rgb),0.22)]"
                >
                  {/* Illustrated SVG Thumbnail */}
                  <div className="relative" data-build="image">
                    <ProjectIllustration
                      variant={project.artwork}
                      featured={project.featured}
                    />
                    {/* Category sticker pill */}
                    <span
                      className={`absolute top-3.5 left-3.5 ${pillAngle} rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0a0a0a] shadow-md accent-transition max-w-[75%] truncate`}
                    >
                      {project.category}
                    </span>

                    {project.featured && (
                      <span className="absolute top-3.5 right-3.5 rotate-2 rounded border border-[#262626] bg-[#0a0a0a]/90 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#f2efe6]">
                        Featured
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 space-y-5">
                    <div className="space-y-2.5">
                      <h3 className="font-display text-2xl sm:text-3xl tracking-tight text-[#f2efe6] uppercase break-words">
                        {project.title}
                      </h3>
                      <p data-build="text" className="text-sm sm:text-base text-[#8a8a85] leading-relaxed break-words">
                        {project.description}
                      </p>
                    </div>

                    <div className="space-y-4 pt-2">
                      {/* Tech Chips */}
                      <div className="flex flex-wrap gap-2">
                        {project.tech.map((chip, cIdx) => (
                          <span
                            key={cIdx}
                            className="rounded border border-[#262626] bg-[#0a0a0a] px-2.5 py-1 font-mono text-[10px] text-[#8a8a85] group-hover:text-[#f2efe6] transition-colors whitespace-nowrap"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>

                      {/* Links: symmetrical thumb-friendly pair on phones, compact inline on sm+ */}
                      {(project.liveUrl || project.githubUrl) && (
                        <div className="flex items-center gap-2.5 sm:gap-3 border-t border-[#262626] pt-4">
                          {project.liveUrl && (
                            <a
                              {...linkProps(project.liveUrl, `#${project.id}-live`)}
                              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded bg-[var(--accent)] min-h-[44px] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0a0a0a] accent-transition transition-transform hover:-translate-y-0.5"
                            >
                              <span>Live</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              {...linkProps(project.githubUrl, `#${project.id}-github`)}
                              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded border border-[#262626] bg-[#0a0a0a] min-h-[44px] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#f2efe6] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="h-3.5 w-3.5 text-[var(--accent)]"
                                aria-hidden="true"
                                >
                                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                                </svg>
                              <span>GitHub</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </WireframeReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
