/*
 * Protarona Guard: user app (check, result, spot it, learn).
 *
 * Until the trained model is online, results come from simple keyword
 * rules in classifyLocally(). When the FastAPI server is deployed, set
 * API_URL below (e.g. "https://protarona-guard.onrender.com") and the
 * app will call POST /predict instead.
 */
const API_URL = null;
const MIN_CHARS = 12;
const MAX_CHARS = 1000;

/* ---------- text ---------- */

const T = {
  bn: {
    tagline: 'বাংলা স্ক্যাম SMS চেকার', tab0: 'চেক করো', tab1: 'নিজে ধরো', tab2: 'ফাঁদ চিনে রাখো',
    footModel: 'মডেল কীভাবে কাজ করে', footTeam: 'টিম ড্যাশবোর্ড', footDesign: 'ডিজাইন সিস্টেম',
    h1a: 'মেসেজটা ঠিকঠাক,', h1b: 'নাকি', h1c: 'ঘাপলা?',
    lead: 'সন্দেহজনক SMS-টা পাশে পেস্ট করো। বলে দেব এটা কী, কোন শব্দে গন্ডগোল, আর এখন কী করবে।',
    tryOne: 'নাকি আগে একটা ট্রাই করবে?', ex: ['বিকাশ স্ক্যাম', 'ইন্টারনেট অফার', 'আম্মুর মেসেজ'],
    senderLabel: 'প্রেরক (ঐচ্ছিক)', senderPh: 'যেমন: 01712XXXXX বা bKash', msgLabel: 'মেসেজ', clear: 'মুছে ফেলো',
    msgPh: 'SMS-টা এখানে পেস্ট করো…', ready: 'রেডি? চেক করো।', short: 'আরেকটু লম্বা মেসেজ দাও, অন্তত ১২ অক্ষর।',
    long: 'প্রথম ১,০০০ অক্ষর চেক হবে।', chars: 'অক্ষর', check: 'চেক করো', checking: 'দেখছি…',
    privacy: 'PIN বা একাউন্ট নম্বর দিও না। রিপোর্ট না করলে আমরা কিছুই সেভ করি না।',
    errTitle: 'সার্ভার এখন একটু ব্যস্ত', errBody: 'তোমার মেসেজ মুছে যায়নি। কয়েক সেকেন্ড পর আবার চেষ্টা করো।', retry: 'আবার চেষ্টা করো',
    offTitle: 'ইন্টারনেট নেই', offBody: 'কানেক্ট হলে আবার চেক করো।',
    again: 'আরেকটা চেক করি', result: 'ফলাফল', sure: 'নিশ্চয়তা', levels: ['', 'কম', 'মাঝারি', 'বেশি'],
    flags: 'রেড ফ্ল্যাগগুলো', whatNow: 'এখন কী করবে', unknown: 'অজানা নম্বর', justNow: 'SMS · এইমাত্র',
    right: 'আমরা কি ঠিক বললাম?', yes: 'হ্যাঁ', no: 'না, ভুল', whatIsIt: 'তাহলে এটা আসলে কী?', thanks: 'ধন্যবাদ।',
    fbThanks: 'তোমার ফিডব্যাকে মডেল আরও স্মার্ট হবে।', fbSent: (w) => `“${w}” হিসেবে রিপোর্ট টিমের কাছে রিভিউতে গেছে।`,
    spotH: 'তুমি কতটা শার্প?', spotLead: 'যে শব্দগুলো সন্দেহজনক লাগে, ট্যাপ করো। তারপর মডেলের সাথে মিলাও। সাবধান, সব মেসেজ কিন্তু স্ক্যাম না।',
    spotNo: (i) => `মেসেজ ${i} / ৩`, picked: (n) => `${n}টা শব্দ বেছেছ`, compare: 'মিলিয়ে দেখি', modelSays: 'মডেলের ফলাফল',
    lgBoth: 'দুজনেই ধরেছি', lgMissed: 'মডেল ধরেছে, তুমি মিস করেছ', lgExtra: 'তুমি বেছেছ, মডেল সন্দেহ করেনি', nextMsg: 'পরের মেসেজ',
    clean: 'জোস! এটা আসল মেসেজ, কোনো ঘাপলা নেই।', tricky: 'ট্রিকি ছিল! এটা আসল মেসেজ। “কাউকে দেবেন না” মানে সতর্কবার্তা, স্ক্যাম না।',
    score: (t, b) => `মডেলের ${t}টা রেড ফ্ল্যাগের মধ্যে তুমি ${b}টা ধরেছ।`, perfect: ' পুরো জোস!',
    learnH: 'চার রকম ফাঁদ', learnLead: 'বাংলাদেশে সবচেয়ে কমন চারটা স্ক্যাম SMS। আম্মু-আব্বুকেও একবার দেখিয়ে দিও।'
  },
  en: {
    tagline: 'Bangla scam SMS checker', tab0: 'Check', tab1: 'Spot it', tab2: 'Know the traps',
    footModel: 'How the model works', footTeam: 'Team dashboard', footDesign: 'Design system',
    h1a: 'Is this message legit,', h1b: 'or', h1c: 'sus?',
    lead: 'Paste the sketchy SMS. We’ll tell you what it is, which words are the problem, and what to do next.',
    tryOne: 'Or try one first', ex: ['bKash scam', 'Data offer', 'Text from Mum'],
    senderLabel: 'Sender (optional)', senderPh: 'e.g. 01712XXXXX or bKash', msgLabel: 'Message', clear: 'Clear',
    msgPh: 'Paste the SMS here…', ready: 'Ready when you are.', short: 'A bit longer please, at least 12 characters.',
    long: 'Only the first 1,000 characters will be checked.', chars: 'characters', check: 'Check it', checking: 'Checking…',
    privacy: 'Don’t paste PINs or account numbers. Nothing is saved unless you report it.',
    errTitle: 'The server is busy right now', errBody: 'Your message is still here. Try again in a few seconds.', retry: 'Try again',
    offTitle: 'No internet', offBody: 'Check again once you’re connected.',
    again: 'Check another', result: 'Result', sure: 'Confidence', levels: ['', 'Low', 'Medium', 'High'],
    flags: 'The red flags', whatNow: 'What to do now', unknown: 'Unknown number', justNow: 'SMS · just now',
    right: 'Did we get it right?', yes: 'Yes', no: 'No, wrong', whatIsIt: 'So what is it really?', thanks: 'Thanks.',
    fbThanks: 'Your feedback makes the model smarter.', fbSent: (w) => `Reported as “${w}”. The team will review it.`,
    spotH: 'How sharp are you?', spotLead: 'Tap the words that look suspicious, then compare with the model. Careful: not every message is a scam.',
    spotNo: (i) => `Message ${i} of 3`, picked: (n) => `${n} word${n === '1' ? '' : 's'} picked`, compare: 'Compare', modelSays: 'The model says',
    lgBoth: 'You both caught it', lgMissed: 'The model caught it, you missed it', lgExtra: 'You picked it, the model didn’t', nextMsg: 'Next message',
    clean: 'Nice! It’s a real message, nothing sus.', tricky: 'Tricky one! It’s real. “Don’t share it with anyone” is a warning, not a scam.',
    score: (t, b) => `You caught ${b} of the model’s ${t} red flags.`, perfect: ' Clean sweep!',
    learnH: 'Four traps', learnLead: 'The four most common scam SMS in Bangladesh. Show them to your parents too.'
  }
};

