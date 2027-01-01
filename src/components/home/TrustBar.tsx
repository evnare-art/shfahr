'use client';

import React from 'react';
import { useTranslations } from 'next-intl';

export default function TrustBar() {
  const t = useTranslations('Home.trust_bar');

  const TRUST_PILLARS = [
    {
      title: t('p1_title'),
      subtitle: t('p1_sub'),
      icon: (
        <svg className="w-7 h-7 text-[#f9690e]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M13 2L4.09 12.63A1 1 0 004.85 14.25H11L10 22l8.91-10.63A1 1 0 0018.15 9.75H12L13 2z" />
        </svg>
      ),
    },
    {
      title: t('p2_title'),
      subtitle: t('p2_sub'),
      icon: (
        <svg className="w-7 h-7 text-[#f9690e]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z" />
        </svg>
      ),
    },
    {
      title: t('p3_title'),
      subtitle: t('p3_sub'),
      icon: (
        <svg className="w-7 h-7 text-[#f9690e]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
        </svg>
      ),
    },
    {
      title: t('p4_title'),
      subtitle: t('p4_sub'),
      icon: (
        <svg className="w-7 h-7 text-[#f9690e]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 3a9 9 0 00-9 9v5a3 3 0 003 3h2v-7H5v-1a7 7 0 0114 0v1h-3v7h2a3 3 0 003-3v-5a9 9 0 00-9-9z" />
        </svg>
      ),
    },
  ];

  return (
    <section
      aria-label={t('aria_label')}
      className="relative z-20 -mt-10 sm:-mt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full"
    >
      <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-stone-200/80 shadow-[0_14px_40px_rgba(0,0,0,0.12)] px-4 sm:px-6 py-4 sm:py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-stone-200/80">
          {TRUST_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="flex items-center gap-3.5 lg:px-5 first:lg:pl-2 last:lg:pr-2"
            >
              <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
                {pillar.icon}
              </div>
              <div className="min-w-0">
                <h4 className="font-extrabold text-xs sm:text-[13.5px] text-stone-900 leading-tight">
                  {pillar.title}
                </h4>
                <p className="text-[11px] sm:text-xs text-stone-500 mt-0.5 leading-snug">
                  {pillar.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
