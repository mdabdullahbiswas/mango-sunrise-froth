import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
BadgePercent, Check, ChevronDown, Clock, Coins, CupSoda, Droplets, Globe, Heart, Leaf, Mail, MapPin, Minus, Moon, Phone,
Plus, Search, ShoppingBag, Snowflake, Sparkles, Star, Store, Sun, Timer, Trash2, Truck, X,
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
type ShopData = ApiResponse<typeof api, "listShopData">;
type OrderItem = ShopData["orders"][number]["items"][number];

type Lang = "en" | "bn";
type Category = "all" | "signature" | "smoothie" | "lassi" | "fresh";

interface Product {
  id: string;
  nameEn: string; nameBn: string;
  descEn: string; descBn: string;
  price: number; category: Exclude<Category, "all">;
  kcal: number; baseRating: number; img: string;
  tagEn?: string; tagBn?: string;
}

const PRODUCTS: Product[] = [
  { id: "sunrise-froth", nameEn: "Mango Sunrise Froth", nameBn: "ম্যাংগো সানরাইজ ফ্রথ", descEn: "Our signature. Whipped Alphonso mango, sunrise-orange foam, a kiss of lime and fresh mango cubes on top.", descBn: "আমাদের সিগনেচার। ফেটানো আলফোনসো আম, সানরাইজ ফোম, হালকা লেবুর ছোঁয়া আর উপরে তাজা আমের টুকরো।", price: 220, category: "signature", kcal: 240, baseRating: 4.9, img: sunriseImg, tagEn: "Signature", tagBn: "সিগনেচার" },
  { id: "alphonso-classic", nameEn: "Alphonso Classic Smoothie", nameBn: "আলফোনসো ক্লাসিক স্মুদি", descEn: "Thick, creamy and unapologetically mango. Blended slow with yogurt silk and nothing artificial.", descBn: "ঘন, ক্রিমি আর পুরোপুরি আমের স্বাদ। দইয়ের মসৃণতা দিয়ে ধীরে ব্লেন্ড করা, কোনো কৃত্রিম উপাদান নেই।", price: 180, category: "smoothie", kcal: 260, baseRating: 4.8, img: classicImg },
  { id: "royal-lassi", nameEn: "Royal Mango Lassi", nameBn: "রয়েল ম্যাংগো লাচ্ছি", descEn: "Old-Dhaka style lassi — rich curd, ripe mango, saffron threads and crushed pistachio.", descBn: "পুরান ঢাকার স্টাইল লাচ্ছি — ঘন দই, পাকা আম, জাফরান আর গুঁড়ো পেস্তা।", price: 160, category: "lassi", kcal: 280, baseRating: 4.9, img: royalImg, tagEn: "Bestseller", tagBn: "বেস্টসেলার" },
  { id: "garden-lassi", nameEn: "Garden Mango Lassi", nameBn: "গার্ডেন ম্যাংগো লাচ্ছি", descEn: "A lighter lassi with mint from the garden, mango chunks and a whisper of cardamom.", descBn: "হালকা লাচ্ছি — বাগানের পুদিনা, আমের টুকরো আর এলাচের হালকা সুবাস।", price: 150, category: "lassi", kcal: 230, baseRating: 4.7, img: lassiImg },
  { id: "coconut-cloud", nameEn: "Coconut Cloud Mango", nameBn: "কোকোনাট ক্লাউড ম্যাংগো", descEn: "Mango folded into coconut milk cloud, topped with toasted coconut flakes. Dairy-free sunshine.", descBn: "নারকেল দুধের ফোমে মেশানো আম, উপরে ভাজা নারকেল কুচি। দুধ ছাড়াই রোদ্দুরের স্বাদ।", price: 200, category: "smoothie", kcal: 250, baseRating: 4.8, img: coconutImg },
  { id: "coco-silk", nameEn: "Coco Silk Cooler", nameBn: "কোকো সিল্ক কুলার", descEn: "Silky coconut-mango cooler with a mango wedge crown. The tropical one everyone photographs.", descBn: "মসৃণ নারকেল-আমের কুলার, উপরে আমের ফালি। সবাই ছবি তোলে যেটার।", price: 190, category: "smoothie", kcal: 220, baseRating: 4.7, img: cloudImg },
  { id: "fresh-press", nameEn: "Fresh Press Mango Juice", nameBn: "ফ্রেশ প্রেস ম্যাংগো জুস", descEn: "Cold-pressed every morning. Just mango, ice and sunlight — no syrup, no shortcuts.", descBn: "প্রতিদিন সকালে কোল্ড-প্রেস করা। শুধু আম, বরফ আর রোদ — কোনো সিরাপ নয়।", price: 120, category: "fresh", kcal: 160, baseRating: 4.6, img: freshImg, tagEn: "No added syrup", tagBn: "সিরাপ ছাড়া" },
  { id: "passion-spark", nameEn: "Passion Mango Spark", nameBn: "প্যাশন ম্যাংগো স্পার্ক", descEn: "Sparkling mango with passion-fruit seeds and popping boba. Bright, fizzy, alive.", descBn: "ঝকঝকে আমের ড্রিংক, প্যাশন ফলের বীজ আর পপিং বোবা। উজ্জ্বল আর প্রাণবন্ত।", price: 210, category: "fresh", kcal: 180, baseRating: 4.8, img: sparkImg },
  { id: "golden-hour", nameEn: "Golden Hour Shake", nameBn: "গোল্ডেন আওয়ার শেক", descEn: "End-of-day indulgence: mango shake crowned with diced mango and mint, served golden.", descBn: "দিনের শেষের বিলাসিতা: আমের শেক, উপরে আমের টুকরো আর পুদিনা।", price: 195, category: "signature", kcal: 290, baseRating: 4.7, img: goldImg },
];