const LABELS = {
  Scam: { bn: 'প্রতারণা', en: 'Scam', color: 'var(--scam)', tint: 'var(--scam-tint)',
    banner: { bn: 'সম্ভবত প্রতারণা · রিপ্লাই দিও না', en: 'Likely scam · don’t reply' },
    line: { bn: 'রেড ফ্ল্যাগ। এটা তোমার টাকা বা PIN হাতাতে চাইছে।', en: 'Red flag. It’s after your money or your PIN.' } },
  Promotional: { bn: 'অফার', en: 'Offer', color: 'var(--offer)', tint: 'var(--offer-tint)',
    banner: { bn: 'বিজ্ঞাপন বা অফার', en: 'Ad or promotion' },
    line: { bn: 'শুধু বিজ্ঞাপন। বিরক্তিকর, কিন্তু ক্ষতিকর না।', en: 'Just an ad. Annoying, not harmful.' } },
  Normal: { bn: 'সাধারণ', en: 'Normal', color: 'var(--normal)', tint: 'var(--normal-tint)',
    banner: { bn: 'সন্দেহজনক কিছু পাওয়া যায়নি', en: 'Nothing suspicious found' },
    line: { bn: 'সব ঠিকঠাক। কোনো রেড ফ্ল্যাগ পাইনি।', en: 'All good. No red flags.' } },
  Unsure: { bn: 'অনিশ্চিত', en: 'Not sure', color: 'var(--unsure)', tint: 'var(--unsure-tint)',
    banner: { bn: 'শিওর না · একটু সাবধান', en: 'Not sure · be careful' },
    line: { bn: 'একটা জিনিস সন্দেহজনক, কিন্তু পুরো শিওর না। একটু সাবধান।', en: 'One thing looks off, but we’re not sure. Take care.' } }
};

const TIPS = {
  bn: { Scam: ['এই নম্বরে রিপ্লাই বা কল দিও না, লিংকেও ক্লিক না।', 'বিকাশ, নগদ বা ব্যাংক কখনো SMS-এ PIN চায় না। কখনোই না।', 'ডাউট থাকলে অফিসিয়াল হেল্পলাইনে নিজে ফোন দাও।'],
    Promotional: ['ইগনোর করলেই হয়।', 'অফার নিতে চাইলে অপারেটরের নিজের অ্যাপ থেকে নাও।'],
    Normal: ['নিশ্চিন্তে রিপ্লাই দিতে পারো।', 'তবুও কেউ PIN চাইলে কখনো দিও না।'],
    Unsure: ['লিংকে ক্লিক বা কিছু পাঠানোর আগে একটু থামো।', 'যে প্রতিষ্ঠানের নাম বলছে, তাদের অফিসিয়াল নম্বরে নিজে যাচাই করো।'] },
  en: { Scam: ['Don’t reply or call back, and don’t tap the link.', 'bKash, Nagad and banks never ask for your PIN by SMS. Ever.', 'Not sure? Call the official helpline yourself.'],
    Promotional: ['Safe to ignore.', 'Want the offer? Get it from the operator’s own app.'],
    Normal: ['You’re fine to reply.', 'Still, never share a PIN with anyone.'],
    Unsure: ['Pause before you tap a link or send anything.', 'Check with the company it names, using their official number.'] }
};

const RULES = [
  { words: ['pin', 'পিন', 'otp', 'ওটিপি', 'কোড'], bn: 'PIN বা কোড চাওয়া হয়েছে', en: 'Asks for your PIN or code' },
  { words: ['বন্ধ', 'ব্লক', 'স্থগিত', 'সমস্যা'], bn: 'একাউন্ট বন্ধের ভয় দেখানো', en: 'Threatens to close your account' },
  { words: ['জিতেছেন', 'পুরস্কার', 'লটারি', 'অভিনন্দন'], bn: 'পুরস্কারের লোভ দেখানো', en: 'Dangles a prize you never entered for' },
  { words: ['এখনই', 'দ্রুত', 'আজই', 'ঘণ্টার'], bn: 'তাড়াহুড়া করানো', en: 'Rushes you to act now' },
  { words: ['http', 'www', 'bit.ly', '.xyz'], bn: 'অচেনা লিংকে যেতে বলা', en: 'Sends you to an unknown link' },
  { words: ['কল', 'পাঠান', 'ফি'], bn: 'টাকা পাঠাতে বা কল করতে বলা', en: 'Asks you to pay or call back' }
];
const PROMO_WORDS = ['অফার', 'জিবি', 'মিনিট', 'ছাড়', 'মেয়াদ', 'রিচার্জ', 'ডায়াল'];

const EXAMPLES = [
  { text: 'আপনার বিকাশ একাউন্ট বন্ধ হবে। চালু রাখতে এখনই PIN দিন: bit.ly/bk-verify', sender: '01893XXXXX' },
  { text: 'মাত্র ৪৯ টাকায় ৫ জিবি ইন্টারনেট, মেয়াদ ৭ দিন। অফার পেতে ডায়াল করুন *121#', sender: 'GP' },
  { text: 'আম্মু, আমি ক্লাস শেষে বাসায় আসছি। রাতে একসাথে খাবো।', sender: { bn: 'আম্মু', en: 'Mum' } }
];

const SPOT_SAMPLES = [
  { sender: '01893XXXXX', text: 'প্রিয় গ্রাহক, আপনার নগদ একাউন্টে সমস্যা হয়েছে। ২৪ ঘণ্টার মধ্যে কোড পাঠান, না হলে একাউন্ট বন্ধ হবে।' },
  { sender: 'bKash', text: 'আপনার bKash ভেরিফিকেশন কোড 482913। কাউকে দেবেন না। bKash কখনো কোড চায় না।' },
  { sender: '01557XXXXX', text: 'অভিনন্দন! আপনি ঈদ লটারিতে ৫০,০০০ টাকা জিতেছেন। পুরস্কার পেতে ৫০০ টাকা ফি পাঠান এবং কল করুন।' }
];

const LESSONS = [
  { bn: 'নকল বিকাশ/নগদ মেসেজ', en: 'Fake bKash / Nagad alerts', example: 'আপনার একাউন্ট স্থগিত হয়েছে। চালু করতে PIN দিন।',
    sbn: ['PIN বা কোড চায়', 'একাউন্ট বন্ধের ভয় দেখায়', 'অচেনা নম্বর থেকে আসে'], sen: ['Asks for your PIN or code', 'Threatens to block your account', 'Comes from an unknown number'] },
  { bn: 'লটারি ও পুরস্কার', en: 'Lottery and prizes', example: 'অভিনন্দন! আপনি ৫০,০০০ টাকা জিতেছেন। পেতে ৫০০ টাকা ফি পাঠান।',
    sbn: ['কিছুতে অংশ না নিয়েই “জিতেছেন”', 'পুরস্কারের আগে টাকা চায়'], sen: ['You “won” something you never entered', 'You have to pay before you get it'] },
  { bn: 'চাকরি ও আয়ের অফার', en: 'Easy money jobs', example: 'ঘরে বসে দিনে ৩০০০ টাকা আয়। রেজিস্ট্রেশন ফি ৫০০ টাকা।',
    sbn: ['কম কাজে বেশি আয়', 'শুরুতেই ফি চায়'], sen: ['Big money for little work', 'A fee up front'] },
  { bn: 'লিংকে ক্লিক করানো', en: 'Click-this-link bait', example: 'আপনার পার্সেল আটকে আছে। ঠিকানা দিন: bit.ly/xyz',
    sbn: ['ছোট বা অদ্ভুত লিংক', 'আপনি কিছু অর্ডারই করেননি'], sen: ['A short or odd link', 'You never ordered anything'] }
];

/* ---------- helpers ---------- */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const num = (n) => state.lang === 'en' ? String(n) : String(n).replace(/\d/g, (d) => BN_DIGITS[d]);
const t = () => T[state.lang];
const word = (label) => LABELS[label][state.lang];
const ICON_PERSON = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B655B" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
const ICON_WARN = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/></svg>';
const ICON_INFO = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#45413A" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16h.01"/></svg>';
const ICON_LOCK = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B655B" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

