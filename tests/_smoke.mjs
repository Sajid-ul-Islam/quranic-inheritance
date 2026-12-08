import { readFileSync } from 'node:fs';
const { body } = await import('./_body.mjs');
const fnFactory = new Function('I18N', 'state', 'BN', 'eps', 'localizeDigits', 'fmtMoney', 'fmtCountLabel', 'return ' + body);

const I18N = {
  bn: {
    title: 'কুরআনিক উত্তরাধিকার (ফারায়েজ)',
    navCalc: 'হিসাব',
    navCharts: 'চার্ট ও গ্রাফ',
    navQuran: 'কুরআন ও গণিত',
    kpiEstate: 'মোট নিট সম্পত্তি',
    kpiMode: 'বণ্টন পদ্ধতি',
    kpiBase: 'হিসাবের ভিত্তি',
    thHeir: 'উত্তরাধিকারী',
    thShare: 'অংশ',
    thPct: 'শতকরা',
    thAmt: 'পরিমাণ',
    spNone: 'সঙ্গী নেই',
    spHusband: 'স্বামী',
    spWife: 'স্ত্রী',
    father: 'পিতা',
    mother: 'মাতা',
    son: 'পুত্র',
    daughter: 'কুছনী',
    brother: 'ভাই',
    sister: 'বোন',
    brothers: 'ভাইবোন',
    sisters: 'ভাইবোন',
    lblBrother: 'ভাই',
    lblSister: 'বোন',
    remThird: '১/৩ বাকি',
    fatherAsaba: '১/৬ + তফসীল',
    asaba: 'তফসীল',
    asaba2: 'তফসীল (দুইটি)',
    asaba1: 'তফসীল (একটি)',
    asaba21: 'তফসীল (২:১)',
    asabaMaal: 'তফসীল এবং অন্যান্য',
    blocked: 'অবরুদ্ধ (অবরুদ্ধ)',
    half50: '১/২ (৫০%)',
    twoThird66: '২/৩ (৬৬.৭%)',
    chartDonutTitle: 'চক্র চার্ট বণ্টন',
    chartBarTitle: 'তুলনামূলক বার চার্ট',
    mathTitle: 'হিসাবের ধাপ',
    quranTitle: 'কুরআন ও গণিত (নিয়াত চল)',
    mathStep1: '১. নিট মোট (T):',
    mathStep2: '২. ফরায়েজ বড়দের সমষ্টি:',
    mathStep3Awl: '৩. উল: ফরায়েজ সমষ্টি ১০০% এর বেশি, তাই অংশগুলো সমানুপাতিক হারে কমানো হলো।',
    mathStep3Radd: '৩. রদ্দ: কোনো তফসীল নেই, তাই বাকি অংশটি ফরায়েজ বড়দের মধ্যে বণ্টন করা হলো।',
    mathStepBayt: '৩. বাইতুল মাল: কোনো তফসীল বা ফরায়েজ বড় নেই (স্বামী বাদে), তাই বাকি অংশটি বাইতুল মালে (জনসাধারণের তহবিলে) পাঠানো হলো।',
    mathStep3Asaba: '৩. তফসীল বাকি:',
    mathFinal: '৪. চূড়ান্ত বণ্টন:',
  },
  ar: {
    title: 'الإرث القرآنی (الفروض)',
    navCalc: 'الحساب',
    navCharts: 'الرسوم البيانية',
    navQuran: 'القرآن والرياضيات',
    kpiEstate: 'صافي الميراث الإجمالي',
    kpiMode: 'طريقةالتوزيع',
    kpiBase: 'أساس الحساب',
    thHeir: 'الوراث',
    thShare: 'النصيب',
    thPct: 'النسبة',
    thAmt: 'المبلغ',
    spNone: 'لا وجود للزوج/الزوجة',
    spHusband: 'الزوج',
    spWife: 'الزوجة',
    father: 'الأب',
    mother: 'الأم',
    son: 'الابن',
    daughter: 'البنت',
    brother: 'الأخ',
    sister: 'الأخت',
    brothers: 'الأخوة',
    sisters: 'الأخوات',
    lblBrother: 'الأخ الشقيق',
    lblSister: 'الاخت الشقيقة',
    remThird: '1/3 الباقي',
    fatherAsaba: '1/6 + التعصيب',
    asaba: 'التعصيب',
    asaba2: 'التعصيب (جزأين)',
    asaba1: 'التعصيب (جزء واحد)',
    asaba21: 'التعصiπ (2:1)',
    asabaMaal: 'التعصiπ مع غيرها',
    blocked: 'محجوب (حجب)',
    half50: '1/2 (50%)',
    twoThird66: '2/3 (66.7%)',
    chartDonutTitle: 'رسم بياني حلقي للتنصيبية',
    chartBarTitle: 'رسم بياني شريطي مقارن',
    mathTitle: 'خطوات حسابية',
    quranTitle: 'القرآن والمراجع (سورة النساء)',
    mathStep1: '١. إجمالي الصافي (T):',
    mathStep2: '٢. مجموع أصحاب الفروض:',
    mathStep3Awl: '٣. العول: زاد مجموع الفروض عن ١٠٠٪، فتم تقليص الأنصبة بالتناسب.',
    mathStep3Radd: '٣. الرد: لعدم وجود عاصب، تم رد الباقي على أصحاب الفروض غير الزوجين.',
    mathStepBayt: '٣. بيت المال: لعدم وجود عاصب أو غيره من أصحاب الفروض (باستثناء الزوج)، ذهب الباقي إلى بيت المال (الخزينة العامة)',
    mathStep3Asaba: '٣. الباقي للتعصيب:',
    mathFinal: '٤. التوزيع النهائي:',
  },
};

