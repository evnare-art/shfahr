'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cartStore';
import { validateCoupon } from '@/actions/checkout';

interface ShopWelcomeCouponCardProps {
  badgeText?: string;
  discountPill?: string;
  titlePrefix?: string;
  titleHighlight?: string;
  couponCode?: string;
  accentColor?: string;
}

export default function ShopWelcomeCouponCard({
  badgeText = 'WILLKOMMENSANGEBOT',
  discountPill = '-20 CHF',
  titlePrefix = 'ZUM ERSTEN MAL BEI',
  titleHighlight = 'HAM BIKE?',
  couponCode = 'NOE2728KP',
  accentColor = '#f9690e',
}: ShopWelcomeCouponCardProps) {
  const { items, coupon, setCoupon, setIsOpen } = useCartStore();
  const [isApplying, setIsApplying] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const normalizedCode = couponCode.trim().toUpperCase();
  const isAlreadyApplied = coupon?.code?.toUpperCase() === normalizedCode;

  const handleApplyWelcomeCoupon = async () => {
    if (isApplying) return;
    setFeedback(null);

    // Require at least 1 product in the cart first
    if (!items || items.length === 0) {
      const msg =
        'Bitte legen Sie zuerst mindestens ein Produkt in den Warenkorb, um den Gutscheincode einzulösen.';
      setFeedback({ type: 'error', text: msg });
      toast.error(msg);
      return;
    }

    if (isAlreadyApplied) {
      const msg = `Der Gutscheincode ${normalizedCode} ist bereits in Ihrem Warenkorb aktiv.`;
      setFeedback({ type: 'success', text: msg });
      toast.success(msg);
      setIsOpen(true);
      return;
    }

    setIsApplying(true);
    try {
      const res = await validateCoupon(normalizedCode);
      if (res.error || !res.coupon) {
        const errMsg =
          'Dieser Gutscheincode ist aktuell nicht verfügbar. Bitte prüfen Sie den Code im Warenkorb.';
        setFeedback({ type: 'error', text: errMsg });
        toast.error(errMsg);
      } else {
        setCoupon(res.coupon as any);
        const okMsg = `Gutscheincode ${res.coupon.code} wurde direkt in Ihrem Warenkorb angewendet!`;
        setFeedback({ type: 'success', text: okMsg });
        toast.success(okMsg);
        setIsOpen(true);
      }
    } catch {
      const errMsg = 'Fehler beim Einlösen des Gutscheincodes. Bitte versuchen Sie es erneut.';
      setFeedback({ type: 'error', text: errMsg });
      toast.error(errMsg);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="w-full md:w-auto md:min-w-[390px] lg:min-w-[440px]">
      <div
        className="relative rounded-2xl border-2 border-dashed bg-gradient-to-r from-[#fff7ed] via-[#fffaf5] to-[#fff7ed] px-5 py-3.5 shadow-xs transition-all hover:shadow-md"
        style={{ borderColor: accentColor }}
      >
        {/* Left & Right Ticket Cutout Notches */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[9px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-r-2 border-dashed"
          style={{ borderColor: accentColor }}
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -right-[9px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-l-2 border-dashed"
          style={{ borderColor: accentColor }}
        />

        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            {/* Top Pills Row */}
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-stone-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-stone-700 shadow-2xs">
                <svg
                  className="w-3 h-3"
                  style={{ color: accentColor }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
                <span>{badgeText}</span>
              </span>

              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-2xs"
                style={{ backgroundColor: accentColor }}
              >
                {discountPill}
              </span>
            </div>

            {/* Headline */}
            <p className="text-sm sm:text-[15px] font-black uppercase tracking-tight text-stone-900 leading-snug">
              <span>{titlePrefix} </span>
              <span style={{ color: accentColor }}>{titleHighlight}</span>
            </p>
          </div>

          {/* Plus (+) / Applied (✓) Action Button */}
          <button
            type="button"
            onClick={handleApplyWelcomeCoupon}
            disabled={isApplying}
            title={
              isAlreadyApplied
                ? `Gutscheincode ${normalizedCode} angewendet`
                : `Gutscheincode ${normalizedCode} direkt zum Warenkorb hinzufügen`
            }
            aria-label={
              isAlreadyApplied
                ? `Gutscheincode ${normalizedCode} angewendet`
                : `Gutscheincode ${normalizedCode} zum Warenkorb hinzufügen`
            }
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
              isAlreadyApplied
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                : 'border border-stone-800 bg-white text-stone-900 hover:bg-[#f9690e] hover:border-[#f9690e] hover:text-white hover:scale-105 shadow-2xs'
            } ${isApplying ? 'opacity-60 cursor-wait' : ''}`}
          >
            {isApplying ? (
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : isAlreadyApplied ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M12 5v14m7-7H5" />
              </svg>
            )}
          </button>
        </div>

        {/* Inline German feedback message */}
        {feedback && (
          <p
            className={`mt-2 text-[11px] font-semibold leading-snug ${
              feedback.type === 'error' ? 'text-amber-800' : 'text-emerald-700'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </div>
  );
}
