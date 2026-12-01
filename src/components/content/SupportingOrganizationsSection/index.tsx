import React, { useMemo } from 'react';
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl';
import sponsorData from '@site/src/components/content/ThankYouSection/data';

type SponsorId = (typeof sponsorData)[number]['id'];

type SponsorLogoConfig = {
  id: SponsorId;
  sizeClass: string;
};

/** Row order + per-logo sizing — keyed by stable sponsor id, not array index. */
const SPONSOR_LOGOS_ROW_1: SponsorLogoConfig[] = [
  { id: 'motorola', sizeClass: 'h-11 sm:h-12' },
  { id: 'suse', sizeClass: 'h-7 sm:h-8' },
  { id: 'redhat', sizeClass: 'h-10 sm:h-12' },
  { id: 'ibm', sizeClass: 'h-8 sm:h-9' },
  { id: 'ntt', sizeClass: 'h-8 sm:h-9' },
  { id: 'amadeus', sizeClass: 'h-5 sm:h-6' },
  { id: 'debian', sizeClass: 'h-11 sm:h-12' },
];

const SPONSOR_LOGOS_ROW_2: SponsorLogoConfig[] = [
  { id: 'ibm', sizeClass: 'h-8 sm:h-9' },
  { id: 'debian', sizeClass: 'h-11 sm:h-12' },
  { id: 'amadeus', sizeClass: 'h-5 sm:h-6' },
  { id: 'motorola', sizeClass: 'h-11 sm:h-12' },
  { id: 'ntt', sizeClass: 'h-8 sm:h-9' },
  { id: 'redhat', sizeClass: 'h-10 sm:h-12' },
  { id: 'suse', sizeClass: 'h-7 sm:h-8' },
];

const sponsorById = Object.fromEntries(sponsorData.map(s => [s.id, s])) as Record<
  SponsorId,
  (typeof sponsorData)[number]
>;

function resolveRow(configs: SponsorLogoConfig[]) {
  return configs.map(cfg => {
    const sponsor = sponsorById[cfg.id];
    if (!sponsor) {
      throw new Error(`Unknown supporting organization id: ${cfg.id}`);
    }
    return { ...sponsor, sizeClass: cfg.sizeClass };
  });
}

export default function SupportingOrganizationsSection(): JSX.Element {
  const { withBaseUrl } = useBaseUrlUtils();

  const rows = useMemo(
    () => [
      { id: 'row-1', logos: resolveRow(SPONSOR_LOGOS_ROW_1), animClass: 'animate-logo-marquee-left' },
      { id: 'row-2', logos: resolveRow(SPONSOR_LOGOS_ROW_2), animClass: 'animate-logo-marquee-right' },
    ],
    [],
  );

  return (
    <section aria-label="Supporting Organizations" className="mx-auto my-14 max-w-6xl px-4 lg:my-20">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <header className="text-left lg:col-span-4">
          <h2 className="m-0 font-bold text-gray-900 dark:text-gray-50">Supporting Organizations</h2>
          <p className="mb-0 mt-3 leading-relaxed text-gray-700 dark:text-gray-100">
            Podman thrives thanks to the continuous contributions from leading open source organizations.
          </p>
        </header>

        <div className="relative min-w-0 space-y-8 overflow-hidden py-2 sm:space-y-10 lg:col-span-8">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent dark:from-[#1B1B1D] sm:w-16"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent dark:from-[#1B1B1D] sm:w-16"
            aria-hidden="true"
          />

          {rows.map(row => (
            <div key={row.id} className={`${row.animClass} flex w-max items-center`}>
              {[0, 1].map(loopIdx => (
                <div
                  key={loopIdx}
                  aria-hidden={loopIdx === 1}
                  className="flex shrink-0 items-center gap-12 pr-12 sm:gap-16 sm:pr-16">
                  {row.logos.map(sponsor => (
                    <a
                      key={`${row.id}-${loopIdx}-${sponsor.id}`}
                      href={sponsor.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={sponsor.label}
                      tabIndex={loopIdx === 1 ? -1 : undefined}
                      className="inline-flex shrink-0 items-center justify-center transition-transform duration-200 hover:scale-105">
                      <img
                        src={withBaseUrl(sponsor.src)}
                        alt={loopIdx === 0 ? sponsor.alt : ''}
                        loading="lazy"
                        decoding="async"
                        className={`${sponsor.sizeClass} w-auto object-contain brightness-0 dark:invert`}
                      />
                    </a>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