function loadLang() {
  try { return localStorage.getItem('pg-lang') === 'en' ? 'en' : 'bn'; } catch (e) { return 'bn'; }
}
function saveLang(lang) {
  try { localStorage.setItem('pg-lang', lang); } catch (e) { /* private mode: ignore */ }
}

/* ---------- classifier ---------- */

function classifyLocally(text) {
  const low = text.toLowerCase();
  const isWarning = ['কাউকে', 'দেবেন না'].every((w) => low.includes(w));
  const hits = isWarning ? [] : RULES.filter((r) => r.words.some((w) => low.includes(w)));
  const promoHits = PROMO_WORDS.filter((w) => low.includes(w));
  let label = 'Normal', level = 3;
  if (hits.length >= 2) { label = 'Scam'; level = hits.length >= 3 ? 3 : 2; }
  else if (hits.length === 1 && promoHits.length >= 2) { label = 'Promotional'; level = 2; }
  else if (hits.length === 1) { label = 'Unsure'; level = 1; }
  else if (promoHits.length) { label = 'Promotional'; level = promoHits.length >= 2 ? 3 : 2; }
  const words = text.split(/\s+/).filter(Boolean);
  const flags = words.map((w) => {
    const lw = w.toLowerCase();
    if (label === 'Promotional') return promoHits.some((p) => lw.includes(p)) ? 0 : -1;
    return hits.findIndex((r) => r.words.some((k) => lw.includes(k)));
  });
  return { label, level, hits, words, flags };
}

async function predict(text) {
  if (!API_URL) {
    await new Promise((r) => setTimeout(r, 800));
    return classifyLocally(text);
  }
  const res = await fetch(`${API_URL}/predict`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const local = classifyLocally(text);        // keeps reasons/highlights until the API returns them
  const scamP = (data.probs && data.probs.Scam) || 0;
  const level = scamP >= 0.85 || scamP <= 0.15 ? 3 : (scamP >= 0.65 || scamP <= 0.35 ? 2 : 1);
  return { ...local, label: data.label in LABELS ? data.label : local.label, level };
}

/* ---------- state ---------- */

const state = {
  lang: loadLang(), view: 'check', text: '', sender: '', tried: false,
  loading: false, error: null, result: null, fb: 'ask', fix: null,
  spot: 0, picked: {}, revealed: false
};
const app = document.getElementById('app');

function setState(patch) { Object.assign(state, patch); render(); }

const side = document.getElementById('side');

Object.assign(T.bn, {
  sideModel: 'মডেল', sideTeam: 'টিম', sideDesign: 'ডিজাইন',
  foot: 'নিজেদের ট্রেইন করা মডেল, কোনো ChatGPT API নয়',
  tryTitle: 'একটা ট্রাই করো', spotTile: 'নিজে ধরার গেম', didYouKnow: 'জানো কি?',
  dykBody: 'বিকাশ, নগদ বা কোনো ব্যাংক কখনো SMS-এ PIN বা OTP চায় না।', results: 'তিনটা ফলাফল হতে পারে',
  resDesc: { Scam: 'টাকা বা PIN হাতাতে চায়', Promotional: 'অপারেটর বা দোকানের বিজ্ঞাপন', Normal: 'মানুষের মেসেজ, OTP, ব্যাংকের নোটিশ' },
  yourMsg: 'তোমার মেসেজ', progress: 'অগ্রগতি', caught: 'ধরেছ', howTo: 'কীভাবে খেলবে',
  howSteps: ['সন্দেহজনক শব্দে ট্যাপ করো', '“মিলিয়ে দেখি” চাপো', 'রং দেখে বুঝে নাও কোনটা মিস হলো'],
  rulesTitle: 'তিনটা সোনালি নিয়ম', rules: ['PIN বা OTP কাউকে দিও না, কখনোই না।', 'অচেনা লিংকে ক্লিক করার আগে থামো।', 'সন্দেহ হলে অফিসিয়াল নম্বরে নিজে ফোন দাও।']
});
Object.assign(T.en, {
  sideModel: 'Model', sideTeam: 'Team', sideDesign: 'Design',
  foot: 'Our own trained model, no ChatGPT API',
  tryTitle: 'Try one', spotTile: 'Spot-it game', didYouKnow: 'Did you know?',
  dykBody: 'bKash, Nagad and banks never ask for your PIN or OTP by SMS.', results: 'Three possible results',
  resDesc: { Scam: 'After your money or PIN', Promotional: 'An ad from an operator or shop', Normal: 'People, OTPs, real bank alerts' },
  yourMsg: 'Your message', progress: 'Progress', caught: 'caught', howTo: 'How to play',
  howSteps: ['Tap the words that look sus', 'Press “Compare”', 'The colours show what you missed'],
  rulesTitle: 'Three golden rules', rules: ['Never share a PIN or OTP. Ever.', 'Pause before you tap an unknown link.', 'Not sure? Call the official number yourself.']
});

const I = {
  alert: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l9 16H3z"/><path d="M12 10v4.5M12 17.5h.01"/></svg>',
  tag: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>',
  heart: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  search: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  bulb: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  money: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.5"/></svg>',
  gift: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M12 9v11M3.5 13h17M12 9c-2-4-6-3.5-5-1 .6 1.3 3 1 5 1zm0 0c2-4 6-3.5 5-1-.6 1.3-3 1-5 1z"/></svg>',
  job: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="7.5" width="18" height="12" rx="2.5"/><path d="M9 7.5V5.5h6v2M3 12.5h18"/></svg>',
  link: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  shield: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.4-3.1 8.2-7.5 9.5-4.4-1.3-7.5-5.1-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/></svg>'
};

const HERO_ART = `<svg class="hero-art" aria-hidden="true" viewBox="0 0 220 190" fill="none">
  <rect x="62" y="18" width="104" height="186" rx="22" fill="#FFFDF8" stroke="#2E2B4F" stroke-width="3"/>
  <rect x="98" y="30" width="32" height="6" rx="3" fill="#2E2B4F" opacity=".25"/>
  <rect x="76" y="54" width="70" height="30" rx="10" fill="#F2EDE3"/>
  <rect x="84" y="64" width="44" height="5" rx="2.5" fill="#C4BCAD"/><rect x="84" y="73" width="30" height="5" rx="2.5" fill="#C4BCAD"/>
  <rect x="86" y="94" width="66" height="40" rx="10" fill="#F4E0D7"/>
  <rect x="94" y="104" width="22" height="6" rx="3" fill="#A8432A"/><rect x="120" y="104" width="24" height="6" rx="3" fill="#C4BCAD"/>
  <rect x="94" y="116" width="34" height="6" rx="3" fill="#C4BCAD"/><rect x="132" y="116" width="12" height="6" rx="3" fill="#A8432A"/>
  <circle cx="172" cy="78" r="26" fill="#2E2B4F"/><path d="M172 64l11 4.4v7.6c0 6.4-4.6 11.9-11 13.8-6.4-1.9-11-7.4-11-13.8v-7.6z" fill="#FFFDF8"/>
  <path d="M167 76l4 4 7-7" stroke="#2E2B4F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="44" cy="120" r="9" fill="#FFFDF8" opacity=".55"/><circle cx="30" cy="92" r="5" fill="#FFFDF8" opacity=".4"/>
</svg>`;

const TINT = { Scam: 'var(--scam-tint)', Promotional: 'var(--offer-tint)', Normal: 'var(--normal-tint)', Unsure: 'var(--unsure-tint)' };
const FN_TOPS = [['var(--coral)', I.alert], ['var(--orange)', I.tag], ['var(--aqua)', I.heart]];

function ring(fraction, color, label, sub) {
  const c = 2 * Math.PI * 44, on = Math.max(0, Math.min(1, fraction)) * c;
  return `<div class="ring"><svg viewBox="0 0 108 108"><circle cx="54" cy="54" r="44" stroke="var(--soft)" stroke-width="10" fill="none"/>
    <circle cx="54" cy="54" r="44" stroke="${color}" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${on} ${c}"/></svg>
    <span>${esc(label)}<small>${esc(sub)}</small></span></div>`;
}

/* ---------- views: each returns [main, side] ---------- */

function viewCheck() {
  const x = t();
  const errBox = state.error ? `
    <div class="banner" role="alert" style="background:var(--soft);color:var(--ink);align-items:flex-start;font-weight:400">
      <span class="tile-icon" style="width:32px;height:32px;flex-basis:32px;background:var(--surface);color:var(--body)">${I.alert}</span>
      <div><strong>${esc(state.error === 'offline' ? x.offTitle : x.errTitle)}</strong><br>
      <span style="font-size:13.5px;color:var(--body)">${esc(state.error === 'offline' ? x.offBody : x.errBody)}</span></div>
    </div>` : '';
  const main = `
    <section class="hero fade-in">
      <div class="hero-text"><h1>${esc(x.h1a)} ${esc(x.h1b)} <span style="color:var(--scam)">${esc(x.h1c)}</span></h1><p>${esc(x.lead)}</p></div>
      ${HERO_ART}
    </section>
    <section class="card fade-in" aria-label="${esc(x.yourMsg)}">
      <div class="sender">
        <div class="avatar" aria-hidden="true">${ICON_PERSON}</div>
        <div style="flex:1;min-width:0">
          <label for="pg-from">${esc(x.senderLabel)}</label>
          <input id="pg-from" autocomplete="off" value="${esc(state.sender)}" placeholder="${esc(x.senderPh)}">
        </div>
      </div>
      <div class="field-head">
        <label for="pg-msg">${esc(x.msgLabel)}</label>
        <button type="button" class="link-btn underline" data-action="clear" id="pg-clear" ${state.text ? '' : 'hidden'}>${esc(x.clear)}</button>
      </div>
      <textarea id="pg-msg" class="msg" aria-describedby="pg-hint" placeholder="${esc(x.msgPh)}" ${state.loading ? 'readonly' : ''}>${esc(state.text)}</textarea>
      <div class="hint" id="pg-hint"><span id="pg-hint-text"></span><span id="pg-count"></span></div>
      ${errBox}
      <button type="button" class="btn btn-full" id="pg-check" data-action="check">${esc(state.loading ? x.checking : (state.error ? x.retry : x.check))}</button>
      ${state.loading ? '<div class="loading-bar" aria-hidden="true"><div></div></div>' : ''}
      <p class="privacy">${ICON_LOCK}<span>${esc(x.privacy)}</span></p>
    </section>`;
  const tiles = x.ex.map((label, i) => `
      <button type="button" class="fn" data-action="example" data-i="${i}">
        <span class="top" style="background:${FN_TOPS[i][0]};color:var(--ink)">${FN_TOPS[i][1]}</span><span class="label">${esc(label)}</span>
      </button>`).join('') + `
      <button type="button" class="fn" data-action="go-spot">
        <span class="top" style="background:var(--indigo);color:#FFFDF8">${I.search}</span><span class="label">${esc(x.spotTile)}</span>
      </button>`;
  const sidePanel = `
    <div><h2 class="section-title">${esc(x.tryTitle)}</h2><div class="fn-grid">${tiles}</div></div>
    <div class="card" style="padding:18px 20px;display:flex;gap:14px;align-items:flex-start">
      <span class="tile-icon" style="background:var(--offer-tint);color:var(--offer)">${I.bulb}</span>
      <div><strong style="font-size:15px">${esc(x.didYouKnow)}</strong><p style="margin:4px 0 0;font-size:14px;color:var(--body)">${esc(x.dykBody)}</p></div>
    </div>
    <div>
      <h2 class="section-title">${esc(x.results)}</h2>
      ${['Scam', 'Promotional', 'Normal'].map((k) => `
        <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)">
          <span style="min-width:78px;text-align:center;padding:3px 10px;border-radius:999px;font-size:13px;font-weight:600;background:${LABELS[k].tint};color:${LABELS[k].color}">${esc(word(k))}</span>
          <span style="font-size:13.5px;color:var(--body)">${esc(x.resDesc[k])}</span>
        </div>`).join('')}
    </div>`;
  return [main, sidePanel];
}

