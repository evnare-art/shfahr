'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import HeroPreviewEditButton from '@/components/admin/HeroPreviewEditButton';
import { useTranslations, useLocale } from 'next-intl';
import { localizePath } from '@/lib/i18nRouting';

export interface WaeltHeroConfig {
  slide1Image?: string;
  slide1Script?: string;
  slide1TitleLine1?: string;
  slide1TitleLine2?: string;
  slide1Subtitle?: string;
  slide1CtaText?: string;
  slide1CtaLink?: string;
  slide2Image?: string;
  slide2Script?: string;
  slide2TitleLine1?: string;
  slide2TitleLine2?: string;
  slide2Subtitle?: string;
  slide2CtaText?: string;
  slide2CtaLink?: string;
  slide3Image?: string;
  slide3Script?: string;
  slide3TitleLine1?: string;
  slide3TitleLine2?: string;
  slide3Subtitle?: string;
  slide3CtaText?: string;
  slide3CtaLink?: string;
  [key: string]: any;
}

interface WaeltHeroSliderProps {
  config?: WaeltHeroConfig;
  isPreview?: boolean;
  sectionId?: string;
}

interface HeroSlide {
  id: string;
  image: string;
  scriptTitle: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  align: 'left' | 'right';
  fallbackBg: string;
}

