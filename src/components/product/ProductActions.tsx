'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCurrency } from '@/components/CurrencyProvider';
import { useTranslations, useLocale } from 'next-intl';
import Image from 'next/image';
import { localizePath } from '@/lib/i18nRouting';

const COLOR_MAP: Array<[RegExp, string]> = [
  [/schwarz|black|noir|obsidian|carbon|stealth|graphite/i, '#18181b'],
  [/weiß|weiss|white|blanc|perlmutt|ivory/i, '#ffffff'],
  [/silber|silver|argent|chrome|alu/i, '#cbd5e1'],
  [/anthrazit|anthracite|dark\s*gr[ae]y|dunkelgrau|slate|titan/i, '#3f3f46'],
  [/grau|gr[ae]y|gris|ash/i, '#94a3b8'],
  [/orange|kupfer|copper|amber|koralle|coral/i, '#f9690e'],
  [/rot|red|rouge|bordeaux|crimson|ruby|karmesin/i, '#dc2626'],
  [/dunkelblau|navy|midnight|marine/i, '#1e3a8a'],
  [/türkis|tuerkis|turquoise|petrol|cyan|teal|aqua/i, '#0891b2'],
  [/blau|blue|bleu|cobalt|azure|sky/i, '#2563eb'],
  [/olive|oliv|khaki|moss|army|sage|salbei/i, '#556b2f'],
  [/mint|lime|neon\s*gr/i, '#22c55e'],
  [/grün|gruen|green|vert|forest|emerald/i, '#15803d'],
  [/gelb|yellow|jaune|gold|sand|beige|champagne/i, '#eab308'],
  [/braun|brown|marron|bronze|espresso|mocca/i, '#78350f'],
  [/lila|violett|violet|purple|plum|magenta/i, '#7c3aed'],
  [/pink|rosa|rose/i, '#ec4899'],
];

function isColorAttribute(attrName: string): boolean {
  return /farbe|farb|color|colour|couleur/i.test(attrName);
}

function resolveColorSwatches(optionLabel: string): string[] {
  const parts = optionLabel
    .split(/[\/,&+\-]|\bund\b/i)
    .map((p) => p.trim())
    .filter(Boolean);

  const colors: string[] = [];
  for (const part of parts) {
    const match = COLOR_MAP.find(([regex]) => regex.test(part));
    if (match && !colors.includes(match[1])) {
      colors.push(match[1]);
    }
  }
  if (colors.length === 0) {
    const wholeMatch = COLOR_MAP.find(([regex]) => regex.test(optionLabel));
    if (wholeMatch) colors.push(wholeMatch[1]);
  }
  return colors.slice(0, 2);
}

interface ProductActionsProps {
  product: {
    id: string;
    title: string;
    price: number;
    compareAtPrice?: number | null;
    type: string;
    stock: number | null;
    images: string[];
    attributes?: { name: string; options: string[] }[];
    variations?: { id: string; price: string; stock?: string; image?: string; attributes: Record<string, string> }[];
    forceSales?: any[];
    saleTogether?: any[];
    Product_ForceSales_A?: any[];
    Product_SaleTogether_A?: any[];
  };
  enableBuyNow?: boolean;
  onVariationChange?: (image: string | null) => void;
  shippingInfo?: string[];
  contactSlug?: string;
}

const DEFAULT_TRUST_POINTS = [
  'Schnelle Lieferung in der Schweiz',
  'Herstellergarantie',
  'Karten, PayPal & Kauf auf Rechnung',
  'Beratung in Adlikon b. Regensdorf',
];

