'use client';

import React from 'react';
import { useTranslations } from 'next-intl';

export type TrustIconKey =
  | 'bolt'
  | 'shield'
  | 'card'
  | 'headset'
  | 'truck'
  | 'bike'
  | 'award'
  | 'refresh'
  | 'star'
  | 'check'
  | 'clock'
  | 'lock';

export interface TrustBoxItem {
  icon?: TrustIconKey;
  title?: string;
  subtitle?: string;
}

export interface TrustBarConfig {
  trustBoxes?: TrustBoxItem[];
  [key: string]: any;
}

export const TRUST_ICON_OPTIONS: Array<{ key: TrustIconKey; label: string }> = [
  { key: 'bolt', label: 'Blitz' },
  { key: 'truck', label: 'Versand' },
  { key: 'shield', label: 'Garantie' },
  { key: 'card', label: 'Zahlung' },
  { key: 'headset', label: 'Support' },
  { key: 'bike', label: 'Bike' },
  { key: 'award', label: 'Qualität' },
  { key: 'refresh', label: 'Rückgabe' },
  { key: 'star', label: 'Top' },
  { key: 'check', label: 'Geprüft' },
  { key: 'clock', label: 'Express' },
  { key: 'lock', label: 'Sicher' },
];

export function renderTrustIcon(icon: TrustIconKey = 'bolt', className = 'w-6 h-6') {
  switch (icon) {
    case 'truck':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1" />
        </svg>
      );
    case 'shield':
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z" />
        </svg>
      );
    case 'card':
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
          <path d="M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
        </svg>
      );
    case 'headset':
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 3a9 9 0 00-9 9v5a3 3 0 003 3h2v-7H5v-1a7 7 0 0114 0v1h-3v7h2a3 3 0 003-3v-5a9 9 0 00-9-9z" />
        </svg>
      );
    case 'bike':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="5.5" cy="17.5" r="3.5" strokeWidth={2} />
          <circle cx="18.5" cy="17.5" r="3.5" strokeWidth={2} />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5V14l-3-3 4-3 2 3h3" />
        </svg>
      );
    case 'award':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="8" r="5" strokeWidth={2} />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.5 12.5L7 21l5-3 5 3-1.5-8.5" />
        </svg>
      );
    case 'refresh':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      );
    case 'star':
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      );
    case 'check':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'clock':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'lock':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      );
    case 'bolt':
    default:
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
          <path d="M13 2L4.09 12.63A1 1 0 004.85 14.25H11L10 22l8.91-10.63A1 1 0 0018.15 9.75H12L13 2z" />
        </svg>
      );
  }
}

export default function TrustBar({ config }: { config?: TrustBarConfig }) {
  const t = useTranslations('Home.trust_bar');

  const defaultBoxes: Required<TrustBoxItem>[] = [
    { icon: 'bolt', title: t('p1_title'), subtitle: t('p1_sub') },
    { icon: 'shield', title: t('p2_title'), subtitle: t('p2_sub') },
    { icon: 'card', title: t('p3_title'), subtitle: t('p3_sub') },
    { icon: 'headset', title: t('p4_title'), subtitle: t('p4_sub') },
  ];

  const configured = Array.isArray(config?.trustBoxes) ? config!.trustBoxes : [];
  const pillars = defaultBoxes.map((def, idx) => {
    const custom = configured[idx] || {};
    return {
      icon: (custom.icon || def.icon) as TrustIconKey,
      title: custom.title?.trim() ? custom.title : def.title,
      subtitle: custom.subtitle?.trim() ? custom.subtitle : def.subtitle,
    };
  });

  return (
    <section
      aria-label={t('aria_label')}
      className="relative z-20 -mt-10 sm:-mt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full"
    >
      <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-stone-200/80 shadow-[0_14px_40px_rgba(0,0,0,0.12)] px-4 sm:px-6 py-5 sm:py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-stone-200/80">
          {pillars.map((pillar, idx) => (
            <div
              key={idx}
              style={{ animationDelay: `${idx * 90}ms` }}
              className="group animate-hero-tag flex flex-col items-center text-center rounded-xl px-4 py-2.5 lg:px-6 transition-all duration-300 hover:-translate-y-1.5 hover:bg-orange-50/40"
            >
              {/* Icon on Top with Tactile Hover Animation */}
              <div className="w-13 h-13 rounded-2xl bg-orange-50 text-[#f9690e] border border-orange-100 flex items-center justify-center mb-3 transition-all duration-300 group-hover:bg-[#f9690e] group-hover:text-white group-hover:scale-110 group-hover:-rotate-3 group-hover:shadow-lg group-hover:shadow-orange-500/30">
                {renderTrustIcon(pillar.icon, 'w-6 h-6')}
              </div>

              {/* Title Underneath Icon */}
              <h4 className="font-extrabold text-xs sm:text-sm text-stone-900 leading-snug group-hover:text-[#f9690e] transition-colors">
                {pillar.title}
              </h4>

              {/* Description Underneath Title */}
              <p className="text-[11px] sm:text-xs text-stone-500 mt-1 leading-relaxed max-w-[240px]">
                {pillar.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
