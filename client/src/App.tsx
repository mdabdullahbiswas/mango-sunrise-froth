import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
BadgePercent, Check, ChevronDown, Clock, Coins, CupSoda, Droplets, Heart, Leaf, Mail, MapPin, Minus, Moon, Phone,
ArrowUp, Copy, Milk, Plus, RotateCcw, Search, ShoppingBag, Snowflake, Sparkles, Star, Store, Sun, Tag, Timer, Trash2, Truck, X,
} from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { Hero3D } from "./Hero3D";

import heroImg from "./assets/hero.jpg";
import sunriseImg from "./assets/sunrise.jpg";
import classicImg from "./assets/classic.jpg";
import royalImg from "./assets/royal.jpg";
import lassiImg from "./assets/lassi.jpg";
import coconutImg from "./assets/coconut.jpg";
import cloudImg from "./assets/cloud.jpg";
import freshImg from "./assets/fresh.jpg";
import sparkImg from "./assets/spark.jpg";
import goldImg from "./assets/gold.jpg";

const FIELDS = actionFields<typeof Actions>();

/* Real brand logo files in their original colours — never redrawn/recoloured. */
const BRAND_LOGOS = {
  bkash: "https://mfsguide.com/assets/images/logo-bkash.svg",
  nagad: "https://logotyp.us/file/nagad.svg",
  rocket: "https://mfsguide.com/assets/images/logo-rocket.png",
  banglaQr: "https://mfsguide.com/assets/images/logo-bangla-qr.png",
  visa: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Visa_Inc._logo_%282021%E2%80%93present%29.svg/120px-Visa_Inc._logo_%282021%E2%80%93present%29.svg.png?utm_source=commons.wikimedia.org&utm_campaign=parser&utm_content=thumbnail",
  mastercard: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Mastercard_2019_logo.svg/120px-Mastercard_2019_logo.svg.png?utm_source=commons.wikimedia.org&utm_campaign=parser&utm_content=thumbnail",
  whatsapp: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/120px-WhatsApp.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail&_=20220228223904",
} as const;

/* Icon/symbol only (no wordmark): crops the real logo file to its symbol part.
   bKash = pink origami bird, Nagad = running-figure mark, Rocket = paper-plane mark. */
const BRAND_SYMBOLS = {
  /* Generous clear space around each mark; Rocket is shifted so no
     wordmark fragments enter the crop, Nagad so its base is not clipped. */
  bkash: { src: BRAND_LOGOS.bkash, aspect: "425 / 520", imgWidth: "298%", left: "-172%", top: "-3%" },
  nagad: { src: BRAND_LOGOS.nagad, aspect: "245 / 165", imgWidth: "202%", left: "1%", top: "-36%" },
  rocket: { src: BRAND_LOGOS.rocket, aspect: "280 / 225", imgWidth: "202%", left: "-74%", top: "-15%" },
} as const;