export default function ProductActions({
  product,
  enableBuyNow = false,
  onVariationChange,
  shippingInfo,
  contactSlug = 'contact',
}: ProductActionsProps) {
  const isVariable = product.type === 'VARIABLE';
  const attributes = product.attributes || [];
  const variations = product.variations || [];

  const [quantity, setQuantity] = useState(1);
  const router = useRouter();
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>(() => {
    // Pre-select first variation or first option per attribute for immediate visual clarity
    if (isVariable && variations.length > 0 && variations[0]?.attributes) {
      return { ...variations[0].attributes };
    }
    if (isVariable && attributes.length > 0) {
      const initial: Record<string, string> = {};
      for (const attr of attributes) {
        if (attr.options?.[0]) initial[attr.name] = attr.options[0];
      }
      return initial;
    }
    return {};
  });

  const { formatPrice } = useCurrency();
  const [addedItemName, setAddedItemName] = useState<string | null>(null);
  const [wishlistedItemName, setWishlistedItemName] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [selectedSaleTogether, setSelectedSaleTogether] = useState<string[]>([]);
  const actionButtonsRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const t = useTranslations('Product');
  const locale = useLocale();

  const forceSalesList = (
    (product.forceSales && product.forceSales.length > 0
      ? product.forceSales
      : product.Product_ForceSales_A) || []
  ).filter((item: any) => item && item.isDeleted !== true);

  const saleTogetherList = (
    (product.saleTogether && product.saleTogether.length > 0
      ? product.saleTogether
      : product.Product_SaleTogether_A) || []
  ).filter((item: any) => item && item.isDeleted !== true);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!actionButtonsRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(actionButtonsRef.current);
    return () => observer.disconnect();
  }, []);

  const cartStore = useCartStore();
  const wishlistStore = useWishlistStore();
  const isWishlisted = wishlistStore.hasItem(product.id);

  let currentVariation: { id: string; price: string; stock?: string; image?: string; attributes: Record<string, string> } | null = null;
  if (isVariable && Object.keys(selectedAttributes).length === attributes.length) {
    currentVariation =
      variations.find((v) =>
        Object.entries(selectedAttributes).every(([key, value]) => v.attributes[key] === value)
      ) || null;
  }

  useEffect(() => {
    if (onVariationChange) {
      onVariationChange(currentVariation?.image || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVariation?.id]);

  const currentPrice = currentVariation ? parseFloat(currentVariation.price) : product.price;
  const currentStock = currentVariation
    ? currentVariation.stock
      ? parseInt(currentVariation.stock)
      : null
    : product.stock;

  const getCartItemBase = (prod: any, price: number, qty: number = 1, currentVar: any = null, attrs: any = undefined) => ({
    id: currentVar ? `${prod.id}-${currentVar.id}` : prod.id,
    productId: prod.id,
    variationId: currentVar?.id,
    title: prod.title,
    price,
    image: currentVar?.image || prod.images?.[0] || '',
    quantity: qty,
    attributes: attrs,
  });

  const getLinkedItemsForCart = (qty: number) => {
    const fsItems = forceSalesList.map((fs: any) => getCartItemBase(fs, fs.price, qty));
    const stItems = saleTogetherList
      .filter((st: any) => selectedSaleTogether.includes(st.id))
      .map((st: any) => getCartItemBase(st, st.price, 1));
    return [...fsItems, ...stItems];
  };

  const handleAddToCart = () => {
    if (isVariable && !currentVariation) {
      alert(t('select_options_cart'));
      return;
    }

    const mainItem = getCartItemBase(
      product,
      currentPrice,
      quantity,
      currentVariation,
      currentVariation ? selectedAttributes : undefined
    );
    const linkedItems = getLinkedItemsForCart(quantity);

    cartStore.addItem(mainItem, linkedItems);
    cartStore.setIsOpen(true);

    setAddedItemName(product.title);
    setTimeout(() => {
      setAddedItemName(null);
    }, 5000);
  };

  const handleBuyNow = () => {
    if (isVariable && !currentVariation) {
      alert(t('select_options_buy'));
      return;
    }

    const mainItem = getCartItemBase(
      product,
      currentPrice,
      quantity,
      currentVariation,
      currentVariation ? selectedAttributes : undefined
    );
    const linkedItems = getLinkedItemsForCart(quantity);

    cartStore.addItem(mainItem, linkedItems);
    router.push('/checkout');
  };

  const notificationPortal = isClient ? document.getElementById('cart-notification-portal') : null;

  const handleToggleWishlist = () => {
    const wasWishlisted = wishlistStore.hasItem(product.id);
    wishlistStore.toggleItem(product.id);
    if (!wasWishlisted) {
      setWishlistedItemName(product.title);
      wishlistStore.setIsOpen(true);
      setTimeout(() => {
        setWishlistedItemName(null);
      }, 5000);
    }
  };

  const customShippingPoints = (shippingInfo || []).filter((s) => s && s.trim().length > 0);
  const trustPoints = customShippingPoints.length > 0 ? customShippingPoints : DEFAULT_TRUST_POINTS;

  return (
    <div>
      {addedItemName &&
        notificationPortal &&
        createPortal(
          <div className="bg-[#1b8448] text-white px-6 py-4 mb-8 flex flex-col sm:flex-row items-center justify-between shadow-sm rounded-xl">
            <div className="flex items-center gap-3 text-sm font-medium">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span>{t('added_to_cart', { name: addedItemName })}</span>
            </div>
            <Link
              href="/cart"
              className="mt-4 sm:mt-0 text-xs font-bold tracking-wider hover:underline whitespace-nowrap bg-black/15 hover:bg-black/25 transition-colors px-5 py-2.5 rounded-lg"
            >
              {t('view_cart_caps')}
            </Link>
          </div>,
          notificationPortal
        )}

      {wishlistedItemName &&
        notificationPortal &&
        createPortal(
          <div className="bg-[#f9690e] text-white px-6 py-4 mb-8 flex flex-col sm:flex-row items-center justify-between shadow-sm rounded-xl">
            <div className="flex items-center gap-3 text-sm font-medium">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span>{t('added_to_wishlist', { name: wishlistedItemName })}</span>
            </div>
            <Link
              href="/wishlist"
              className="mt-4 sm:mt-0 text-xs font-bold tracking-wider hover:underline whitespace-nowrap bg-black/15 hover:bg-black/25 transition-colors px-5 py-2.5 rounded-lg"
            >
              {t('view_wishlist_caps')}
            </Link>
          </div>,
          notificationPortal
        )}

      {/* Sporty Orange Price Block */}
      <div className="mb-6">
        <div className="flex items-baseline flex-wrap gap-3">
          <span className="text-3xl sm:text-[38px] font-black tracking-tight text-[#f9690e] leading-none">
            {formatPrice(currentPrice)}
          </span>
          {product.compareAtPrice && !currentVariation && (
            <span className="text-xl text-stone-400 line-through font-semibold">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
        <p className="text-xs text-stone-500 mt-1.5">
          inkl. MwSt., zzgl. Versand
          {currentStock !== null && currentStock > 0 && (
            <span className="ml-2.5 text-emerald-600 font-semibold">
              • {t('in_stock_count', { count: currentStock })}
            </span>
          )}
          {currentStock === null && (
            <span className="ml-2.5 text-emerald-600 font-semibold">• {t('in_stock')}</span>
          )}
        </p>

        {(selectedSaleTogether.length > 0 || forceSalesList.length > 0) && (
          <div className="text-sm font-semibold text-stone-700 mt-2.5 bg-orange-50 border border-orange-200 px-3 py-2 rounded-lg inline-block">
            {t('total_with_options')}{' '}
            <span className="text-[#f9690e] font-bold ml-1">
              {formatPrice(
                currentPrice * quantity +
                  forceSalesList.reduce((acc: number, curr: any) => acc + Number(curr.price || 0) * quantity, 0) +
                  saleTogetherList
                    .filter((st: any) => selectedSaleTogether.includes(st.id))
                    .reduce((acc: number, curr: any) => acc + Number(curr.price || 0), 0)
              )}
            </span>
          </div>
        )}
      </div>

      {/* Force Sales UI */}
      {forceSalesList.length > 0 && (
        <div className="mb-6 border-2 border-[#f9690e] bg-orange-50/70 rounded-xl p-4 shadow-xs">
          <h4 className="text-xs sm:text-sm font-extrabold text-orange-900 uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#f9690e] text-white flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </span>
            <span>{t('force_sales_title')}</span>
          </h4>
          <div className="space-y-2.5">
            {forceSalesList.map((fs: any) => (
              <Link
                key={fs.id}
                href={localizePath(`/produit/${fs.slug}`, locale)}
                className="group flex items-center gap-3 bg-white p-2.5 rounded-lg shadow-2xs border border-orange-200/80 hover:border-[#f9690e] transition-colors"
              >
                {fs.images?.[0] && (
                  <Image
                    width={96}
                    height={96}
                    src={fs.images[0]}
                    alt={fs.title}
                    className="w-12 h-12 object-contain rounded bg-stone-50 p-0.5 shrink-0 border border-stone-100"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-stone-900 group-hover:text-[#f9690e] leading-tight line-clamp-1 transition-colors">
                    {fs.title}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-[#f9690e] mt-0.5">
                    {formatPrice(fs.price)}
                  </div>
                </div>
                <span className="text-[11px] font-extrabold text-orange-800 bg-orange-100 px-2 py-0.5 rounded-full shrink-0">
                  × {quantity}
                </span>
              </Link>
            ))}
          </div>
          <p className="text-xs text-orange-900/80 mt-3 leading-relaxed font-medium">
            {t('force_sales_msg')}
          </p>
        </div>
      )}

      {/* Variations: Color Swatches + Crisp Charcoal Active Pills (Rahmengrösse, etc.) */}
      {isVariable && attributes.length > 0 && (
        <div className="space-y-5 mb-6">
          {attributes.map((attr) => {
            const isColor = isColorAttribute(attr.name);
            return (
              <div key={attr.name}>
                <div className="flex items-center gap-1.5 mb-2.5">
                  <span className="text-sm font-extrabold text-[#0f172a]">{attr.name}</span>
                  {selectedAttributes[attr.name] && (
                    <span className="text-xs font-semibold text-stone-500">
                      — {selectedAttributes[attr.name]}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {attr.options.map((opt: string) => {
                    const isSelected = selectedAttributes[attr.name] === opt;
                    const swatches = isColor ? resolveColorSwatches(opt) : [];

                    if (isColor && swatches.length > 0) {
                      const bgStyle =
                        swatches.length === 2
                          ? { background: `linear-gradient(135deg, ${swatches[0]} 50%, ${swatches[1]} 50%)` }
                          : { backgroundColor: swatches[0] };

                      return (
                        <button
                          key={opt}
                          type="button"
                          title={opt}
                          aria-label={`${attr.name}: ${opt}`}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedAttributes({ ...selectedAttributes, [attr.name]: opt })}
                          className={`group flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 border text-xs font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'border-[#111827] bg-[#111827] text-white shadow-sm ring-2 ring-[#f9690e]/40'
                              : 'border-stone-300 bg-white text-stone-800 hover:border-stone-900'
                          }`}
                        >
                          <span
                            style={bgStyle}
                            className="w-5 h-5 rounded-full border border-black/20 shrink-0 shadow-inner"
                          />
                          <span>{opt}</span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedAttributes({ ...selectedAttributes, [attr.name]: opt })}
                        className={`min-w-[52px] px-4 py-2.5 rounded-lg border text-sm font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#111827] text-white border-[#111827] shadow-sm'
                            : 'bg-white text-stone-900 border-stone-300 hover:border-stone-900'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quantity + Signature Skewed Orange Add-to-Cart Button */}
      <div ref={actionButtonsRef} className="flex flex-col gap-3.5 mb-6">
        <div className="flex items-stretch gap-3.5 w-full">
          {/* Clean Rounded Qty Box */}
          <div className="flex items-center border border-stone-300 rounded-lg bg-white h-[52px] w-28 sm:w-32 shrink-0 overflow-hidden shadow-2xs">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              aria-label="Menge verringern"
              className="px-3 h-full text-stone-600 hover:bg-stone-100 hover:text-stone-900 font-bold text-base transition-colors cursor-pointer"
            >
              −
            </button>
            <input
              type="text"
              value={quantity}
              readOnly
              aria-label="Menge"
              className="w-full text-center bg-transparent font-extrabold text-sm text-stone-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              aria-label="Menge erhöhen"
              className="px-3 h-full text-stone-600 hover:bg-stone-100 hover:text-stone-900 font-bold text-base transition-colors cursor-pointer"
            >
              +
            </button>
          </div>

          {/* Skewed Parallelogram Vibrant Orange CTA */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isVariable && !currentVariation}
            className={`flex-1 h-[52px] -skew-x-[12deg] rounded-md font-black text-xs sm:text-sm uppercase tracking-[0.1em] transition-all cursor-pointer flex items-center justify-center ${
              isVariable && !currentVariation
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : 'bg-[#f9690e] hover:bg-[#ea580c] active:scale-[0.99] text-white shadow-lg shadow-orange-500/30'
            }`}
          >
            <span className="inline-flex items-center gap-2 skew-x-[12deg] px-4">
              <span>
                {isVariable && !currentVariation ? t('select_options_btn') : t('add_to_cart')}
              </span>
              {!(isVariable && !currentVariation) && <span aria-hidden="true">→</span>}
            </span>
          </button>
        </div>

        {enableBuyNow && (
          <button
            type="button"
            onClick={handleBuyNow}
            className="w-full bg-[#111827] hover:bg-stone-800 text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-lg transition shadow-sm py-3 cursor-pointer"
          >
            {t('buy_now')}
          </button>
        )}
      </div>

      {/* Reassurance / Trust Card with Crisp Orange Checkmarks */}
      <div className="bg-[#f4f6f8] border border-stone-200/70 rounded-xl p-4 sm:p-5 mb-6 space-y-2">
        {trustPoints.map((point, idx) => (
          <div key={idx} className="flex items-start gap-2.5 text-sm font-semibold text-[#0f172a]">
            <svg
              className="w-4 h-4 text-[#f9690e] mt-0.5 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
            <span className="leading-snug whitespace-pre-wrap">{point}</span>
          </div>
        ))}
      </div>

      {/* Sale Together UI */}
      {saleTogetherList.length > 0 && (
        <div className="mb-6 border border-stone-200 rounded-xl p-4 bg-stone-50/60">
          <h4 className="text-sm font-bold text-stone-900 mb-3">{t('frequently_bought_together')}</h4>
          <div className="space-y-2.5">
            {saleTogetherList.map((st: any) => (
              <label
                key={st.id}
                className="flex items-center gap-3 cursor-pointer p-2 hover:bg-white rounded-lg transition border border-transparent hover:border-stone-200"
              >
                <input
                  type="checkbox"
                  checked={selectedSaleTogether.includes(st.id)}
                  onChange={(e) => {
                    if (e.target.checked) setSelectedSaleTogether((prev) => [...prev, st.id]);
                    else setSelectedSaleTogether((prev) => prev.filter((id) => id !== st.id));
                  }}
                  className="w-4 h-4 text-[#f9690e] rounded border-stone-300 focus:ring-[#f9690e]"
                />
                {st.images?.[0] && (
                  <Image
                    width={800}
                    height={800}
                    src={st.images[0]}
                    alt={st.title}
                    className="w-12 h-12 object-cover rounded bg-white border border-stone-100"
                  />
                )}
                <div className="flex-1">
                  <div className="text-sm font-medium text-stone-900 leading-tight line-clamp-1">{st.title}</div>
                  <div className="text-sm font-bold text-[#f9690e]">{formatPrice(st.price)}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Secondary Utility Actions */}
      <div className="flex flex-wrap gap-2.5 mb-6">
        <button
          type="button"
          onClick={handleToggleWishlist}
          className={`flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-lg border transition cursor-pointer ${
            isWishlisted
              ? 'bg-[#f9690e] text-white border-[#f9690e]'
              : 'text-stone-700 hover:text-[#f9690e] hover:border-[#f9690e]/50 bg-white border-stone-200'
          }`}
        >
          <svg className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          {isWishlisted ? t('remove_wishlist') : t('add_wishlist')}
        </button>
        <button
          type="button"
          onClick={() => router.push('/compare')}
          className="flex items-center gap-2 text-xs font-bold text-stone-700 hover:text-[#f9690e] hover:border-[#f9690e]/50 bg-white px-3.5 py-2 rounded-lg border border-stone-200 transition cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
          {t('compare')}
        </button>
        <button
          type="button"
          onClick={() => router.push(`/${contactSlug}`)}
          className="flex items-center gap-2 text-xs font-bold text-stone-700 hover:text-[#f9690e] hover:border-[#f9690e]/50 bg-white px-3.5 py-2 rounded-lg border border-stone-200 transition cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {t('ask_question')}
        </button>
      </div>

      {/* Mobile Sticky Bottom Add-to-Cart Bar */}
      {showStickyBar && (
        <aside
          aria-label={t('quick_actions_aria')}
          className="lg:hidden fixed bottom-[52px] left-0 right-0 bg-white/95 backdrop-blur-md border-t border-stone-200 z-50 p-2.5 px-4 shadow-[0_-4px_15px_rgba(0,0,0,0.1)] flex items-center justify-between gap-3 animate-in slide-in-from-bottom duration-200 pb-safe"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {product.images?.[0] && (
              <div className="w-10 h-10 rounded-lg bg-stone-100 overflow-hidden shrink-0 border border-stone-200 relative">
                <Image
                  src={currentVariation?.image || product.images[0]}
                  alt={product.title}
                  width={40}
                  height={40}
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-stone-900 truncate leading-tight">{product.title}</p>
              <p className="text-xs font-black text-[#f9690e]">{formatPrice(currentPrice)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isVariable && !currentVariation}
            className={`font-extrabold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl shrink-0 shadow-md transition-all cursor-pointer ${
              isVariable && !currentVariation
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : 'bg-[#f9690e] hover:bg-[#ea580c] active:scale-95 text-white'
            }`}
          >
            {isVariable && !currentVariation ? t('select_options_btn') : t('add_to_cart')}
          </button>
        </aside>
      )}
    </div>
  );
}
