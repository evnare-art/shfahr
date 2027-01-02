'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { SectionConfig } from '@/app/admin/(dashboard)/landing/LandingForm';
import { WaeltPromoBentoConfig } from '@/components/home/WaeltPromoBento';

interface WaeltPromoBentoEditorProps {
  section: SectionConfig;
  updateSectionSettings: (
    id: string,
    keyOrUpdates: string | Record<string, any>,
    value?: any
  ) => void;
  handleUpload: (id: string, key: string) => void;
  goBack: () => void;
}

const DEFAULT_BENTO_VALUES = {
  watchImage: '/promo-radon-jealous.jpg',
  watchEyebrow: 'RADON',
  watchTitle: 'Radon Jealous',
  watchSubtitle: 'Trail- und All-Mountain-Performance',
  watchBadge: 'JETZT ENTDECKEN',
  watchLink: '/mountainbike',

  laptopImage: '/promo-puky.jpg',
  laptopEyebrow: 'PUKY',
  laptopTitle: 'Puky',
  laptopSubtitle: 'Sicher. Stabil. Für kleine und große Abenteuer.',
  laptopBadge: 'JETZT ENTDECKEN',
  laptopLink: '/kinderfahrrad',

  phoneImage: '/promo-cube-aims.jpg',
  phoneEyebrow: 'CUBE',
  phoneTitle: 'CUBE AIMS',
  phoneSubtitle: 'Vielseitig. Robust. Bereit für mehr.',
  phoneBadge: 'JETZT ENTDECKEN',
  phoneLink: '/mountainbike',

  badgeText: 'WILLKOMMENSANGEBOT',
  discountPill: '-20 CHF',
  titlePrefix: 'ZUM ERSTEN MAL BEI',
  titleHighlight: 'HAM BIKE?',
  subtitleBefore: 'Nutzen Sie den Code',
  couponCode: 'NOE2728KP',
  subtitleAfter: 'für 20 CHF Rabatt auf Ihren ersten Einkauf',
  showCta: true,
  ctaText: 'ANGEBOT NUTZEN',
  ctaLink: '/shop',
  accentColor: '#f9690e',
  bgColor: '#fff7ed',
};

type CardKey = 'card1' | 'card2' | 'card3';

interface CardFieldSpec {
  key: CardKey;
  tabLabel: string;
  frameLabel: string;
  imageKey: keyof typeof DEFAULT_BENTO_VALUES;
  eyebrowKey: keyof typeof DEFAULT_BENTO_VALUES;
  titleKey: keyof typeof DEFAULT_BENTO_VALUES;
  subtitleKey: keyof typeof DEFAULT_BENTO_VALUES;
  ctaKey: keyof typeof DEFAULT_BENTO_VALUES;
  linkKey: keyof typeof DEFAULT_BENTO_VALUES;
}

const CARD_SPECS: CardFieldSpec[] = [
  {
    key: 'card1',
    tabLabel: 'Karte 1',
    frameLabel: 'HINTERGRUNDBILD KARTE 1 (LINKS)',
    imageKey: 'watchImage',
    eyebrowKey: 'watchEyebrow',
    titleKey: 'watchTitle',
    subtitleKey: 'watchSubtitle',
    ctaKey: 'watchBadge',
    linkKey: 'watchLink',
  },
  {
    key: 'card2',
    tabLabel: 'Karte 2',
    frameLabel: 'HINTERGRUNDBILD KARTE 2 (MITTE)',
    imageKey: 'laptopImage',
    eyebrowKey: 'laptopEyebrow',
    titleKey: 'laptopTitle',
    subtitleKey: 'laptopSubtitle',
    ctaKey: 'laptopBadge',
    linkKey: 'laptopLink',
  },
  {
    key: 'card3',
    tabLabel: 'Karte 3',
    frameLabel: 'HINTERGRUNDBILD KARTE 3 (RECHTS)',
    imageKey: 'phoneImage',
    eyebrowKey: 'phoneEyebrow',
    titleKey: 'phoneTitle',
    subtitleKey: 'phoneSubtitle',
    ctaKey: 'phoneBadge',
    linkKey: 'phoneLink',
  },
];

function isLegacyImage(val?: string): boolean {
  if (!val) return false;
  return (
    val.includes('promo-smartwatch') ||
    val.includes('promo-laptops') ||
    val.includes('promo-smartphones')
  );
}