const SIZES = [
  { id: "regular", en: "Regular", bn: "রেগুলার", delta: 0, ml: "350ml" },
  { id: "large", en: "Large", bn: "লার্জ", delta: 60, ml: "500ml" },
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
    orderNow: "Order Now", exploreMenu: "Explore Menu", heroSub: "Whipped mango sunshine in a glass. Blended fresh all day, customised your way — sugar, ice and size, exactly how you like it.",
    fresh100: "100% fresh mango", noSyrup: "No artificial syrup", min15: "Ready in ~15 min",
    searchPh: "Search mango drinks…", all: "All", signature: "Signature", smoothie: "Smoothies", lassi: "Lassi", fresh: "Fresh & Fizzy",
    favorites: "Favorites", menuTitle: "The Mango Menu", menuSub: "Tap any drink to customise it — size, sugar and ice are yours to command.",
    add: "Add", kcal: "kcal", noResults: "No drinks match your search.", clearFilters: "Clear filters",
    size: "Size", sugar: "Sugar level", ice: "Ice level", qty: "Quantity", addToCart: "Add to cart",
    reviews: "Reviews", noReviews: "No reviews yet — be the first to share yours.",
    yourName: "Your name", yourReview: "Write your review…", postReview: "Post review", reviewThanks: "Thanks! Your review is live.",
    cart: "Your Cart", cartEmpty: "Your cart is empty — add a drink you love.", subtotal: "Subtotal", delivery: "Delivery", free: "FREE", total: "Total",
    checkout: "Checkout", name: "Full name", phone: "Phone number", address: "Delivery address", payment: "Payment method",
    note: "Note (optional)", notePh: "Anything we should know?", placeOrder: "Place order", ordering: "Placing order…",
    orderDone: "Order confirmed!", orderDoneSub: "Your mangoes are being blended. We'll call you shortly.", orderNo: "Order",
    myOrders: "My Orders", items: "items", viewCart: "View cart", continueShopping: "Continue shopping",
    addedToCart: "Added to cart", removedFav: "Removed from favorites", addedFav: "Saved to favorites",
    whyTitle: "Why Mango Sunrise?", step1T: "You customise", step1D: "Size, sugar, ice — every glass is built to your taste.",
    step2T: "We blend fresh", step2D: "Ripe mangoes, cut and blended only after you order.",
    step3T: "Fast to your door", step3D: "Chilled delivery across Dhaka in about 30–45 minutes.",
    visitTitle: "Visit Us", visitSub: "Three sunny corners of Dhaka. Walk in for the full froth show.",
    openDaily: "Open daily 9 AM – 11 PM", callUs: "Call to order",
    reviewsTitle: "What Mango Lovers Say", cash: "Cash on Delivery", bkash: "bKash", nagad: "Nagad", card: "Card",
    fillAll: "Please fill in name, phone and address.", onlyFavs: "Showing favorites only",
    about: "About", faq: "FAQ", offers: "Offers", contact: "Contact", darkMode: "Dark mode", lightMode: "Light mode",
    aboutTitle: "Sunshine, blended to order",
    aboutText: "Mango Sunrise Froth began with one simple obsession: the perfect glass of mango. Every morning we source ripe Alphonso and Himsagar mangoes, blend only after you order, and never use artificial syrup. Each glass is built your way — size, sugar and ice, exactly as you like it.",
    deliveryTitle: "Delivery, sorted",
    deliveryArea: "Delivering all across Dhaka", deliveryTime: "30–45 minutes, served chilled",
    deliveryFeeText: "Delivery fee ৳40", freeOver: "FREE delivery on orders ৳800+",
    offersTitle: "Offers & Mango Club",
    offer1T: "Free delivery over ৳800", offer1D: "Take your cart past ৳800 and delivery is on us — applied automatically at checkout.",
    offer2T: "Mango Club points", offer2D: "Earn 1 point for every ৳10 you spend. Points stack up on every confirmed order.",
    yourPoints: "Your Mango Club balance", points: "points", noPoints: "Order your first drink to start earning points.",
    faqTitle: "Frequently asked questions",
    trackPh: "Order number, e.g. 12", trackBtn: "Track", trackNotFound: "No order found with that number yet.",
    stConfirmed: "Confirmed", stBlending: "Blending", stOnWay: "On the way", stDelivered: "Delivered",
    addForFree: "Add", freeHint: "more for FREE delivery",
    payments: "We accept", rights: "All rights reserved.", privacy: "Privacy Policy", terms: "Terms of Service",
    emailLabel: "Email us",
    privacyText: "We collect only what your order needs — your name, phone number and delivery address — and use it solely to prepare and deliver your drinks. We never sell your information. Your order history stays saved so you can track deliveries and earn Mango Club points. Questions? Email us at hello@mangosunrisefroth.com.",
    termsText: "Orders are confirmed once placed and preparation starts right away, so cancellations are best made by phone within 5 minutes. Prices include everything except the delivery fee shown at checkout. If anything arrives wrong, tell us within an hour and we will remake it or refund you — your choice.",
  },
  bn: {
    orderNow: "অর্ডার করুন", exploreMenu: "মেনু দেখুন", heroSub: "গ্লাসে ফেটানো আমের রোদ্দুর। সারাদিন তাজা ব্লেন্ড করা হয়, আপনার পছন্দমতো — চিনি, বরফ আর সাইজ ঠিক যেমন চান।",
    fresh100: "১০০% তাজা আম", noSyrup: "কৃত্রিম সিরাপ নেই", min15: "প্রায় ১৫ মিনিটে তৈরি",
    searchPh: "আমের ড্রিংক খুঁজুন…", all: "সব", signature: "সিগনেচার", smoothie: "স্মুদি", lassi: "লাচ্ছি", fresh: "ফ্রেশ ও ফিজি",
    favorites: "পছন্দের তালিকা", menuTitle: "আমের মেনু", menuSub: "যেকোনো ড্রিংকে ট্যাপ করে কাস্টমাইজ করুন — সাইজ, চিনি আর বরফ আপনার হাতে।",
    add: "যোগ করুন", kcal: "ক্যালরি", noResults: "আপনার খোঁজের সাথে কোনো ড্রিংক মেলেনি।", clearFilters: "ফিল্টার মুছুন",
    size: "সাইজ", sugar: "চিনির মাত্রা", ice: "বরফের মাত্রা", qty: "পরিমাণ", addToCart: "কার্টে যোগ করুন",
    reviews: "রিভিউ", noReviews: "এখনো কোনো রিভিউ নেই — প্রথম হয়ে আপনার অভিজ্ঞতা জানান।",
    yourName: "আপনার নাম", yourReview: "আপনার রিভিউ লিখুন…", postReview: "রিভিউ দিন", reviewThanks: "ধন্যবাদ! আপনার রিভিউ প্রকাশিত হয়েছে।",
    cart: "আপনার কার্ট", cartEmpty: "আপনার কার্ট এখনো খালি — পছন্দের একটি ড্রিংক যোগ করুন।", subtotal: "সাবটোটাল", delivery: "ডেলিভারি", free: "ফ্রি", total: "মোট",
    checkout: "চেকআউট", name: "পুরো নাম", phone: "ফোন নম্বর", address: "ডেলিভারির ঠিকানা", payment: "পেমেন্ট মাধ্যম",
    note: "নোট (ঐচ্ছিক)", notePh: "আমাদের জানানোর কিছু আছে?", placeOrder: "অর্ডার করুন", ordering: "অর্ডার হচ্ছে…",
    orderDone: "অর্ডার নিশ্চিত হয়েছে!", orderDoneSub: "আপনার আম ব্লেন্ড হচ্ছে। শীঘ্রই ফোন করে জানিয়ে দেব।", orderNo: "অর্ডার",
    myOrders: "আমার অর্ডার", items: "টি আইটেম", viewCart: "কার্ট দেখুন", continueShopping: "আরও কিনুন",
    addedToCart: "কার্টে যোগ হয়েছে", removedFav: "পছন্দ থেকে সরানো হয়েছে", addedFav: "পছন্দে সেভ হয়েছে",
    whyTitle: "কেন ম্যাংগো সানরাইজ?", step1T: "আপনি কাস্টমাইজ করেন", step1D: "সাইজ, চিনি, বরফ — প্রতিটি গ্লাস আপনার স্বাদে তৈরি।",
    step2T: "আমরা তাজা ব্লেন্ড করি", step2D: "পাকা আম, অর্ডারের পরই কেটে ব্লেন্ড করা হয়।",
    step3T: "দ্রুত আপনার দরজায়", step3D: "ঢাকাজুড়ে ঠান্ডা ডেলিভারি প্রায় ৩০–৪৫ মিনিটে।",
    visitTitle: "আমাদের ঠিকানা", visitSub: "ঢাকার তিনটি রোদেলা কোণ। ফ্রথের পুরো শো দেখতে চলে আসুন।",
    openDaily: "প্রতিদিন সকাল ৯টা – রাত ১১টা খোলা", callUs: "অর্ডারে কল করুন",
    reviewsTitle: "আমপ্রেমীরা যা বললেন", cash: "ক্যাশ অন ডেলিভারি", bkash: "বিকাশ", nagad: "নগদ", card: "কার্ড",
    fillAll: "নাম, ফোন ও ঠিকানা ঠিকমতো দিন।", onlyFavs: "শুধু পছন্দের ড্রিংক দেখানো হচ্ছে",
    about: "আমাদের কথা", faq: "সাধারণ প্রশ্ন", offers: "অফার", contact: "যোগাযোগ", darkMode: "ডার্ক মোড", lightMode: "লাইট মোড",
    aboutTitle: "অর্ডার পেলেই ব্লেন্ড করা রোদ্দুর",
    aboutText: "এক গ্লাস নিখুঁত আমের ড্রিংকের খোঁজ থেকেই ম্যাংগো সানরাইজ ফ্রথের শুরু। প্রতিদিন সকালে আমরা বাছাই করা পাকা আলফোনসো ও হিমসাগর আম সংগ্রহ করি, অর্ডারের পরেই ব্লেন্ড করি, আর কৃত্রিম সিরাপ কখনোই ব্যবহার করি না। প্রতিটি গ্লাস তৈরি হয় আপনার পছন্দমতো — সাইজ, চিনি আর বরফ ঠিক যেমনটা চান।",
    deliveryTitle: "ডেলিভারির সব তথ্য",
    deliveryArea: "ঢাকার সব এলাকায় ডেলিভারি", deliveryTime: "৩০–৪৫ মিনিটে, ঠান্ডা অবস্থায়",
    deliveryFeeText: "ডেলিভারি চার্জ ৳৪০", freeOver: "৳৮০০+ অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি",
    offersTitle: "অফার ও ম্যাংগো ক্লাব",
    offer1T: "৳৮০০+ অর্ডারে ফ্রি ডেলিভারি", offer1D: "কার্টের মোট ৳৮০০ পেরোলেই ডেলিভারি আমাদের পক্ষ থেকে — চেকআউটে নিজে থেকেই প্রযোজ্য হবে।",
    offer2T: "ম্যাংগো ক্লাব পয়েন্ট", offer2D: "প্রতি ৳১০ খরচে পাবেন ১ পয়েন্ট। প্রতিটি নিশ্চিত অর্ডারেই পয়েন্ট জমতে থাকবে।",
    yourPoints: "আপনার ম্যাংগো ক্লাব ব্যালেন্স", points: "পয়েন্ট", noPoints: "প্রথম ড্রিংক অর্ডার করলেই পয়েন্ট জমা শুরু হবে।",
    faqTitle: "সাধারণ জিজ্ঞাসা",
    trackPh: "অর্ডার নম্বর লিখুন, যেমন ১২", trackBtn: "ট্র্যাক করুন", trackNotFound: "এই নম্বরে কোনো অর্ডার পাওয়া যায়নি।",
    stConfirmed: "নিশ্চিত হয়েছে", stBlending: "তৈরি হচ্ছে", stOnWay: "পথে আছে", stDelivered: "ডেলিভারি সম্পন্ন",
    addForFree: "আরও", freeHint: "যোগ করলেই ফ্রি ডেলিভারি",
    payments: "পেমেন্ট মাধ্যম", rights: "সর্বস্বত্ব সংরক্ষিত।", privacy: "গোপনীয়তা নীতি", terms: "শর্তাবলি",
    emailLabel: "ইমেইল করুন",
    privacyText: "অর্ডারের জন্য যা দরকার — আপনার নাম, ফোন নম্বর ও ডেলিভারির ঠিকানা — শুধু সেটুকুই আমরা সংগ্রহ করি, এবং তা ব্যবহার হয় কেবল আপনার ড্রিংক তৈরি ও পৌঁছে দেওয়ার কাজে। আপনার তথ্য আমরা কখনো বিক্রি করি না। অর্ডারের ইতিহাস সেভ থাকে, যাতে আপনি ডেলিভারি ট্র্যাক করতে ও ম্যাংগো ক্লাব পয়েন্ট পেতে পারেন। কোনো প্রশ্ন থাকলে hello@mangosunrisefroth.com-এ ইমেইল করুন।",
    termsText: "অর্ডার দেওয়ার পর তা নিশ্চিত ধরা হয় এবং সঙ্গে সঙ্গে তৈরি শুরু হয়ে যায়, তাই বাতিল করতে চাইলে ৫ মিনিটের মধ্যে ফোনে জানান। দামে সবকিছু অন্তর্ভুক্ত, শুধু চেকআউটে দেখানো ডেলিভারি চার্জ ছাড়া। কিছু ভুল পৌঁছালে এক ঘণ্টার মধ্যে জানান — আমরা নতুন করে বানিয়ে দেব অথবা টাকা ফেরত দেব, সিদ্ধান্ত আপনার।",
  },
} as const;