function BrandSymbol({ kind, alt, className = "h-10" }: { kind: keyof typeof BRAND_SYMBOLS; alt: string; className?: string }) {
  const c = BRAND_SYMBOLS[kind];
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden ${className}`} style={{ aspectRatio: c.aspect }} role="img" aria-label={alt} title={alt}>
      <img src={c.src} alt="" aria-hidden="true" loading="lazy" className="absolute max-w-none" style={{ width: c.imgWidth, left: c.left, top: c.top }} />
    </span>
  );
}

function PaymentLogos({ compact = false }: { compact?: boolean }) {
  /* One fixed chip size + optically matched mark heights, so every
     payment icon sits on the same baseline grid in footer and checkout. */
  const chip = `pay-chip inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ${compact ? "h-10 w-[4.5rem] px-2" : "h-12 w-20 px-2.5"}`;
  return (
    <>
      <span className={chip}><BrandSymbol kind="bkash" alt="bKash" className={compact ? "h-8" : "h-10"} /></span>
      <span className={chip}><BrandSymbol kind="nagad" alt="Nagad" className={compact ? "h-[1.65rem]" : "h-8"} /></span>
      <span className={chip}><BrandSymbol kind="rocket" alt="Rocket" className={compact ? "h-8" : "h-10"} /></span>
      <span className={chip}><img src={BRAND_LOGOS.banglaQr} alt="Bangla QR" loading="lazy" className={`${compact ? "h-8" : "h-10"} w-auto object-contain`} /></span>
      <span className={chip}><img src={BRAND_LOGOS.visa} alt="Visa" loading="lazy" className={`${compact ? "h-6" : "h-7"} w-auto max-w-full object-contain`} /></span>
      <span className={chip}><img src={BRAND_LOGOS.mastercard} alt="Mastercard" loading="lazy" className={`${compact ? "h-7" : "h-8"} w-auto max-w-full object-contain`} /></span>
    </>
  );
}

/* Realistic filled icons (gradient + shadow, original colours) for location/time/delivery/mail/phone */
function RealIcon({ kind, className = "size-5" }: { kind: "pin"|"clock"|"timer"|"truck"|"mail"|"phone"; className?: string }) {
  const id = kind;
  return (
    <svg viewBox="0 0 48 48" className={`${className} shrink-0 drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]`} aria-hidden="true">
      <defs>
        <linearGradient id={`ri-${id}`} x1="0" y1="0" x2="0" y2="1">
          {kind==="pin" && <><stop offset="0" stopColor="#ff7a59"/><stop offset="1" stopColor="#d90429"/></>}
          {(kind==="clock"||kind==="timer") && <><stop offset="0" stopColor="#7dd3fc"/><stop offset="1" stopColor="#0369a1"/></>}
          {kind==="truck" && <><stop offset="0" stopColor="#4ade80"/><stop offset="1" stopColor="#15803d"/></>}
          {kind==="mail" && <><stop offset="0" stopColor="#fde68a"/><stop offset="1" stopColor="#f59e0b"/></>}
          {kind==="phone" && <><stop offset="0" stopColor="#4ade80"/><stop offset="1" stopColor="#16a34a"/></>}
        </linearGradient>
      </defs>
      {kind==="pin" && <><ellipse cx="24" cy="43" rx="9" ry="3" fill="#000" opacity=".25"/><path d="M24 44C24 44 8 29 8 18a16 16 0 1 1 32 0C40 29 24 44 24 44Z" fill={`url(#ri-${id})`}/><circle cx="24" cy="18" r="7.5" fill="#fff"/><circle cx="24" cy="18" r="4" fill="#d90429"/></>}
      {(kind==="clock"||kind==="timer") && <><circle cx="24" cy="26" r="17" fill="#fff" stroke={`url(#ri-${id})`} strokeWidth="6"/><path d="M24 26V16M24 26l7 5" stroke="#0c4a6e" strokeWidth="4" strokeLinecap="round" fill="none"/><circle cx="24" cy="26" r="3" fill="#0369a1"/>{kind==="timer" && <path d="M18 4h12M24 4v6" stroke="#0369a1" strokeWidth="4" strokeLinecap="round"/>}</>}
      {kind==="truck" && <><rect x="3" y="13" width="24" height="19" rx="3" fill={`url(#ri-${id})`}/><path d="M27 20h9l7 7v5H27z" fill="#166534"/><rect x="30" y="22" width="6" height="5" rx="1" fill="#bae6fd"/><circle cx="13" cy="35" r="5" fill="#1f2937"/><circle cx="13" cy="35" r="2" fill="#e5e7eb"/><circle cx="35" cy="35" r="5" fill="#1f2937"/><circle cx="35" cy="35" r="2" fill="#e5e7eb"/><path d="M6 19h14M6 24h10" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8"/></>}
      {kind==="mail" && <><rect x="4" y="11" width="40" height="27" rx="5" fill={`url(#ri-${id})`}/><path d="M6 14l18 14L42 14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><path d="M6 36l13-11M42 36L29 25" stroke="#b45309" strokeWidth="3" strokeLinecap="round" opacity=".55"/></>}
      {kind==="phone" && <><circle cx="24" cy="24" r="21" fill={`url(#ri-${id})`}/><path d="M16 13c1-1 3-1 4 0l3 4c1 1 1 3 0 4l-2 2a22 22 0 0 0 7 7l2-2c1-1 3-1 4 0l4 3c1 1 1 3 0 4l-2 2c-1 1-3 2-5 1C22 35 13 26 10 17c-1-2 0-4 1-5z" fill="#fff" transform="translate(2 1) scale(.92)"/></>}
    </svg>
  );
}

type ShopData = ApiResponse<typeof api, "listShopData">;
type OrderItem = ShopData["orders"][number]["items"][number];

type Lang = "en" | "bn";
type Category = "all" | "signature" | "smoothie" | "lassi" | "fresh";

interface Product {
  id: string;
  nameEn: string; nameBn: string;
  descEn: string; descBn: string;
  price: number; category: Exclude<Category, "all">;
  kcal: number; baseRating: number; img: string; dairy: boolean;
  tagEn?: string; tagBn?: string;
}

const PRODUCTS: Product[] = [
  { id: "sunrise-froth", nameEn: "Signature Mango Froth", nameBn: "সিগনেচার ম্যাংগো ফ্রথ", descEn: "Velvety Alphonso mango topped with citrus foam and fresh mango cubes.", descBn: "মোলায়েম আলফোনসো আমের ওপর সাইট্রাস ফোম ও তাজা আমের টুকরো।", price: 220, category: "signature", kcal: 240, baseRating: 4.9, img: sunriseImg, dairy: true, tagEn: "Signature", tagBn: "সিগনেচার" },
  { id: "alphonso-classic", nameEn: "Alphonso Classic Smoothie", nameBn: "আলফোনসো ক্লাসিক স্মুদি", descEn: "Rich and creamy, made with pure mango and silky yogurt.", descBn: "খাঁটি আম ও মসৃণ দইয়ে তৈরি ঘন, ক্রিমি স্মুদি।", price: 180, category: "smoothie", kcal: 260, baseRating: 4.8, img: classicImg, dairy: true },
  { id: "royal-lassi", nameEn: "Royal Mango Lassi", nameBn: "রয়েল ম্যাংগো লাচ্ছি", descEn: "Thick curd blended with ripe mango, saffron and pistachio.", descBn: "ঘন দইয়ের সঙ্গে পাকা আম, জাফরান ও পেস্তার সমন্বয়।", price: 160, category: "lassi", kcal: 280, baseRating: 4.9, img: royalImg, dairy: true, tagEn: "Bestseller", tagBn: "বেস্টসেলার" },
  { id: "garden-lassi", nameEn: "Garden Mango Lassi", nameBn: "গার্ডেন ম্যাংগো লাচ্ছি", descEn: "A light lassi with mint, mango pieces and a hint of cardamom.", descBn: "পুদিনা, আমের টুকরো ও এলাচের সুবাসে হালকা লাচ্ছি।", price: 150, category: "lassi", kcal: 230, baseRating: 4.7, img: lassiImg, dairy: true },
  { id: "coconut-cloud", nameEn: "Coconut Cloud Mango", nameBn: "কোকোনাট ক্লাউড ম্যাংগো", descEn: "Mango folded into a coconut-milk cloud, finished with toasted coconut.", descBn: "নারকেল দুধের মোলায়েম ফোমে আম, ওপরে ভাজা নারকেল কুচি।", price: 200, category: "smoothie", kcal: 250, baseRating: 4.8, img: coconutImg, dairy: false },
  { id: "coco-silk", nameEn: "Coco Silk Cooler", nameBn: "কোকো সিল্ক কুলার", descEn: "A silky coconut and mango cooler, garnished with a mango wedge.", descBn: "নারকেল ও আমের মসৃণ কুলার, ওপরে আমের ফালি।", price: 190, category: "smoothie", kcal: 220, baseRating: 4.7, img: cloudImg, dairy: false },
  { id: "fresh-press", nameEn: "Fresh Press Mango Juice", nameBn: "ফ্রেশ প্রেস ম্যাংগো জুস", descEn: "Cold-pressed fresh every day — just mango and ice.", descBn: "প্রতিদিন তাজা কোল্ড-প্রেস করা — শুধু আম ও বরফ।", price: 120, category: "fresh", kcal: 160, baseRating: 4.6, img: freshImg, dairy: false, tagEn: "No added syrup", tagBn: "কৃত্রিম সিরাপমুক্ত" },
  { id: "passion-spark", nameEn: "Passion Mango Spark", nameBn: "প্যাশন ম্যাংগো স্পার্ক", descEn: "Sparkling mango with passion fruit and popping boba.", descBn: "প্যাশন ফল ও পপিং বোবার সঙ্গে ঝকঝকে আমের স্বাদ।", price: 210, category: "fresh", kcal: 180, baseRating: 4.8, img: sparkImg, dairy: false },
  { id: "golden-hour", nameEn: "Golden Hour Shake", nameBn: "গোল্ডেন আওয়ার শেক", descEn: "A classic mango shake with diced mango and fresh mint.", descBn: "আমের টুকরো ও তাজা পুদিনাসহ ক্লাসিক আমের শেক।", price: 195, category: "signature", kcal: 290, baseRating: 4.7, img: goldImg, dairy: true },
];

const SIZES = [
  { id: "regular", en: "Regular", bn: "সাধারণ", delta: 0, ml: "350ml" },
  { id: "large", en: "Large", bn: "বড়", delta: 60, ml: "500ml" },
] as const;
const SUGARS = ["0%", "30%", "50%", "70%", "100%"] as const;
const ICES = [
  { id: "none", en: "No ice", bn: "বরফ ছাড়া" },
  { id: "less", en: "Less ice", bn: "কম বরফ" },
  { id: "regular", en: "Regular ice", bn: "সাধারণ বরফ" },
  { id: "extra", en: "Extra ice", bn: "বেশি বরফ" },
] as const;

const T = {
  en: {
    orderNow: "Order now", exploreMenu: "Explore the menu", heroSub: "Fresh mango, blended to order — exactly your size, sweetness and ice.",
    fresh100: "100% fresh mango", noSyrup: "No artificial syrup", min15: "Ready in about 15 minutes",
    searchPh: "Search mango drinks…", all: "All drinks", signature: "Signature", smoothie: "Smoothies", lassi: "Lassi", fresh: "Fresh & fizzy",
    favorites: "Favourites", menuTitle: "Menu", menuSub: "Select a drink to choose your size, sweetness and ice level.",
    add: "Add", kcal: "kcal", noResults: "No drinks match your search.", clearFilters: "Clear all filters",
    size: "Size", sugar: "Sweetness", ice: "Ice", qty: "Quantity", addToCart: "Add to cart",
    reviews: "Customer reviews", noReviews: "No reviews yet. Be the first to share your experience.",
    yourName: "Your name", yourReview: "Share your experience…", postReview: "Submit review", reviewThanks: "Thank you! Your review has been published.",
    cart: "Your cart", cartEmpty: "Your cart is empty. Add a drink you love to get started.", subtotal: "Subtotal", delivery: "Delivery charge", free: "Free", total: "Total payable",
    checkout: "Checkout", name: "Full name", phone: "Mobile number", address: "Delivery address", payment: "Payment method",
    note: "Order note (optional)", notePh: "Any special instructions for us?", placeOrder: "Confirm order", ordering: "Confirming your order…",
    orderDone: "Your order is confirmed!", orderDoneSub: "We are preparing your drinks and will call you shortly.", orderNo: "Order no.",
    myOrders: "My orders", items: "items", viewCart: "View cart", continueShopping: "Continue browsing",
    addedToCart: "Added to your cart", removedFav: "Removed from favourites", addedFav: "Saved to favourites",
    whyTitle: "Why Mango Juice Bar?", step1T: "Made your way", step1D: "Choose your size, sweetness and ice level.",
    step2T: "Blended fresh", step2D: "We prepare your drink only after you order.",
    step3T: "Delivered chilled", step3D: "At your door within 30–45 minutes.",
    visitTitle: "Visit us", visitSub: "Find us at three locations across Dhaka.",
    openDaily: "Open daily, 9:00 AM – 11:00 PM", callUs: "Call to order",
    reviewsTitle: "What our customers say", cash: "Cash on delivery", bkash: "bKash", nagad: "Nagad", card: "Card",
    fillAll: "Please provide your name, mobile number and delivery address.", onlyFavs: "Showing favourites only",
    about: "About", faq: "FAQ", offers: "Offers", contact: "Contact", darkMode: "Dark mode", lightMode: "Light mode", home: "Mango Juice Bar — go to home",
    aboutTitle: "Fresh sunshine in every glass",
    aboutText: "We select ripe Alphonso and Himsagar mangoes every morning and blend them only after you order — never with artificial syrup.",
    deliveryTitle: "Delivery information",
    deliveryArea: "Delivery available across Dhaka", deliveryTime: "Delivered chilled within 30–45 minutes",
    deliveryFeeText: "Delivery charge: ৳40", freeOver: "Free delivery on orders of ৳800 or more",
    offersTitle: "Offers and Mango Club",
    offer1T: "Free delivery on orders of ৳800+", offer1D: "The delivery charge is removed automatically at checkout.",
    offer2T: "Mango Club points", offer2D: "Earn 1 point for every ৳10 on each confirmed order.",
    yourPoints: "Your Mango Club balance", points: "points", noPoints: "Place your first order to start earning points.",
    faqTitle: "Frequently asked questions",
    trackPh: "Enter order number, e.g. 12", trackBtn: "Track order", trackNotFound: "We could not find an order with that number.",
    stConfirmed: "Order confirmed", stBlending: "Being prepared", stOnWay: "Out for delivery", stDelivered: "Delivered",
    addForFree: "Add", freeHint: "more to enjoy free delivery",
    payments: "Accepted payment methods", rights: "All rights reserved.", privacy: "Privacy policy", terms: "Terms of service",
    emailLabel: "Email us", sort: "Sort by", sortPopular: "Most popular", sortPriceLow: "Price: low to high", sortPriceHigh: "Price: high to low", sortRating: "Highest rated",
    summary: "Order summary", freeUnlocked: "You have unlocked free delivery", checkoutSub: "Almost there — confirm your details to place the order.", detailsTitle: "Delivery details", secureNote: "Your details are used only to deliver this order.", promo: "Promo code", promoPh: "e.g. MANGO10", apply: "Apply", discount: "Discount", promoApplied: "Promo code applied successfully.", promoInvalid: "This promo code is not valid.",
    reorder: "Order again", copyAddress: "Copy address", copied: "Address copied to clipboard.", backTop: "Back to top",
    containsMilk: "Contains dairy", dairyFree: "Dairy-free", whatsapp: "WhatsApp",
    slot: "Preferred delivery time", slotAsap: "As soon as possible", slot1h: "In approximately 1 hour", slot2h: "In approximately 2 hours", slotEvening: "This evening",
    privacyText: "Your name, mobile number and address are used solely to process and deliver your order. We never sell your personal information. Your order history is retained for order tracking and Mango Club points. For any questions, please contact hello@mangojuicebar.com.",
    close: "Close", details: "View details", photo: "Photo", star: "star", stars: "stars", reviewCount: "reviews",
    termsText: "Preparation begins immediately after your order is confirmed. To cancel, please call us within 5 minutes. If anything is wrong with your order, let us know within one hour and we will remake it or arrange a refund.",
  },
  bn: {
    orderNow: "অর্ডার করুন", exploreMenu: "মেনু দেখুন", heroSub: "অর্ডারের পরই তাজা আম ব্লেন্ড করা হয় — পরিমাণ, মিষ্টি ও বরফ সম্পূর্ণ আপনার পছন্দ অনুযায়ী।",
    fresh100: "১০০% তাজা আম", noSyrup: "কৃত্রিম সিরাপমুক্ত", min15: "প্রায় ১৫ মিনিটে প্রস্তুত",
    searchPh: "পছন্দের পানীয় খুঁজুন…", all: "সব পানীয়", signature: "সিগনেচার", smoothie: "স্মুদি", lassi: "লাচ্ছি", fresh: "তাজা ও ঝকঝকে",
    favorites: "পছন্দের তালিকা", menuTitle: "মেনু", menuSub: "পছন্দের পানীয় নির্বাচন করে পরিমাণ, মিষ্টি ও বরফের মাত্রা ঠিক করুন।",
    add: "যোগ করুন", kcal: "কিলোক্যালরি", noResults: "আপনার অনুসন্ধানের সঙ্গে কোনো পানীয় মেলেনি।", clearFilters: "সব ফিল্টার মুছুন",
    size: "পরিমাণ", sugar: "মিষ্টির মাত্রা", ice: "বরফের মাত্রা", qty: "সংখ্যা", addToCart: "কার্টে যোগ করুন",
    reviews: "গ্রাহকদের মতামত", noReviews: "এখনো কোনো মতামত পাওয়া যায়নি। আপনার অভিজ্ঞতা জানিয়ে প্রথম মতামতটি দিন।",
    yourName: "আপনার নাম", yourReview: "আপনার অভিজ্ঞতা লিখুন…", postReview: "মতামত জমা দিন", reviewThanks: "ধন্যবাদ! আপনার মতামত প্রকাশিত হয়েছে।",
    cart: "আপনার কার্ট", cartEmpty: "আপনার কার্ট এখনো খালি। শুরু করতে পছন্দের একটি পানীয় যোগ করুন।", subtotal: "উপমোট", delivery: "ডেলিভারি চার্জ", free: "সম্পূর্ণ ফ্রি", total: "সর্বমোট পরিশোধযোগ্য",
    checkout: "চেকআউট", name: "সম্পূর্ণ নাম", phone: "মোবাইল নম্বর", address: "ডেলিভারির ঠিকানা", payment: "পরিশোধের মাধ্যম",
    note: "অর্ডারের নির্দেশনা (ঐচ্ছিক)", notePh: "বিশেষ কোনো নির্দেশনা থাকলে লিখুন", placeOrder: "অর্ডার নিশ্চিত করুন", ordering: "অর্ডার নিশ্চিত করা হচ্ছে…",
    orderDone: "আপনার অর্ডার নিশ্চিত হয়েছে!", orderDoneSub: "আপনার পানীয় প্রস্তুত করা হচ্ছে। শীঘ্রই ফোনে যোগাযোগ করা হবে।", orderNo: "অর্ডার নম্বর",
    myOrders: "আমার অর্ডারসমূহ", items: "টি পানীয়", viewCart: "কার্ট দেখুন", continueShopping: "মেনুতে ফিরে যান",
    addedToCart: "কার্টে যোগ করা হয়েছে", removedFav: "পছন্দের তালিকা থেকে সরানো হয়েছে", addedFav: "পছন্দের তালিকায় সংরক্ষিত হয়েছে",
    whyTitle: "কেন ম্যাংগো জুস বার?", step1T: "আপনার পছন্দ অনুযায়ী", step1D: "পরিমাণ, মিষ্টি ও বরফের মাত্রা নিজেই নির্ধারণ করুন।",
    step2T: "তাজা ব্লেন্ড করা হয়", step2D: "অর্ডার পাওয়ার পরই আপনার পানীয় প্রস্তুত করা হয়।",
    step3T: "ঠান্ডা অবস্থায় ডেলিভারি", step3D: "৩০–৪৫ মিনিটের মধ্যে আপনার ঠিকানায় পৌঁছে দেওয়া হয়।",
    visitTitle: "আমাদের শাখাসমূহ", visitSub: "ঢাকায় আমাদের তিনটি শাখায় আপনাকে স্বাগতম।",
    openDaily: "প্রতিদিন সকাল ৯:০০টা – রাত ১১:০০টা পর্যন্ত খোলা", callUs: "অর্ডারের জন্য কল করুন",
    reviewsTitle: "গ্রাহকরা যা বলেছেন", cash: "ডেলিভারির সময় নগদ পরিশোধ", bkash: "বিকাশ", nagad: "নগদ", card: "কার্ড",
    fillAll: "অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর ও ডেলিভারির ঠিকানা দিন।", onlyFavs: "শুধু পছন্দের পানীয় দেখানো হচ্ছে",
    about: "আমাদের সম্পর্কে", faq: "সাধারণ জিজ্ঞাসা", offers: "বিশেষ অফার", contact: "যোগাযোগ", darkMode: "ডার্ক মোড চালু করুন", lightMode: "লাইট মোড চালু করুন", home: "ম্যাংগো জুস বার — মূল পৃষ্ঠায় যান",
    aboutTitle: "প্রতিটি গ্লাসে তাজা আমের স্বাদ",
    aboutText: "প্রতিদিন সকালে বাছাই করা পাকা আলফোনসো ও হিমসাগর আম অর্ডার পাওয়ার পরই ব্লেন্ড করা হয়। আমরা কখনোই কৃত্রিম সিরাপ ব্যবহার করি না।",
    deliveryTitle: "ডেলিভারি সংক্রান্ত তথ্য",
    deliveryArea: "ঢাকার সর্বত্র ডেলিভারি সুবিধা", deliveryTime: "৩০–৪৫ মিনিটের মধ্যে ঠান্ডা অবস্থায় ডেলিভারি",
    deliveryFeeText: "ডেলিভারি চার্জ: ৳৪০", freeOver: "৳৮০০ বা তার বেশি অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি",
    offersTitle: "বিশেষ অফার ও ম্যাংগো ক্লাব",
    offer1T: "৳৮০০+ অর্ডারে সম্পূর্ণ ফ্রি ডেলিভারি", offer1D: "চেকআউটের সময় ডেলিভারি চার্জ স্বয়ংক্রিয়ভাবে বাদ যাবে।",
    offer2T: "ম্যাংগো ক্লাব পয়েন্ট", offer2D: "প্রতিটি নিশ্চিত অর্ডারে প্রতি ৳১০-এর জন্য অর্জন করুন ১ পয়েন্ট।",
    yourPoints: "আপনার ম্যাংগো ক্লাব পয়েন্ট", points: "পয়েন্ট", noPoints: "প্রথম অর্ডার করলেই পয়েন্ট অর্জন শুরু হবে।",
    faqTitle: "সাধারণ জিজ্ঞাসা",
    trackPh: "অর্ডার নম্বর লিখুন (যেমন: ১২)", trackBtn: "অর্ডার অনুসন্ধান করুন", trackNotFound: "দুঃখিত, এই নম্বরে কোনো অর্ডার পাওয়া যায়নি।",
    stConfirmed: "অর্ডার নিশ্চিত", stBlending: "প্রস্তুত করা হচ্ছে", stOnWay: "ডেলিভারির পথে", stDelivered: "ডেলিভারি সম্পন্ন",
    addForFree: "আরও", freeHint: "যোগ করলেই পাবেন সম্পূর্ণ ফ্রি ডেলিভারি",
    payments: "গৃহীত পরিশোধের মাধ্যম", rights: "সর্বস্বত্ব সংরক্ষিত।", privacy: "গোপনীয়তা নীতি", terms: "ব্যবহারের শর্তাবলি",
    emailLabel: "ইমেইল করুন", sort: "সাজানোর ধরন", sortPopular: "সবচেয়ে জনপ্রিয়", sortPriceLow: "মূল্য: কম থেকে বেশি", sortPriceHigh: "মূল্য: বেশি থেকে কম", sortRating: "সর্বোচ্চ রেটিংপ্রাপ্ত",
    summary: "অর্ডারের সারসংক্ষেপ", freeUnlocked: "আপনার জন্য ডেলিভারি সম্পূর্ণ ফ্রি", checkoutSub: "আর মাত্র এক ধাপ — তথ্য নিশ্চিত করে অর্ডার সম্পন্ন করুন।", detailsTitle: "ডেলিভারির তথ্য", secureNote: "আপনার তথ্য কেবল এই অর্ডারের ডেলিভারির জন্যই ব্যবহৃত হবে।", promo: "প্রোমো কোড", promoPh: "যেমন: MANGO10", apply: "প্রয়োগ করুন", discount: "মূল্যছাড়", promoApplied: "প্রোমো কোড সফলভাবে প্রয়োগ করা হয়েছে।", promoInvalid: "দুঃখিত, এই প্রোমো কোডটি বৈধ নয়।",
    reorder: "পুনরায় অর্ডার করুন", copyAddress: "ঠিকানা অনুলিপি করুন", copied: "ঠিকানা অনুলিপি করা হয়েছে।", backTop: "পৃষ্ঠার শুরুতে যান",
    containsMilk: "দুগ্ধজাত উপাদান রয়েছে", dairyFree: "দুগ্ধজাত উপাদানমুক্ত", whatsapp: "হোয়াটসঅ্যাপ",
    slot: "পছন্দের ডেলিভারির সময়", slotAsap: "যত দ্রুত সম্ভব", slot1h: "প্রায় ১ ঘণ্টা পরে", slot2h: "প্রায় ২ ঘণ্টা পরে", slotEvening: "আজ সন্ধ্যায়",
    privacyText: "আপনার নাম, মোবাইল নম্বর ও ঠিকানা কেবল অর্ডার প্রক্রিয়াকরণ ও ডেলিভারির উদ্দেশ্যে ব্যবহৃত হয়। আমরা কখনোই আপনার ব্যক্তিগত তথ্য বিক্রি করি না। অর্ডার অনুসন্ধান ও ম্যাংগো ক্লাব পয়েন্টের জন্য আপনার অর্ডারের ইতিহাস সংরক্ষণ করা হয়। যেকোনো প্রশ্নের জন্য যোগাযোগ করুন: hello@mangojuicebar.com।",
    close: "বন্ধ করুন", details: "বিস্তারিত দেখুন", photo: "ছবি", star: "তারকা", stars: "তারকা", reviewCount: "টি মতামত",
    termsText: "অর্ডার নিশ্চিত হওয়ার পরপরই পানীয় প্রস্তুত করা শুরু হয়। অর্ডার বাতিল করতে অনুগ্রহ করে ৫ মিনিটের মধ্যে ফোন করুন। অর্ডারে কোনো ত্রুটি থাকলে এক ঘণ্টার মধ্যে জানান; আমরা পুনরায় তৈরি করে দেব অথবা অর্থ ফেরতের ব্যবস্থা করব।",
  },
} as const;

type Dict = { [K in keyof (typeof T)["en"]]: string };

const LOCATIONS = [
  { nameEn: "Dhanmondi Flagship", nameBn: "ধানমন্ডি ফ্ল্যাগশিপ", addrEn: "House 12, Road 5, Dhanmondi, Dhaka 1205", addrBn: "বাড়ি ১২, রোড ৫, ধানমন্ডি, ঢাকা ১২০৫", phone: "+880 1700-000001" },
  { nameEn: "Uttara Corner", nameBn: "উত্তরা কর্নার", addrEn: "Sector 11, Road 13, Uttara, Dhaka 1230", addrBn: "সেক্টর ১১, রোড ১৩, উত্তরা, ঢাকা ১২৩০", phone: "+880 1700-000002" },
  { nameEn: "Mirpur Juice Bar", nameBn: "মিরপুর জুস বার", addrEn: "Mirpur 10 Circle, Dhaka 1216", addrBn: "মিরপুর ১০ গোলচত্বর, ঢাকা ১২১৬", phone: "+880 1700-000003" },
];

const FAQ: Record<Lang, { q: string; a: string }[]> = {
  en: [
    { q: "How long will delivery take?", a: "We deliver across Dhaka within 30–45 minutes, served chilled. If there is any delay, we will call to inform you." },
    { q: "Which payment methods do you accept?", a: "You may pay by cash on delivery, bKash, Nagad, Rocket, Bangla QR or card. Simply select your preferred option at checkout." },
    { q: "Can I customise my drink?", a: "Yes. Before adding a drink to your cart, you can choose its size, sweetness level (0–100%) and amount of ice." },
    { q: "Do you use real mangoes?", a: "Yes. We use only ripe Alphonso and Himsagar mangoes, blended after you order, with no artificial syrup." },
    { q: "Is delivery free on orders of ৳800 or more?", a: "Yes. The standard ৳40 delivery charge is removed automatically when your order reaches ৳800." },
  ],
  bn: [
    { q: "ডেলিভারি পেতে কতক্ষণ সময় লাগবে?", a: "ঢাকার সর্বত্র ৩০–৪৫ মিনিটের মধ্যে ঠান্ডা অবস্থায় ডেলিভারি দেওয়া হয়। কোনো কারণে দেরি হলে ফোনে জানিয়ে দেওয়া হবে।" },
    { q: "কোন কোন মাধ্যমে মূল্য পরিশোধ করা যাবে?", a: "ডেলিভারির সময় নগদ, বিকাশ, নগদ, রকেট, বাংলা QR অথবা কার্ডে পরিশোধ করা যাবে। চেকআউটের সময় পছন্দের মাধ্যমটি নির্বাচন করুন।" },
    { q: "পানীয় কি নিজের পছন্দ অনুযায়ী তৈরি করা যায়?", a: "অবশ্যই। কার্টে যোগ করার আগে পরিমাণ, মিষ্টির মাত্রা (০–১০০%) ও বরফের পরিমাণ নির্ধারণ করা যাবে।" },
    { q: "আপনারা কি প্রকৃত আম ব্যবহার করেন?", a: "হ্যাঁ। শুধু পাকা আলফোনসো ও হিমসাগর আম ব্যবহার করা হয় এবং অর্ডার পাওয়ার পরই ব্লেন্ড করা হয়। কোনো কৃত্রিম সিরাপ ব্যবহার করা হয় না।" },
    { q: "৳৮০০ বা তার বেশি অর্ডারে কি ডেলিভারি সম্পূর্ণ ফ্রি?", a: "হ্যাঁ। অর্ডারের মূল্য ৳৮০০ বা তার বেশি হলে ৳৪০ ডেলিভারি চার্জ স্বয়ংক্রিয়ভাবে বাদ যাবে।" },
  ],
};

type Theme = "light" | "dark";

interface CartItem extends OrderItem { key: string; }
const FREE_DELIVERY_OVER = 800;
const DELIVERY_FEE = 40;
const BN_DIGITS = ["০","১","২","৩","৪","৫","৬","৭","৮","৯"];
const bnNum = (v: string | number) => String(v).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]!);
const isBn = () => typeof localStorage !== "undefined" && localStorage.getItem("msf-lang") === "bn";
const money = (n: number) => { const v = Math.round(n).toLocaleString("en-IN"); return `৳${isBn() ? bnNum(v) : v}`; };

