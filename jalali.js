/**
 * Jalali (Persian/Shamsi) Calendar Library
 * Full occasions + holidays for Iran
 */

const Jalali = (() => {

  const g_days_in_month = [31,28,31,30,31,30,31,31,30,31,30,31];
  const j_days_in_month = [31,31,31,31,31,31,30,30,30,30,30,29];

  const MONTH_NAMES = [
    'فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور',
    'مهر','آبان','آذر','دی','بهمن','اسفند'
  ];

  const DAY_NAMES = ['شنبه','یک‌شنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنج‌شنبه','جمعه'];
  const DAY_NAMES_SHORT = ['ش','ی','د','س','چ','پ','ج'];

  // Official holidays + cultural occasions (Shamsi month/day)
  const OCCASIONS = {
    '1/1':  { name: 'جشن نوروز — آغاز سال نو', holiday: true },
    '1/2':  { name: 'نوروز', holiday: true },
    '1/3':  { name: 'نوروز', holiday: true },
    '1/4':  { name: 'نوروز', holiday: true },
    '1/12': { name: 'روز جمهوری اسلامی ایران', holiday: true },
    '1/13': { name: 'سیزده‌بدر — روز طبیعت', holiday: true },
    '1/25': { name: 'روز بزرگداشت عطار نیشابوری', holiday: false },
    '2/1':  { name: 'روز بزرگداشت سعدی', holiday: false },
    '2/10': { name: 'روز ملی خلیج فارس', holiday: false },
    '2/12': { name: 'روز معلم', holiday: false },
    '2/15': { name: 'روز فرهنگی شیراز', holiday: false },
    '2/25': { name: 'روز پاسداشت زبان فارسی — بزرگداشت فردوسی', holiday: false },
    '3/1':  { name: 'روز بهداشت عمومی', holiday: false },
    '3/3':  { name: 'روز دریا', holiday: false },
    '3/10': { name: 'روز تعاون', holiday: false },
    '3/14': { name: 'رحلت حضرت امام خمینی (ره)', holiday: true },
    '3/15': { name: 'قیام ۱۵ خرداد', holiday: true },
    '3/31': { name: 'روز پیوند ادبیات و هنر', holiday: false },
    '4/7':  { name: 'روز قلم', holiday: false },
    '4/14': { name: 'روز شهرداری و دهیاری', holiday: false },
    '5/1':  { name: 'روز جهانی صنعت', holiday: false },
    '5/8':  { name: 'روز بزرگداشت شیخ بهایی', holiday: false },
    '5/17': { name: 'روز خبرنگار', holiday: false },
    '5/22': { name: 'روز ورزش همگانی', holiday: false },
    '6/4':  { name: 'روز کارمند', holiday: false },
    '6/5':  { name: 'روز محیط زیست', holiday: false },
    '6/8':  { name: 'روز بزرگداشت شمس تبریزی', holiday: false },
    '6/17': { name: 'روز جهانی صلح', holiday: false },
    '6/27': { name: 'روز شعر و ادب فارسی — بزرگداشت استاد شهریار', holiday: false },
    '6/31': { name: 'آغاز هفته دفاع مقدس', holiday: false },
    '7/1':  { name: 'روز بزرگداشت حافظ', holiday: false },
    '7/7':  { name: 'روز کوروش بزرگ', holiday: false },
    '7/13': { name: '۱۳ آبان — روز دانش‌آموز', holiday: false },
    '7/15': { name: 'روز رادیو', holiday: false },
    '8/1':  { name: 'روز آمار و برنامه‌ریزی', holiday: false },
    '8/10': { name: 'روز فرهنگ عمومی', holiday: false },
    '9/1':  { name: 'روز دانشجو', holiday: false },
    '9/10': { name: 'روز حقوق بشر', holiday: false },
    '9/30': { name: 'شب یلدا — یلدا مبارک 🎉', holiday: false },
    '10/1': { name: 'آغاز دی‌ماه — نخستین روز زمستان', holiday: false },
    '10/5': { name: 'روز پدر', holiday: false },
    '11/12': { name: 'روز تکنولوژی', holiday: false },
    '11/22': { name: 'پیروزی انقلاب اسلامی ایران', holiday: true },
    '12/5': { name: 'روز بزرگداشت خواجه عبدالله انصاری', holiday: false },
    '12/20': { name: 'روز مقاومت اسلامی', holiday: false },
    '12/25': { name: 'روز ملی منابع طبیعی', holiday: false },
    '12/29': { name: 'ملی شدن صنعت نفت ایران', holiday: true },
  };

  function gregorianToJalali(gy, gm, gd) {
    let g_y = gy - 1600;
    let g_m = gm - 1;
    let g_d = gd - 1;
    let g_day_no = 365 * g_y + Math.floor((g_y + 3) / 4) - Math.floor((g_y + 99) / 100) + Math.floor((g_y + 399) / 400);
    for (let i = 0; i < g_m; ++i) g_day_no += g_days_in_month[i];
    if (g_m > 1 && ((g_y % 4 === 0 && g_y % 100 !== 0) || (g_y % 400 === 0))) ++g_day_no;
    g_day_no += g_d;
    let j_day_no = g_day_no - 79;
    let j_np = Math.floor(j_day_no / 12053);
    j_day_no %= 12053;
    let j_y = 979 + 33 * j_np + 4 * Math.floor(j_day_no / 1461);
    j_day_no %= 1461;
    if (j_day_no >= 366) {
      j_y += Math.floor((j_day_no - 1) / 365);
      j_day_no = (j_day_no - 1) % 365;
    }
    let j_m = 0;
    for (let i = 0; i < 11 && j_day_no >= j_days_in_month[i]; ++i) {
      j_day_no -= j_days_in_month[i]; ++j_m;
    }
    return [j_y, j_m + 1, j_day_no + 1];
  }

  function jalaliToGregorian(jy, jm, jd) {
    let jy2 = jy - 979, jm2 = jm - 1, jd2 = jd - 1;
    let j_day_no = 365 * jy2 + Math.floor(jy2 / 33) * 8 + Math.floor((jy2 % 33 + 3) / 4);
    for (let i = 0; i < jm2; ++i) j_day_no += j_days_in_month[i];
    j_day_no += jd2;
    let g_day_no = j_day_no + 79;
    let gy = 1600 + 400 * Math.floor(g_day_no / 146097);
    g_day_no %= 146097;
    let leap = true;
    if (g_day_no >= 36525) {
      g_day_no--;
      gy += 100 * Math.floor(g_day_no / 36524);
      g_day_no %= 36524;
      if (g_day_no >= 365) g_day_no++; else leap = false;
    }
    gy += 4 * Math.floor(g_day_no / 1461);
    g_day_no %= 1461;
    if (g_day_no >= 366) {
      leap = false; g_day_no--;
      gy += Math.floor(g_day_no / 365);
      g_day_no %= 365;
    }
    let gm = 0;
    let g_days = [...g_days_in_month];
    if (leap) g_days[1] = 29;
    for (let i = 0; g_day_no >= g_days[i]; i++) { g_day_no -= g_days[i]; gm++; }
    return [gy, gm + 1, g_day_no + 1];
  }

  function daysInMonth(jy, jm) {
    return jm <= 6 ? 31 : jm <= 11 ? 30 : isLeap(jy) ? 30 : 29;
  }

  function isLeap(jy) {
    const breaks = [-61,9,38,199,426,686,756,818,1111,1181,1210,1635,2060,2097,2192,2262,2324,2394,2456,3178];
    for (let i = 1; i < breaks.length; i++) {
      let a = breaks[i-1], b = breaks[i];
      if (jy < b) {
        let jump = b - a;
        return ((jy - a) * 8 + Math.floor(jump / 2)) % jump < 8;
      }
    }
    return false;
  }

  // 0=Sat, 6=Fri (Iranian week starts Saturday)
  function dayOfWeek(jy, jm, jd) {
    let [gy, gm, gd] = jalaliToGregorian(jy, jm, jd);
    let d = new Date(gy, gm - 1, gd).getDay();
    return (d + 1) % 7;
  }

  function today() {
    const now = new Date();
    return gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  }

  function getOccasion(jm, jd) {
    return OCCASIONS[`${jm}/${jd}`] || null;
  }

  function isHoliday(jm, jd) {
    const occ = OCCASIONS[`${jm}/${jd}`];
    return occ && occ.holiday;
  }

  // Get upcoming occasions in a month
  function getMonthOccasions(jy, jm) {
    const result = [];
    const days = daysInMonth(jy, jm);
    for (let d = 1; d <= days; d++) {
      const occ = OCCASIONS[`${jm}/${d}`];
      if (occ) result.push({ day: d, ...occ });
    }
    return result;
  }

  function toFarsiNum(n) {
    const f = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
    return String(n).split('').map(c => /\d/.test(c) ? f[+c] : c).join('');
  }

  return {
    gregorianToJalali, jalaliToGregorian, daysInMonth, isLeap,
    dayOfWeek, today, getOccasion, isHoliday, getMonthOccasions,
    toFarsiNum, MONTH_NAMES, DAY_NAMES, DAY_NAMES_SHORT, OCCASIONS
  };
})();