function updateHint() {
  const x = t();
  const len = state.text.trim().length;
  const tooShort = state.tried && len > 0 && len < MIN_CHARS;
  const area = document.getElementById('pg-msg');
  if (!area) return;
  area.setAttribute('aria-invalid', tooShort ? 'true' : 'false');
  const hint = document.getElementById('pg-hint-text');
  hint.className = tooShort ? 'err' : '';
  hint.textContent = tooShort ? x.short : (len > MAX_CHARS ? x.long : (len ? x.ready : ''));
  document.getElementById('pg-count').textContent = len ? `${num(len)} ${x.chars}` : '';
  document.getElementById('pg-check').disabled = len === 0 || state.loading;
  document.getElementById('pg-clear').hidden = len === 0;
}

function viewResult() {
  const x = t(), r = state.result, v = LABELS[r.label];
  const hlStyle = r.label === 'Promotional'
    ? 'background:var(--offer-tint);box-shadow:inset 0 -3px 0 var(--offer-mark)'
    : `background:${v.tint};box-shadow:inset 0 -3px 0 ${v.color}`;
  const bubble = r.words.map((w, i) => {
    if (r.flags[i] < 0) return esc(w);
    const sup = r.label === 'Promotional' ? '' : `<sup>${num(r.flags[i] + 1)}</sup>`;
    return `<span class="hl" style="${hlStyle}">${esc(w)}${sup}</span>`;
  }).join(' ');
  const flags = r.hits.map((h, i) => {
    const w = (r.words.find((wd) => h.words.some((k) => wd.toLowerCase().includes(k))) || '').replace(/[।,:.!]+$/, '');
    return `<div class="flag"><span class="num" style="background:${v.color}">${num(i + 1)}</span><span class="text">${esc(h[state.lang])}</span><span class="quote" lang="bn">“${esc(w)}”</span></div>`;
  }).join('');
  let feedback;
  if (state.fb === 'ask') {
    feedback = `<p style="margin:0 0 12px;font-weight:600;font-size:15px">${esc(x.right)}</p><div class="btn-row">
      <button type="button" class="btn btn-sm" data-action="fb-yes">${esc(x.yes)}</button>
      <button type="button" class="btn btn-sm btn-ghost" data-action="fb-no">${esc(x.no)}</button></div>`;
  } else if (state.fb === 'pick') {
    feedback = `<p style="margin:0 0 12px;font-weight:600;font-size:15px">${esc(x.whatIsIt)}</p><div class="btn-row">
      ${['Normal', 'Promotional', 'Scam'].filter((k) => k !== r.label).map((k) =>
        `<button type="button" class="fix" data-action="fix" data-label="${k}" style="border-color:${LABELS[k].color};background:${LABELS[k].tint};color:var(--ink)">${esc(word(k))}</button>`).join('')}</div>`;
  } else {
    feedback = `<p role="status" style="margin:0;font-size:14.5px"><strong>${esc(x.thanks)}</strong> ${esc(state.fix ? x.fbSent(word(state.fix)) : x.fbThanks)}</p>`;
  }
  const main = `
    <div><button type="button" class="link-btn" data-action="${state.from === 'inbox' ? 'back-inbox' : 'back'}">← ${esc(state.from === 'inbox' ? x.backInbox : x.again)}</button></div>
    <section class="verdict-card fade-in" style="background:${v.tint};color:${v.color}">
      <div style="min-width:0">
        <p class="eyebrow">${esc(x.result)}</p>
        <h1 class="verdict" role="status">${esc(word(r.label))}</h1>
        <p class="verdict-line">${esc(v.line[state.lang])}</p>
      </div>
      ${ring(r.level / 3, v.color, x.levels[r.level], x.sure)}
    </section>
    <section class="card fade-in" aria-label="${esc(x.yourMsg)}">
      <div class="sender">
        <div class="avatar" aria-hidden="true">${ICON_PERSON}</div>
        <div><div style="font-weight:600;font-size:15px">${esc(state.sender || x.unknown)}</div><div class="small" style="font-size:12px">${esc(x.justNow)}</div></div>
      </div>
      <div class="banner" style="background:${v.tint};color:${v.color}">${ICON_WARN}<span>${esc(v.banner[state.lang])}</span></div>
      <div class="bubble" lang="bn">${bubble}</div>
    </section>
    ${flags ? `<section><h2 class="section-title">${esc(x.flags)}</h2><div class="flag-grid">${flags}</div></section>` : ''}`;
  const sidePanel = `
    ${state.sender ? repCard(state.sender, true) : ''}
    <div><h2 class="section-title">${esc(x.whatNow)}</h2>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${TIPS[state.lang][r.label].map((tip, i) => `<div class="tip"><b style="background:${v.color}">${num(i + 1)}</b><span>${esc(tip)}</span></div>`).join('')}
      </div>
    </div>
    <div class="card" style="padding:20px">${feedback}</div>`;
  return [main, sidePanel];
}

