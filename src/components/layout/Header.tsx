'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useEffect, useState, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
const LoginModal = dynamic(() => import('@/components/auth/LoginModal'), { ssr: false });
const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer'), { ssr: false });
const WishlistDrawer = dynamic(() => import('@/components/wishlist/WishlistDrawer'), { ssr: false });
import { searchProducts } from '@/actions/public';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
const MobileSidebar = dynamic(() => import('@/components/layout/MobileSidebar'), { ssr: false });
const MobileSearchOverlay = dynamic(() => import('@/components/layout/MobileSearchOverlay'), { ssr: false });
import { useTranslations, useLocale } from 'next-intl';
import Price from '@/components/Price';
import { getUserRole } from '@/actions/auth';
import CurrencySwitcher from '@/components/layout/CurrencySwitcher';
import { localizePath } from '@/lib/i18nRouting';

type CategoryItem = {
  id: string;
  name: string;
  slug: string | null;
  parentId?: string | null;
};

type CategoryNode = CategoryItem & {
  children: CategoryNode[];
};

type HeaderProps = {
  announcement?: string;
  logoImage?: string;
  headerLogoHeight?: string;
  mobileLogoHeight?: string;
  menuLinks?: Array<{ label: string; url: string }>;
  topBarLinks?: Array<{ label: string; icon: string; url: string }>;
  loginText?: string;
  myAccountText?: string;
  adminDashboardText?: string;
  topBarBgColor?: string;
  topBarTextColor?: string;
  categories?: CategoryItem[];
  searchBorderColor?: string;
  searchPlaceholder?: string;
  searchBtnText?: string;
  searchBtnBgColor?: string;
  searchBtnTextColor?: string;
  showNew?: boolean;
  showHot?: boolean;
  showSale?: boolean;
  mobileAboutTitle?: string;
  mobileAboutDesc?: string;
  mobileMenuLinks?: Array<{ label: string; url: string }>;
  mobileContactAddress?: string;
  mobileContactPhone?: string;
  mobileContactEmail?: string;
  mobileContactWebsite?: string;
  mobileHeaderBorderColor?: string;
  allCategoriesBgColor?: string;
  allCategoriesTextColor?: string;
  userRole?: 'ADMIN' | 'CUSTOMER' | null;
};

