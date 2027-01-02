'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import WelcomeCouponBanner, {
  WelcomeCouponConfig,
} from '@/components/home/WelcomeCouponBanner';
import { useTranslations, useLocale } from 'next-intl';
import { localizePath, normalizeLocale } from '@/lib/i18nRouting';

export interface WaeltPromoBentoConfig extends WelcomeCouponConfig {
  watchImage?: string;
  watchEyebrow?: string;
  watchTitle?: string;
  watchSubtitle?: string;
  watchBadge?: string;
  watchLink?: string;
  laptopImage?: string;
  laptopEyebrow?: string;
  laptopTitle?: string;
  laptopSubtitle?: string;
  laptopBadge?: string;
  laptopLink?: string;
  phoneImage?: string;
  phoneEyebrow?: string;
  phoneTitle?: string;
  phoneSubtitle?: string;
  phoneBadge?: string;
  phoneLink?: string;
}

interface WaeltPromoBentoProps {
  config?: WaeltPromoBentoConfig;
}

const LEGACY_TEXTS = new Set([
  'AUX PRIX JUSTES !',
  'MACBOOK & NOTEBOOK',
  'À PRIX CASSÉS',
  'PROFITEZ DES MEILLEURES OFFRES',
  "JUSQU'À 30% DE RÉDUCTION",
]);

function pickCardText(val: string | undefined, fallback: string): string {
  if (!val || val.trim() === '' || LEGACY_TEXTS.has(val.trim())) {
    return fallback;
  }
  return val;
}