/** Scroll-reveal wrapper: fades + rises content in the first time it enters the viewport. */
function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`${className} transition-all duration-700 ease-out ${shown ? "translate-y-0 scale-100 blur-0" : "translate-y-10 scale-[0.98] blur-[3px]"}`}>
      {children}
    </div>
  );
}

/** Pointer-tracked 3D tilt: the card leans toward the cursor/finger with real perspective depth. */
function useTilt<T extends HTMLElement>(maxDeg = 8) {
  const ref = useRef<T>(null);
  const fine = typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const onMove = (e: ReactPointerEvent) => {
    const el = ref.current;
    if (!el || !fine) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0) return;
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-ny * maxDeg).toFixed(2)}deg) rotateY(${(nx * maxDeg).toFixed(2)}deg) translateY(-4px)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ""; };
  return { ref, onMove, onLeave };
}

export function App() {
  const queryClient = useQueryClient();
  const [lang, setLang] = useState<Lang>(() => (typeof localStorage !== "undefined" && localStorage.getItem("msf-lang") === "bn" ? "bn" : "en"));
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof localStorage !== "undefined") {
      const saved = localStorage.getItem("msf-theme");
      if (saved === "dark" || saved === "light") return saved;
    }
    return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const t: Dict = T[lang];
  const shop = useQuery({ queryKey: ["shop"], queryFn: () => api.listShopData({}) });
  const favorites = shop.data?.favorites ?? [];
  const allReviews = shop.data?.reviews ?? [];
  const orders = shop.data?.orders ?? [];

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"popular" | "priceLow" | "priceHigh" | "rating">("popular");
  const [promo, setPromo] = useState<{ code: string; amount: number } | null>(null);
  const [category, setCategory] = useState<Category>("all");
  const [favOnly, setFavOnly] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem("msf-cart");
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? (parsed as CartItem[]).filter((i) => i && typeof i.key === "string" && typeof i.qty === "number") : [];
    } catch { return []; }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [doneOrderId, setDoneOrderId] = useState<number | null>(null);
  const [hero3dFailed, setHero3dFailed] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);
  const [legalView, setLegalView] = useState<"privacy" | "terms" | null>(null);
  const [trackQuery, setTrackQuery] = useState("");
  const [trackMsg, setTrackMsg] = useState("");
  const [highlightOrder, setHighlightOrder] = useState<number | null>(null);
  const [cartPulse, setCartPulse] = useState(false);
  const cartBtnRef = useRef<HTMLButtonElement>(null);

  /* Product flies in an arc into the cart bag, shrinking as it lands. */
  const flyToCart = (img: string, from: HTMLElement | null) => {
    const target = cartBtnRef.current;
    if (!from || !target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = from.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const size = Math.min(120, Math.max(56, a.width * 0.55));
    const el = document.createElement("img");
    el.src = img;
    el.alt = "";
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `position:fixed;z-index:90;pointer-events:none;left:${a.left + a.width / 2 - size / 2}px;top:${a.top + a.height / 2 - size / 2}px;width:${size}px;height:${size}px;object-fit:cover;border-radius:28%;box-shadow:0 18px 36px rgba(32,21,0,.35);will-change:transform,opacity`;
    document.body.appendChild(el);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = el.animate([
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 110}px) scale(0.55) rotate(-8deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.08) rotate(10deg)`, opacity: 0.25 },
    ], { duration: 850, easing: "cubic-bezier(.22,.9,.3,1)" });
    anim.onfinish = () => {
      el.remove();
      setCartPulse(true);
      window.setTimeout(() => setCartPulse(false), 450);
    };
  };
  const addItem = (item: CartItem, img: string, from: HTMLElement | null) => {
    setCart((c) => [...c, item]);
    flyToCart(img, from);
    showToast(t.addedToCart);
  };

  useEffect(() => {
    try { localStorage.setItem("msf-cart", JSON.stringify(cart)); } catch { /* ignore */ }
  }, [cart]);

  const anyModal = selected !== null || cartOpen || checkoutOpen || legalView !== null || doneOrderId !== null;
  useEffect(() => {
    if (!anyModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setSelected(null); setCartOpen(false); setCheckoutOpen(false); setLegalView(null); setDoneOrderId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [anyModal]);

  useEffect(() => {
    document.title = lang === "bn" ? "ম্যাংগো জুস বার" : "Mango Juice Bar";
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-dark", theme === "dark");
    try { localStorage.setItem("msf-theme", theme); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrollY(window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const showToast = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(""), 2400); };
  const switchLang = (l: Lang) => { setLang(l); try { localStorage.setItem("msf-lang", l); } catch { /* ignore */ } };
  const goHome = () => {
    setSelected(null);
    setCartOpen(false);
    setCheckoutOpen(false);
    setLegalView(null);
    setDoneOrderId(null);
    setQuery("");
    setCategory("all");
    setFavOnly(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const favMutation = useMutation({
    mutationFn: (productId: string) => api.toggleFavorite({ productId }),
    onSuccess: (data) => queryClient.setQueryData<ShopData>(["shop"], (old) => old ? { ...old, favorites: data.favorites } : old),
    onError: () => {},
  });
  const toggleFav = (p: Product) => {
    const isFav = favorites.includes(p.id);
    favMutation.mutate(p.id);
    showToast(isFav ? t.removedFav : t.addedFav);
  };

  const filtered = useMemo(() => [...PRODUCTS].sort((a, b) =>
    sort === "priceLow" ? a.price - b.price :
    sort === "priceHigh" ? b.price - a.price :
    sort === "rating" ? b.baseRating - a.baseRating : 0,
  ).filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (favOnly && !favorites.includes(p.id)) return false;
    const q = query.trim().toLowerCase();
    if (q && !`${p.nameEn} ${p.nameBn} ${p.descEn}`.toLowerCase().includes(q)) return false;
    return true;
  }), [category, favOnly, favorites, query, sort]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const deliveryFee = cart.length === 0 || subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  const discount = promo ? Math.min(promo.code === "MANGO10" ? Math.round(subtotal * 0.1) : promo.amount, subtotal) : 0;
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee);
  const applyPromo = (raw: string): boolean => {
    const code = raw.trim().toUpperCase();
    if (code === "MANGO10") { setPromo({ code, amount: Math.round(subtotal * 0.1) }); return true; }
    if (code === "FROTH50" && subtotal >= 500) { setPromo({ code, amount: 50 }); return true; }
    return false;
  };
  const clubPoints = orders.reduce((s, o) => s + Math.floor(o.total / 10), 0);
  const statusIndex = (status: string) => status === "Delivered" ? 3 : status === "On the way" ? 2 : status === "Preparing" || status === "Blending" ? 1 : 0;
  const statusSteps = [t.stConfirmed, t.stBlending, t.stOnWay, t.stDelivered];
  const trackOrder = () => {
    const id = Number(trackQuery.replace(/[^0-9]/g, ""));
    const found = id > 0 ? orders.find((o) => o.id === id) : undefined;
    if (found) {
      setTrackMsg("");
      setHighlightOrder(found.id);
      document.getElementById(`order-${found.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      setHighlightOrder(null);
      setTrackMsg(t.trackNotFound);
    }
  };

  const ratingFor = (p: Product) => {
    const rs = allReviews.filter((r) => r.productId === p.id);
    if (!rs.length) return { rating: p.baseRating, count: 0 };
    const avg = rs.reduce((s, r) => s + r.rating, 0) / rs.length;
    return { rating: Math.round(((p.baseRating + avg) / 2) * 10) / 10, count: rs.length };
  };

  const categories: { id: Category; label: string }[] = [
    { id: "all", label: t.all }, { id: "signature", label: t.signature }, { id: "smoothie", label: t.smoothie },
    { id: "lassi", label: t.lassi }, { id: "fresh", label: t.fresh },
  ];

  return (
    <div lang={lang} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b-2 border-[#201500]/10 bg-[#ffc400]/95 pt-safe backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
          <button type="button" aria-label={t.home} onClick={goHome} className="flex items-center gap-2 rounded-2xl text-left transition-transform hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#201500] active:scale-95">
            <span className="grid size-10 place-items-center rounded-full bg-[#201500] text-[#ffc400]"><Sparkles className="size-5" /></span>
            <span className="leading-none">
              <span className="font-display block text-lg font-extrabold tracking-tight">MANGO</span>
              <span className="block text-[11px] font-semibold tracking-[0.22em] text-[#7a5c14]">JUICE BAR</span>
            </span>
          </button>
          <nav className="ml-8 hidden items-center gap-5 text-sm font-bold lg:flex" aria-label={lang === "bn" ? "বিভাগসমূহ" : "Page sections"}>
            <button type="button" onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.menuTitle}</button>
            <button type="button" onClick={() => document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.offers}</button>
            <button type="button" onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.about}</button>
            <button type="button" onClick={() => document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.faq}</button>
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button type="button" aria-label={theme === "dark" ? t.lightMode : t.darkMode} aria-pressed={theme === "dark"} onClick={() => setTheme((v) => v === "dark" ? "light" : "dark")} className="hdr-btn">
              <span key={theme} className="hdr-icon pop grid place-items-center">
                {theme === "dark" ? <Sun className="size-5 fill-[#fbbf24] text-[#d97706]" strokeWidth={2.2} /> : <Moon className="size-5 fill-[#818cf8] text-[#4338ca]" strokeWidth={2.2} />}
              </span>
            </button>
            <div className="hdr-lang" role="group" aria-label="Language / ভাষা">
              <span aria-hidden="true" className="hdr-lang-ind" style={{ transform: lang === "bn" ? "translateX(100%)" : "translateX(0)" }} />
              <button type="button" aria-label="English" aria-pressed={lang === "en"} onClick={() => switchLang("en")} className={`hdr-lang-btn ${lang === "en" ? "is-active" : ""}`}>EN</button>
              <button type="button" aria-label="বাংলা" aria-pressed={lang === "bn"} onClick={() => switchLang("bn")} className={`hdr-lang-btn ${lang === "bn" ? "is-active" : ""}`}>বাং</button>
            </div>
            <button type="button" aria-label={t.favorites} aria-pressed={favOnly} onClick={() => { setFavOnly((v) => !v); document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" }); }} className={`hdr-btn ${favOnly ? "hdr-btn-fav" : ""}`}>
              <Heart className={`hdr-icon size-5 ${favOnly ? "fill-white text-white" : "fill-[#e11d48] text-[#be123c]"}`} strokeWidth={2.2} />
              {favorites.length > 0 && <span className="hdr-badge hdr-badge-dark">{favorites.length}</span>}
            </button>
            <button ref={cartBtnRef} type="button" aria-label={t.cart} onClick={() => setCartOpen(true)} className={`hdr-btn hdr-btn-cart ${cartPulse ? "cart-bump" : ""}`}>
              <ShoppingBag className="hdr-icon size-5" strokeWidth={2.2} />
              {cartCount > 0 && <span key={cartCount} className="hdr-badge pop">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#ffc400]">
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[#ffdf4d] will-change-transform" style={{ transform: `translateY(${scrollY * 0.22}px)` }} />
        <div className="pointer-events-none absolute -left-20 bottom-10 size-52 rounded-full bg-[#ffb300] will-change-transform" style={{ transform: `translateY(${scrollY * -0.14}px)` }} />
        <div className="animate-floaty pointer-events-none absolute left-[6%] top-24 hidden text-[#201500]/15 md:block" style={{ transform: `translateY(${scrollY * -0.3}px)` }} aria-hidden="true"><Leaf className="size-14" /></div>
        <div className="animate-floaty pointer-events-none absolute bottom-24 right-[38%] hidden text-[#ff6a00]/25 lg:block" style={{ transform: `translateY(${scrollY * 0.36}px)`, animationDelay: "1.2s" }} aria-hidden="true"><Sparkles className="size-10" /></div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 pb-10 pt-6 md:grid-cols-2 md:pt-10">
          <div>
            <p className="rise inline-flex items-center gap-1.5 rounded-full bg-[#201500] px-3 py-1 text-xs font-bold tracking-wide text-[#ffc400]"><Leaf className="size-3.5 fill-[#22c55e] text-[#22c55e]" /> {t.fresh100} · {t.noSyrup}</p>
            <h1 className="font-display keep-latin mt-4 overflow-visible font-extrabold tracking-tight">
              <span className="rise rise-1 block text-[17.5vw] leading-[0.95] md:text-[7rem]">MANGO</span>
              <span className="rise rise-2 text-outline hero-juice block text-[12vw] leading-[1.08] tracking-[0.01em] md:text-[4.75rem]">JUICE</span>
              <span className="rise rise-2 block text-[12vw] leading-[1.02] md:text-[4.75rem]">BAR<span className="text-[#ff6a00]">.</span></span>
            </h1>
            <p className="rise rise-3 mt-4 max-w-md text-base font-medium text-[#4a3503] md:text-lg">{t.heroSub}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })} className="rounded-full bg-[#201500] px-7 py-3.5 font-display text-base font-bold text-[#ffc400] shadow-[0_10px_24px_rgba(32,21,0,0.3)] transition-transform active:scale-95">{t.orderNow}</button>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-4 py-2 text-sm font-bold"><RealIcon kind="timer" className="size-5" /> {t.min15}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-4 py-2 text-sm font-bold"><Star className="size-4 fill-[#ff6a00] text-[#ff6a00]" /> {lang === "bn" ? bnNum("4.9") : "4.9"}</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm will-change-transform" style={{ transform: `translateY(${scrollY * -0.06}px)` }}>
            {hero3dFailed ? (
              <div className="animate-floaty overflow-hidden rounded-t-[999px] rounded-b-[2rem] border-4 border-[#201500] shadow-[0_24px_48px_rgba(32,21,0,0.28)]">
                <img src={heroImg} alt={lang === "bn" ? "ম্যাংগো জুস বার — তাজা আমসহ আমের স্মুদির লম্বা গ্লাস" : "Mango Juice Bar — a tall glass of mango smoothie with fresh mango"} className="aspect-[4/5] w-full object-cover" />
              </div>
            ) : (
              <div className="relative aspect-[4/5] w-full">
                <div className="animate-pulse-ring pointer-events-none absolute left-1/2 top-[46%] size-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#201500]/15" aria-hidden="true" />
                <div className="animate-pulse-ring pointer-events-none absolute left-1/2 top-[46%] size-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[#ff6a00]/30" style={{ animationDelay: "1.4s" }} aria-hidden="true" />
                <Hero3D dark={theme === "dark"} onFail={() => setHero3dFailed(true)} />
              </div>
            )}
            <div className="animate-spin-slow absolute -right-4 -top-4 grid size-24 place-items-center rounded-full bg-[#ff6a00] text-center text-white shadow-lg md:-right-8">
              <div><p className="font-display text-xl font-extrabold leading-none">{money(220)}</p><p className="mt-1 text-[10px] font-bold tracking-widest">{lang === "bn" ? "সিগনেচার" : "SIGNATURE"}</p></div>
            </div>
            <div className="absolute -left-3 bottom-6 rounded-2xl bg-white px-4 py-2.5 shadow-lg md:-left-8">
              <p className="flex items-center gap-1 text-sm font-extrabold"><Star className="size-4 fill-[#ffc400] text-[#ffc400]" /> {lang === "bn" ? bnNum("4.9") : "4.9"}{allReviews.length > 0 ? ` · ${lang === "bn" ? bnNum(allReviews.length) : allReviews.length} ${t.reviewCount}` : ""}</p>
            </div>
          </div>
        </div>
        <div className="relative overflow-hidden border-y-2 border-[#201500] bg-[#201500] py-2.5 text-[#ffc400]">
          <div className="animate-marquee flex w-max gap-0 whitespace-nowrap font-display text-sm font-bold tracking-[0.18em]">
            {[0, 1].map((n) => (
              <span key={n} className="flex gap-8 pr-8">
                {(lang === "bn" ? ["তাজা আম", "মোলায়েম ফ্রথ", "কৃত্রিম সিরাপমুক্ত", "মিষ্টি আপনার পছন্দে", "১৫ মিনিটে প্রস্তুত"] : ["FRESH MANGO", "WHIPPED FROTH", "NO ARTIFICIAL SYRUP", "SWEETNESS YOUR WAY", "READY IN 15 MINUTES"]).map((w) => <span key={w} className="flex items-center gap-8">{w}<Sparkles className="size-4" /></span>)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Menu */}
      <main className="mx-auto max-w-6xl px-4">
        <section id="menu" className="scroll-mt-24 py-10">
          <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">{t.menuTitle}</h2>
              <p className="mt-2 max-w-lg font-medium text-[var(--dim)]">{t.menuSub}</p>
            </div>
            {favOnly && <span className="rounded-full bg-[#ff6a00] px-3 py-1.5 text-sm font-bold text-white">{t.onlyFavs}</span>}
          </div>
          </Reveal>

          <div className="sticky top-[68px] z-30 -mx-4 mt-6 bg-[var(--bg)]/95 px-4 py-3 backdrop-blur">
            <label className="flex items-center gap-2 rounded-full border-2 border-[#201500]/15 bg-white px-4 py-1 shadow-sm focus-within:border-[#ff6a00]">
              <Search className="size-5 shrink-0 text-[#ff6a00]" />
              <input aria-label={t.searchPh} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchPh} className="w-full bg-transparent py-2 font-medium outline-none placeholder:text-[var(--dim)]" />
              {query && <button type="button" aria-label={lang === "bn" ? "অনুসন্ধান মুছুন" : "Clear search"} onClick={() => setQuery("")}><X className="size-5" /></button>}
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c.id} type="button" onClick={() => setCategory(c.id)} className={`rounded-full px-4 py-2 text-sm font-bold transition-all active:scale-95 ${category === c.id ? "bg-[#201500] text-[#ffc400]" : "bg-white text-[#201500] ring-1 ring-[#201500]/15"}`}>{c.label}</button>
              ))}
              <button type="button" aria-pressed={favOnly} onClick={() => setFavOnly((v) => !v)} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-all active:scale-95 ${favOnly ? "bg-[#ff6a00] text-white" : "bg-white ring-1 ring-[#201500]/15"}`}><Heart className={`size-4 ${favOnly ? "fill-current" : "fill-[#e11d48] text-[#e11d48]"}`} /> {t.favorites}</button>
              <label className="ml-auto inline-flex items-center gap-2 rounded-full bg-white py-1 pl-4 pr-2 text-sm font-bold ring-1 ring-[#201500]/15">
                <span className="text-[var(--dim)]">{t.sort}</span>
                <select aria-label={t.sort} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="rounded-full bg-[#fff6d9] px-2 py-1.5 font-bold outline-none">
                  <option value="popular">{t.sortPopular}</option>
                  <option value="priceLow">{t.sortPriceLow}</option>
                  <option value="priceHigh">{t.sortPriceHigh}</option>
                  <option value="rating">{t.sortRating}</option>
                </select>
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl font-bold">{t.noResults}</p>
              <button type="button" onClick={() => { setQuery(""); setCategory("all"); setFavOnly(false); }} className="mt-4 rounded-full bg-[#201500] px-6 py-3 font-bold text-[#ffc400]">{t.clearFilters}</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 pb-4 pt-2 min-[480px]:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 90}>
                  <ProductCard
                    product={p} lang={lang} t={t}
                    rating={ratingFor(p)} isFav={favorites.includes(p.id)}
                    onSelect={() => setSelected(p)} onToggleFav={() => toggleFav(p)}
                    onQuickAdd={(from) => addItem({ key: `${p.id}-regular-50%-regular-${Date.now()}`, productId: p.id, name: p.nameEn, size: "regular", sugar: "50%", ice: "regular", qty: 1, unitPrice: p.price }, p.img, from)}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {/* Why */}
        <section className="py-6">
          <Reveal><h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t.whyTitle}</h2></Reveal>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              { n: "01", icon: <CupSoda className="size-6 text-[#ff6a00]" />, title: t.step1T, desc: t.step1D },
              { n: "02", icon: <Leaf className="size-6 fill-[#bbf7d0] text-[#16a34a]" />, title: t.step2T, desc: t.step2D },
              { n: "03", icon: <RealIcon kind="truck" className="size-7" />, title: t.step3T, desc: t.step3D },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 110}>
                <div className="h-full rounded-[1.6rem] bg-[#201500] p-6 text-[#fff6d9] shadow-[0_18px_36px_rgba(32,21,0,0.22)]">
                  <div className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-white">{s.icon}</span><span className="font-display text-4xl font-extrabold text-[#ffc400]/40">{s.n}</span></div>
                  <h3 className="font-display mt-4 text-xl font-bold">{s.title}</h3>
                  <p className="mt-1 font-medium text-[#fff6d9]/75">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Offers & Mango Club */}
        <section id="offers" className="scroll-mt-24 py-6">
          <Reveal><h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t.offersTitle}</h2></Reveal>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-[1.6rem] bg-white p-6 ring-1 ring-[#201500]/5 shadow-[0_8px_28px_rgba(32,21,0,0.06)]">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#e11d48] text-white"><BadgePercent className="size-6" /></span>
                <h3 className="font-display mt-4 text-xl font-bold">{t.offer1T}</h3>
                <p className="mt-1 font-medium text-[var(--dim)]">{t.offer1D}</p>
              </div>
            </Reveal>
            <Reveal delay={110}>
              <div className="h-full rounded-[1.6rem] bg-white p-6 ring-1 ring-[#201500]/5 shadow-[0_8px_28px_rgba(32,21,0,0.06)]">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#f59e0b] text-white"><Coins className="size-6" /></span>
                <h3 className="font-display mt-4 text-xl font-bold">{t.offer2T}</h3>
                <p className="mt-1 font-medium text-[var(--dim)]">{t.offer2D}</p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#fff6d9] px-4 py-1.5 text-sm font-extrabold">
                  <Coins className="size-4 text-[#d97706]" />
                  {orders.length > 0 ? `${t.yourPoints}: ${clubPoints} ${t.points}` : t.noPoints}
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* About & delivery */}
        <section id="about" className="scroll-mt-24 py-6">
          <div className="grid items-start gap-6 md:grid-cols-2">
            <Reveal>
              <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t.aboutTitle}</h2>
              <p className={`mt-3 text-lg font-medium text-[var(--dim)] ${lang === "bn" ? "font-bn-serif" : ""}`}>{t.aboutText}</p>
            </Reveal>
            <Reveal delay={110}>
              <div className="delivery-card relative overflow-hidden rounded-[1.75rem] p-5 text-[#fff6d9] sm:p-6">
                <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[#ffc400]/20 blur-3xl" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 size-52 rounded-full bg-[#ff6a00]/15 blur-3xl" />
                <span aria-hidden="true" className="pointer-events-none absolute -right-8 top-16 size-36 rounded-full border border-[#ffc400]/15" />
                <div className="relative flex items-center gap-3.5">
                  <span className="delivery-head-icon grid size-12 shrink-0 place-items-center rounded-2xl">
                    <RealIcon kind="truck" className="size-8" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-extrabold leading-tight text-[#ffc400] sm:text-2xl">{t.deliveryTitle}</h3>
                    <p className="mt-0.5 text-sm font-semibold leading-snug text-[#fff6d9]/70">{t.deliveryArea}</p>
                  </div>
                </div>
                <ul className="relative mt-5 grid gap-2.5 min-[480px]:grid-cols-2">
                  {[
                    { icon: "timer" as const, text: t.deliveryTime },
                    { icon: "clock" as const, text: t.openDaily },
                  ].map((row) => (
                    <li key={row.icon} className="delivery-tile flex min-w-0 items-center gap-3 rounded-2xl p-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
                        <RealIcon kind={row.icon} className="size-7" />
                      </span>
                      <span className="min-w-0 text-[15px] font-bold leading-snug">{row.text}</span>
                    </li>
                  ))}
                  <li className="delivery-tile delivery-tile-fee flex min-w-0 items-center gap-3 rounded-2xl p-3.5 min-[480px]:col-span-2">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ffc400]/15 ring-1 ring-[#ffc400]/30">
                      <RealIcon kind="truck" className="size-8" />
                    </span>
                    <span className="min-w-0 leading-snug">
                      <span className="block text-[15px] font-extrabold">{t.deliveryFeeText}</span>
                      <span className="mt-0.5 block text-sm font-semibold text-[#ffd94d]">{t.freeOver}</span>
                    </span>
                  </li>
                </ul>
                <div className="relative mt-4 grid grid-cols-2 gap-2.5">
                  <a href="tel:+8801700000001" className="delivery-btn delivery-btn-call col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 py-3 text-center text-sm font-extrabold text-[#201500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffc400] focus-visible:ring-offset-2 focus-visible:ring-offset-[#201500]">
                    <RealIcon kind="phone" className="size-6 shrink-0" />
                    <span className="min-w-0">{t.callUs}: +880 1700-000001</span>
                  </a>
                  <a href="https://wa.me/8801700000001" target="_blank" rel="noreferrer" className="delivery-btn delivery-btn-wa inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3 py-2.5 text-sm font-extrabold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25d366] focus-visible:ring-offset-2 focus-visible:ring-offset-[#201500]">
                    <img src={BRAND_LOGOS.whatsapp} alt="" aria-hidden="true" className="size-5 shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]" />
                    {t.whatsapp}
                  </a>
                  <a href="mailto:hello@mangojuicebar.com" className="delivery-btn delivery-btn-mail inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3 py-2.5 text-sm font-extrabold text-[#fff6d9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fff6d9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#201500]">
                    <RealIcon kind="mail" className="size-5 shrink-0" />
                    {t.emailLabel}
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Latest reviews */}
        <section className="py-10">
          <Reveal><h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t.reviewsTitle}</h2></Reveal>
          {allReviews.length === 0 ? (
            <p className="mt-4 rounded-[1.6rem] bg-white p-6 font-medium text-[var(--dim)] ring-1 ring-[#201500]/5">{t.noReviews}</p>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {allReviews.slice(0, 6).map((r, i) => {
                const prod = PRODUCTS.find((p) => p.id === r.productId);
                return (
                  <Reveal key={r.id} delay={(i % 3) * 90}>
                    <figure className="h-full rounded-[1.6rem] bg-white p-5 ring-1 ring-[#201500]/5">
                      <div className="flex gap-0.5" aria-label={`${r.rating} / 5`}>{[1, 2, 3, 4, 5].map((s) => <Star key={s} className={`size-4 ${s <= r.rating ? "fill-[#ffc400] text-[#ffc400]" : "text-[#e5d9ae]"}`} />)}</div>
                      <blockquote className={`mt-2 font-medium leading-relaxed ${lang === "bn" ? "font-bn-serif text-[1.05rem]" : ""}`}>“{r.text}”</blockquote>
                      <figcaption className="mt-3 text-sm font-bold text-[var(--dim)]">{r.author} · {prod ? (lang === "bn" ? prod.nameBn : prod.nameEn) : ""}</figcaption>
                    </figure>
                  </Reveal>
                );
              })}
            </div>
          )}
        </section>

        {/* Locations */}
        <section id="visit" className="scroll-mt-24 py-6 pb-12">
          <Reveal>
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t.visitTitle}</h2>
            <p className="mt-2 font-medium text-[var(--dim)]">{t.visitSub}</p>
          </Reveal>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {LOCATIONS.map((loc, i) => (
              <Reveal key={loc.phone} delay={i * 100}>
                <div className="h-full rounded-[1.6rem] bg-[#ffc400] p-6 ring-2 ring-[#201500]">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#201500]"><Store className="size-6 text-[#ff8a5c]" /></span>
                <h3 className="font-display mt-4 text-xl font-extrabold">{lang === "bn" ? loc.nameBn : loc.nameEn}</h3>
                <p className="mt-2 flex items-start gap-2 font-medium"><RealIcon kind="pin" className="mt-0.5 size-5" /> {lang === "bn" ? loc.addrBn : loc.addrEn}</p>
                <p className="mt-1.5 flex items-center gap-2 font-medium"><RealIcon kind="clock" className="size-5" /> {t.openDaily}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={`tel:${loc.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 rounded-full bg-[#201500] px-4 py-2.5 text-sm font-bold text-[#ffc400]"><RealIcon kind="phone" className="size-5" /> {t.callUs}: {loc.phone}</a>
                  <button type="button" aria-label={`${t.copyAddress}: ${lang === "bn" ? loc.nameBn : loc.nameEn}`} onClick={() => { void navigator.clipboard?.writeText(lang === "bn" ? loc.addrBn : loc.addrEn).catch(() => {}); showToast(t.copied); }} className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-2.5 text-sm font-bold text-[#201500] transition-transform active:scale-95"><Copy className="size-4 text-[#0284c7]" /> {t.copyAddress}</button>
                </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 py-6 pb-12">
          <Reveal><h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t.faqTitle}</h2></Reveal>
          <div className="mt-6 space-y-3">
            {FAQ[lang].map((f, i) => {
              const open = faqOpen === i;
              return (
                <Reveal key={f.q} delay={i * 60}>
                  <div className="overflow-hidden rounded-[1.4rem] bg-white ring-1 ring-[#201500]/5">
                    <button type="button" aria-expanded={open} onClick={() => setFaqOpen(open ? -1 : i)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
                      <span className="font-display text-base font-bold md:text-lg">{f.q}</span>
                      <ChevronDown className={`size-5 shrink-0 text-[#ff6a00] transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open && <p className="px-5 pb-5 font-medium text-[var(--dim)]">{f.a}</p>}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* My orders + tracking */}
        {orders.length > 0 && (
          <section id="orders" className="scroll-mt-24 pb-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-3xl font-extrabold tracking-tight">{t.myOrders}</h2>
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); trackOrder(); }}>
                <label className="flex items-center gap-2 rounded-full border-2 border-[#201500]/15 bg-white px-4 py-1 shadow-sm focus-within:border-[#ff6a00]">
                  <Search className="size-4 shrink-0 text-[#ff6a00]" />
                  <input aria-label={t.trackPh} value={trackQuery} onChange={(e) => setTrackQuery(e.target.value)} placeholder={t.trackPh} inputMode="numeric" className="w-40 bg-transparent py-1.5 text-sm font-medium outline-none placeholder:text-[var(--dim)]" />
                </label>
                <button type="submit" className="rounded-full bg-[#201500] px-5 py-2.5 text-sm font-bold text-[#ffc400] transition-transform active:scale-95">{t.trackBtn}</button>
              </form>
            </div>
            {trackMsg && <p role="alert" className="mt-3 text-sm font-bold text-red-700">{trackMsg}</p>}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {orders.map((o, i) => (
                <Reveal key={o.id} delay={(i % 2) * 90}>
                <div id={`order-${o.id}`} className={`h-full scroll-mt-32 rounded-[1.6rem] bg-white p-5 ring-1 ring-[#201500]/5 ${highlightOrder === o.id ? "ring-4 ring-[#ff6a00]" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="font-display text-lg font-extrabold">{t.orderNo} #{lang === "bn" ? bnNum(o.id) : o.id}</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e7f6ec] px-3 py-1 text-xs font-bold text-[#175c2e]"><Check className="size-3.5" /> {statusSteps[statusIndex(o.status)]}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--dim)]">{new Date(o.created_at).toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}</p>
                  <ul className="mt-3 space-y-1.5 text-sm font-medium">
                    {o.items.map((item, idx) => {
                      const prod = PRODUCTS.find((p) => p.id === item.productId);
                      const itemName = prod ? (lang === "bn" ? prod.nameBn : prod.nameEn) : item.name;
                      const sizeLabel = SIZES.find((s) => s.id === item.size);
                      const iceLabel = ICES.find((x) => x.id === item.ice);
                      return <li key={idx} className="flex justify-between gap-3"><span>{lang === "bn" ? bnNum(item.qty) : item.qty} × {itemName} ({sizeLabel ? (lang === "bn" ? sizeLabel.bn : sizeLabel.en) : item.size} · {item.sugar} · {iceLabel ? (lang === "bn" ? iceLabel.bn : iceLabel.en) : item.ice})</span><span className="font-bold">{money(item.unitPrice * item.qty)}</span></li>;
                    })}
                  </ul>
                  <div className="mt-4" aria-label={`${t.orderNo} #${lang === "bn" ? bnNum(o.id) : o.id} — ${statusSteps[statusIndex(o.status)]}`}>
                    <div className="flex items-center">
                      {statusSteps.map((label, si) => (
                        <div key={label} className={`flex items-center ${si < statusSteps.length - 1 ? "flex-1" : ""}`}>
                          <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold ${si <= statusIndex(o.status) ? "bg-[#ff6a00] text-white" : "bg-[#201500]/10 text-[var(--dim)]"}`}>{si <= statusIndex(o.status) ? <Check className="size-3.5" /> : si + 1}</span>
                          {si < statusSteps.length - 1 && <span className={`mx-1 h-1 flex-1 rounded-full ${si < statusIndex(o.status) ? "bg-[#ff6a00]" : "bg-[#201500]/10"}`} />}
                        </div>
                      ))}
                    </div>
                    <div className="mt-1.5 flex justify-between text-[11px] font-bold text-[var(--dim)]">
                      {statusSteps.map((label) => <span key={label}>{label}</span>)}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#201500]/15 pt-3">
                    <button type="button" onClick={() => { setCart((c) => [...c, ...o.items.map((i) => ({ ...i, key: `${i.productId}-${Date.now()}-${Math.random()}` }))]); showToast(t.addedToCart); setCartOpen(true); }} className="inline-flex items-center gap-1.5 rounded-full bg-[#ffc400] px-4 py-2 text-sm font-extrabold text-[#201500] ring-2 ring-[#201500] transition-transform active:scale-95"><RotateCcw className="size-4 text-[#ff6a00]" /> {t.reorder}</button>
                    <p className="font-display text-lg font-extrabold">{t.total}: {money(o.total)}</p>
                  </div>
                </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="bg-[#201500] py-6 text-[#fff6d9]">
        <div className="mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-2 md:grid-cols-[1.3fr_0.7fr_1fr]">
          <div>
            <button type="button" aria-label={t.home} onClick={goHome} className="font-display rounded-lg text-left text-lg font-extrabold tracking-tight text-[#ffc400] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffc400] active:scale-95">MANGO JUICE BAR</button>
            <p className="mt-1 max-w-xs text-[13px] font-medium leading-snug text-[#fff6d9]/70">{lang === "bn" ? "ঢাকায় প্রতিদিন তাজা আম ব্লেন্ড করা হয়। সকাল ৯:০০টা – রাত ১১:০০টা।" : "Fresh mango, blended daily in Dhaka. Open 9:00 AM – 11:00 PM."}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5" aria-label={t.payments}>
              <PaymentLogos compact />
              <span className="pay-chip inline-flex h-10 w-[4.5rem] shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#22c55e] to-[#15803d] px-1 text-center text-[10px] font-extrabold leading-tight text-white">৳ {t.cash}</span>
            </div>
          </div>
          <nav aria-label={lang === "bn" ? "নিচের অংশের লিংক" : "Footer links"} className="flex flex-col items-start gap-1 text-[13px] font-bold">
            <button type="button" onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.menuTitle}</button>
            <button type="button" onClick={() => document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.offers}</button>
            <button type="button" onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.about}</button>
            <button type="button" onClick={() => document.getElementById("visit")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.visitTitle}</button>
            <button type="button" onClick={() => document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.faq}</button>
            {orders.length > 0 && <button type="button" onClick={() => document.getElementById("orders")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.myOrders}</button>}
          </nav>
          <div className="text-[13px] font-medium leading-snug text-[#fff6d9]/80">
            <p className="font-display text-sm font-bold text-[#ffc400]">{t.contact}</p>
            <p className="mt-1.5 flex items-start gap-1.5"><RealIcon kind="pin" className="mt-0.5 size-5" /> {lang === "bn" ? LOCATIONS[0]!.addrBn : LOCATIONS[0]!.addrEn}</p>
            <p className="mt-1 flex items-center gap-1.5"><RealIcon kind="phone" className="size-5" /> <a href="tel:+8801700000001" className="hover:underline">+880 1700-000001</a></p>
            <p className="mt-1 flex items-center gap-1.5"><RealIcon kind="mail" className="size-5" /> <a href="mailto:hello@mangojuicebar.com" className="hover:underline">hello@mangojuicebar.com</a></p>
            <p className="mt-1 flex items-center gap-1.5"><RealIcon kind="clock" className="size-5" /> {t.openDaily}</p>
          </div>
        </div>
        <div className="mx-auto mt-5 flex max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-[#fff6d9]/15 px-4 pt-3.5 text-[11px] font-semibold text-[#fff6d9]/60">
          <p>© 2026 Mango Juice Bar · {t.rights}</p>
          <div className="flex gap-4">
            <button type="button" onClick={() => setLegalView("privacy")} className="transition-opacity hover:opacity-70">{t.privacy}</button>
            <button type="button" onClick={() => setLegalView("terms")} className="transition-opacity hover:opacity-70">{t.terms}</button>
          </div>
        </div>
      </footer>

      {legalView && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-[#201500]/60 p-4 backdrop-blur-sm" role="dialog" aria-label={legalView === "privacy" ? t.privacy : t.terms}>
          <div className="sheet-up max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-[2rem] bg-[var(--bg)] p-6 pb-safe">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold">{legalView === "privacy" ? t.privacy : t.terms}</h3>
              <button type="button" aria-label={t.close} onClick={() => setLegalView(null)} className="grid size-11 place-items-center rounded-full bg-white shadow"><X className="size-5" /></button>
            </div>
            <p className={`mt-3 font-medium text-[var(--dim)] ${lang === "bn" ? "font-bn-serif" : ""}`}>{legalView === "privacy" ? t.privacyText : t.termsText}</p>
          </div>
        </div>
      )}

      {/* Floating cart bar */}
      {cartCount > 0 && !cartOpen && (
        <div className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md pb-safe">
          <button type="button" onClick={() => setCartOpen(true)} className="flex w-full items-center justify-between rounded-full bg-[#201500] px-6 py-4 font-display font-bold text-[#ffc400] shadow-[0_16px_36px_rgba(32,21,0,0.4)] transition-transform active:scale-[0.98]">
            <span className="inline-flex items-center gap-2"><ShoppingBag className="size-5" /> {cartCount} {t.items}</span>
            <span>{t.viewCart} · {money(grandTotal)}</span>
          </button>
        </div>
      )}

      {scrollY > 700 && !anyModal && (
        <button type="button" aria-label={t.backTop} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className={`fixed right-4 z-40 grid size-12 place-items-center rounded-full bg-[#ff6a00] text-white shadow-[0_12px_28px_rgba(255,106,0,0.45)] transition-transform active:scale-90 ${cartCount > 0 ? "bottom-24" : "bottom-6"} pb-safe`}>
          <ArrowUp className="size-6" />
        </button>
      )}

      {toast && <div role="status" className="pop fixed left-1/2 top-20 z-[70] -translate-x-1/2 rounded-full bg-[#201500] px-5 py-2.5 font-bold text-[#ffc400] shadow-xl">{toast}</div>}

      {selected && (
        <ProductSheet
          product={selected} lang={lang} t={t}
          reviews={allReviews.filter((r) => r.productId === selected.id)}
          isFav={favorites.includes(selected.id)}
          onToggleFav={() => toggleFav(selected)}
          onClose={() => setSelected(null)}
          onAdd={(item, from) => { setSelected(null); addItem(item, selected.img, from); }}
          onReviewPosted={() => showToast(t.reviewThanks)}
        />
      )}

      {cartOpen && (
        <CartDrawer
          cart={cart} t={t} lang={lang} subtotal={subtotal} deliveryFee={deliveryFee} grandTotal={grandTotal}
          promo={promo} discount={discount} onApplyPromo={applyPromo} onClearPromo={() => setPromo(null)}
          onClose={() => setCartOpen(false)}
          onQty={(key, d) => setCart((c) => c.map((i) => i.key === key ? { ...i, qty: Math.max(1, Math.min(50, i.qty + d)) } : i))}
          onRemove={(key) => setCart((c) => c.filter((i) => i.key !== key))}
          onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }}
        />
      )}

      {checkoutOpen && (
        <CheckoutSheet
          t={t} lang={lang} grandTotal={grandTotal} cart={cart} deliveryFee={deliveryFee} discount={discount}
          onClose={() => setCheckoutOpen(false)}
          onDone={(id) => { setCheckoutOpen(false); setCart([]); setPromo(null); setDoneOrderId(id); }}
        />
      )}

      {doneOrderId !== null && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-[#201500]/60 p-4 backdrop-blur-sm" role="dialog" aria-label={t.orderDone}>
          <div className="sheet-up w-full max-w-sm rounded-[2rem] bg-white p-8 text-center">
            <span className="pop mx-auto grid size-20 place-items-center rounded-full bg-[#ffc400] ring-4 ring-[#201500]"><Check className="size-10" /></span>
            <h3 className="font-display mt-5 text-3xl font-extrabold">{t.orderDone}</h3>
            <p className="mt-2 font-medium text-[var(--dim)]">{t.orderDoneSub}</p>
            <p className="mt-3 inline-block rounded-full bg-[#fff6d9] px-4 py-1.5 font-display font-extrabold">{t.orderNo} #{lang === "bn" ? bnNum(doneOrderId) : doneOrderId}</p>
            <button type="button" onClick={() => setDoneOrderId(null)} className="mt-6 w-full rounded-full bg-[#201500] py-3.5 font-display font-bold text-[#ffc400]">{t.continueShopping}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductCard({ product: p, lang, t, rating: r, isFav, onSelect, onToggleFav, onQuickAdd }: {
  product: Product; lang: Lang; t: Dict; rating: { rating: number; count: number };
  isFav: boolean; onSelect: () => void; onToggleFav: () => void; onQuickAdd: (from: HTMLElement) => void;
}) {
  const tilt = useTilt<HTMLElement>(7);
  return (
    <article
      ref={tilt.ref} onPointerMove={tilt.onMove} onPointerLeave={tilt.onLeave}
      className="group h-full overflow-hidden rounded-[1.6rem] bg-white shadow-[0_8px_28px_rgba(32,21,0,0.08)] ring-1 ring-[#201500]/5 transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d]"
    >
      <button type="button" onClick={onSelect} className="relative block w-full text-left" aria-label={`${lang === "bn" ? p.nameBn : p.nameEn} — ${t.details}`}>
        <img src={p.img} alt={p.nameEn} loading="lazy" className="aspect-[5/4] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        {(p.tagEn) && <span className="absolute left-3 top-3 rounded-full bg-[#201500] px-3 py-1 text-xs font-bold text-[#ffc400]">{lang === "bn" ? p.tagBn : p.tagEn}</span>}
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold"><Star className="size-3.5 fill-[#ffc400] text-[#ffc400]" /> {lang === "bn" ? bnNum(r.rating) : r.rating}{r.count > 0 ? ` (${lang === "bn" ? bnNum(r.count) : r.count})` : ""}</span>
      </button>
      <button type="button" aria-label={`${t.favorites}: ${p.nameEn}`} onClick={onToggleFav} className={`relative float-right -mt-12 mr-3 grid size-11 place-items-center rounded-full shadow-md transition-transform active:scale-90 ${isFav ? "bg-[#e11d48] text-white" : "bg-white"}`}>
        <Heart className={`size-5 ${isFav ? "fill-current" : "fill-[#e11d48] text-[#e11d48]"}`} />
      </button>
      <div className="p-4 pt-3">
        <h3 className="font-display text-xl font-bold leading-tight">{lang === "bn" ? p.nameBn : p.nameEn}</h3>
        <p className="mt-1 line-clamp-2 text-sm font-medium text-[var(--dim)]">{lang === "bn" ? p.descBn : p.descEn}</p>
        <div className="mt-3 flex items-center justify-between">
          <p className="font-display text-2xl font-extrabold">{money(p.price)} <span className="text-xs font-semibold text-[var(--dim)]">· {lang === "bn" ? bnNum(p.kcal) : p.kcal} {t.kcal}</span></p>
          <button type="button" aria-label={`${t.addToCart}: ${p.nameEn}`} onClick={(e) => onQuickAdd(e.currentTarget.closest("article") ?? e.currentTarget)} className="inline-flex items-center gap-1 rounded-full bg-[#ffc400] px-4 py-2.5 font-display text-sm font-extrabold text-[#201500] ring-2 ring-[#201500] transition-transform active:scale-95"><Plus className="size-4" /> {t.add}</button>
        </div>
      </div>
    </article>
  );
}

function Stars({ value, onPick, lang, t }: { value: number; onPick?: (n: number) => void; lang: Lang; t: Dict }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button key={s} type="button" disabled={!onPick} aria-label={`${lang === "bn" ? bnNum(s) : s} ${s > 1 ? t.stars : t.star}`} onClick={() => onPick?.(s)} className={onPick ? "transition-transform active:scale-125" : ""}>
          <Star className={`size-6 ${s <= value ? "fill-[#ffc400] text-[#b98a00]" : "text-[#ddd3a8]"}`} />
        </button>
      ))}
    </div>
  );
}

function ProductSheet({ product, lang, t, reviews, isFav, onToggleFav, onClose, onAdd, onReviewPosted }: {
  product: Product; lang: Lang; t: Dict; reviews: ShopData["reviews"];
  isFav: boolean; onToggleFav: () => void; onClose: () => void;
  onAdd: (item: CartItem, from: HTMLElement) => void; onReviewPosted: () => void;
}) {
  const [size, setSize] = useState<(typeof SIZES)[number]>(SIZES[0]);
  const [sugar, setSugar] = useState<(typeof SUGARS)[number]>("50%");
  const [ice, setIce] = useState<(typeof ICES)[number]>(ICES[2]);
  const [qty, setQty] = useState(1);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [formError, setFormError] = useState("");
  const gallery = [product.img, heroImg, sunriseImg, classicImg, royalImg].filter((v, i, a) => a.indexOf(v) === i);
  const [imgIdx, setImgIdx] = useState(0);
  const queryClient = useQueryClient();
  const reviewMutation = useMutation({
    mutationFn: () => api.addReview({ productId: product.id, author: author.trim(), rating, text: text.trim() }),
    onSuccess: () => { setAuthor(""); setText(""); setRating(5); setFormError(""); onReviewPosted(); },
    onError: () => setFormError(lang === "bn" ? "দুঃখিত, মতামতটি সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।" : "Sorry, your review could not be saved. Please try again."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["shop"] }),
  });
  const unitPrice = product.price + size.delta;
  const name = lang === "bn" ? product.nameBn : product.nameEn;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#201500]/60 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-label={name}>
      <div className="sheet-up max-h-[92dvh] w-full max-w-[min(32rem,100vw)] overflow-x-hidden overflow-y-auto rounded-t-[2rem] bg-[var(--bg)] pb-safe sm:rounded-[2rem]">
        <div className="relative overflow-hidden bg-[#f59e0b]">
          {/* Blurred fill behind the full photo so nothing is cropped */}
          <img src={gallery[imgIdx]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl brightness-110 saturate-150" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/10" aria-hidden="true" />
          <img src={gallery[imgIdx]} alt={product.nameEn} className="relative mx-auto block h-[min(68dvh,30rem)] w-full object-contain object-center p-2 sm:h-[32rem] sm:p-3" />
          <button type="button" aria-label={t.close} onClick={onClose} className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-white shadow-md"><X className="size-5" /></button>
          <button type="button" aria-label={t.favorites} aria-pressed={isFav} onClick={onToggleFav} className={`absolute right-[4.5rem] top-4 z-10 grid size-11 place-items-center rounded-full shadow-md ${isFav ? "bg-[#e11d48] text-white" : "bg-white"}`}><Heart className={`size-5 ${isFav ? "fill-current" : "fill-[#e11d48] text-[#e11d48]"}`} /></button>
        </div>
        <div className="flex justify-center gap-2 px-5 pt-3">
          {gallery.map((g, i) => (
            <button key={g} type="button" aria-label={`${t.photo} ${lang === "bn" ? bnNum(i + 1) : i + 1}`} aria-pressed={i === imgIdx} onClick={() => setImgIdx(i)} className={`overflow-hidden rounded-full bg-[#f59e0b] ring-2 transition-all ${i === imgIdx ? "ring-[#ffc400] scale-110 shadow-md" : "ring-[#201500]/15 opacity-75 hover:opacity-100"}`}>
              <img src={g} alt="" className="size-11 object-contain" />
            </button>
          ))}
        </div>
        <div className="px-5 pb-6 pt-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-3xl font-extrabold leading-tight">{name}</h3>
            <p className="font-display text-2xl font-extrabold text-[#ff6a00]">{money(product.price)}</p>
          </div>
          <p className="mt-1.5 font-medium text-[var(--dim)]">{lang === "bn" ? product.descBn : product.descEn}</p>
          <p className="mt-2.5 flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-extrabold ring-1 ring-[#201500]/10"><Sparkles className="size-3.5 text-[#f59e0b]" /> {lang === "bn" ? bnNum(product.kcal) : product.kcal} {t.kcal}</span>
            {product.dairy
              ? <span className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-extrabold text-[#1d4ed8]"><Milk className="size-3.5" /> {t.containsMilk}</span>
              : <span className="inline-flex items-center gap-1 rounded-full bg-[#e7f6ec] px-3 py-1 text-xs font-extrabold text-[#15803d]"><Leaf className="size-3.5 fill-[#bbf7d0]" /> {t.dairyFree}</span>}
          </p>

          <fieldset className="mt-5">
            <legend className="flex items-center gap-2 font-display text-base font-extrabold"><CupSoda className="size-5 text-[#ff6a00]" /> {t.size}</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {SIZES.map((s) => (
                <button key={s.id} type="button" onClick={() => setSize(s)} className={`rounded-2xl px-4 py-3 text-left font-bold ring-2 transition-all active:scale-[0.98] ${size.id === s.id ? "bg-[#201500] text-[#ffc400] ring-[#201500]" : "bg-white ring-[#201500]/10"}`}>
                  {lang === "bn" ? s.bn : s.en} <span className="block text-xs font-semibold opacity-70">{lang === "bn" ? bnNum(s.ml).replace("ml", " মিলি") : s.ml}{s.delta > 0 ? ` · +${money(s.delta)}` : ""}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="flex items-center gap-2 font-display text-base font-extrabold"><Droplets className="size-5 fill-[#bae6fd] text-[#0284c7]" /> {t.sugar}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGARS.map((s) => (
                <button key={s} type="button" onClick={() => setSugar(s)} className={`rounded-full px-4 py-2.5 font-bold ring-2 transition-all active:scale-95 ${sugar === s ? "bg-[#ffc400] ring-[#201500]" : "bg-white ring-[#201500]/10"}`}>{lang === "bn" ? bnNum(s) : s}</button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="flex items-center gap-2 font-display text-base font-extrabold"><Snowflake className="size-5 text-[#38bdf8]" /> {t.ice}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {ICES.map((i) => (
                <button key={i.id} type="button" onClick={() => setIce(i)} className={`rounded-full px-4 py-2.5 font-bold ring-2 transition-all active:scale-95 ${ice.id === i.id ? "bg-[#ffc400] ring-[#201500]" : "bg-white ring-[#201500]/10"}`}>{lang === "bn" ? i.bn : i.en}</button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-2 ring-[#201500]/10">
              <button type="button" aria-label={lang === "bn" ? "সংখ্যা কমান" : "Decrease quantity"} onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-10 place-items-center rounded-full hover:bg-[#fff6d9]"><Minus className="size-5" /></button>
              <span className="w-8 text-center font-display text-lg font-extrabold" aria-label={t.qty}>{qty}</span>
              <button type="button" aria-label={lang === "bn" ? "সংখ্যা বাড়ান" : "Increase quantity"} onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid size-10 place-items-center rounded-full hover:bg-[#fff6d9]"><Plus className="size-5" /></button>
            </div>
            <button type="button" onClick={(e) => onAdd({ key: `${product.id}-${size.id}-${sugar}-${ice.id}-${Date.now()}`, productId: product.id, name: product.nameEn, size: size.id, sugar, ice: ice.id, qty, unitPrice }, e.currentTarget)} className="flex-1 rounded-full bg-[#ff6a00] py-3.5 font-display text-base font-extrabold text-white shadow-lg transition-transform active:scale-[0.98]">
              {t.addToCart} · {money(unitPrice * qty)}
            </button>
          </div>

          <div className="mt-8 border-t-2 border-dashed border-[#201500]/15 pt-5">
            <h4 className="font-display text-xl font-extrabold">{t.reviews} ({lang === "bn" ? bnNum(reviews.length) : reviews.length})</h4>
            {reviews.length === 0 ? <p className="mt-2 font-medium text-[var(--dim)]">{t.noReviews}</p> : (
              <ul className="mt-3 space-y-3">
                {reviews.map((r) => (
                  <li key={r.id} className="rounded-2xl bg-white p-4 ring-1 ring-[#201500]/5">
                    <div className="flex items-center justify-between"><span className="font-bold">{r.author}</span><Stars value={r.rating} lang={lang} t={t} /></div>
                    <p className="mt-1 font-medium">{r.text}</p>
                    <p className="mt-1 text-xs font-semibold text-[var(--dim)]">{new Date(r.created_at).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US")}</p>
                  </li>
                ))}
              </ul>
            )}
            <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); if (!author.trim() || text.trim().length < 2) { setFormError(lang === "bn" ? "অনুগ্রহ করে আপনার নাম ও সংক্ষিপ্ত মতামত লিখুন।" : "Please enter your name and a brief review."); return; } reviewMutation.mutate(); }}>
              <Stars value={rating} onPick={setRating} lang={lang} t={t} />
              <input {...FIELDS.addReview.author} aria-label={t.yourName} value={author} onChange={(e) => setAuthor(e.target.value)} placeholder={t.yourName} className="w-full rounded-2xl bg-white px-4 py-3 font-medium ring-2 ring-[#201500]/10 outline-none focus:ring-[#ff6a00]" />
              <textarea {...FIELDS.addReview.text} aria-label={t.yourReview} value={text} onChange={(e) => setText(e.target.value)} placeholder={t.yourReview} rows={3} className="w-full rounded-2xl bg-white px-4 py-3 font-medium ring-2 ring-[#201500]/10 outline-none focus:ring-[#ff6a00]" />
              {formError && <p role="alert" className="text-sm font-bold text-red-700">{formError}</p>}
              <button type="submit" disabled={reviewMutation.isPending} className="rounded-full bg-[#201500] px-6 py-3 font-display font-bold text-[#ffc400] disabled:opacity-50">{t.postReview}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartDrawer({ cart, t, lang, subtotal, deliveryFee, grandTotal, promo, discount, onApplyPromo, onClearPromo, onClose, onQty, onRemove, onCheckout }: {
  cart: CartItem[]; t: Dict; lang: Lang; subtotal: number; deliveryFee: number; grandTotal: number;
  promo: { code: string; amount: number } | null; discount: number;
  onApplyPromo: (code: string) => boolean; onClearPromo: () => void;
  onClose: () => void; onQty: (key: string, d: number) => void; onRemove: (key: string) => void; onCheckout: () => void;
}) {
  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const count = cart.reduce((n, i) => n + i.qty, 0);
  const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_OVER) * 100));
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#201500]/65 backdrop-blur-md sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={t.cart} onClick={onClose}>
      <div className="sheet-up cart-sheet max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] p-5 pb-safe shadow-2xl sm:rounded-[2rem] sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[1.7rem] font-extrabold leading-tight">{t.cart}</h3>
            {count > 0 && <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">{lang === "bn" ? bnNum(count) : count} {t.items} · {money(subtotal)}</p>}
          </div>
          <button type="button" aria-label={t.close} onClick={onClose} className="cart-close grid size-11 shrink-0 place-items-center rounded-full"><X className="size-5" /></button>
        </div>
        {cart.length === 0 ? (
          <div className="py-12 text-center">
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-[#fff0b8] text-[#b45309] shadow-inner"><ShoppingBag className="size-9" /></span>
            <p className="mx-auto mt-4 max-w-xs font-semibold text-[var(--dim)]">{t.cartEmpty}</p>
            <button type="button" onClick={onClose} className="cart-cta mx-auto mt-5 rounded-full px-6 py-3 font-display font-extrabold text-white">{t.continueShopping}</button>
          </div>
        ) : (
          <>
            <ul className="mt-5 space-y-3">
              {cart.map((i) => {
                const prod = PRODUCTS.find((p) => p.id === i.productId);
                const itemName = prod ? (lang === "bn" ? prod.nameBn : prod.nameEn) : i.name;
                const sizeLabel = SIZES.find((s) => s.id === i.size);
                const iceLabel = ICES.find((x) => x.id === i.ice);
                return (
                  <li key={i.key} className="cart-item relative flex gap-3.5 rounded-[1.35rem] p-3">
                    {prod && <img src={prod.img} alt="" className="size-[4.5rem] shrink-0 rounded-2xl object-cover shadow-md ring-1 ring-black/5" />}
                    <div className="min-w-0 flex-1 pr-7">
                      <p className="truncate font-display text-[1.02rem] font-extrabold leading-snug">{itemName}</p>
                      <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[var(--dim)]">{sizeLabel ? (lang === "bn" ? sizeLabel.bn : sizeLabel.en) : i.size} · {t.sugar} {lang === "bn" ? bnNum(i.sugar) : i.sugar} · {t.ice} {iceLabel ? (lang === "bn" ? iceLabel.bn : iceLabel.en) : i.ice}</p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="cart-stepper flex items-center rounded-full p-1">
                          <button type="button" aria-label={lang === "bn" ? "সংখ্যা কমান" : "Decrease quantity"} onClick={() => onQty(i.key, -1)} className="grid size-8 place-items-center rounded-full bg-white shadow-sm transition-transform active:scale-90"><Minus className="size-4" /></button>
                          <span className="w-8 text-center font-display font-extrabold tabular-nums">{lang === "bn" ? bnNum(i.qty) : i.qty}</span>
                          <button type="button" aria-label={lang === "bn" ? "সংখ্যা বাড়ান" : "Increase quantity"} onClick={() => onQty(i.key, 1)} className="grid size-8 place-items-center rounded-full bg-[#201500] text-[#ffc400] shadow-sm transition-transform active:scale-90"><Plus className="size-4" /></button>
                        </div>
                        <span className="text-right">
                          <span className="block font-display text-lg font-extrabold leading-none tabular-nums">{money(i.unitPrice * i.qty)}</span>
                          {i.qty > 1 && <span className="mt-1 block text-[11px] font-semibold text-[var(--dim)]">{money(i.unitPrice)} × {lang === "bn" ? bnNum(i.qty) : i.qty}</span>}
                        </span>
                      </div>
                    </div>
                    <button type="button" aria-label={`${lang === "bn" ? "সরিয়ে ফেলুন" : "Remove"}: ${itemName}`} onClick={() => onRemove(i.key)} className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-100 transition-transform active:scale-90"><Trash2 className="size-4" /></button>
                  </li>
                );
              })}
            </ul>

            <div className={`mt-4 rounded-[1.35rem] p-4 ${deliveryFee > 0 ? "cart-free" : "bg-[#e7f6ec] ring-1 ring-[#15803d]/20"}`}>
              <p className="flex items-center gap-2.5 text-sm font-extrabold">
                <RealIcon kind="truck" className="size-7" />
                {deliveryFee > 0 ? <span>{t.addForFree} <span className="text-[#e65100]">{money(FREE_DELIVERY_OVER - subtotal)}</span> {t.freeHint}</span> : <span className="text-[#15803d]">{t.freeUnlocked}</span>}
                <span className="ml-auto font-display tabular-nums">{lang === "bn" ? bnNum(pct) : pct}%</span>
              </p>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-black/10 shadow-inner" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                <div className="cart-progress h-full rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <form className="mt-4" onSubmit={(e) => { e.preventDefault(); const ok = onApplyPromo(promoInput); setPromoMsg({ ok, text: ok ? t.promoApplied : t.promoInvalid }); if (ok) setPromoInput(""); }}>
              <label htmlFor="promo-code" className="flex items-center gap-1.5 text-sm font-extrabold"><Tag className="size-4 fill-[#fda4af] text-[#e11d48]" /> {t.promo}</label>
              {promo ? (
                <p className="mt-2 flex items-center justify-between rounded-2xl bg-[#e7f6ec] px-4 py-3 font-bold text-[#15803d] ring-1 ring-[#15803d]/25">
                  <span className="inline-flex items-center gap-1.5"><Check className="size-4" /> {promo.code} · −{money(discount)}</span>
                  <button type="button" aria-label="Remove promo" onClick={() => { onClearPromo(); setPromoMsg(null); }} className="grid size-8 place-items-center rounded-full bg-white/70 text-[#15803d]"><X className="size-4" /></button>
                </p>
              ) : (
                <div className="cart-promo mt-2 flex items-center gap-2 rounded-full p-1.5 pl-4">
                  <input id="promo-code" aria-label={t.promo} value={promoInput} onChange={(e) => setPromoInput(e.target.value.toUpperCase())} placeholder={t.promoPh} autoCapitalize="characters" autoCorrect="off" className="min-w-0 flex-1 bg-transparent font-bold tracking-wide outline-none placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal placeholder:text-[var(--dim)]/70" />
                  <button type="submit" disabled={!promoInput.trim()} className="shrink-0 rounded-full bg-gradient-to-b from-[#fb7185] to-[#e11d48] px-5 py-2.5 font-display font-extrabold text-white shadow-md transition-all active:scale-95 disabled:opacity-40">{t.apply}</button>
                </div>
              )}
              {promoMsg && <p role="status" className={`mt-2 text-sm font-bold ${promoMsg.ok ? "text-[#15803d]" : "text-red-700"}`}>{promoMsg.text}</p>}
            </form>

            <section aria-label={t.summary} className="cart-summary mt-5 rounded-[1.35rem] p-4">
              <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-[var(--dim)]">{t.summary}</h4>
              <dl className="mt-3 space-y-2 font-medium">
                <div className="flex justify-between"><dt>{t.subtotal}</dt><dd className="font-bold tabular-nums">{money(subtotal)}</dd></div>
                {discount > 0 && <div className="flex justify-between text-[#15803d]"><dt>{t.discount} ({promo?.code})</dt><dd className="font-bold tabular-nums">−{money(discount)}</dd></div>}
                <div className="flex justify-between"><dt>{t.delivery}</dt><dd className={`font-bold tabular-nums ${deliveryFee === 0 ? "text-[#15803d]" : ""}`}>{deliveryFee === 0 ? t.free : money(deliveryFee)}</dd></div>
                <div className="flex items-baseline justify-between border-t border-dashed border-[#201500]/20 pt-3 font-display"><dt className="text-base font-extrabold">{t.total}</dt><dd className="text-2xl font-extrabold tabular-nums">{money(grandTotal)}</dd></div>
              </dl>
            </section>

            <button type="button" onClick={onCheckout} className="cart-cta mt-4 flex w-full items-center justify-center gap-2 rounded-full py-4 font-display text-lg font-extrabold text-white transition-transform active:scale-[0.98]">
              {t.checkout} · {money(grandTotal)} <span aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={onClose} className="mt-2 w-full rounded-full py-2.5 font-display font-bold text-[var(--dim)] transition-colors hover:text-[var(--text)]">{t.continueShopping}</button>
          </>
        )}
      </div>
    </div>
  );
}

function CheckoutSheet({ t, lang, grandTotal, cart, deliveryFee, discount, onClose, onDone }: {
  t: Dict; lang: Lang; grandTotal: number; cart: CartItem[]; deliveryFee: number; discount: number;
  onClose: () => void; onDone: (id: number) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<"Cash on Delivery" | "bKash" | "Nagad" | "Rocket" | "Bangla QR" | "Card">("Cash on Delivery");
  const [note, setNote] = useState("");
  const [slot, setSlot] = useState("asap");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const orderMutation = useMutation({
    mutationFn: async () => api.createOrder({
      customerName: name.trim(), phone: phone.trim(), address: address.trim(), payment,
      note: [note.trim(), slot !== "asap" ? `Delivery: ${slot}` : ""].filter(Boolean).join(" | ").slice(0, 300),
      deliveryFee, discount,
      items: cart.map(({ key: _k, ...rest }) => rest),
    }),
    onSuccess: (data) => { queryClient.invalidateQueries({ queryKey: ["shop"] }); onDone(data.id); },
    onError: () => setError(t.fillAll),
  });
  const payOptions: { id: typeof payment; label: string; logo?: string; iconOnly?: boolean; symbol?: keyof typeof BRAND_SYMBOLS }[] = [
    { id: "Cash on Delivery", label: t.cash },
    { id: "bKash", label: t.bkash, symbol: "bkash", iconOnly: true },
    { id: "Nagad", label: t.nagad, symbol: "nagad", iconOnly: true },
    { id: "Rocket", label: "Rocket", symbol: "rocket", iconOnly: true },
    { id: "Bangla QR", label: "Bangla QR", logo: BRAND_LOGOS.banglaQr },
    { id: "Card", label: t.card, logo: BRAND_LOGOS.visa },
  ];
  const slotOptions = [
    { id: "asap", label: t.slotAsap }, { id: "in ~1 hour", label: t.slot1h },
    { id: "in ~2 hours", label: t.slot2h }, { id: "this evening", label: t.slotEvening },
  ];
  const inputCls = "cart-input w-full rounded-2xl px-4 py-3.5 font-medium outline-none transition-shadow placeholder:text-[var(--dim)]/60";
  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#201500]/65 backdrop-blur-md sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={t.checkout}>
      <div className="sheet-up cart-sheet max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] p-5 pb-safe shadow-2xl sm:rounded-[2rem] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[1.7rem] font-extrabold leading-tight">{t.checkout}</h3>
            <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">{t.checkoutSub}</p>
          </div>
          <button type="button" aria-label={t.close} onClick={onClose} className="cart-close grid size-11 shrink-0 place-items-center rounded-full"><X className="size-5" /></button>
        </div>
        <form lang={lang} className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || phone.trim().length < 5 || address.trim().length < 5) { setError(t.fillAll); return; } setError(""); orderMutation.mutate(); }}>
          <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-[var(--dim)]">{t.detailsTitle}</h4>
          <div><label htmlFor="co-name" className="mb-1.5 block text-sm font-extrabold">{t.name} <span className="text-red-600">*</span></label><input id="co-name" {...FIELDS.createOrder.customerName} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputCls} /></div>
          <div><label htmlFor="co-phone" className="mb-1.5 block text-sm font-extrabold">{t.phone} <span className="text-red-600">*</span></label><input id="co-phone" {...FIELDS.createOrder.phone} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className={inputCls} /></div>
          <div><label htmlFor="co-address" className="mb-1.5 block text-sm font-extrabold">{t.address} <span className="text-red-600">*</span></label><textarea id="co-address" {...FIELDS.createOrder.address} value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className={inputCls} /></div>
          <fieldset>
            <legend className="mb-2.5 font-display text-sm font-extrabold uppercase tracking-wider text-[var(--dim)]">{t.payment}</legend>
            <div className="grid grid-cols-2 gap-2">
              {payOptions.map((o) => (
                <button key={o.id} type="button" aria-label={o.label} title={o.label} aria-pressed={payment === o.id} onClick={() => setPayment(o.id)} className={`cart-pay relative flex min-h-[4rem] flex-col items-center justify-center gap-1 rounded-[1.15rem] px-3 py-2.5 font-display text-sm font-extrabold tracking-wide transition-all active:scale-[0.98] ${payment === o.id ? "cart-pay-on" : "opacity-85 hover:opacity-100"}`}>
                  {o.symbol ? <BrandSymbol kind={o.symbol} alt={o.label} className={o.symbol === "nagad" ? "h-10" : "h-12"} /> : o.logo ? <img src={o.logo} alt={o.label} loading="lazy" className="h-10 w-auto max-w-[110px] object-contain" /> : <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-b from-[#22c55e] to-[#15803d] text-lg font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_6px_14px_rgba(22,163,74,0.35)]">৳</span>}
                  {!o.iconOnly && <span>{o.label}{o.id === "Card" ? <img src={BRAND_LOGOS.mastercard} alt="Mastercard" loading="lazy" className="ml-1.5 inline h-4 w-auto object-contain align-middle" /> : null}</span>}
                  {payment === o.id && <span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-gradient-to-b from-[#ff9a3d] to-[#ff4d00] text-white shadow-md ring-2 ring-white"><Check className="size-4" /></span>}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="co-slot" className="mb-1.5 flex items-center gap-1.5 text-sm font-extrabold"><RealIcon kind="clock" className="size-5" /> {t.slot}</label>
            <select id="co-slot" aria-label={t.slot} value={slot} onChange={(e) => setSlot(e.target.value)} className={inputCls}>
              {slotOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>
          <div><label htmlFor="co-note" className="mb-1.5 block text-sm font-extrabold">{t.note}</label><input id="co-note" {...FIELDS.createOrder.note} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} className={inputCls} /></div>
          <section aria-label={t.summary} className="cart-summary rounded-[1.35rem] p-4">
            <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-[var(--dim)]">{t.summary}</h4>
            <dl className="mt-3 space-y-2 font-medium">
              <div className="flex justify-between"><dt>{t.subtotal}</dt><dd className="font-bold tabular-nums">{money(subtotal)}</dd></div>
              {discount > 0 && <div className="flex justify-between text-[#15803d]"><dt>{t.discount}</dt><dd className="font-bold tabular-nums">−{money(discount)}</dd></div>}
              <div className="flex justify-between"><dt>{t.delivery}</dt><dd className={`font-bold tabular-nums ${deliveryFee === 0 ? "text-[#15803d]" : ""}`}>{deliveryFee === 0 ? t.free : money(deliveryFee)}</dd></div>
              <div className="flex items-baseline justify-between border-t border-dashed border-[#201500]/20 pt-3 font-display"><dt className="text-base font-extrabold">{t.total}</dt><dd className="text-2xl font-extrabold tabular-nums">{money(grandTotal)}</dd></div>
            </dl>
          </section>
          {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
          <button type="submit" disabled={orderMutation.isPending || cart.length === 0} className="cart-cta flex w-full items-center justify-center gap-2 rounded-full py-4 font-display text-lg font-extrabold text-white transition-transform active:scale-[0.98] disabled:opacity-50">
            {orderMutation.isPending ? t.ordering : <>{t.placeOrder} · {money(grandTotal)} <span aria-hidden="true">→</span></>}
          </button>
          <p className="flex items-center justify-center gap-1.5 pb-1 text-center text-xs font-semibold text-[var(--dim)]"><Check className="size-3.5 text-[#15803d]" /> {t.secureNote}</p>
        </form>
      </div>
    </div>
  );
}
