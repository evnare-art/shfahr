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
  watchBadge?: string;
  watchLink?: string;
  laptopImage?: string;
  laptopSubtitle?: string;
  laptopBadge?: string;
  laptopLink?: string;
  phoneImage?: string;
  phoneSubtitle?: string;
  phoneBadge?: string;
  phoneLink?: string;
}

interface WaeltPromoBentoProps {
  config?: WaeltPromoBentoConfig;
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
  const leftLink = localizePath(
    !isLegacyLink(config?.watchLink) ? config!.watchLink! : '/mountainbike',
    locale
  );

  // Top Card 1: PUKY
  const topCard1Image = !isLegacyImage(config?.laptopImage)
    ? config!.laptopImage!
    : '/promo-puky.jpg';
  const topCard1Link = localizePath(
    !isLegacyLink(config?.laptopLink) ? config!.laptopLink! : '/kinderfahrrad',
    locale
  );

  // Top Card 2: CUBE AIMS
  const topCard2Image = !isLegacyImage(config?.phoneImage)
    ? config!.phoneImage!
    : '/promo-cube-aims.jpg';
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
        {/* LEFT TALL CARD: RADON — Radon Jealous */}
        <div className="lg:col-span-3">
          <Link
            href={leftLink}
            aria-label="Radon Jealous — Trail- und All-Mountain-Performance"
            className="group relative block rounded-2xl overflow-hidden border border-stone-200/90 bg-stone-900 aspect-[3/4] max-w-sm mx-auto w-full lg:max-w-none lg:aspect-auto lg:h-full min-h-[360px] shadow-sm hover:shadow-xl hover:border-[#f9690e]/60 transition-all duration-300"
          >
            <Image
              src={leftImage}
              alt="Radon Jealous"
              fill
              sizes="(max-width: 1024px) 100vw, 25vw"
              unoptimized={leftImage.startsWith('http')}
              className="object-cover object-bottom group-hover:scale-[1.04] transition-transform duration-500"
            />

            {/* Soft top light fade for crisp dark typography */}
            <div className="absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-white/95 via-white/75 to-transparent pointer-events-none" />

            <div className="relative z-10 p-5 sm:p-6 flex flex-col items-start">
              <span className="text-sm sm:text-base font-black italic uppercase tracking-wider text-stone-950">
                RADON
              </span>
              <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-stone-950 leading-tight tracking-tight">
                Radon Jealous
              </h3>
              <p className="mt-1 text-xs sm:text-[13px] font-medium text-stone-700 leading-snug">
                Trail- und All-Mountain-Performance
              </p>

              <span
                className="mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.08em] text-white shadow-md shadow-orange-600/25 group-hover:translate-x-0.5 transition-transform"
                style={{ backgroundColor: accentColor }}
              >
                <span>JETZT ENTDECKEN</span>
                <span aria-hidden="true">›</span>
              </span>
            </div>
          </Link>
        </div>

        {/* RIGHT 9 COLUMNS: Top Card 1 (Puky) + Top Card 2 (CUBE AIMS) + Embedded Welcome Coupon */}
        <div className="lg:col-span-9 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* TOP CARD 1: PUKY */}
            <Link
              href={topCard1Link}
              aria-label="Puky — Sicher. Stabil. Für kleine und große Abenteuer."
              className="group relative block rounded-2xl overflow-hidden border border-stone-200/90 bg-stone-100 aspect-[16/9] sm:aspect-[16/10] w-full shadow-sm hover:shadow-xl hover:border-[#f9690e]/60 transition-all duration-300"
            >
              <Image
                src={topCard1Image}
                alt="Puky"
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 37vw"
                unoptimized={topCard1Image.startsWith('http')}
                className="object-cover object-right group-hover:scale-[1.04] transition-transform duration-500"
              />

              {/* Soft left light fade for crisp dark typography */}
              <div className="absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-white/95 via-white/75 to-transparent pointer-events-none" />

              <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between items-start max-w-[65%]">
                <div>
                  <span className="text-sm sm:text-base font-black italic uppercase tracking-wider text-stone-950">
                    PUKY
                  </span>
                  <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-stone-950 leading-tight tracking-tight">
                    Puky
                  </h3>
                  <p className="mt-1 text-xs sm:text-[13px] font-medium text-stone-700 leading-snug">
                    Sicher. Stabil. Für kleine und große Abenteuer.
                  </p>
                </div>

                <span
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.08em] text-white shadow-md shadow-orange-600/25 group-hover:translate-x-0.5 transition-transform"
                  style={{ backgroundColor: accentColor }}
                >
                  <span>JETZT ENTDECKEN</span>
                  <span aria-hidden="true">›</span>
                </span>
              </div>
            </Link>

            {/* TOP CARD 2: CUBE AIMS */}
            <Link
              href={topCard2Link}
              aria-label="CUBE AIMS — Vielseitig. Robust. Bereit für mehr."
              className="group relative block rounded-2xl overflow-hidden border border-stone-200/90 bg-stone-100 aspect-[16/9] sm:aspect-[16/10] w-full shadow-sm hover:shadow-xl hover:border-[#f9690e]/60 transition-all duration-300"
            >
              <Image
                src={topCard2Image}
                alt="CUBE AIMS"
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 37vw"
                unoptimized={topCard2Image.startsWith('http')}
                className="object-cover object-right group-hover:scale-[1.04] transition-transform duration-500"
              />

              {/* Soft left light fade for crisp dark typography */}
              <div className="absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-white/95 via-white/75 to-transparent pointer-events-none" />

              <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between items-start max-w-[65%]">
                <div>
                  <span className="text-sm sm:text-base font-black italic uppercase tracking-wider text-stone-950">
                    CUBE
                  </span>
                  <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-stone-950 leading-tight tracking-tight">
                    CUBE AIMS
                  </h3>
                  <p className="mt-1 text-xs sm:text-[13px] font-medium text-stone-700 leading-snug">
                    Vielseitig. Robust. Bereit für mehr.
                  </p>
                </div>

                <span
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.08em] text-white shadow-md shadow-orange-600/25 group-hover:translate-x-0.5 transition-transform"
                  style={{ backgroundColor: accentColor }}
                >
                  <span>JETZT ENTDECKEN</span>
                  <span aria-hidden="true">›</span>
                </span>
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