export default function WaeltHeroSlider({ config, isPreview, sectionId }: WaeltHeroSliderProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const t = useTranslations('Home.waelt_hero');
  const locale = useLocale();
  const isDe = locale === 'de';

  const pickText = (customVal: string | undefined, frDefault: string, translatedVal: string) => {
    if (!customVal || (isDe && customVal.trim() === frDefault.trim())) {
      return translatedVal;
    }
    return customVal;
  };

  const slides: HeroSlide[] = useMemo(() => {
    const resolvedSlide1Image =
      config?.slide1Image && !config.slide1Image.includes('hero-slide-1')
        ? config.slide1Image
        : '/hero-hambike-1.jpg';

    const list: HeroSlide[] = [
      {
        id: 'slide-1',
        image: resolvedSlide1Image,
        scriptTitle: pickText(config?.slide1Script, 'Promo!', t('slide1_script')),
        titleLine1: pickText(config?.slide1TitleLine1, 'SMARTPHONE', t('slide1_title1')),
        titleLine2: pickText(config?.slide1TitleLine2, '& SMARTWATCH', t('slide1_title2')),
        subtitle: pickText(config?.slide1Subtitle, "JUSQU'À -35% SUR VOS GRANDES MARQUES", t('slide1_subtitle')),
        ctaText: pickText(config?.slide1CtaText, 'VOIR LES OFFRES', t('slide1_cta')),
        ctaLink: config?.slide1CtaLink || '/shop',
        align: 'left',
        fallbackBg: '#111111',
      },
    ];

    const resolvedSlide2Image =
      config?.slide2Image && !config.slide2Image.includes('hero-slide-2')
        ? config.slide2Image
        : '/hero-hambike-2.jpg';

    if (config?.slide2Image !== '') {
      list.push({
        id: 'slide-2',
        image: resolvedSlide2Image,
        scriptTitle: pickText(config?.slide2Script, 'Promo!', t('slide2_script')),
        titleLine1: pickText(config?.slide2TitleLine1, 'NOTEBOOK & MACBOOK', t('slide2_title1')),
        titleLine2: config?.slide2TitleLine2 || t('slide2_title2'),
        subtitle: pickText(config?.slide2Subtitle, 'LES MEILLEURES OFFRES SUR NOTRE SÉLECTION', t('slide2_subtitle')),
        ctaText: pickText(config?.slide2CtaText, 'VOIR LES OFFRES', t('slide2_cta')),
        ctaLink: config?.slide2CtaLink || '/mountainbike',
        align: 'left',
        fallbackBg: '#111111',
      });
    }

    if (config?.slide3Image && config.slide3Image.trim() !== '') {
      list.push({
        id: 'slide-3',
        image: config.slide3Image,
        scriptTitle: config.slide3Script || 'HAM BIKE · PREMIUM',
        titleLine1: config.slide3TitleLine1 || 'GRAVEL &',
        titleLine2: config.slide3TitleLine2 || 'RENNRAD',
        subtitle:
          config.slide3Subtitle ||
          'Leicht, schnell und gebaut für lange Touren auf Asphalt und Schotter.',
        ctaText: config.slide3CtaText || 'JETZT ENTDECKEN',
        ctaLink: config.slide3CtaLink || '/gravel-bikes',
        align: 'left',
        fallbackBg: '#111111',
      });
    }

    return list;
  }, [config, t, isDe]);

  useEffect(() => {
    if (activeSlide >= slides.length) {
      setActiveSlide(0);
    }
  }, [slides.length, activeSlide]);

  useEffect(() => {
    if (slides.length <= 1 || isHovered) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length, isHovered, activeSlide]);

  const goToPrev = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45 && slides.length > 1) {
      if (delta > 0) goToPrev();
      else goToNext();
    }
  };

  return (
    <section
      aria-label={t('aria_label')}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden group select-none min-h-[600px] sm:min-h-[680px] lg:h-[92vh] lg:min-h-[700px] lg:max-h-[920px] bg-[#111111]"
    >
      {isPreview && sectionId && (
        <HeroPreviewEditButton sectionId={sectionId} blockNum={1} />
      )}

      {slides.map((slide, idx) => {
        const isActive = idx === activeSlide;
        const altLabel = [slide.scriptTitle, slide.titleLine1, slide.titleLine2].filter(Boolean).join(' ');

        return (
          <div
            key={slide.id}
            style={{ backgroundColor: slide.fallbackBg }}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Full-bleed Immersive Hero Image aligned to the right, without overlay */}
            <Image
              src={slide.image}
              alt={altLabel}
              fill
              priority={idx === 0}
              quality={90}
              sizes="100vw"
              className={`object-cover object-right transition-transform duration-[6500ms] ease-out ${
                isActive ? 'scale-105' : 'scale-100'
              }`}
            />

            {/* Slide Content Container */}
            <div className="relative z-10 h-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-16 pt-24 pb-20 sm:pb-24 flex items-end sm:items-center">
              <div
                key={`${slide.id}-${activeSlide}`}
                className="w-full md:w-[60%] lg:w-[52%] text-left"
              >
                {slide.scriptTitle && (
                  <div className={`mb-4 sm:mb-5 ${isActive ? 'animate-hero-tag' : ''}`}>
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#f9690e]/95 px-4 py-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-white shadow-lg shadow-orange-600/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      {slide.scriptTitle}
                    </span>
                  </div>
                )}

                <h1
                  className={`text-4xl sm:text-5xl lg:text-[64px] font-black uppercase tracking-[-0.025em] text-white leading-[1.03] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] ${
                    isActive ? 'animate-hero-title' : ''
                  }`}
                >
                  <span className="block">{slide.titleLine1}</span>
                  {slide.titleLine2 && (
                    <span className="block text-[#f9690e] mt-1">{slide.titleLine2}</span>
                  )}
                </h1>

                {slide.subtitle && (
                  <p
                    className={`mt-4 sm:mt-5 max-w-xl text-xs sm:text-sm lg:text-base font-medium tracking-[0.06em] text-stone-200 leading-relaxed drop-shadow ${
                      isActive ? 'animate-hero-subtitle' : ''
                    }`}
                  >
                    {slide.subtitle}
                  </p>
                )}

                {slide.ctaText && (
                  <div className={`mt-7 sm:mt-9 flex flex-wrap items-center gap-3.5 ${isActive ? 'animate-hero-btn' : ''}`}>
                    <Link
                      href={localizePath(slide.ctaLink, locale)}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#f9690e] px-7 sm:px-9 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-white shadow-xl shadow-orange-600/35 transition-all duration-200 hover:bg-[#ea580c] hover:scale-[1.02]"
                    >
                      <span>{slide.ctaText}</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Hover Arrows (Desktop / Tablet) */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label={t('prev_slide')}
            className="hidden sm:flex items-center justify-center absolute left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/50 hover:bg-[#f9690e] text-white backdrop-blur-md border border-white/20 opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label={t('next_slide')}
            className="hidden sm:flex items-center justify-center absolute right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/50 hover:bg-[#f9690e] text-white backdrop-blur-md border border-white/20 opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Bottom-Center Pagination Dots (positioned above floating TrustBar) */}
      {slides.length > 1 && (
        <div className="absolute bottom-14 sm:bottom-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
          {slides.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={t('go_to_slide', { num: idx + 1 })}
                aria-current={isActive ? 'true' : 'false'}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  isActive
                    ? 'w-8 bg-[#f9690e]'
                    : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