export default function Header({
  logoImage = '',
  mobileLogoHeight = '48',
  menuLinks = [],
  categories = [],
  searchPlaceholder = 'Produkte suchen...',
  mobileAboutTitle = '',
  mobileAboutDesc = '',
  mobileMenuLinks = [],
  mobileContactAddress = '',
  mobileContactPhone = '',
  mobileContactEmail = '',
  mobileContactWebsite = '',
  userRole = null,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cartStore = useCartStore();
  const wishlistStore = useWishlistStore();

  const cartItems = cartStore.getTotalItems();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);

  const [actualUserRole, setActualUserRole] = useState<'ADMIN' | 'CUSTOMER' | null>(userRole);

  const t = useTranslations('Header');
  const locale = useLocale();

  // Detect homepage so header floats transparently over the full-immersive hero
  const isHomePage = pathname === '/' || pathname === '/de' || pathname === '/de/';

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const megaMenuTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
    getUserRole().then((role) => {
      setActualUserRole(role as 'ADMIN' | 'CUSTOMER' | null);
    });
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMegaMenuOpen(false);
    setIsDesktopSearchOpen(false);
  }, [pathname]);

  // Close dropdowns on outside click or Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchPanelRef.current && !searchPanelRef.current.contains(event.target as Node)) {
        setIsDesktopSearchOpen(false);
      }
      if (megaMenuRef.current && !megaMenuRef.current.contains(event.target as Node)) {
        setIsMegaMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMegaMenuOpen(false);
        setIsDesktopSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isDesktopSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [isDesktopSearchOpen]);

  // Live search debounce
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true);
        try {
          const results = await searchProducts(searchQuery, 'all');
          setSearchResults(results);
        } catch (err) {
          console.error('Search error', err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsDesktopSearchOpen(false);
      router.push(localizePath(`/search?q=${encodeURIComponent(searchQuery.trim())}`, locale));
    }
  };

  // Build structured category tree (Parent -> Subcategories -> Sub-subcategories)
  // If all categories live under a single wrapper root (e.g. "Fahrrad"), unwrap it so its children
  // become the horizontal main columns of the Mega Menu.
  const { megaMenuColumns, wrapperRoot } = useMemo<{
    megaMenuColumns: CategoryNode[];
    wrapperRoot: CategoryNode | null;
  }>(() => {
    if (!categories || categories.length === 0) {
      return { megaMenuColumns: [], wrapperRoot: null };
    }
    const nodeMap = new Map<string, CategoryNode>();
    for (const cat of categories) {
      nodeMap.set(cat.id, { ...cat, children: [] });
    }
    const roots: CategoryNode[] = [];
    for (const node of nodeMap.values()) {
      if (node.parentId && nodeMap.has(node.parentId)) {
        nodeMap.get(node.parentId)!.children.push(node);
      } else {
        roots.push(node);
      }
    }

    const sortRecursive = (nodes: CategoryNode[]) => {
      nodes.sort((a, b) => a.name.localeCompare(b.name, 'de'));
      for (const n of nodes) {
        if (n.children.length > 0) sortRecursive(n.children);
      }
    };
    sortRecursive(roots);

    if (roots.length === 1 && roots[0].children.length > 0) {
      const cols = [...roots[0].children];
      cols.sort((a, b) => {
        if (b.children.length > 0 && a.children.length === 0) return 1;
        if (a.children.length > 0 && b.children.length === 0) return -1;
        return a.name.localeCompare(b.name, 'de');
      });
      return { megaMenuColumns: cols, wrapperRoot: roots[0] };
    }

    roots.sort((a, b) => {
      if (b.children.length > 0 && a.children.length === 0) return 1;
      if (a.children.length > 0 && b.children.length === 0) return -1;
      return a.name.localeCompare(b.name, 'de');
    });
    return { megaMenuColumns: roots, wrapperRoot: null };
  }, [categories]);

  const openMegaMenu = () => {
    if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    setIsMegaMenuOpen(true);
  };

  const closeMegaMenuDelayed = () => {
    if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    megaMenuTimeoutRef.current = setTimeout(() => {
      setIsMegaMenuOpen(false);
    }, 180);
  };

  const isNavActive = (href: string) => {
    const cleanPath = (pathname || '/').replace(/^\/de(?=\/|$)/, '') || '/';
    const cleanHref = href.replace(/^\/de(?=\/|$)/, '') || '/';
    if (cleanHref === '/') return cleanPath === '/';
    return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
  };

  const resolvedLogoSrc =
    logoImage && logoImage !== '/logo.png' && logoImage !== '/logo.jpg'
      ? logoImage
      : '/logo-ham-bike.png';

  const isDarkSurface = isHomePage;

  return (
    <>
      <header
        ref={megaMenuRef}
        className={`w-full z-50 transition-all duration-300 ${
          isHomePage
            ? scrolled
              ? 'fixed top-0 left-0 right-0 bg-[#111111]/88 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)]'
              : 'fixed top-0 left-0 right-0 bg-transparent'
            : 'sticky top-0 bg-white/95 backdrop-blur-xl border-b border-stone-200/80 shadow-sm'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
          {/* LEFT: HAM BIKE Logo */}
          <Link
            href={localizePath('/', locale)}
            className={`flex-shrink-0 flex items-center transition-transform hover:scale-[1.02] ${
              isHomePage
                ? 'bg-white/95 backdrop-blur-md rounded-xl px-3 py-1.5 shadow-lg shadow-black/20'
                : ''
            }`}
          >
            <Image
              src={resolvedLogoSrc}
              alt="HAM BIKE"
              width={210}
              height={62}
              className="object-contain h-10 sm:h-11 w-auto max-w-[165px] sm:max-w-[205px]"
              priority
            />
          </Link>

          {/* CENTER: Skewed Parallelogram Navigation Bar (Desktop) */}
          <nav
            aria-label="Hauptnavigation"
            className="hidden lg:flex items-center justify-center flex-1 px-4"
          >
            <div className="relative inline-flex items-center gap-1 px-2.5 py-1.5 -skew-x-[18deg] rounded-[6px] bg-gradient-to-r from-[#141414]/82 via-[#1b130f]/86 to-[#291408]/82 backdrop-blur-xl border border-[#f9690e]/65 shadow-[0_4px_24px_rgba(249,105,14,0.28),inset_0_1px_0_rgba(255,255,255,0.16)] after:content-[''] after:absolute after:inset-y-0 after:-right-[1px] after:w-[3px] after:rounded-r-[6px] after:bg-gradient-to-b after:from-[#ff9e44] after:via-[#f9690e] after:to-[#ea580c] after:shadow-[0_0_14px_#f9690e]">
              {/* 1. Startseite */}
              <Link
                href={localizePath('/', locale)}
                className={`relative px-5 py-1.5 rounded-[4px] text-[13px] font-bold tracking-wide transition-all duration-200 ${
                  isNavActive('/')
                    ? 'bg-gradient-to-r from-[#f9690e] to-[#ff8533] text-white shadow-[0_0_18px_rgba(249,105,14,0.65)]'
                    : 'text-white/90 hover:text-[#ff9e44]'
                }`}
              >
                <span className="inline-block skew-x-[18deg]">Startseite</span>
              </Link>

              {/* 2. Shop */}
              <Link
                href={localizePath('/shop', locale)}
                className={`relative px-5 py-1.5 rounded-[4px] text-[13px] font-bold tracking-wide transition-all duration-200 ${
                  isNavActive('/shop')
                    ? 'bg-gradient-to-r from-[#f9690e] to-[#ff8533] text-white shadow-[0_0_18px_rgba(249,105,14,0.65)]'
                    : 'text-white/90 hover:text-[#ff9e44]'
                }`}
              >
                <span className="inline-block skew-x-[18deg]">Shop</span>
              </Link>

              {/* 3. Kategorien (Mega Menu Trigger) */}
              <div
                className="relative"
                onMouseEnter={openMegaMenu}
                onMouseLeave={closeMegaMenuDelayed}
              >
                <button
                  type="button"
                  onClick={() => setIsMegaMenuOpen((prev) => !prev)}
                  aria-expanded={isMegaMenuOpen}
                  className={`relative px-5 py-1.5 rounded-[4px] text-[13px] font-bold tracking-wide transition-all duration-200 flex items-center cursor-pointer ${
                    isMegaMenuOpen
                      ? 'bg-gradient-to-r from-[#f9690e] to-[#ff8533] text-white shadow-[0_0_18px_rgba(249,105,14,0.65)]'
                      : 'text-white/90 hover:text-[#ff9e44]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 skew-x-[18deg]">
                    <span>Kategorien</span>
                    <svg
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isMegaMenuOpen ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>
              </div>

              {/* 4. Blog */}
              <Link
                href={localizePath('/blog', locale)}
                className={`relative px-5 py-1.5 rounded-[4px] text-[13px] font-bold tracking-wide transition-all duration-200 ${
                  isNavActive('/blog')
                    ? 'bg-gradient-to-r from-[#f9690e] to-[#ff8533] text-white shadow-[0_0_18px_rgba(249,105,14,0.65)]'
                    : 'text-white/90 hover:text-[#ff9e44]'
                }`}
              >
                <span className="inline-block skew-x-[18deg]">Blog</span>
              </Link>

              {/* 5. Kontakt */}
              <Link
                href={localizePath('/contact', locale)}
                className={`relative px-5 py-1.5 rounded-[4px] text-[13px] font-bold tracking-wide transition-all duration-200 ${
                  isNavActive('/contact')
                    ? 'bg-gradient-to-r from-[#f9690e] to-[#ff8533] text-white shadow-[0_0_18px_rgba(249,105,14,0.65)]'
                    : 'text-white/90 hover:text-[#ff9e44]'
                }`}
              >
                <span className="inline-block skew-x-[18deg]">Kontakt</span>
              </Link>
            </div>
          </nav>

          {/* RIGHT: Currency Switcher + Search + Account + Cart (+ Mobile Menu) */}
          <div className="flex items-center gap-2 sm:gap-3.5 flex-shrink-0">
            {/* Currency Switcher (CHF / EUR) */}
            <div className="hidden sm:block">
              <CurrencySwitcher variant="topbar" dark={isDarkSurface} />
            </div>
            <div className="sm:hidden">
              <CurrencySwitcher variant="compact" />
            </div>

            {/* Search Icon */}
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  setIsMobileSearchOpen(true);
                } else {
                  setIsDesktopSearchOpen((prev) => !prev);
                }
              }}
              aria-label={t('search_button')}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isDarkSurface
                  ? 'text-white hover:text-[#f9690e] hover:bg-white/10'
                  : 'text-stone-800 hover:text-[#f9690e] hover:bg-orange-50'
              }`}
            >
              <svg className="w-5 h-5 sm:w-[22px] sm:h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {/* Account / User Icon */}
            {actualUserRole === 'ADMIN' ? (
              <Link
                href="/admin"
                aria-label="Admin"
                className={`p-2 rounded-full transition-colors ${
                  isDarkSurface
                    ? 'text-white hover:text-[#f9690e] hover:bg-white/10'
                    : 'text-stone-800 hover:text-[#f9690e] hover:bg-orange-50'
                }`}
              >
                <svg className="w-5 h-5 sm:w-[22px] sm:h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            ) : actualUserRole === 'CUSTOMER' ? (
              <Link
                href={localizePath('/account', locale)}
                aria-label={t('my_account')}
                className={`p-2 rounded-full transition-colors ${
                  isDarkSurface
                    ? 'text-white hover:text-[#f9690e] hover:bg-white/10'
                    : 'text-stone-800 hover:text-[#f9690e] hover:bg-orange-50'
                }`}
              >
                <svg className="w-5 h-5 sm:w-[22px] sm:h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                aria-label={t('login')}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  isDarkSurface
                    ? 'text-white hover:text-[#f9690e] hover:bg-white/10'
                    : 'text-stone-800 hover:text-[#f9690e] hover:bg-orange-50'
                }`}
              >
                <svg className="w-5 h-5 sm:w-[22px] sm:h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>
            )}

            {/* Cart Icon with Vibrant HAM BIKE Orange Badge */}
            <button
              type="button"
              onClick={() => cartStore.setIsOpen(true)}
              aria-label={t('cart')}
              className={`relative p-2 rounded-full transition-colors cursor-pointer ${
                isDarkSurface
                  ? 'text-white hover:text-[#f9690e] hover:bg-white/10'
                  : 'text-stone-800 hover:text-[#f9690e] hover:bg-orange-50'
              }`}
            >
              <svg className="w-5 h-5 sm:w-[23px] sm:h-[23px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#f9690e] text-white text-[11px] font-extrabold flex items-center justify-center shadow-[0_0_10px_rgba(249,105,14,0.65)]">
                {mounted ? cartItems : 0}
              </span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Menü"
              className={`lg:hidden p-2 rounded-full transition-colors cursor-pointer ${
                isDarkSurface
                  ? 'text-white hover:text-[#f9690e] hover:bg-white/10'
                  : 'text-stone-800 hover:text-[#f9690e] hover:bg-orange-50'
              }`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* STRUCTURED KATEGORIEN MEGA MENU (Desktop - Horizontal Main Categories + Subcategories Underneath) */}
        {isMegaMenuOpen && (
          <div
            onMouseEnter={openMegaMenu}
            onMouseLeave={closeMegaMenuDelayed}
            className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-full mt-1 w-[min(95vw,1260px)] z-50 animate-in fade-in slide-in-from-top-2 duration-150"
          >
            <div className="rounded-2xl bg-[#141414]/96 backdrop-blur-2xl border border-[#f9690e]/40 shadow-[0_24px_64px_rgba(0,0,0,0.55)] overflow-hidden text-white">
              {/* Top Orange Accent Bar */}
              <div className="h-1 w-full bg-gradient-to-r from-[#f9690e] via-[#ff8c38] to-[#ea580c]" />

              <div className="p-6 xl:p-7 max-h-[72vh] overflow-y-auto overflow-x-auto">
                {megaMenuColumns.length > 0 ? (
                  <div className="flex flex-row items-start gap-6 xl:gap-8 min-w-max lg:min-w-0">
                    {megaMenuColumns.map((mainCat) => (
                      <div key={mainCat.id} className="flex-1 min-w-[165px] space-y-3">
                        {/* Main Category Horizontal Column Header */}
                        <Link
                          href={localizePath(`/${mainCat.slug || mainCat.id}`, locale)}
                          onClick={() => setIsMegaMenuOpen(false)}
                          className="group flex items-center justify-between gap-2 pb-2.5 border-b border-white/15 text-[13px] font-extrabold uppercase tracking-wider text-white hover:text-[#f9690e] transition-colors whitespace-nowrap"
                        >
                          <span className="flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-[#f9690e] inline-block shrink-0" />
                            <span>{mainCat.name}</span>
                          </span>
                          <svg
                            className="w-3.5 h-3.5 text-[#f9690e] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>

                        {/* Subcategories Stacked Underneath Each Main Category */}
                        {mainCat.children.length > 0 ? (
                          <ul className="space-y-2">
                            {mainCat.children.map((subCat) => (
                              <li key={subCat.id} className="space-y-1">
                                <Link
                                  href={localizePath(`/${subCat.slug || subCat.id}`, locale)}
                                  onClick={() => setIsMegaMenuOpen(false)}
                                  className="group flex items-center gap-2 text-[13px] font-semibold text-stone-200 hover:text-[#f9690e] transition-colors py-0.5"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#f9690e]/70 group-hover:bg-[#f9690e] transition-colors shrink-0" />
                                  <span className="group-hover:translate-x-0.5 transition-transform">
                                    {subCat.name}
                                  </span>
                                </Link>

                                {/* Third-level subcategories underneath */}
                                {subCat.children.length > 0 && (
                                  <ul className="pl-3.5 space-y-1 border-l border-white/10 ml-0.5">
                                    {subCat.children.map((grandChild) => (
                                      <li key={grandChild.id}>
                                        <Link
                                          href={localizePath(`/${grandChild.slug || grandChild.id}`, locale)}
                                          onClick={() => setIsMegaMenuOpen(false)}
                                          className="block text-xs text-stone-400 hover:text-[#ff8c38] transition-colors py-0.5"
                                        >
                                          {grandChild.name}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <Link
                            href={localizePath(`/${mainCat.slug || mainCat.id}`, locale)}
                            onClick={() => setIsMegaMenuOpen(false)}
                            className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-[#f9690e] transition-colors"
                          >
                            <span>Alle Produkte ansehen</span>
                            <span>→</span>
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-sm text-stone-400">
                    Noch keine Kategorien angelegt. Entdecken Sie alle Produkte im Shop.
                  </div>
                )}
              </div>

              {/* Mega Menu Bottom Bar */}
              <div className="px-7 py-3.5 bg-black/50 border-t border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs text-stone-400">
                  <span>
                    Entdecken Sie das gesamte Sortiment von <strong className="text-white">HAM BIKE</strong>
                  </span>
                  {wrapperRoot && (
                    <Link
                      href={localizePath(`/${wrapperRoot.slug || wrapperRoot.id}`, locale)}
                      onClick={() => setIsMegaMenuOpen(false)}
                      className="text-[#f9690e] hover:text-[#ff8c38] font-semibold underline underline-offset-2"
                    >
                      Alle {wrapperRoot.name} →
                    </Link>
                  )}
                </div>
                <Link
                  href={localizePath('/shop', locale)}
                  onClick={() => setIsMegaMenuOpen(false)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#f9690e] hover:bg-[#ea580c] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white transition-all shadow-md shadow-orange-600/30 shrink-0"
                >
                  <span>Alle Produkte ansehen</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* DESKTOP FLOATING SEARCH OVERLAY */}
        {isDesktopSearchOpen && (
          <div
            ref={searchPanelRef}
            className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[min(90vw,680px)] z-50 animate-in fade-in slide-in-from-top-2 duration-150"
          >
            <div className="rounded-2xl bg-[#141414]/96 backdrop-blur-2xl border border-[#f9690e]/45 shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-4">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <svg
                    className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-stone-400 focus:outline-none focus:border-[#f9690e]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#f9690e] hover:bg-[#ea580c] text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {t('search_button')}
                </button>
              </form>

              {searchQuery.trim().length >= 2 && (
                <div className="mt-3 max-h-80 overflow-y-auto divide-y divide-white/10">
                  {isSearching ? (
                    <div className="py-4 text-center text-xs text-stone-400">Suche läuft...</div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((prod) => (
                      <Link
                        key={prod.id}
                        href={localizePath(`/produit/${prod.slug}`, locale)}
                        onClick={() => setIsDesktopSearchOpen(false)}
                        className="flex items-center gap-3 py-2.5 px-2 rounded-lg hover:bg-white/5 transition-colors"
                      >
                        <div className="w-11 h-11 rounded-lg bg-white overflow-hidden shrink-0 flex items-center justify-center">
                          {prod.images?.[0] ? (
                            <Image
                              src={prod.images[0]}
                              alt={prod.title}
                              width={44}
                              height={44}
                              className="object-contain w-full h-full"
                            />
                          ) : (
                            <span className="text-[10px] text-stone-400">Bild</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{prod.title}</p>
                          <p className="text-xs font-bold text-[#f9690e]">
                            <Price amount={prod.price} />
                          </p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="py-4 text-center text-xs text-stone-400">
                      Keine Produkte für &bdquo;{searchQuery}&ldquo; gefunden.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

      <CartDrawer
        isOpen={cartStore.isOpen}
        onClose={() => cartStore.setIsOpen(false)}
      />

      <WishlistDrawer
        isOpen={wishlistStore.isOpen}
        onClose={() => wishlistStore.setIsOpen(false)}
      />

      <MobileBottomNav
        onSearchClick={() => setIsMobileSearchOpen(true)}
        onLoginClick={() => setIsLoginModalOpen(true)}
        userRole={actualUserRole}
        onCartClick={() => cartStore.setIsOpen(true)}
      />

      <MobileSearchOverlay
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
        placeholder={searchPlaceholder}
      />

      <MobileSidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        logoImage={logoImage}
        logoHeight={mobileLogoHeight}
        aboutTitle={mobileAboutTitle}
        aboutDesc={mobileAboutDesc}
        menuLinks={menuLinks && menuLinks.length > 0 ? menuLinks : mobileMenuLinks}
        contactAddress={mobileContactAddress}
        contactPhone={mobileContactPhone}
        contactEmail={mobileContactEmail}
        contactWebsite={mobileContactWebsite}
        categories={categories}
      />
    </>
  );
}
