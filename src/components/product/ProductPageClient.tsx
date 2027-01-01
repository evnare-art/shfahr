'use client';

import { useState } from 'react';
import ProductGallery from './ProductGallery';
import ProductActions from './ProductActions';
import Link from 'next/link';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import { localizePath } from '@/lib/i18nRouting';

const Star = ({ filled = true }: { filled?: boolean }) => (
  <svg
    className={`w-4 h-4 ${filled ? 'text-[#f9690e]' : 'text-stone-300'}`}
    fill="currentColor"
    viewBox="0 0 20 20"
  >
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

function stripHtmlTags(html?: string | null): string {
  if (!html) return '';
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface ProductPageClientProps {
  product: {
    id: string;
    title: string;
    shortDescription?: string | null;
    price: number;
    compareAtPrice?: number | null;
    discountLabel?: string | null;
    type: string;
    stock: number | null;
    images: string[];
    attributes?: { name: string; options: string[] }[];
    variations?: { id: string; price: string; stock?: string; image?: string; attributes: Record<string, string> }[];
    brand?: { name: string; slug?: string | null; logo?: string | null } | null;
    categories?: { id: string; name: string; slug?: string | null }[];
    tags?: { id?: string; name: string; slug?: string | null }[];
    reviews?: { rating: number }[];
    [key: string]: any;
  };
  enableBuyNow?: boolean;
  storeName?: string;
  translations?: {
    sku: string;
    categories: string;
    tags: string;
    sold: string;
    customer_reviews: string;
    uncategorized: string;
    brand: string;
    gtin_label?: string;
  };
  shippingInfo?: string[];
  contactSlug?: string;
}

export default function ProductPageClient({
  product,
  enableBuyNow = false,
  translations,
  shippingInfo,
  contactSlug = 'contact',
}: ProductPageClientProps) {
  const [variationImage, setVariationImage] = useState<string | null>(null);
  const locale = useLocale();

  const reviews = product.reviews || [];
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((acc: number, curr: any) => acc + curr.rating, 0) / reviews.length
      : 0;

  const t = translations;
  const cleanShortDesc = stripHtmlTags(product.shortDescription);
  const topBadgeText = product.discountLabel?.trim() || 'NEUE SAISON';

  return (
    <>
      {/* Gallery — displays active variation image with priority */}
      <ProductGallery
        images={product.images}
        title={product.title}
        discountLabel={product.discountLabel}
        compareAtPrice={product.compareAtPrice}
        price={product.price}
        activeVariationImage={variationImage}
      />

      {/* Right Column: Badge + Brand, Sporty Title, Short Desc, Price, Variations, Skewed CTA, Reassurance */}
      <div className="w-full lg:w-1/2 flex flex-col">
        {/* Top Row: Orange Season/Promo Badge + Brand Display */}
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          <span className="inline-flex items-center rounded-md bg-[#f9690e] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.1em] text-white shadow-xs">
            {topBadgeText}
          </span>

          {product.brand && (
            <Link
              href={localizePath(
                `/search?q=${encodeURIComponent(product.brand.name)}`,
                locale
              )}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-stone-50 hover:border-[#f9690e]/50 hover:bg-orange-50/40 px-3 py-1 transition-colors"
            >
              {product.brand.logo ? (
                <Image
                  width={120}
                  height={32}
                  src={product.brand.logo}
                  alt={product.brand.name}
                  className="h-5 w-auto object-contain"
                />
              ) : (
                <span className="text-[11px] font-black uppercase tracking-[0.12em] text-stone-900">
                  {product.brand.name}
                </span>
              )}
            </Link>
          )}
        </div>

        {/* Sporty Bold Uppercase Product Title */}
        <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#0f172a] leading-[1.08] mb-3">
          {product.title}
        </h1>

        {/* Short Description Summary */}
        {cleanShortDesc && (
          <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed mb-4 line-clamp-3">
            {cleanShortDesc}
          </p>
        )}

        {/* Compact Reviews Row (only if reviews exist) */}
        {reviews.length > 0 && (
          <div className="flex items-center gap-2 mb-4 text-xs sm:text-sm text-stone-500">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} filled={i <= Math.round(avgRating)} />
              ))}
            </div>
            <span className="font-medium text-stone-600">
              {t?.customer_reviews ?? `${reviews.length}`}
            </span>
          </div>
        )}

        {/* Actions: Orange Price, Color Swatches & Frame Size Pills, Qty + Skewed Orange CTA, Trust Box */}
        <ProductActions
          product={product as any}
          enableBuyNow={enableBuyNow}
          onVariationChange={(image: string | null) => setVariationImage(image)}
          shippingInfo={shippingInfo}
          contactSlug={contactSlug}
        />

        {/* Meta Footer */}
        <div className="space-y-1.5 text-xs sm:text-sm text-stone-600 pt-4 border-t border-stone-200/80">
          <p>
            <span className="font-semibold text-stone-900">{t?.sku ?? 'Artikel-Nr.:'} </span>
            <span className="font-mono">{product.id.split('-')[0].toUpperCase()}</span>
          </p>
          {product.brand && (
            <p>
              <span className="font-semibold text-stone-900">{t?.brand ?? 'Marke:'} </span>
              <Link
                href={localizePath(`/search?q=${encodeURIComponent(product.brand.name)}`, locale)}
                className="font-semibold text-stone-800 hover:text-[#f9690e] transition-colors"
              >
                {product.brand.name}
              </Link>
            </p>
          )}
          <p>
            <span className="font-semibold text-stone-900">{t?.categories ?? 'Kategorien:'} </span>
            {product.categories && product.categories.length > 0
              ? product.categories.map((c: any, index: number) => (
                  <span key={c.id}>
                    <Link
                      href={localizePath(`/${c.slug || c.id}`, locale)}
                      className="hover:text-[#f9690e] hover:underline transition-colors"
                    >
                      {c.name}
                    </Link>
                    {index < product.categories!.length - 1 ? ', ' : ''}
                  </span>
                ))
              : (t?.uncategorized ?? 'Ohne Kategorie')}
          </p>
          {product.tags && product.tags.length > 0 && (
            <p>
              <span className="font-semibold text-stone-900">{t?.tags ?? 'Schlagwörter:'} </span>
              {product.tags.map((tag: any, index: number) => (
                <span key={tag.id || tag.name}>
                  <Link
                    href={localizePath(`/shop?tag=${tag.slug || tag.id}`, locale)}
                    className="hover:text-[#f9690e] hover:underline transition-colors"
                  >
                    {tag.name}
                  </Link>
                  {index < product.tags!.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          )}
          {product.gtin && (
            <p>
              <span className="font-semibold text-stone-900">{t?.gtin_label ?? 'GTIN / EAN:'} </span>
              <span className="font-mono text-stone-600">{product.gtin}</span>
            </p>
          )}
        </div>
      </div>
    </>
  );
}