type Dict = { [K in keyof (typeof T)["en"]]: string };

const LOCATIONS = [
  { nameEn: "Dhanmondi Flagship", nameBn: "ধানমন্ডি ফ্ল্যাগশিপ", addrEn: "House 12, Road 5, Dhanmondi, Dhaka 1205", addrBn: "বাড়ি ১২, রোড ৫, ধানমন্ডি, ঢাকা ১২০৫", phone: "+880 1700-000001" },
  { nameEn: "Uttara Corner", nameBn: "উত্তরা কর্নার", addrEn: "Sector 11, Road 13, Uttara, Dhaka 1230", addrBn: "সেক্টর ১১, রোড ১৩, উত্তরা, ঢাকা ১২৩০", phone: "+880 1700-000002" },
  { nameEn: "Mirpur Sunrise Bar", nameBn: "মিরপুর সানরাইজ বার", addrEn: "Mirpur 10 Circle, Dhaka 1216", addrBn: "মিরপুর ১০ গোলচত্বর, ঢাকা ১২১৬", phone: "+880 1700-000003" },
];

const FAQ: Record<Lang, { q: string; a: string }[]> = {
  en: [
    { q: "How long does delivery take?", a: "Most orders reach you within 30–45 minutes anywhere in Dhaka, still perfectly chilled. At peak hours it can take a little longer — we will call you if there is a delay." },
    { q: "How can I pay?", a: "Cash on delivery, bKash, Nagad or card — simply choose whichever suits you at checkout." },
    { q: "Can I customise my drink?", a: "Of course. Every drink lets you pick the size, sugar level (0–100%) and ice level before you add it to your cart." },
    { q: "Do you use real mangoes?", a: "Only real, ripe mangoes — Alphonso and Himsagar in season — blended fresh after you order. No artificial syrup, ever." },
    { q: "Is delivery really free over ৳800?", a: "Yes. Once your cart passes ৳800, the ৳40 delivery fee disappears automatically — no code needed." },
  ],
  bn: [
    { q: "ডেলিভারি পেতে কতক্ষণ লাগে?", a: "ঢাকার যেকোনো এলাকায় সাধারণত ৩০–৪৫ মিনিটের মধ্যে একদম ঠান্ডা অবস্থায় পৌঁছে যায়। ভিড়ের সময় কিছুটা দেরি হতে পারে — দেরি হলে আমরা ফোন করে জানিয়ে দেব।" },
    { q: "পেমেন্ট কীভাবে করব?", a: "ক্যাশ অন ডেলিভারি, বিকাশ, নগদ অথবা কার্ড — চেকআউটে আপনার সুবিধামতো মাধ্যমটি বেছে নিলেই হবে।" },
    { q: "ড্রিংক কি নিজের মতো করে বানানো যায়?", a: "অবশ্যই। কার্টে যোগ করার আগে প্রতিটি ড্রিংকের সাইজ, চিনির মাত্রা (০–১০০%) আর বরফের পরিমাণ নিজে ঠিক করে নিতে পারবেন।" },
    { q: "আপনারা কি আসল আম ব্যবহার করেন?", a: "শুধুই আসল পাকা আম — মৌসুমে আলফোনসো ও হিমসাগর — অর্ডারের পর তাজা ব্লেন্ড করা হয়। কৃত্রিম সিরাপ কখনোই নয়।" },
    { q: "৳৮০০+ অর্ডারে ডেলিভারি সত্যিই ফ্রি?", a: "হ্যাঁ। কার্টের মোট ৳৮০০ পেরোলেই ৳৪০ ডেলিভারি চার্জ নিজে থেকেই বাদ হয়ে যায় — কোনো কোড লাগবে না।" },
  ],
};