function viewSpot() {
  const x = t(), sp = SPOT_SAMPLES[state.spot], sc = classifyLocally(sp.text);
  const modelSet = sc.label === 'Scam' || sc.label === 'Unsure' ? sc.flags.map((f) => f >= 0) : sc.words.map(() => false);
  let both = 0, extra = 0;
  const words = sc.words.map((w, i) => {
    const on = !!state.picked[i], m = modelSet[i];
    let cls = 'word';
    if (state.revealed) {
      if (on && m) { both++; cls += ' both'; }
      else if (m) cls += ' missed';
      else if (on) { extra++; cls += ' extra'; }
      else cls += ' plain';
    }
    return `<button type="button" class="${cls}" data-action="pick" data-i="${i}" aria-pressed="${!state.revealed && on}" ${state.revealed ? 'disabled' : ''}>${esc(w)}</button>`;
  }).join('');
  const total = modelSet.filter(Boolean).length;
  const score = total === 0 ? (extra === 0 ? x.clean : x.tricky) : x.score(num(total), num(both)) + (both === total ? x.perfect : '');
  const count = Object.values(state.picked).filter(Boolean).length;
  const main = `
    <div class="fade-in"><p class="eyebrow">${esc(x.spotNo(num(state.spot + 1)))}</p><h1 class="page-title">${esc(x.spotH)}</h1><p class="lead">${esc(x.spotLead)}</p></div>
    <section class="card fade-in" aria-label="SMS">
      <div class="sender" style="margin-bottom:16px">
        <div class="avatar" aria-hidden="true">${ICON_PERSON}</div>
        <div><div style="font-weight:600;font-size:15px">${esc(sp.sender)}</div><div class="small" style="font-size:12px">SMS</div></div>
      </div>
      <div class="words" lang="bn">${words}</div>
      <div class="btn-row" style="margin-top:18px;align-items:center">
        ${state.revealed
          ? `<button type="button" class="btn" data-action="next-spot">${esc(x.nextMsg)} →</button>`
          : `<button type="button" class="btn" data-action="reveal">${esc(x.compare)}</button><span class="small" style="font-size:14px">${esc(x.picked(num(count)))}</span>`}
      </div>
    </section>`;
  const dots = SPOT_SAMPLES.map((_, i) => `<span style="flex:1;height:6px;border-radius:3px;background:${i <= state.spot ? 'var(--indigo)' : 'var(--line-strong)'}"></span>`).join('');
  const sidePanel = state.revealed ? `
    <div><h2 class="section-title">${esc(x.modelSays)}</h2>
      <div class="card" style="display:flex;align-items:center;gap:18px;padding:20px">
        ${total ? ring(both / total, 'var(--normal)', `${num(both)}/${num(total)}`, x.caught) : ring(extra === 0 ? 1 : 0, 'var(--normal)', extra === 0 ? '✓' : '✗', '')}
        <div><p style="margin:0;font-family:var(--serif);font-size:32px;line-height:1.1;color:${LABELS[sc.label].color}">${esc(word(sc.label))}</p></div>
      </div>
      <p role="status" style="margin:14px 0 0;font-size:15px;font-weight:500">${esc(score)}</p>
    </div>
    <div class="legend">
      <div><span style="background:var(--normal-tint);border:1.5px solid var(--normal)"></span>${esc(x.lgBoth)}</div>
      <div><span style="border:1.5px dashed var(--scam)"></span>${esc(x.lgMissed)}</div>
      <div><span style="border:1.5px solid var(--faint)"></span>${esc(x.lgExtra)}</div>
    </div>` : `
    <div><h2 class="section-title">${esc(x.progress)}</h2><div style="display:flex;gap:6px">${dots}</div></div>
    <div><h2 class="section-title">${esc(x.howTo)}</h2>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${x.howSteps.map((s, i) => `<div class="tip"><b style="background:var(--indigo)">${num(i + 1)}</b><span>${esc(s)}</span></div>`).join('')}
      </div>
    </div>`;
  return [main, sidePanel];
}