export default function WaeltPromoBentoEditor({
  section,
  updateSectionSettings,
  handleUpload,
}: WaeltPromoBentoEditorProps) {
  const [openTab, setOpenTab] = useState<'cards' | 'coupon'>('cards');
  const [activeCardKey, setActiveCardKey] = useState<CardKey>('card1');
  const settings: WaeltPromoBentoConfig = section.settings || {};

  const getVal = <K extends keyof typeof DEFAULT_BENTO_VALUES>(key: K) => {
    const val = (settings as any)[key];
    if (val === undefined) return DEFAULT_BENTO_VALUES[key];
    if (typeof val === 'string' && isLegacyImage(val)) return DEFAULT_BENTO_VALUES[key];
    return val;
  };

  const handleFieldChange = (key: string, value: any) => {
    updateSectionSettings(section.id, key, value);
  };

  const handleReset = () => {
    updateSectionSettings(section.id, { ...DEFAULT_BENTO_VALUES });
  };

  const activeCard = CARD_SPECS.find((c) => c.key === activeCardKey) || CARD_SPECS[0];
  const rawImage = (settings as any)[activeCard.imageKey];
  const activeImageVal =
    rawImage === ''
      ? ''
      : rawImage && !isLegacyImage(rawImage)
        ? rawImage
        : (DEFAULT_BENTO_VALUES[activeCard.imageKey] as string);

  return (
    <div className="flex flex-col h-full bg-white text-slate-800">
      {/* Top Mode Switch + Segmented Card Tabs (Capture 2 Style) */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/80 p-1 mb-3.5">
          <button
            type="button"
            onClick={() => setOpenTab('cards')}
            className={`py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              openTab === 'cards'
                ? 'bg-[#f9690e] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            3 Promo-Karten
          </button>
          <button
            type="button"
            onClick={() => setOpenTab('coupon')}
            className={`py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              openTab === 'coupon'
                ? 'bg-[#f9690e] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Gutschein-Banner
          </button>
        </div>

        {openTab === 'cards' ? (
          <>
            <h2 className="font-extrabold text-slate-900 text-base leading-tight">
              Promo-Mosaik (3 Karten)
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Wählen Sie eine Karte aus, um Bild, Texte und Link anzupassen.
            </p>

            {/* Segmented Card Selector */}
            <div className="mt-3.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1">
              {CARD_SPECS.map((card) => {
                const isActive = card.key === activeCardKey;
                return (
                  <button
                    key={card.key}
                    type="button"
                    onClick={() => setActiveCardKey(card.key)}
                    className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {card.tabLabel}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <h2 className="font-extrabold text-slate-900 text-base leading-tight">
              Willkommens-Gutschein
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Passen Sie den Rabattcode, die Texte und Farben des Banners an.
            </p>
          </>
        )}
      </div>

      {/* Editor Body */}
      <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-290px)]">
        {openTab === 'cards' ? (
          <>
            {/* Clickable Image Frame (Capture 2 Style) */}
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-800 leading-tight">
                  {activeCard.frameLabel}
                </label>
                <span className="text-[11px] text-slate-400 text-right leading-tight">
                  Frame anklicken zum Hinzufügen
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => handleUpload(section.id, activeCard.imageKey)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleUpload(section.id, activeCard.imageKey);
                  }
                }}
                className={`relative w-full aspect-[16/9] rounded-2xl overflow-hidden group cursor-pointer transition-all ${
                  activeImageVal
                    ? 'border border-slate-200 bg-slate-900 shadow-xs hover:ring-2 hover:ring-[#f9690e]/50'
                    : 'border-2 border-dashed border-slate-300 bg-slate-50 hover:border-[#f9690e] hover:bg-orange-50/30 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-[#f9690e]'
                }`}
              >
                {activeImageVal ? (
                  <>
                    <Image
                      src={activeImageVal}
                      alt={activeCard.tabLabel}
                      fill
                      unoptimized={activeImageVal.startsWith('http')}
                      className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
                    />

                    {/* Floating Top-Right Edit & Delete Circular Buttons */}
                    <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-2">
                      <button
                        type="button"
                        title="Bild ändern"
                        aria-label="Bild ändern"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpload(section.id, activeCard.imageKey);
                        }}
                        className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-slate-800 hover:text-[#f9690e] shadow-md border border-slate-200/70 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                          />
                        </svg>
                      </button>

                      <button
                        type="button"
                        title="Bild entfernen"
                        aria-label="Bild entfernen"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFieldChange(activeCard.imageKey, '');
                        }}
                        className="w-9 h-9 rounded-full bg-white/95 hover:bg-red-50 text-slate-800 hover:text-red-600 shadow-md border border-slate-200/70 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-2xs">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <span className="text-xs font-semibold">Bild für {activeCard.tabLabel} hinzufügen</span>
                  </>
                )}
              </div>
            </div>

            {/* Brand / Eyebrow & Title */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  MARKE / EYEBROW
                </label>
                <input
                  type="text"
                  value={getVal(activeCard.eyebrowKey) as string}
                  onChange={(e) => handleFieldChange(activeCard.eyebrowKey, e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 font-bold focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  TITEL
                </label>
                <input
                  type="text"
                  value={getVal(activeCard.titleKey) as string}
                  onChange={(e) => handleFieldChange(activeCard.titleKey, e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 font-bold focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
                />
              </div>
            </div>

            {/* Subtitle / Description */}
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                UNTERTITEL / BESCHREIBUNG
              </label>
              <textarea
                rows={2}
                value={getVal(activeCard.subtitleKey) as string}
                onChange={(e) => handleFieldChange(activeCard.subtitleKey, e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition resize-none"
              />
            </div>

            {/* CTA Text & Link */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  BUTTON-TEXT
                </label>
                <input
                  type="text"
                  value={getVal(activeCard.ctaKey) as string}
                  onChange={(e) => handleFieldChange(activeCard.ctaKey, e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  ZIEL-LINK
                </label>
                <input
                  type="text"
                  value={getVal(activeCard.linkKey) as string}
                  onChange={(e) => handleFieldChange(activeCard.linkKey, e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  BADGE-TEXT
                </label>
                <input
                  type="text"
                  value={getVal('badgeText') as string}
                  onChange={(e) => handleFieldChange('badgeText', e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  RABATT-PILL
                </label>
                <input
                  type="text"
                  value={getVal('discountPill') as string}
                  onChange={(e) => handleFieldChange('discountPill', e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  TITEL-PRÄFIX
                </label>
                <input
                  type="text"
                  value={getVal('titlePrefix') as string}
                  onChange={(e) => handleFieldChange('titlePrefix', e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  TITEL-HIGHLIGHT
                </label>
                <input
                  type="text"
                  value={getVal('titleHighlight') as string}
                  onChange={(e) => handleFieldChange('titleHighlight', e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                GUTSCHEINCODE
              </label>
              <input
                type="text"
                value={getVal('couponCode') as string}
                onChange={(e) => handleFieldChange('couponCode', e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white font-mono font-bold uppercase"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  TEXT VOR CODE
                </label>
                <input
                  type="text"
                  value={getVal('subtitleBefore') as string}
                  onChange={(e) => handleFieldChange('subtitleBefore', e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  TEXT NACH CODE
                </label>
                <input
                  type="text"
                  value={getVal('subtitleAfter') as string}
                  onChange={(e) => handleFieldChange('subtitleAfter', e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  BUTTON-TEXT
                </label>
                <input
                  type="text"
                  value={getVal('ctaText') as string}
                  onChange={(e) => handleFieldChange('ctaText', e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  ZIEL-LINK
                </label>
                <input
                  type="text"
                  value={getVal('ctaLink') as string}
                  onChange={(e) => handleFieldChange('ctaLink', e.target.value)}
                  className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  AKZENTFARBE
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={getVal('accentColor') as string}
                    onChange={(e) => handleFieldChange('accentColor', e.target.value)}
                    className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={getVal('accentColor') as string}
                    onChange={(e) => handleFieldChange('accentColor', e.target.value)}
                    className="w-full min-w-0 text-xs px-2.5 py-2 border border-slate-300 rounded-xl bg-white font-mono"
                  />
                </div>
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
                  HINTERGRUND
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={getVal('bgColor') as string}
                    onChange={(e) => handleFieldChange('bgColor', e.target.value)}
                    className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={getVal('bgColor') as string}
                    onChange={(e) => handleFieldChange('bgColor', e.target.value)}
                    className="w-full min-w-0 text-xs px-2.5 py-2 border border-slate-300 rounded-xl bg-white font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reset to HAM BIKE Defaults */}
        <div className="pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={handleReset}
            className="w-full py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition cursor-pointer"
          >
            Auf HAM BIKE Standardwerte zurücksetzen
          </button>
        </div>
      </div>
    </div>
  );
}
