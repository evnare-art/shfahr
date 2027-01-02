'use client';

import { useState } from 'react';
import { SectionConfig } from '@/app/admin/(dashboard)/landing/LandingForm';
import Image from 'next/image';
import {
  TRUST_ICON_OPTIONS,
  renderTrustIcon,
  type TrustBoxItem,
  type TrustIconKey,
} from '@/components/home/TrustBar';

const DEFAULT_TRUST_BOXES: Required<TrustBoxItem>[] = [
  {
    icon: 'bolt',
    title: 'Schnelle Lieferung in der Schweiz',
    subtitle: 'Sendungsverfolgung & versichert (CH & Europa)',
  },
  {
    icon: 'shield',
    title: '100% Originalprodukte',
    subtitle: 'Herstellergarantie & geprüfte Qualität',
  },
  {
    icon: 'card',
    title: 'Sichere Zahlung (CHF / EUR)',
    subtitle: 'Karten, PayPal & Käuferschutz',
  },
  {
    icon: 'headset',
    title: 'Schweizer Kundenservice',
    subtitle: 'Team in Adlikon b. Regensdorf',
  },
];

interface HeroSectionEditorProps {
  section: SectionConfig;
  previewMode: 'desktop' | 'tablet' | 'mobile';
  updateSectionSettings: (id: string, keyOrUpdates: string | Record<string, any>, value?: any) => void;
  handleUpload: (id: string, key: string) => void;
  editingBlockNum?: number;
}

interface SlideFieldConfig {
  key: 'slide1' | 'slide2' | 'slide3';
  tabLabel: string;
  slideNumber: number;
  imageKey: string;
  scriptKey: string;
  title1Key: string;
  title2Key: string;
  subtitleKey: string;
  ctaTextKey: string;
  ctaLinkKey: string;
  defaults: {
    image: string;
    script: string;
    title1: string;
    title2: string;
    subtitle: string;
    ctaText: string;
    ctaLink: string;
  };
}

const SLIDE_CONFIGS: SlideFieldConfig[] = [
  {
    key: 'slide1',
    tabLabel: 'Slide 1',
    slideNumber: 1,
    imageKey: 'slide1Image',
    scriptKey: 'slide1Script',
    title1Key: 'slide1TitleLine1',
    title2Key: 'slide1TitleLine2',
    subtitleKey: 'slide1Subtitle',
    ctaTextKey: 'slide1CtaText',
    ctaLinkKey: 'slide1CtaLink',
    defaults: {
      image: '/hero-hambike-1.jpg',
      script: 'Neue Saison',
      title1: 'E-BIKES FÜR',
      title2: 'JEDES ABENTEUER',
      subtitle:
        'Starke Performance, maximale Reichweite und kompromissloser Komfort — direkt startklar für Straße, Berg und Trail.',
      ctaText: 'E-BIKES ENTDECKEN',
      ctaLink: '/shop',
    },
  },
  {
    key: 'slide2',
    tabLabel: 'Slide 2',
    slideNumber: 2,
    imageKey: 'slide2Image',
    scriptKey: 'slide2Script',
    title1Key: 'slide2TitleLine1',
    title2Key: 'slide2TitleLine2',
    subtitleKey: 'slide2Subtitle',
    ctaTextKey: 'slide2CtaText',
    ctaLinkKey: 'slide2CtaLink',
    defaults: {
      image: '/hero-hambike-2.jpg',
      script: 'Top-Auswahl',
      title1: 'FAHRRÄDER &',
      title2: 'ZUBEHÖR',
      subtitle: 'Stadt, Trail & Touren — entdecken Sie unsere aktuellen Angebote bei HAM BIKE.',
      ctaText: 'SHOP ENTDECKEN',
      ctaLink: '/mountainbike',
    },
  },
  {
    key: 'slide3',
    tabLabel: 'Slide 3',
    slideNumber: 3,
    imageKey: 'slide3Image',
    scriptKey: 'slide3Script',
    title1Key: 'slide3TitleLine1',
    title2Key: 'slide3TitleLine2',
    subtitleKey: 'slide3Subtitle',
    ctaTextKey: 'slide3CtaText',
    ctaLinkKey: 'slide3CtaLink',
    defaults: {
      image: '',
      script: 'HAM BIKE · PREMIUM',
      title1: 'GRAVEL &',
      title2: 'RENNRAD',
      subtitle: 'Leicht, schnell und gebaut für lange Touren auf Asphalt und Schotter.',
      ctaText: 'JETZT ENTDECKEN',
      ctaLink: '/gravel-bikes',
    },
  },
];

function isLegacyHeroImage(val?: string): boolean {
  if (!val) return false;
  return val.includes('hero-slide-1') || val.includes('hero-slide-2');
}