function viewLearn() {
  const x = t();
  const looks = [['var(--scam-tint)', 'var(--scam)', I.money], ['var(--offer-tint)', 'var(--offer)', I.gift], ['var(--normal-tint)', 'var(--normal)', I.job], ['var(--indigo-soft)', 'var(--indigo)', I.link]];
  const main = `
    <div class="fade-in"><h1 class="page-title">${esc(x.learnH)}</h1><p class="lead">${esc(x.learnLead)}</p></div>
    <div class="lesson-grid fade-in">
      ${LESSONS.map((l, i) => `
        <article class="card lesson">
          <div style="display:flex;align-items:center;gap:12px"><span class="tile-icon" style="background:${looks[i][0]};color:${looks[i][1]}">${looks[i][2]}</span><h2>${esc(l[state.lang])}</h2></div>
          <div class="example" lang="bn">${esc(l.example)}</div>
          <ul>${(state.lang === 'en' ? l.sen : l.sbn).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </article>`).join('')}
    </div>`;
  const sidePanel = `
    <div><h2 class="section-title">${esc(x.rulesTitle)}</h2>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${x.rules.map((s, i) => `<div class="tip"><b style="background:var(--scam)">${num(i + 1)}</b><span>${esc(s)}</span></div>`).join('')}
      </div>
    </div>
    <button type="button" class="fn" data-action="go-spot" style="width:100%">
      <span class="top" style="background:var(--indigo);color:#FFFDF8">${I.search}</span><span class="label">${esc(x.spotTile)} →</span>
    </button>`;
  return [main, sidePanel];
}

/* ---------- render ---------- */


/* ---------- inbox and sender reputation ---------- */

Object.assign(T.bn, {
  tabInbox: 'ইনবক্স', tabCheck: 'চেক', tabLookup: 'নম্বর', tabSpot: 'নিজে ধরো', tabLearn: 'শিখো',
  inboxHi: (n) => `তোমার ইনবক্সে ${n}টা স্ক্যাম ধরা পড়েছে`, inboxSub: 'নতুন SMS এলেই আমরা নিজে থেকে চেক করি। স্ক্যাম আলাদা করে রাখি, যাতে ভুল করে উত্তর না দাও।',
  demoNote: 'ডেমো ইনবক্স · নমুনা মেসেজ', all: 'সব', scams: 'স্ক্যাম', offers: 'অফার', normals: 'সাধারণ',
  thisInbox: 'এই ইনবক্সে', quick: 'আরও টুল', quickCheck: 'অন্য মেসেজ চেক করো', quickLookup: 'নম্বর যাচাই করো', backInbox: 'ইনবক্সে ফিরে যাও',
  emptyTab: 'এই ট্যাবে কোনো মেসেজ নেই।',
  lookupH: 'নম্বরটা কে?', lookupLead: 'অচেনা নম্বর থেকে মেসেজ বা কল এসেছে? খুঁজে দেখো অন্যরা এটাকে রিপোর্ট করেছে কি না।',
  lookupLabel: 'ফোন নম্বর বা প্রেরকের নাম', lookupPh: 'যেমন: 01893XXXXX', search: 'খুঁজে দেখো', tryNumbers: 'এগুলো চেষ্টা করো',
  repScam: 'সন্দেহজনক নম্বর', repReports: (n) => `${n} জন রিপোর্ট করেছে`, repKinds: 'কী ধরনের অভিযোগ', repSince: (d) => `প্রথম রিপোর্ট: ${d}`,
  repOfficial: 'অফিসিয়াল প্রেরক', repOfficialBody: 'এটা একটা ভেরিফাইড প্রতিষ্ঠানের নাম। তবুও PIN কাউকে দিও না।',
  repNone: 'কোনো রিপোর্ট নেই', repNoneBody: 'এখনো কেউ রিপোর্ট করেনি। তার মানে কিন্তু নিরাপদ না, মেসেজটাও চেক করে নাও।',
  reportNum: 'এই নম্বর রিপোর্ট করো', reported: 'রিপোর্ট হয়েছে, ধন্যবাদ।', sampleData: 'নমুনা ডেটা', sender: 'প্রেরক', invalidNum: 'একটা নম্বর বা নাম লিখো।',
  howRep: 'রিপোর্ট কীভাবে কাজ করে', howRepBody: 'কেউ “ভুল হয়েছে” বা “রিপোর্ট” চাপলে সেই নম্বরটা আমাদের ডেটাবেসে যায়। যত বেশি মানুষ রিপোর্ট করে, তত দ্রুত সবাই সতর্ক হয়।'
});
Object.assign(T.en, {
  tabInbox: 'Inbox', tabCheck: 'Check', tabLookup: 'Number', tabSpot: 'Spot it', tabLearn: 'Learn',
  inboxHi: (n) => `${n} scams caught in your inbox`, inboxSub: 'Every new SMS is checked automatically. Scams go to their own tab, so you never reply by mistake.',
  demoNote: 'Demo inbox · sample messages', all: 'All', scams: 'Scams', offers: 'Offers', normals: 'Normal',
  thisInbox: 'In this inbox', quick: 'More tools', quickCheck: 'Check another message', quickLookup: 'Look up a number', backInbox: 'Back to inbox',
  emptyTab: 'No messages in this tab.',
  lookupH: 'Who is this number?', lookupLead: 'Got a text or call from an unknown number? See whether other people have reported it.',
  lookupLabel: 'Phone number or sender name', lookupPh: 'e.g. 01893XXXXX', search: 'Look it up', tryNumbers: 'Try these',
  repScam: 'Suspicious number', repReports: (n) => `Reported by ${n} people`, repKinds: 'What people reported', repSince: (d) => `First reported: ${d}`,
  repOfficial: 'Official sender', repOfficialBody: 'This is a verified company name. Still, never share your PIN.',
  repNone: 'No reports yet', repNoneBody: 'Nobody has reported it. That doesn’t mean it’s safe, so check the message too.',
  reportNum: 'Report this number', reported: 'Reported, thanks.', sampleData: 'Sample data', sender: 'Sender', invalidNum: 'Type a number or a name.',
  howRep: 'How reports work', howRepBody: 'When someone taps “wrong” or “report”, the number goes into our database. The more people report it, the sooner everyone is warned.'
});

const INBOX = [
  { sender: '01893XXXXX', when: { bn: 'এইমাত্র', en: 'Just now' }, text: 'আপনার বিকাশ একাউন্ট বন্ধ হবে। চালু রাখতে এখনই PIN দিন: bit.ly/bk-verify' },
  { sender: 'GP', when: { bn: '১০:১২', en: '10:12' }, text: 'মাত্র ৪৯ টাকায় ৫ জিবি ইন্টারনেট, মেয়াদ ৭ দিন। অফার পেতে ডায়াল করুন *121#' },
  { sender: { bn: 'আম্মু', en: 'Mum' }, when: { bn: '০৯:৪০', en: '09:40' }, text: 'আম্মু, আমি ক্লাস শেষে বাসায় আসছি। রাতে একসাথে খাবো।' },
  { sender: '01557XXXXX', when: { bn: 'গতকাল', en: 'Yesterday' }, text: 'অভিনন্দন! আপনি ঈদ লটারিতে ৫০,০০০ টাকা জিতেছেন। পুরস্কার পেতে ৫০০ টাকা ফি পাঠান এবং কল করুন।' },
  { sender: 'bKash', when: { bn: 'গতকাল', en: 'Yesterday' }, text: 'আপনার bKash ভেরিফিকেশন কোড 482913। কাউকে দেবেন না। bKash কখনো কোড চায় না।' },
  { sender: 'Daraz', when: { bn: 'গতকাল', en: 'Yesterday' }, text: '১১.১১ সেল! সব পণ্যে ৭০% পর্যন্ত ছাড়। অফার দেখতে Daraz অ্যাপ খুলুন।' },
  { sender: '01712XXXXX', when: { bn: '২ দিন আগে', en: '2 days ago' }, text: 'আপনার পার্সেল আটকে আছে। ঠিকানা আপডেট করতে এখনই ক্লিক করুন bit.ly/p4rc3l' },
  { sender: { bn: 'রাফি', en: 'Rafi' }, when: { bn: '২ দিন আগে', en: '2 days ago' }, text: 'ভাই, কাল সকালে ক্লাস আছে? নোটগুলো পাঠাস।' },
  { sender: 'Robi', when: { bn: '৩ দিন আগে', en: '3 days ago' }, text: 'মাত্র ২৯ টাকায় ১০০ মিনিট, মেয়াদ ৭ দিন। আজই রিচার্জ করুন।' },
  { sender: '01999XXXXX', when: { bn: '৩ দিন আগে', en: '3 days ago' }, text: 'ঘরে বসে দিনে ৩০০০ টাকা আয় করুন! রেজিস্ট্রেশন ফি মাত্র ৫০০ টাকা, আজই কল করুন।' }
];

const KINDS = {
  fake: { bn: 'নকল বিকাশ/নগদ', en: 'Fake bKash / Nagad' }, prize: { bn: 'লটারি/পুরস্কার', en: 'Lottery / prize' },
  parcel: { bn: 'পার্সেল ও লিংক', en: 'Parcel and links' }, job: { bn: 'চাকরির ফাঁদ', en: 'Job scam' }
};
const REPUTATION = {
  '01893XXXXX': { count: 57, kinds: { fake: 41, parcel: 16 }, since: { bn: 'নভেম্বর ২০২৬', en: 'November 2026' } },
  '01557XXXXX': { count: 33, kinds: { prize: 33 }, since: { bn: 'অক্টোবর ২০২৬', en: 'October 2026' } },
  '01712XXXXX': { count: 24, kinds: { parcel: 20, fake: 4 }, since: { bn: 'ডিসেম্বর ২০২৬', en: 'December 2026' } },
  '01999XXXXX': { count: 18, kinds: { job: 18 }, since: { bn: 'নভেম্বর ২০২৬', en: 'November 2026' } }
};
const OFFICIAL = ['bkash', 'nagad', 'gp', 'grameenphone', 'robi', 'airtel', 'banglalink', 'teletalk', 'daraz', '16247', '16167'];

/* demo inbox is sorted once, by the same classifier the checker uses */
const INBOX_SORTED = INBOX.map((m) => ({ ...m, result: classifyLocally(m.text) }));
const GROUP = (label) => (label === 'Unsure' ? 'Scam' : label);   // "not sure" stays visible in the scam tab

function senderName(s) { return typeof s === 'string' ? s : s[state.lang]; }
function normNumber(raw) {
  let s = String(raw || '').trim().replace(/[০-৯]/g, (d) => BN_DIGITS.indexOf(d));
  if (/^[A-Za-z][A-Za-z0-9 ]*$/.test(s)) return s.toLowerCase().replace(/\s+/g, '');
  s = s.replace(/[^0-9xX+]/g, '').toUpperCase();
  if (s.startsWith('+88')) s = s.slice(3); else if (s.startsWith('88') && s.length === 13) s = s.slice(2);
  return s;
}
function lookup(raw) {
  const key = normNumber(raw);
  if (!key) return null;
  if (OFFICIAL.includes(key.toLowerCase())) return { type: 'official', key };
  const extra = state.myReports[key] || 0;
  const rep = REPUTATION[key];
  if (rep) return { type: 'scam', key, ...rep, count: rep.count + extra };
  if (extra) return { type: 'scam', key, count: extra, kinds: {}, since: { bn: 'আজ', en: 'Today' } };
  return { type: 'none', key };
}

function repCard(raw, compact) {
  const x = t(), r = lookup(raw);
  if (!r) return '';
  const head = (color, tint, icon, title) =>
    `<div style="display:flex;align-items:center;gap:12px"><span class="tile-icon" style="background:${tint};color:${color}">${icon}</span>
     <div style="min-width:0"><div class="small" style="font-size:12px">${esc(x.sender)} · ${esc(senderName(raw))}</div><strong style="font-size:16px;color:${color}">${esc(title)}</strong></div></div>`;
  if (r.type === 'official') {
    return `<div class="card" style="padding:18px 20px">${head('var(--normal)', 'var(--normal-tint)', I.shield, x.repOfficial)}
      <p style="margin:10px 0 0;font-size:14px;color:var(--body)">${esc(x.repOfficialBody)}</p></div>`;
  }
  if (r.type === 'none') {
    return `<div class="card" style="padding:18px 20px">${head('var(--unsure)', 'var(--unsure-tint)', I.search, x.repNone)}
      <p style="margin:10px 0 0;font-size:14px;color:var(--body)">${esc(x.repNoneBody)}</p>
      ${compact ? '' : `<button type="button" class="btn btn-ghost btn-sm" style="margin-top:14px" data-action="report-num" data-key="${esc(r.key)}">${esc(x.reportNum)}</button>`}</div>`;
  }
  const total = Object.values(r.kinds).reduce((a, b) => a + b, 0) || 1;
  const bars = Object.entries(r.kinds).map(([k, n]) => `
    <div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${esc(KINDS[k][state.lang])}</span><strong>${num(n)}</strong></div>
    <div style="height:8px;background:var(--soft);border-radius:4px;overflow:hidden;margin-top:4px"><span style="display:block;height:100%;width:${Math.round(n / total * 100)}%;background:var(--coral);border-radius:4px"></span></div></div>`).join('');
  const mine = state.myReports[r.key];
  return `<div class="card" style="padding:18px 20px">${head('var(--scam)', 'var(--scam-tint)', I.alert, x.repScam)}
    <p style="margin:12px 0 0;font-size:22px;font-weight:600">${esc(x.repReports(num(r.count)))}</p>
    <p class="small" style="margin:2px 0 0">${esc(x.repSince(r.since[state.lang]))} · ${esc(x.sampleData)}</p>
    ${bars ? `<p style="margin:14px 0 0;font-size:13px;font-weight:600">${esc(x.repKinds)}</p>${bars}` : ''}
    ${compact ? '' : (mine ? `<p role="status" style="margin:14px 0 0;font-size:14px;font-weight:600;color:var(--normal)">${esc(x.reported)}</p>`
      : `<button type="button" class="btn btn-ghost btn-sm" style="margin-top:14px" data-action="report-num" data-key="${esc(r.key)}">${esc(x.reportNum)}</button>`)}</div>`;
}

function viewInbox() {
  const x = t();
  const counts = { all: INBOX_SORTED.length, Scam: 0, Promotional: 0, Normal: 0 };
  INBOX_SORTED.forEach((m) => { counts[GROUP(m.result.label)]++; });
  const tabs = [['all', x.all], ['Scam', x.scams], ['Promotional', x.offers], ['Normal', x.normals]];
  const list = INBOX_SORTED.map((m, i) => ({ ...m, i })).filter((m) => state.tab === 'all' || GROUP(m.result.label) === state.tab);
  const rows = list.map((m) => {
    const v = LABELS[m.result.label], name = senderName(m.sender);
    const isScam = m.result.label === 'Scam';
    return `<button type="button" class="inbox-row${isScam ? ' is-scam' : ''}" data-action="open-msg" data-i="${m.i}">
      <span class="ib-avatar" style="background:${v.tint};color:${v.color}">${isScam ? I.alert : esc(name.charAt(0).toUpperCase())}</span>
      <span class="ib-main"><span class="ib-top"><strong>${esc(name)}</strong><span class="small">${esc(m.when[state.lang])}</span></span>
        <span class="ib-text" lang="bn">${esc(m.text)}</span></span>
      <span class="ib-chip" style="background:${v.tint};color:${v.color}">${esc(word(m.result.label))}</span>
    </button>`;
  }).join('') || `<p class="small" style="padding:24px 8px;margin:0">${esc(x.emptyTab)}</p>`;
  const main = `
    <section class="hero fade-in">
      <div class="hero-text"><h1>${esc(x.inboxHi(num(counts.Scam)))}</h1><p>${esc(x.inboxSub)}</p></div>
      ${HERO_ART}
    </section>
    <section class="card fade-in" style="padding:18px 18px 10px">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">
        <div class="tabs" role="tablist" aria-label="${esc(x.tabInbox)}">
          ${tabs.map(([id, label]) => `<button type="button" role="tab" aria-selected="${state.tab === id}" data-action="tab" data-tab="${id}">${esc(label)} <span>${num(counts[id])}</span></button>`).join('')}
        </div>
        <span class="small">${esc(x.demoNote)}</span>
      </div>
      <div>${rows}</div>
    </section>`;
  const c = 2 * Math.PI * 44;
  const segs = [['Scam', 'var(--coral)'], ['Promotional', 'var(--orange)'], ['Normal', 'var(--aqua)']];
  let offset = 0;
  const arcs = segs.map(([k, col]) => { const len = counts[k] / counts.all * c; const a = `<circle cx="54" cy="54" r="44" stroke="${col}" stroke-width="10" fill="none" stroke-dasharray="${len} ${c}" stroke-dashoffset="${-offset}"/>`; offset += len; return a; }).join('');
  const sidePanel = `
    <div><h2 class="section-title">${esc(x.thisInbox)}</h2>
      <div class="card" style="display:flex;align-items:center;gap:20px;padding:20px">
        <div class="ring"><svg viewBox="0 0 108 108"><circle cx="54" cy="54" r="44" stroke="var(--soft)" stroke-width="10" fill="none"/>${arcs}</svg><span>${num(counts.all)}<small>SMS</small></span></div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:14px">
          ${segs.map(([k, col]) => `<div style="display:flex;align-items:center;gap:8px"><span style="width:10px;height:10px;border-radius:3px;background:${col}"></span>${esc(word(k))}<strong style="margin-left:auto;padding-left:12px">${num(counts[k])}</strong></div>`).join('')}
        </div>
      </div>
    </div>
    <div><h2 class="section-title">${esc(x.quick)}</h2>
      <div class="fn-grid">
        <button type="button" class="fn" data-view="check"><span class="top" style="background:var(--orange)">${I.tag}</span><span class="label">${esc(x.quickCheck)}</span></button>
        <button type="button" class="fn" data-view="lookup"><span class="top" style="background:var(--coral)">${I.search}</span><span class="label">${esc(x.quickLookup)}</span></button>
        <button type="button" class="fn" data-view="spot"><span class="top" style="background:var(--indigo);color:#FFFDF8">${I.bulb}</span><span class="label">${esc(x.spotTile)}</span></button>
        <button type="button" class="fn" data-view="learn"><span class="top" style="background:var(--aqua)">${I.shield}</span><span class="label">${esc(x.learnH)}</span></button>
      </div>
    </div>`;
  return [main, sidePanel];
}

function viewLookup() {
  const x = t();
  const tries = ['01893XXXXX', '01557XXXXX', 'bKash', '01811XXXXX'];
  const result = state.lookupQ ? repCard(state.lookupQ, false) : '';
  const main = `
    <div class="fade-in"><h1 class="page-title">${esc(x.lookupH)}</h1><p class="lead">${esc(x.lookupLead)}</p></div>
    <section class="card fade-in">
      <form id="lookup-form" style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end">
        <div style="flex:1 1 260px;min-width:0">
          <label for="pg-num" class="small" style="display:block;margin-bottom:6px;font-weight:500">${esc(x.lookupLabel)}</label>
          <input id="pg-num" class="num-input" inputmode="text" autocomplete="off" value="${esc(state.lookupDraft)}" placeholder="${esc(x.lookupPh)}">
        </div>
        <button type="submit" class="btn">${esc(x.search)}</button>
      </form>
      ${state.lookupErr ? `<p class="small" style="color:var(--scam);font-weight:600;margin:10px 0 0">${esc(x.invalidNum)}</p>` : ''}
      <p class="small" style="margin:16px 0 8px">${esc(x.tryNumbers)}</p>
      <div class="btn-row">${tries.map((n) => `<button type="button" class="chip-btn" data-action="try-num" data-num="${esc(n)}">${esc(n)}</button>`).join('')}</div>
    </section>
    ${result ? `<section class="fade-in" aria-live="polite">${result}</section>` : ''}`;
  const sidePanel = `
    <div><h2 class="section-title">${esc(x.howRep)}</h2>
      <div class="card" style="padding:18px 20px;display:flex;gap:14px;align-items:flex-start">
        <span class="tile-icon" style="background:var(--indigo-soft);color:var(--indigo)">${I.shield}</span>
        <p style="margin:0;font-size:14px;color:var(--body)">${esc(x.howRepBody)}</p>
      </div>
    </div>
    <div class="card" style="padding:18px 20px;display:flex;gap:14px;align-items:flex-start">
      <span class="tile-icon" style="background:var(--offer-tint);color:var(--offer)">${I.bulb}</span>
      <div><strong style="font-size:15px">${esc(x.didYouKnow)}</strong><p style="margin:4px 0 0;font-size:14px;color:var(--body)">${esc(x.dykBody)}</p></div>
    </div>`;
  return [main, sidePanel];
}

/* ---------- render ---------- */

Object.assign(state, { view: 'inbox', tab: 'all', from: null, lookupQ: '', lookupDraft: '', lookupErr: false, myReports: {} });

function render() {
  const x = t();
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = x[el.dataset.t]; });
  const tab = state.view === 'result' ? (state.from === 'inbox' ? 'inbox' : 'check') : state.view;
  document.querySelectorAll('.side-nav [data-view]').forEach((b) => b.setAttribute('aria-current', b.dataset.view === tab ? 'page' : 'false'));
  document.querySelectorAll('.lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  const views = { inbox: viewInbox, check: viewCheck, result: viewResult, lookup: viewLookup, spot: viewSpot, learn: viewLearn };
  const [main, sidePanel] = views[state.view]();
  app.innerHTML = main;
  side.innerHTML = sidePanel;
  if (state.view === 'check') updateHint();
}