type Theme = "light" | "dark";

interface CartItem extends OrderItem { key: string; }
const FREE_DELIVERY_OVER = 800;
const DELIVERY_FEE = 40;
const money = (n: number) => `৳${Math.round(n).toLocaleString("en-IN")}`;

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
  const [category, setCategory] = useState<Category>("all");
  const [favOnly, setFavOnly] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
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

  const filtered = useMemo(() => PRODUCTS.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (favOnly && !favorites.includes(p.id)) return false;
    const q = query.trim().toLowerCase();
    if (q && !`${p.nameEn} ${p.nameBn} ${p.descEn}`.toLowerCase().includes(q)) return false;
    return true;
  }), [category, favOnly, favorites, query]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const deliveryFee = cart.length === 0 || subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + deliveryFee;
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
          <div className="flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-full bg-[#201500] text-[#ffc400]"><Sparkles className="size-5" /></span>
            <div className="leading-none">
              <p className="font-display text-lg font-extrabold tracking-tight">MANGO</p>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#7a5c14]">SUNRISE FROTH</p>
            </div>
          </div>
          <nav className="ml-8 hidden items-center gap-5 text-sm font-bold lg:flex" aria-label="Sections">
            <button type="button" onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.menuTitle}</button>
            <button type="button" onClick={() => document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.offers}</button>
            <button type="button" onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.about}</button>
            <button type="button" onClick={() => document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.faq}</button>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" aria-label={theme === "dark" ? t.lightMode : t.darkMode} onClick={() => setTheme((v) => v === "dark" ? "light" : "dark")} className="grid size-11 place-items-center rounded-full border-2 border-[#201500] bg-white/70 transition-transform active:scale-90">
              {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>
            <div className="flex overflow-hidden rounded-full border-2 border-[#201500] bg-white/70" role="group" aria-label="Language / ভাষা">
              <button type="button" aria-label="English" onClick={() => switchLang("en")} className={`px-3 py-1.5 text-sm font-bold ${lang === "en" ? "bg-[#201500] text-[#ffc400]" : ""}`}>EN</button>
              <button type="button" aria-label="বাংলা" onClick={() => switchLang("bn")} className={`px-3 py-1.5 text-sm font-bold ${lang === "bn" ? "bg-[#201500] text-[#ffc400]" : ""}`}>বাং</button>
            </div>
            <button type="button" aria-label={t.favorites} onClick={() => { setFavOnly((v) => !v); document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" }); }} className={`relative grid size-11 place-items-center rounded-full border-2 border-[#201500] ${favOnly ? "bg-[#ff6a00] text-white" : "bg-white/70"}`}>
              <Heart className={`size-5 ${favOnly ? "fill-current" : ""}`} />
              {favorites.length > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#201500] text-[11px] font-bold text-[#ffc400]">{favorites.length}</span>}
            </button>
            <button type="button" aria-label={t.cart} onClick={() => setCartOpen(true)} className="relative grid size-11 place-items-center rounded-full bg-[#201500] text-[#ffc400]">
              <ShoppingBag className="size-5" />
              {cartCount > 0 && <span key={cartCount} className="pop absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#ff6a00] text-[11px] font-bold text-white">{cartCount}</span>}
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
            <p className="rise inline-flex items-center gap-1.5 rounded-full bg-[#201500] px-3 py-1 text-xs font-bold tracking-wide text-[#ffc400]"><Leaf className="size-3.5" /> {t.fresh100} · {t.noSyrup}</p>
            <h1 className="font-display keep-latin mt-4 font-extrabold leading-[0.88] tracking-tight">
              <span className="rise rise-1 block text-[19vw] md:text-[7.5rem]">MANGO</span>
              <span className="rise rise-2 text-outline block text-[13vw] md:text-[5rem]">SUNRISE</span>
              <span className="rise rise-2 block text-[13vw] md:text-[5rem]">FROTH<span className="text-[#ff6a00]">.</span></span>
            </h1>
            <p className="rise rise-3 mt-4 max-w-md text-base font-medium text-[#4a3503] md:text-lg">{t.heroSub}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })} className="rounded-full bg-[#201500] px-7 py-3.5 font-display text-base font-bold text-[#ffc400] shadow-[0_10px_24px_rgba(32,21,0,0.3)] transition-transform active:scale-95">{t.orderNow}</button>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-4 py-2 text-sm font-bold"><Timer className="size-4" /> {t.min15}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-4 py-2 text-sm font-bold"><Star className="size-4 fill-[#ff6a00] text-[#ff6a00]" /> 4.9</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm will-change-transform" style={{ transform: `translateY(${scrollY * -0.06}px)` }}>
            {hero3dFailed ? (
              <div className="animate-floaty overflow-hidden rounded-t-[999px] rounded-b-[2rem] border-4 border-[#201500] shadow-[0_24px_48px_rgba(32,21,0,0.28)]">
                <img src={heroImg} alt="Mango Sunrise Froth — tall glass of bright mango smoothie with fresh mango" className="aspect-[4/5] w-full object-cover" />
              </div>
            ) : (
              <div className="relative aspect-[4/5] w-full">
                <div className="animate-pulse-ring pointer-events-none absolute left-1/2 top-[46%] size-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#201500]/15" aria-hidden="true" />
                <div className="animate-pulse-ring pointer-events-none absolute left-1/2 top-[46%] size-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[#ff6a00]/30" style={{ animationDelay: "1.4s" }} aria-hidden="true" />
                <Hero3D dark={theme === "dark"} onFail={() => setHero3dFailed(true)} />
              </div>
            )}
            <div className="animate-spin-slow absolute -right-4 -top-4 grid size-24 place-items-center rounded-full bg-[#ff6a00] text-center text-white shadow-lg md:-right-8">
              <div><p className="font-display text-xl font-extrabold leading-none">৳220</p><p className="mt-1 text-[10px] font-bold tracking-widest">{lang === "bn" ? "সিগনেচার" : "SIGNATURE"}</p></div>
            </div>
            <div className="absolute -left-3 bottom-6 rounded-2xl bg-white px-4 py-2.5 shadow-lg md:-left-8">
              <p className="flex items-center gap-1 text-sm font-extrabold"><Star className="size-4 fill-[#ffc400] text-[#ffc400]" /> 4.9 · 2,300+ {lang === "bn" ? "রিভিউ" : "reviews"}</p>
            </div>
          </div>
        </div>
        <div className="relative overflow-hidden border-y-2 border-[#201500] bg-[#201500] py-2.5 text-[#ffc400]">
          <div className="animate-marquee flex w-max gap-0 whitespace-nowrap font-display text-sm font-bold tracking-[0.18em]">
            {[0, 1].map((n) => (
              <span key={n} className="flex gap-8 pr-8">
                {["FRESH MANGO", "WHIPPED FROTH", "NO ARTIFICIAL SYRUP", "CUSTOMISE YOUR SUGAR", "CHILLED IN 15 MIN", "ম্যাংগো সানরাইজ ফ্রথ"].map((w) => <span key={w} className="flex items-center gap-8">{w}<Sparkles className="size-4" /></span>)}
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
              <Search className="size-5 shrink-0 text-[var(--dim)]" />
              <input aria-label={t.searchPh} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchPh} className="w-full bg-transparent py-2 font-medium outline-none placeholder:text-[var(--dim)]" />
              {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X className="size-5" /></button>}
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c.id} type="button" onClick={() => setCategory(c.id)} className={`rounded-full px-4 py-2 text-sm font-bold transition-all active:scale-95 ${category === c.id ? "bg-[#201500] text-[#ffc400]" : "bg-white text-[#201500] ring-1 ring-[#201500]/15"}`}>{c.label}</button>
              ))}
              <button type="button" onClick={() => setFavOnly((v) => !v)} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-all active:scale-95 ${favOnly ? "bg-[#ff6a00] text-white" : "bg-white ring-1 ring-[#201500]/15"}`}><Heart className={`size-4 ${favOnly ? "fill-current" : ""}`} /> {t.favorites}</button>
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
              { n: "01", icon: <CupSoda className="size-6" />, title: t.step1T, desc: t.step1D },
              { n: "02", icon: <Leaf className="size-6" />, title: t.step2T, desc: t.step2D },
              { n: "03", icon: <Timer className="size-6" />, title: t.step3T, desc: t.step3D },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 110}>
                <div className="h-full rounded-[1.6rem] bg-[#201500] p-6 text-[#fff6d9] shadow-[0_18px_36px_rgba(32,21,0,0.22)]">
                  <div className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-[#ffc400] text-[#201500]">{s.icon}</span><span className="font-display text-4xl font-extrabold text-[#ffc400]/40">{s.n}</span></div>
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
                <span className="grid size-12 place-items-center rounded-2xl bg-[#ff6a00] text-white"><BadgePercent className="size-6" /></span>
                <h3 className="font-display mt-4 text-xl font-bold">{t.offer1T}</h3>
                <p className="mt-1 font-medium text-[var(--dim)]">{t.offer1D}</p>
              </div>
            </Reveal>
            <Reveal delay={110}>
              <div className="h-full rounded-[1.6rem] bg-white p-6 ring-1 ring-[#201500]/5 shadow-[0_8px_28px_rgba(32,21,0,0.06)]">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#ffc400] text-[#201500]"><Coins className="size-6" /></span>
                <h3 className="font-display mt-4 text-xl font-bold">{t.offer2T}</h3>
                <p className="mt-1 font-medium text-[var(--dim)]">{t.offer2D}</p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#fff6d9] px-4 py-1.5 text-sm font-extrabold">
                  <Coins className="size-4 text-[#ff6a00]" />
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
              <div className="rounded-[1.6rem] bg-[#201500] p-6 text-[#fff6d9] shadow-[0_18px_36px_rgba(32,21,0,0.22)]">
                <h3 className="font-display text-xl font-bold text-[#ffc400]">{t.deliveryTitle}</h3>
                <ul className="mt-4 space-y-3 font-medium">
                  <li className="flex items-center gap-3"><MapPin className="size-5 shrink-0 text-[#ffc400]" /> {t.deliveryArea}</li>
                  <li className="flex items-center gap-3"><Timer className="size-5 shrink-0 text-[#ffc400]" /> {t.deliveryTime}</li>
                  <li className="flex items-center gap-3"><Truck className="size-5 shrink-0 text-[#ffc400]" /> {t.deliveryFeeText} · {t.freeOver}</li>
                  <li className="flex items-center gap-3"><Clock className="size-5 shrink-0 text-[#ffc400]" /> {t.openDaily}</li>
                </ul>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-dashed border-[#fff6d9]/20 pt-4">
                  <a href="tel:+8801700000001" className="inline-flex items-center gap-2 rounded-full bg-[#ffc400] px-4 py-2.5 text-sm font-bold text-[#201500]"><Phone className="size-4" /> {t.callUs}: +880 1700-000001</a>
                  <a href="mailto:hello@mangosunrisefroth.com" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-bold text-[#fff6d9] ring-1 ring-[#fff6d9]/30"><Mail className="size-4" /> {t.emailLabel}</a>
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
                <span className="grid size-12 place-items-center rounded-2xl bg-[#201500] text-[#ffc400]"><Store className="size-6" /></span>
                <h3 className="font-display mt-4 text-xl font-extrabold">{lang === "bn" ? loc.nameBn : loc.nameEn}</h3>
                <p className="mt-2 flex items-start gap-2 font-medium"><MapPin className="mt-0.5 size-4 shrink-0" /> {lang === "bn" ? loc.addrBn : loc.addrEn}</p>
                <p className="mt-1.5 flex items-center gap-2 font-medium"><Clock className="size-4 shrink-0" /> {t.openDaily}</p>
                <a href={`tel:${loc.phone.replace(/\s/g, "")}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#201500] px-4 py-2.5 text-sm font-bold text-[#ffc400]"><Phone className="size-4" /> {t.callUs}: {loc.phone}</a>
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
                  <Search className="size-4 shrink-0 text-[var(--dim)]" />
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
                    <p className="font-display text-lg font-extrabold">{t.orderNo} #{o.id}</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e7f6ec] px-3 py-1 text-xs font-bold text-[#175c2e]"><Check className="size-3.5" /> {o.status}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--dim)]">{new Date(o.created_at).toLocaleString(lang === "bn" ? "bn-BD" : "en-US")} · {o.payment}</p>
                  <ul className="mt-3 space-y-1.5 text-sm font-medium">
                    {o.items.map((item, idx) => {
                      const prod = PRODUCTS.find((p) => p.id === item.productId);
                      const itemName = prod ? (lang === "bn" ? prod.nameBn : prod.nameEn) : item.name;
                      const sizeLabel = SIZES.find((s) => s.id === item.size);
                      const iceLabel = ICES.find((x) => x.id === item.ice);
                      return <li key={idx} className="flex justify-between gap-3"><span>{item.qty} × {itemName} ({sizeLabel ? (lang === "bn" ? sizeLabel.bn : sizeLabel.en) : item.size} · {item.sugar} · {iceLabel ? (lang === "bn" ? iceLabel.bn : iceLabel.en) : item.ice})</span><span className="font-bold">{money(item.unitPrice * item.qty)}</span></li>;
                    })}
                  </ul>
                  <div className="mt-4" aria-label={`${t.orderNo} #${o.id} — ${o.status}`}>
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
                  <p className="mt-3 border-t border-dashed border-[#201500]/15 pt-3 text-right font-display text-lg font-extrabold">{t.total}: {money(o.total)}</p>
                </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="bg-[#201500] py-10 text-[#fff6d9]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-extrabold text-[#ffc400]">MANGO SUNRISE FROTH</p>
            <p className="mt-2 max-w-xs text-sm font-medium text-[#fff6d9]/70">{lang === "bn" ? "ঢাকায় প্রতিদিন তাজা আমের আনন্দ। সকাল ৯টা – রাত ১১টা।" : "Fresh mango joy, blended daily in Dhaka. 9 AM – 11 PM."}</p>
            <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#fff6d9]/50"><Globe className="size-3.5" /> Dhaka · Bangladesh</p>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#fff6d9]/50">{t.payments}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[t.bkash, t.nagad, t.cash, t.card].map((p) => <span key={p} className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-[#fff6d9]/20">{p}</span>)}
            </div>
          </div>
          <nav aria-label="Footer" className="flex flex-col items-start gap-2.5 text-sm font-bold">
            <button type="button" onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.menuTitle}</button>
            <button type="button" onClick={() => document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.offers}</button>
            <button type="button" onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.about}</button>
            <button type="button" onClick={() => document.getElementById("visit")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.visitTitle}</button>
            <button type="button" onClick={() => document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.faq}</button>
            {orders.length > 0 && <button type="button" onClick={() => document.getElementById("orders")?.scrollIntoView({ behavior: "smooth" })} className="transition-opacity hover:opacity-60">{t.myOrders}</button>}
          </nav>
          <div className="text-sm font-medium text-[#fff6d9]/80">
            <p className="font-display text-base font-bold text-[#ffc400]">{t.contact}</p>
            <p className="mt-3 flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0" /> {lang === "bn" ? LOCATIONS[0]!.addrBn : LOCATIONS[0]!.addrEn}</p>
            <p className="mt-2 flex items-center gap-2"><Phone className="size-4 shrink-0" /> <a href="tel:+8801700000001" className="hover:underline">+880 1700-000001</a></p>
            <p className="mt-2 flex items-center gap-2"><Mail className="size-4 shrink-0" /> <a href="mailto:hello@mangosunrisefroth.com" className="hover:underline">hello@mangosunrisefroth.com</a></p>
            <p className="mt-2 flex items-center gap-2"><Clock className="size-4 shrink-0" /> {t.openDaily}</p>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-[#fff6d9]/15 px-4 pt-5 text-xs font-semibold text-[#fff6d9]/60">
          <p>© 2026 Mango Sunrise Froth · {t.rights}</p>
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
              <button type="button" aria-label="Close" onClick={() => setLegalView(null)} className="grid size-11 place-items-center rounded-full bg-white shadow"><X className="size-5" /></button>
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

      {toast && <div role="status" className="pop fixed left-1/2 top-20 z-[70] -translate-x-1/2 rounded-full bg-[#201500] px-5 py-2.5 font-bold text-[#ffc400] shadow-xl">{toast}</div>}

      {selected && (
        <ProductSheet
          product={selected} lang={lang} t={t}
          reviews={allReviews.filter((r) => r.productId === selected.id)}
          isFav={favorites.includes(selected.id)}
          onToggleFav={() => toggleFav(selected)}
          onClose={() => setSelected(null)}
          onAdd={(item) => { setCart((c) => [...c, item]); setSelected(null); showToast(t.addedToCart); }}
          onReviewPosted={() => showToast(t.reviewThanks)}
        />
      )}

      {cartOpen && (
        <CartDrawer
          cart={cart} t={t} lang={lang} subtotal={subtotal} deliveryFee={deliveryFee} grandTotal={grandTotal}
          onClose={() => setCartOpen(false)}
          onQty={(key, d) => setCart((c) => c.map((i) => i.key === key ? { ...i, qty: Math.max(1, Math.min(50, i.qty + d)) } : i))}
          onRemove={(key) => setCart((c) => c.filter((i) => i.key !== key))}
          onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }}
        />
      )}

      {checkoutOpen && (
        <CheckoutSheet
          t={t} grandTotal={grandTotal} cart={cart}
          onClose={() => setCheckoutOpen(false)}
          onDone={(id) => { setCheckoutOpen(false); setCart([]); setDoneOrderId(id); }}
        />
      )}

      {doneOrderId !== null && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-[#201500]/60 p-4 backdrop-blur-sm" role="dialog" aria-label={t.orderDone}>
          <div className="sheet-up w-full max-w-sm rounded-[2rem] bg-white p-8 text-center">
            <span className="pop mx-auto grid size-20 place-items-center rounded-full bg-[#ffc400] ring-4 ring-[#201500]"><Check className="size-10" /></span>
            <h3 className="font-display mt-5 text-3xl font-extrabold">{t.orderDone}</h3>
            <p className="mt-2 font-medium text-[var(--dim)]">{t.orderDoneSub}</p>
            <p className="mt-3 inline-block rounded-full bg-[#fff6d9] px-4 py-1.5 font-display font-extrabold">{t.orderNo} #{doneOrderId}</p>
            <button type="button" onClick={() => setDoneOrderId(null)} className="mt-6 w-full rounded-full bg-[#201500] py-3.5 font-display font-bold text-[#ffc400]">{t.continueShopping}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductCard({ product: p, lang, t, rating: r, isFav, onSelect, onToggleFav }: {
  product: Product; lang: Lang; t: Dict; rating: { rating: number; count: number };
  isFav: boolean; onSelect: () => void; onToggleFav: () => void;
}) {
  const tilt = useTilt<HTMLElement>(7);
  return (
    <article
      ref={tilt.ref} onPointerMove={tilt.onMove} onPointerLeave={tilt.onLeave}
      className="group h-full overflow-hidden rounded-[1.6rem] bg-white shadow-[0_8px_28px_rgba(32,21,0,0.08)] ring-1 ring-[#201500]/5 transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d]"
    >
      <button type="button" onClick={onSelect} className="relative block w-full text-left" aria-label={`${lang === "bn" ? p.nameBn : p.nameEn} — details`}>
        <img src={p.img} alt={p.nameEn} loading="lazy" className="aspect-[5/4] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        {(p.tagEn) && <span className="absolute left-3 top-3 rounded-full bg-[#201500] px-3 py-1 text-xs font-bold text-[#ffc400]">{lang === "bn" ? p.tagBn : p.tagEn}</span>}
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold"><Star className="size-3.5 fill-[#ffc400] text-[#ffc400]" /> {r.rating}{r.count > 0 ? ` (${r.count})` : ""}</span>
      </button>
      <button type="button" aria-label={`${t.favorites}: ${p.nameEn}`} onClick={onToggleFav} className={`relative float-right -mt-12 mr-3 grid size-11 place-items-center rounded-full shadow-md transition-transform active:scale-90 ${isFav ? "bg-[#ff6a00] text-white" : "bg-white text-[#201500]"}`}>
        <Heart className={`size-5 ${isFav ? "fill-current" : ""}`} />
      </button>
      <div className="p-4 pt-3">
        <h3 className="font-display text-xl font-bold leading-tight">{lang === "bn" ? p.nameBn : p.nameEn}</h3>
        <p className="mt-1 line-clamp-2 text-sm font-medium text-[var(--dim)]">{lang === "bn" ? p.descBn : p.descEn}</p>
        <div className="mt-3 flex items-center justify-between">
          <p className="font-display text-2xl font-extrabold">{money(p.price)} <span className="text-xs font-semibold text-[var(--dim)]">· {p.kcal} {t.kcal}</span></p>
          <button type="button" onClick={onSelect} className="inline-flex items-center gap-1 rounded-full bg-[#ffc400] px-4 py-2.5 font-display text-sm font-extrabold text-[#201500] ring-2 ring-[#201500] transition-transform active:scale-95"><Plus className="size-4" /> {t.add}</button>
        </div>
      </div>
    </article>
  );
}

function Stars({ value, onPick }: { value: number; onPick?: (n: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button key={s} type="button" disabled={!onPick} aria-label={`${s} star${s > 1 ? "s" : ""}`} onClick={() => onPick?.(s)} className={onPick ? "transition-transform active:scale-125" : ""}>
          <Star className={`size-6 ${s <= value ? "fill-[#ffc400] text-[#b98a00]" : "text-[#ddd3a8]"}`} />
        </button>
      ))}
    </div>
  );
}

function ProductSheet({ product, lang, t, reviews, isFav, onToggleFav, onClose, onAdd, onReviewPosted }: {
  product: Product; lang: Lang; t: Dict; reviews: ShopData["reviews"];
  isFav: boolean; onToggleFav: () => void; onClose: () => void;
  onAdd: (item: CartItem) => void; onReviewPosted: () => void;
}) {
  const [size, setSize] = useState<(typeof SIZES)[number]>(SIZES[0]);
  const [sugar, setSugar] = useState<(typeof SUGARS)[number]>("50%");
  const [ice, setIce] = useState<(typeof ICES)[number]>(ICES[2]);
  const [qty, setQty] = useState(1);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [formError, setFormError] = useState("");
  const queryClient = useQueryClient();
  const reviewMutation = useMutation({
    mutationFn: () => api.addReview({ productId: product.id, author: author.trim(), rating, text: text.trim() }),
    onSuccess: () => { setAuthor(""); setText(""); setRating(5); setFormError(""); onReviewPosted(); },
    onError: () => setFormError(lang === "bn" ? "রিভিউ সেভ হয়নি, আবার চেষ্টা করুন।" : "Review couldn't be saved. Try again."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["shop"] }),
  });
  const unitPrice = product.price + size.delta;
  const name = lang === "bn" ? product.nameBn : product.nameEn;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#201500]/60 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-label={name}>
      <div className="sheet-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] bg-[var(--bg)] pb-safe sm:rounded-[2rem]">
        <div className="relative">
          <img src={product.img} alt={product.nameEn} className="h-60 w-full object-cover sm:h-72" />
          <button type="button" aria-label="Close" onClick={onClose} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white shadow-md"><X className="size-5" /></button>
          <button type="button" aria-label={t.favorites} onClick={onToggleFav} className={`absolute right-[4.5rem] top-4 grid size-11 place-items-center rounded-full shadow-md ${isFav ? "bg-[#ff6a00] text-white" : "bg-white"}`}><Heart className={`size-5 ${isFav ? "fill-current" : ""}`} /></button>
        </div>
        <div className="px-5 pb-6 pt-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-3xl font-extrabold leading-tight">{name}</h3>
            <p className="font-display text-2xl font-extrabold text-[#ff6a00]">{money(product.price)}</p>
          </div>
          <p className="mt-1.5 font-medium text-[var(--dim)]">{lang === "bn" ? product.descBn : product.descEn}</p>
          <p className="mt-2 text-sm font-bold text-[var(--dim)]">{product.kcal} {t.kcal}</p>

          <fieldset className="mt-5">
            <legend className="flex items-center gap-2 font-display text-base font-extrabold"><CupSoda className="size-5" /> {t.size}</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {SIZES.map((s) => (
                <button key={s.id} type="button" onClick={() => setSize(s)} className={`rounded-2xl px-4 py-3 text-left font-bold ring-2 transition-all active:scale-[0.98] ${size.id === s.id ? "bg-[#201500] text-[#ffc400] ring-[#201500]" : "bg-white ring-[#201500]/10"}`}>
                  {lang === "bn" ? s.bn : s.en} <span className="block text-xs font-semibold opacity-70">{s.ml}{s.delta > 0 ? ` · +${money(s.delta)}` : ""}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="flex items-center gap-2 font-display text-base font-extrabold"><Droplets className="size-5" /> {t.sugar}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGARS.map((s) => (
                <button key={s} type="button" onClick={() => setSugar(s)} className={`rounded-full px-4 py-2.5 font-bold ring-2 transition-all active:scale-95 ${sugar === s ? "bg-[#ffc400] ring-[#201500]" : "bg-white ring-[#201500]/10"}`}>{s}</button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="flex items-center gap-2 font-display text-base font-extrabold"><Snowflake className="size-5" /> {t.ice}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {ICES.map((i) => (
                <button key={i.id} type="button" onClick={() => setIce(i)} className={`rounded-full px-4 py-2.5 font-bold ring-2 transition-all active:scale-95 ${ice.id === i.id ? "bg-[#ffc400] ring-[#201500]" : "bg-white ring-[#201500]/10"}`}>{lang === "bn" ? i.bn : i.en}</button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-2 ring-[#201500]/10">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-10 place-items-center rounded-full hover:bg-[#fff6d9]"><Minus className="size-5" /></button>
              <span className="w-8 text-center font-display text-lg font-extrabold" aria-label={t.qty}>{qty}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid size-10 place-items-center rounded-full hover:bg-[#fff6d9]"><Plus className="size-5" /></button>
            </div>
            <button type="button" onClick={() => onAdd({ key: `${product.id}-${size.id}-${sugar}-${ice.id}-${Date.now()}`, productId: product.id, name: product.nameEn, size: size.id, sugar, ice: ice.id, qty, unitPrice })} className="flex-1 rounded-full bg-[#ff6a00] py-3.5 font-display text-base font-extrabold text-white shadow-lg transition-transform active:scale-[0.98]">
              {t.addToCart} · {money(unitPrice * qty)}
            </button>
          </div>

          <div className="mt-8 border-t-2 border-dashed border-[#201500]/15 pt-5">
            <h4 className="font-display text-xl font-extrabold">{t.reviews} ({reviews.length})</h4>
            {reviews.length === 0 ? <p className="mt-2 font-medium text-[var(--dim)]">{t.noReviews}</p> : (
              <ul className="mt-3 space-y-3">
                {reviews.map((r) => (
                  <li key={r.id} className="rounded-2xl bg-white p-4 ring-1 ring-[#201500]/5">
                    <div className="flex items-center justify-between"><span className="font-bold">{r.author}</span><Stars value={r.rating} /></div>
                    <p className="mt-1 font-medium">{r.text}</p>
                    <p className="mt-1 text-xs font-semibold text-[var(--dim)]">{new Date(r.created_at).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US")}</p>
                  </li>
                ))}
              </ul>
            )}
            <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); if (!author.trim() || text.trim().length < 2) { setFormError(lang === "bn" ? "নাম আর রিভিউ লিখুন।" : "Please add your name and a short review."); return; } reviewMutation.mutate(); }}>
              <Stars value={rating} onPick={setRating} />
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

function CartDrawer({ cart, t, lang, subtotal, deliveryFee, grandTotal, onClose, onQty, onRemove, onCheckout }: {
  cart: CartItem[]; t: Dict; lang: Lang; subtotal: number; deliveryFee: number; grandTotal: number;
  onClose: () => void; onQty: (key: string, d: number) => void; onRemove: (key: string) => void; onCheckout: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#201500]/60 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-label={t.cart}>
      <div className="sheet-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] bg-[var(--bg)] p-5 pb-safe sm:rounded-[2rem]">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-extrabold">{t.cart}</h3>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-11 place-items-center rounded-full bg-white shadow"><X className="size-5" /></button>
        </div>
        {cart.length === 0 ? <p className="py-10 text-center font-medium text-[var(--dim)]">{t.cartEmpty}</p> : (
          <>
            <ul className="mt-4 space-y-3">
              {cart.map((i) => {
                const prod = PRODUCTS.find((p) => p.id === i.productId);
                const itemName = prod ? (lang === "bn" ? prod.nameBn : prod.nameEn) : i.name;
                const sizeLabel = SIZES.find((s) => s.id === i.size);
                const iceLabel = ICES.find((x) => x.id === i.ice);
                return (
                  <li key={i.key} className="flex gap-3 rounded-2xl bg-white p-3 ring-1 ring-[#201500]/5">
                    {prod && <img src={prod.img} alt="" className="size-16 shrink-0 rounded-xl object-cover" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display font-bold">{itemName}</p>
                      <p className="text-xs font-semibold text-[var(--dim)]">{sizeLabel ? (lang === "bn" ? sizeLabel.bn : sizeLabel.en) : i.size} · {t.sugar} {i.sugar} · {t.ice} {iceLabel ? (lang === "bn" ? iceLabel.bn : iceLabel.en) : i.ice}</p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <button type="button" aria-label="Decrease quantity" onClick={() => onQty(i.key, -1)} className="grid size-8 place-items-center rounded-full bg-[#fff6d9]"><Minus className="size-4" /></button>
                          <span className="w-6 text-center font-extrabold">{i.qty}</span>
                          <button type="button" aria-label="Increase quantity" onClick={() => onQty(i.key, 1)} className="grid size-8 place-items-center rounded-full bg-[#fff6d9]"><Plus className="size-4" /></button>
                        </div>
                        <span className="font-display font-extrabold">{money(i.unitPrice * i.qty)}</span>
                      </div>
                    </div>
                    <button type="button" aria-label={`Remove ${i.name}`} onClick={() => onRemove(i.key)} className="self-start text-red-600"><Trash2 className="size-5" /></button>
                  </li>
                );
              })}
            </ul>
            {deliveryFee > 0 && (
              <div className="mt-4 rounded-2xl bg-[#fff6d9] p-3.5">
                <p className="flex items-center gap-2 text-sm font-bold"><Truck className="size-4 shrink-0 text-[#ff6a00]" /> {t.addForFree} {money(FREE_DELIVERY_OVER - subtotal)} {t.freeHint}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10">
                  <div className="h-full rounded-full bg-[#ff6a00] transition-all duration-500" style={{ width: `${Math.min(100, Math.round((subtotal / FREE_DELIVERY_OVER) * 100))}%` }} />
                </div>
              </div>
            )}
            <dl className="mt-5 space-y-1.5 border-t-2 border-dashed border-[#201500]/15 pt-4 font-medium">
              <div className="flex justify-between"><dt>{t.subtotal}</dt><dd className="font-bold">{money(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>{t.delivery}</dt><dd className="font-bold">{deliveryFee === 0 ? t.free : money(deliveryFee)}</dd></div>
              <div className="flex justify-between font-display text-xl font-extrabold"><dt>{t.total}</dt><dd>{money(grandTotal)}</dd></div>
            </dl>
            <button type="button" onClick={onCheckout} className="mt-5 w-full rounded-full bg-[#ff6a00] py-4 font-display text-lg font-extrabold text-white shadow-lg transition-transform active:scale-[0.98]">{t.checkout} · {money(grandTotal)}</button>
          </>
        )}
      </div>
    </div>
  );
}

function CheckoutSheet({ t, grandTotal, cart, onClose, onDone }: {
  t: Dict; grandTotal: number; cart: CartItem[];
  onClose: () => void; onDone: (id: number) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<"Cash on Delivery" | "bKash" | "Nagad" | "Card">("Cash on Delivery");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const orderMutation = useMutation({
    mutationFn: async () => api.createOrder({
      customerName: name.trim(), phone: phone.trim(), address: address.trim(), payment, note: note.trim(),
      items: cart.map(({ key: _k, ...rest }) => rest),
    }),
    onSuccess: (data) => { queryClient.invalidateQueries({ queryKey: ["shop"] }); onDone(data.id); },
    onError: () => setError(t.fillAll),
  });
  const payOptions: { id: typeof payment; label: string }[] = [
    { id: "Cash on Delivery", label: t.cash }, { id: "bKash", label: t.bkash }, { id: "Nagad", label: t.nagad }, { id: "Card", label: t.card },
  ];
  const inputCls = "w-full rounded-2xl bg-white px-4 py-3 font-medium ring-2 ring-[#201500]/10 outline-none focus:ring-[#ff6a00]";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#201500]/60 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-label={t.checkout}>
      <div className="sheet-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] bg-[var(--bg)] p-5 pb-safe sm:rounded-[2rem]">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-extrabold">{t.checkout}</h3>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-11 place-items-center rounded-full bg-white shadow"><X className="size-5" /></button>
        </div>
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || phone.trim().length < 5 || address.trim().length < 5) { setError(t.fillAll); return; } setError(""); orderMutation.mutate(); }}>
          <div><label htmlFor="co-name" className="mb-1 block text-sm font-bold">{t.name}</label><input id="co-name" {...FIELDS.createOrder.customerName} value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></div>
          <div><label htmlFor="co-phone" className="mb-1 block text-sm font-bold">{t.phone}</label><input id="co-phone" {...FIELDS.createOrder.phone} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className={inputCls} /></div>
          <div><label htmlFor="co-address" className="mb-1 block text-sm font-bold">{t.address}</label><textarea id="co-address" {...FIELDS.createOrder.address} value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className={inputCls} /></div>
          <fieldset>
            <legend className="mb-2 text-sm font-bold">{t.payment}</legend>
            <div className="grid grid-cols-2 gap-2">
              {payOptions.map((o) => (
                <button key={o.id} type="button" onClick={() => setPayment(o.id)} className={`rounded-2xl px-3 py-3 text-sm font-bold ring-2 transition-all active:scale-[0.98] ${payment === o.id ? "bg-[#201500] text-[#ffc400] ring-[#201500]" : "bg-white ring-[#201500]/10"}`}>{o.label}</button>
              ))}
            </div>
          </fieldset>
          <div><label htmlFor="co-note" className="mb-1 block text-sm font-bold">{t.note}</label><input id="co-note" {...FIELDS.createOrder.note} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} className={inputCls} /></div>
          {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
          <button type="submit" disabled={orderMutation.isPending || cart.length === 0} className="w-full rounded-full bg-[#ff6a00] py-4 font-display text-lg font-extrabold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-50">
            {orderMutation.isPending ? t.ordering : `${t.placeOrder} · ${money(grandTotal)}`}
          </button>
        </form>
      </div>
    </div>
  );
}