export default function HeroSectionEditor({
  section,
  updateSectionSettings,
  handleUpload,
}: HeroSectionEditorProps) {
  const [editorMode, setEditorMode] = useState<'slides' | 'trust'>('slides');
  const [activeSlideKey, setActiveSlideKey] = useState<'slide1' | 'slide2' | 'slide3'>('slide1');
  const [activeBoxIdx, setActiveBoxIdx] = useState<number>(0);
  const settings = section.settings || {};

  const handleFieldChange = (key: string, value: any) => {
    updateSectionSettings(section.id, key, value);
  };

  const currentTrustBoxes: Required<TrustBoxItem>[] = DEFAULT_TRUST_BOXES.map((def, idx) => {
    const existing = Array.isArray(settings.trustBoxes) ? settings.trustBoxes[idx] : undefined;
    return {
      icon: (existing?.icon || def.icon) as TrustIconKey,
      title: existing?.title !== undefined ? existing.title : def.title,
      subtitle: existing?.subtitle !== undefined ? existing.subtitle : def.subtitle,
    };
  });

  const updateTrustBox = (index: number, patch: Partial<TrustBoxItem>) => {
    const next = currentTrustBoxes.map((box, i) => (i === index ? { ...box, ...patch } : box));
    handleFieldChange('trustBoxes', next);
  };

  const activeTrustBox = currentTrustBoxes[activeBoxIdx] || currentTrustBoxes[0];

  const slide = SLIDE_CONFIGS.find((s) => s.key === activeSlideKey) || SLIDE_CONFIGS[0];

  const rawImage = settings[slide.imageKey];
  const imageVal =
    rawImage === ''
      ? ''
      : rawImage && !isLegacyHeroImage(rawImage)
        ? rawImage
        : slide.defaults.image;

  const scriptVal = settings[slide.scriptKey] ?? slide.defaults.script;
  const title1Val = settings[slide.title1Key] ?? slide.defaults.title1;
  const title2Val = settings[slide.title2Key] ?? slide.defaults.title2;
  const subtitleVal = settings[slide.subtitleKey] ?? slide.defaults.subtitle;
  const ctaTextVal = settings[slide.ctaTextKey] ?? slide.defaults.ctaText;
  const ctaLinkVal = settings[slide.ctaLinkKey] ?? slide.defaults.ctaLink;

  return (
    <div className="flex flex-col h-full bg-white text-slate-800">
      {/* Header + Mode Switch + Segmented Tabs */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        {/* Top Mode Switch: Hero Slides vs Icon Boxen */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/80 p-1 mb-3.5">
          <button
            type="button"
            onClick={() => setEditorMode('slides')}
            className={`py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              editorMode === 'slides'
                ? 'bg-[#f9690e] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hero Slides (3)
          </button>
          <button
            type="button"
            onClick={() => setEditorMode('trust')}
            className={`py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              editorMode === 'trust'
                ? 'bg-[#f9690e] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Icon Boxen (4)
          </button>
        </div>

        {editorMode === 'slides' ? (
          <>
            <h2 className="font-extrabold text-slate-900 text-base leading-tight">
              Hero Slider (3 Slides)
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Wählen Sie einen Slide aus, um Bild und Texte unabhängig voneinander anzupassen.
            </p>

            {/* Segmented Pill Selector */}
            <div className="mt-3.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1">
              {SLIDE_CONFIGS.map((s) => {
                const isActive = s.key === activeSlideKey;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setActiveSlideKey(s.key)}
                    className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s.tabLabel}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <h2 className="font-extrabold text-slate-900 text-base leading-tight">
              Icon Boxen (4 Vorteile)
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Wählen Sie eine Box aus, um Icon, Titel und Beschreibung anzupassen.
            </p>

            {/* Segmented Pill Selector for 4 Icon Boxes */}
            <div className="mt-3.5 grid grid-cols-4 gap-1 rounded-xl bg-slate-200/70 p-1">
              {[0, 1, 2, 3].map((idx) => {
                const isActive = idx === activeBoxIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveBoxIdx(idx)}
                    className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Box {idx + 1}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {editorMode === 'trust' ? (
        <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-300px)]">
          {/* Icon Picker Grid */}
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-2">
              ICON AUSWÄHLEN (BOX {activeBoxIdx + 1})
            </label>
            <div className="grid grid-cols-4 gap-2">
              {TRUST_ICON_OPTIONS.map((opt) => {
                const isSelected = activeTrustBox.icon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => updateTrustBox(activeBoxIdx, { icon: opt.key })}
                    className={`flex flex-col items-center justify-center gap-1 p-2 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#f9690e] text-white border-[#f9690e] shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#f9690e]/50 hover:bg-orange-50/40'
                    }`}
                  >
                    {renderTrustIcon(opt.key, 'w-5 h-5')}
                    <span className="truncate max-w-full">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Box Title */}
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
              TITEL (BOX {activeBoxIdx + 1})
            </label>
            <input
              type="text"
              value={activeTrustBox.title}
              onChange={(e) => updateTrustBox(activeBoxIdx, { title: e.target.value })}
              placeholder={DEFAULT_TRUST_BOXES[activeBoxIdx].title}
              className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 font-bold focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
            />
          </div>

          {/* Box Description */}
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
              BESCHREIBUNG (BOX {activeBoxIdx + 1})
            </label>
            <textarea
              rows={2}
              value={activeTrustBox.subtitle}
              onChange={(e) => updateTrustBox(activeBoxIdx, { subtitle: e.target.value })}
              placeholder={DEFAULT_TRUST_BOXES[activeBoxIdx].subtitle}
              className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition resize-none"
            />
          </div>
        </div>
      ) : (
      /* Active Slide Form */
      <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-300px)]">
        {/* Background Image Frame */}
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-800 leading-tight">
              HINTERGRUNDBILD SLIDE {slide.slideNumber}
            </label>
            <span className="text-[11px] text-slate-400 text-right leading-tight">
              Frame anklicken zum Hinzufügen
            </span>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => handleUpload(section.id, slide.imageKey)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleUpload(section.id, slide.imageKey);
              }
            }}
            className={`relative w-full aspect-[16/9] rounded-2xl overflow-hidden group cursor-pointer transition-all ${
              imageVal
                ? 'border border-slate-200 bg-slate-900 shadow-xs hover:ring-2 hover:ring-[#f9690e]/50'
                : 'border-2 border-dashed border-slate-300 bg-slate-50 hover:border-[#f9690e] hover:bg-orange-50/30 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-[#f9690e]'
            }`}
          >
            {imageVal ? (
              <>
                <Image
                  src={imageVal}
                  alt={`Slide ${slide.slideNumber}`}
                  fill
                  unoptimized={imageVal.startsWith('http')}
                  className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
                />

                {/* Top-Right Floating Edit & Delete Circular Icons */}
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-2">
                  <button
                    type="button"
                    title="Bild ändern"
                    aria-label="Bild ändern"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUpload(section.id, slide.imageKey);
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
                      handleFieldChange(slide.imageKey, '');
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
                <span className="text-xs font-semibold">Bild für Slide {slide.slideNumber} hinzufügen</span>
              </>
            )}
          </div>
        </div>

        {/* Eyebrow / Oberer Tag */}
        <div>
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
            EYEBROW / OBERER TAG
          </label>
          <input
            type="text"
            value={scriptVal}
            onChange={(e) => handleFieldChange(slide.scriptKey, e.target.value)}
            placeholder={slide.defaults.script}
            className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
          />
        </div>

        {/* Titelzeile 1 & Titelzeile 2 */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="min-w-0">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
              TITELZEILE 1
            </label>
            <input
              type="text"
              value={title1Val}
              onChange={(e) => handleFieldChange(slide.title1Key, e.target.value)}
              placeholder={slide.defaults.title1}
              className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 font-bold focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
              TITELZEILE 2
            </label>
            <input
              type="text"
              value={title2Val}
              onChange={(e) => handleFieldChange(slide.title2Key, e.target.value)}
              placeholder={slide.defaults.title2 || 'Optional'}
              className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 font-bold focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
            />
          </div>
        </div>

        {/* Untertitel */}
        <div>
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
            UNTERTITEL
          </label>
          <textarea
            rows={2}
            value={subtitleVal}
            onChange={(e) => handleFieldChange(slide.subtitleKey, e.target.value)}
            placeholder={slide.defaults.subtitle}
            className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition resize-none"
          />
        </div>

        {/* CTA Button Text & Link */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="min-w-0">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
              BUTTON-TEXT
            </label>
            <input
              type="text"
              value={ctaTextVal}
              onChange={(e) => handleFieldChange(slide.ctaTextKey, e.target.value)}
              placeholder={slide.defaults.ctaText}
              className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5 truncate">
              ZIEL-LINK
            </label>
            <input
              type="text"
              value={ctaLinkVal}
              onChange={(e) => handleFieldChange(slide.ctaLinkKey, e.target.value)}
              placeholder={slide.defaults.ctaLink}
              className="w-full min-w-0 text-xs px-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#f9690e] focus:ring-2 focus:ring-[#f9690e]/20 transition"
            />
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