async function runCheck(text) {
  const clean = text.trim().slice(0, MAX_CHARS);
  if (!navigator.onLine) { setState({ error: 'offline' }); return; }
  setState({ text, loading: true, error: null, tried: false });
  try {
    const result = await predict(clean);
    setState({ loading: false, result, view: 'result', from: 'check', fb: 'ask', fix: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e) {
    setState({ loading: false, error: 'server' });
  }
}

/* ---------- events ---------- */

document.addEventListener('click', (e) => {
  const lang = e.target.closest('[data-lang]');
  if (lang) { saveLang(lang.dataset.lang); setState({ lang: lang.dataset.lang }); return; }
  const nav = e.target.closest('[data-view]');
  if (nav) { setState({ view: nav.dataset.view, error: null }); window.scrollTo({ top: 0 }); return; }
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const i = Number(el.dataset.i);
  switch (el.dataset.action) {
    case 'tab': setState({ tab: el.dataset.tab }); break;
    case 'open-msg': {
      const m = INBOX_SORTED[i];
      setState({ view: 'result', from: 'inbox', result: m.result, sender: senderName(m.sender), text: m.text, fb: 'ask', fix: null });
      window.scrollTo({ top: 0 });
      break;
    }
    case 'back-inbox': setState({ view: 'inbox', sender: '', text: '', result: null }); break;
    case 'example': {
      const ex = EXAMPLES[i];
      state.sender = typeof ex.sender === 'string' ? ex.sender : ex.sender[state.lang];
      runCheck(ex.text);
      break;
    }
    case 'go-spot': setState({ view: 'spot' }); window.scrollTo({ top: 0 }); break;
    case 'clear': setState({ text: '', tried: false, error: null }); document.getElementById('pg-msg').focus(); break;
    case 'check': {
      const len = state.text.trim().length;
      if (!len || state.loading) return;
      if (len < MIN_CHARS) { state.tried = true; updateHint(); return; }
      runCheck(state.text);
      break;
    }
    case 'back': setState({ view: 'check', text: '', sender: '', result: null, error: null }); break;
    case 'fb-yes': setState({ fb: 'done', fix: null }); break;
    case 'fb-no': setState({ fb: 'pick' }); break;
    case 'fix': {   // TODO: POST /report to the FastAPI server
      const key = normNumber(state.sender);
      const myReports = el.dataset.label === 'Scam' && key ? { ...state.myReports, [key]: (state.myReports[key] || 0) + 1 } : state.myReports;
      setState({ fb: 'done', fix: el.dataset.label, myReports });
      break;
    }
    case 'try-num': setState({ lookupDraft: el.dataset.num, lookupQ: el.dataset.num, lookupErr: false }); break;
    case 'report-num': {
      const key = el.dataset.key;
      setState({ myReports: { ...state.myReports, [key]: (state.myReports[key] || 0) + 1 } });
      break;
    }
    case 'pick': setState({ picked: { ...state.picked, [i]: !state.picked[i] } }); break;
    case 'reveal': setState({ revealed: true }); break;
    case 'next-spot': setState({ spot: (state.spot + 1) % SPOT_SAMPLES.length, picked: {}, revealed: false }); break;
  }
});

document.addEventListener('submit', (e) => {
  if (e.target.id !== 'lookup-form') return;
  e.preventDefault();
  const q = state.lookupDraft.trim();
  setState(q ? { lookupQ: q, lookupErr: false } : { lookupQ: '', lookupErr: true });
});

app.addEventListener('input', (e) => {
  if (e.target.id === 'pg-msg') { state.text = e.target.value; state.tried = false; state.error = null; updateHint(); }
  if (e.target.id === 'pg-from') { state.sender = e.target.value; }
  if (e.target.id === 'pg-num') { state.lookupDraft = e.target.value; }
});

const startView = (location.hash || '').slice(1) || new URLSearchParams(location.search).get('view');
if (['inbox', 'check', 'lookup', 'spot', 'learn'].includes(startView)) state.view = startView;
window.addEventListener('hashchange', () => {
  const v = location.hash.slice(1);
  if (['inbox', 'check', 'lookup', 'spot', 'learn'].includes(v)) { setState({ view: v }); window.scrollTo({ top: 0 }); }
});
render();