export default function WaeltPromoBento({ config }: WaeltPromoBentoProps) {
  const t = useTranslations('Home.promo_bento');
  const locale = normalizeLocale(useLocale());

  const accentColor = config?.accentColor || '#f9690e';

  const isLegacyImage = (src?: string) =>
    !src ||
    src.includes('promo-smartwatch') ||
    src.includes('promo-laptops') ||
    src.includes('promo-smartphones');

  const isLegacyLink = (href?: string) =>
    !href ||
    href.includes('smartwatches') ||
    href.includes('ordinateur-portable') ||
    href.includes('smartphones');

  // Left tall card: RADON Jealous
  const leftImage = !isLegacyImage(config?.watchImage)
    ? config!.watchImage!
    : '/promo-radon-jealous.jpg';
  const leftEyebrow = pickCardText(config?.watchEyebrow, 'RADON');
  const leftTitle = pickCardText(config?.watchTitle, 'Radon Jealous');
  const leftSubtitle = pickCardText(config?.watchSubtitle, 'Trail- und All-Mountain-Performance');
  const leftCta = pickCardText(config?.watchBadge, 'JETZT ENTDECKEN');
  const leftLink = localizePath(
    !isLegacyLink(config?.watchLink) ? config!.watchLink! : '/mountainbike',
    locale
  );

  // Top Card 1: PUKY
  const topCard1Image = !isLegacyImage(config?.laptopImage)
    ? config!.laptopImage!
    : '/promo-puky.jpg';
  const topCard1Eyebrow = pickCardText(config?.laptopEyebrow, 'PUKY');
  const topCard1Title = pickCardText(config?.laptopTitle, 'Puky');
  const topCard1Subtitle = pickCardText(
    config?.laptopSubtitle,
    'Sicher. Stabil. Für kleine und große Abenteuer.'
  );
  const topCard1Cta = pickCardText(config?.laptopBadge, 'JETZT ENTDECKEN');
  const topCard1Link = localizePath(
    !isLegacyLink(config?.laptopLink) ? config!.laptopLink! : '/kinderfahrrad',
    locale
  );

  // Top Card 2: CUBE AIMS
  const topCard2Image = !isLegacyImage(config?.phoneImage)
    ? config!.phoneImage!
    : '/promo-cube-aims.jpg';
  const topCard2Eyebrow = pickCardText(config?.phoneEyebrow, 'CUBE');
  const topCard2Title = pickCardText(config?.phoneTitle, 'CUBE AIMS');
  const topCard2Subtitle = pickCardText(
    config?.phoneSubtitle,
    'Vielseitig. Robust. Bereit für mehr.'
  );
  const topCard2Cta = pickCardText(config?.phoneBadge, 'JETZT ENTDECKEN');
  const topCard2Link = localizePath(
    !isLegacyLink(config?.phoneLink) ? config!.phoneLink! : '/mountainbike',
    locale
  );

  return (
    <section
      aria-label={t('aria_label')}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-6 sm:py-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT TALL CARD */}
        <div className="lg:col-span-3">
          <Link
            href={leftLink}
            aria-label={`${leftTitle} — ${leftSubtitle}`}
            className="group relative block rounded-2xl overflow-hidden border border-stone-200/90 bg-stone-900 aspect-[3/4] max-w-sm mx-auto w-full lg:max-w-none lg:aspect-auto lg:h-full min-h-[360px] shadow-sm hover:shadow-xl hover:border-[#f9690e]/60 transition-all duration-300"
          >
            <Image
              src={leftImage}
              alt={leftTitle}
              fill
              sizes="(max-width: 1024px) 100vw, 25vw"
              unoptimized={leftImage.startsWith('http')}
              className="object-cover object-bottom group-hover:scale-[1.04] transition-transform duration-500"
            />

            {/* Soft top light fade for crisp dark typography */}
            <div className="absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-white/95 via-white/75 to-transparent pointer-events-none" />

            <div className="relative z-10 p-5 sm:p-6 flex flex-col items-start">
              {leftEyebrow && (
                <span className="text-sm sm:text-base font-black italic uppercase tracking-wider text-stone-950">
                  {leftEyebrow}
                </span>
              )}
              {leftTitle && (
                <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-stone-950 leading-tight tracking-tight">
                  {leftTitle}
                </h3>
              )}
              {leftSubtitle && (
                <p className="mt-1 text-xs sm:text-[13px] font-medium text-stone-700 leading-snug">
                  {leftSubtitle}
                </p>
              )}

              {leftCta && (
                <span
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.08em] text-white shadow-md shadow-orange-600/25 group-hover:translate-x-0.5 transition-transform"
                  style={{ backgroundColor: accentColor }}
                >
                  <span>{leftCta}</span>
                  <span aria-hidden="true">›</span>
                </span>
              )}
            </div>
          </Link>
        </div>

        {/* RIGHT 9 COLUMNS: Top Card 1 + Top Card 2 + Embedded Welcome Coupon */}
        <div className="lg:col-span-9 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* TOP CARD 1 */}
            <Link
              href={topCard1Link}
              aria-label={`${topCard1Title} — ${topCard1Subtitle}`}
              className="group relative block rounded-2xl overflow-hidden border border-stone-200/90 bg-stone-100 aspect-[16/9] sm:aspect-[16/10] w-full shadow-sm hover:shadow-xl hover:border-[#f9690e]/60 transition-all duration-300"
            >
              <Image
                src={topCard1Image}
                alt={topCard1Title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 37vw"
                unoptimized={topCard1Image.startsWith('http')}
                className="object-cover object-right group-hover:scale-[1.04] transition-transform duration-500"
              />

              {/* Soft left light fade for crisp dark typography */}
              <div className="absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-white/95 via-white/75 to-transparent pointer-events-none" />

              <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between items-start max-w-[65%]">
                <div>
                  {topCard1Eyebrow && (
                    <span className="text-sm sm:text-base font-black italic uppercase tracking-wider text-stone-950">
                      {topCard1Eyebrow}
                    </span>
                  )}
                  {topCard1Title && (
                    <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-stone-950 leading-tight tracking-tight">
                      {topCard1Title}
                    </h3>
                  )}
                  {topCard1Subtitle && (
                    <p className="mt-1 text-xs sm:text-[13px] font-medium text-stone-700 leading-snug">
                      {topCard1Subtitle}
                    </p>
                  )}
                </div>

                {topCard1Cta && (
                  <span
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.08em] text-white shadow-md shadow-orange-600/25 group-hover:translate-x-0.5 transition-transform"
                    style={{ backgroundColor: accentColor }}
                  >
                    <span>{topCard1Cta}</span>
                    <span aria-hidden="true">›</span>
                  </span>
                )}
              </div>
            </Link>

            {/* TOP CARD 2 */}
            <Link
              href={topCard2Link}
              aria-label={`${topCard2Title} — ${topCard2Subtitle}`}
              className="group relative block rounded-2xl overflow-hidden border border-stone-200/90 bg-stone-100 aspect-[16/9] sm:aspect-[16/10] w-full shadow-sm hover:shadow-xl hover:border-[#f9690e]/60 transition-all duration-300"
            >
              <Image
                src={topCard2Image}
                alt={topCard2Title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 37vw"
                unoptimized={topCard2Image.startsWith('http')}
                className="object-cover object-right group-hover:scale-[1.04] transition-transform duration-500"
              />

              {/* Soft left light fade for crisp dark typography */}
              <div className="absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-white/95 via-white/75 to-transparent pointer-events-none" />

              <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between items-start max-w-[65%]">
                <div>
                  {topCard2Eyebrow && (
                    <span className="text-sm sm:text-base font-black italic uppercase tracking-wider text-stone-950">
                      {topCard2Eyebrow}
                    </span>
                  )}
                  {topCard2Title && (
                    <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-stone-950 leading-tight tracking-tight">
                      {topCard2Title}
                    </h3>
                  )}
                  {topCard2Subtitle && (
                    <p className="mt-1 text-xs sm:text-[13px] font-medium text-stone-700 leading-snug">
                      {topCard2Subtitle}
                    </p>
                  )}
                </div>

                {topCard2Cta && (
                  <span
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.08em] text-white shadow-md shadow-orange-600/25 group-hover:translate-x-0.5 transition-transform"
                    style={{ backgroundColor: accentColor }}
                  >
                    <span>{topCard2Cta}</span>
                    <span aria-hidden="true">›</span>
                  </span>
                )}
              </div>
            </Link>
          </div>

          {/* Embedded Welcome Coupon Banner */}
          <div className="flex-1 flex">
            <WelcomeCouponBanner config={config} embedded={true} />
          </div>
        </div>
      </div>
    </section>
  );
}