const BN_fn = (p, b) => String(p);
const eps = 1e-9;
const localizeDigits = (s, lang) => {
  const x = String(s);
  return lang === 'bn' ? x.replace(/\d/g, (d) => ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'][+d])
    : lang === 'ar' ? x.replace(/\d/g, (d) => ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'][+d])
    : x;
};
const fmtMoney = (v, l) => {
  const r = Math.round(v);
  const lang = l ?? 'bn';
  if (lang === 'bn') return '৳' + localizeDigits(r.toLocaleString('en-IN'), 'bn');
  if (lang === 'ar') return localizeDigits(r.toLocaleString('en-US'), 'ar') + ' ৳';
  return '৳' + r.toLocaleString('en-US');
};
const fmtCountLabel = (lang, c, sing, plur) => {
  if (c === 0) return '';
  if (c === 1) return lang === 'ar' ? '1 ' + sing : '১ ' + sing;
  if (lang === 'ar') return c + ' ' + plur;
  return localizeDigits(String(c), 'bn') + ' ' + plur;
};

const baseState = {
  spouse: 'none',
  father: false,
  mother: false,
  brother: true,
  sister: true,
  sons: 0,
  daughters: 1,
  brotherCount: 1,
  sisterCount: 1,
  totalEstate: 1200000,
  lang: 'bn',
};

function st(overrides) {
  const merged = {};
  for (const k in baseState) merged[k] = baseState[k];
  if (overrides) for (const k in overrides) merged[k] = overrides[k];
  return merged;
}

function rowOf(rows, name) {
  const r = rows.find((row) => row.name === name);
  if (!r) throw new Error(`Row not found: ${name}`);
  return r;
}

console.log('fnFactory type', typeof fnFactory, fnFactory.toString().slice(0, 120));
const fn = fnFactory(I18N, baseState, BN_fn, eps, localizeDigits, fmtMoney, fmtCountLabel);
console.log('fn is fnFactory?', fn === fnFactory);
console.log('fn toString 200:', fn.toString().slice(0, 200));
console.log('fn closure fnFactory?', fnFactory && fn.toString().includes('fnFactory'));

console.log('fn type', typeof fn);
console.log('fn source head', fn.toString().slice(0, 120));
console.log('fn arity', fn.length);
const fnResult = fn();
console.log('fn() type', typeof fnResult, fnResult === fn ? '=== fn' : 'not fn', fnResult && fnResult.name);
console.log('fn():', fn());
console.log('fn() again:', fn());
console.log('fn.toString().length:', fn.toString().length);
console.log('fnResult === fn?', fnResult === fn);
const r0 = fn(baseState);
console.log('r0:', r0, r0 === fn ? '=== fn' : 'not fn', r0 === fnResult ? 'r0 === fnResult' : 'r0 !== fnResult', r0 === fn ? 'r0 === fn' : 'r0 !== fn');
const wife_only = fn(st({ spouse: 'wife' }));
console.log('wife_only:', wife_only, wife_only === fn ? '=== fn' : 'not fn', wife_only === r0 ? 'wife_only === r0' : 'wife_only !== r0', wife_only === fn ? 'wife_only === fn' : 'wife_only !== fn');

let fnResult2 = fn();
console.log('fnResult2 === fn?', fnResult2 === fn);

console.log('wife_only type', typeof wife_only, wife_only === fn ? '=== fn' : 'not fn');
