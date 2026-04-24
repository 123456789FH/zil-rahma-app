'use client';

import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

type Screen = 'home' | 'map' | 'alert' | 'senior' | 'volunteer' | 'about';
type Language = 'ar' | 'en' | 'ur' | 'id' | 'fr' | 'tr';
type Priority = 'high' | 'medium';
type ReportStatus = 'new' | 'closed';
type CrowdLevel = 'low' | 'medium' | 'high';

type SafePoint = {
  id: number;
  distance: number;
  crowd: CrowdLevel;
  status: 'available';
  wait: number;
  top: string;
  left: string;
};

type HelpReport = {
  id: number;
  pointId: number;
  distance: number;
  time: string;
  priority: Priority;
  status: ReportStatus;
  note: string;
};

type AssignedVolunteer = {
  reportId: number;
  name: string;
  distance: number;
  eta: number;
  pointId: number;
};

type HealthTransfer = {
  reportId: number;
  caseNumber: string;
  teamName: string;
  priority: Priority;
  eta: number;
  pointId: number;
  status: 'health-transferred';
};

const LANGUAGE_OPTIONS: {
  code: Language;
  label: string;
  dir: 'rtl' | 'ltr';
  voice: string;
  locale: string;
}[] = [
  { code: 'ar', label: 'العربية', dir: 'rtl', voice: 'ar-SA', locale: 'ar-SA' },
  { code: 'en', label: 'English', dir: 'ltr', voice: 'en-US', locale: 'en-US' },
  { code: 'ur', label: 'Urdu', dir: 'rtl', voice: 'ur-PK', locale: 'ur-PK' },
  { code: 'id', label: 'Indonesia', dir: 'ltr', voice: 'id-ID', locale: 'id-ID' },
  { code: 'fr', label: 'Français', dir: 'ltr', voice: 'fr-FR', locale: 'fr-FR' },
  { code: 'tr', label: 'Türkçe', dir: 'ltr', voice: 'tr-TR', locale: 'tr-TR' },
];

const TEXT = {
  ar: {
    appName: 'ظلّ رحمة',
    badge: 'نموذج تفاعلي أولي',
    subtitle: 'نظام وقائي ذكي للتنبؤ بالإجهاد الحراري وتوجيه ضيوف الرحمن إلى نقاط الأمان',
    currentStatus: 'الحالة الحالية',
    riskIndicator: 'مؤشر الخطر',
    preventiveAlert: 'تنبيه وقائي',
    home: 'الرئيسية',
    nearestShade: 'أقرب ظل',
    healthAlert: 'تنبيه صحي',
    seniorMode: 'كبار السن',
    volunteer: 'المتطوع',
    map: 'الخريطة',
    alert: 'التنبيه',
    homeTitle: 'الصفحة الرئيسية',
    homeSubtitle: 'غيّر عوامل الحرارة والزحام لمشاهدة كيف يتغير مؤشر الخطر آليًا.',
    smartRisk: 'مؤشر الخطر الذكي',
    smartRiskNote: 'يعتمد على الحرارة، الرطوبة، الزحام، ومدة المشي.',
    safe: 'آمن',
    moderate: 'متوسط',
    danger: 'خطر',
    lowCrowd: 'زحام منخفض',
    watch: 'انتبه',
    heatCrowd: 'حرارة وزحام',
    temperature: 'درجة الحرارة',
    humidity: 'الرطوبة',
    crowdDensity: 'كثافة الزحام',
    walkingTime: 'مدة المشي',
    needHelp: 'أحتاج مساعدة',
    language: 'اللغة',
    healthReminder: 'تذكير صحي',
    drinkWater: 'اشرب الماء بانتظام',
    drinkWaterNote: 'تذكير وقائي للحفاظ على النشاط والسلامة أثناء التنقل.',
    smartSuggestion: 'اقتراح ذكي',
    openSenior: 'فتح وضع كبار السن',
    outputs: 'مخرجات النموذج',
    output1: 'تنبيه مبكر حسب مستوى الخطر.',
    output2: 'توجيه إلى أقرب نقطة أمان.',
    output3: 'دعم صوتي لكبار السن.',
    output4: 'تحويل البلاغ إلى المتطوع.',
    output5: 'إمكانية تحويل الحالات الصحية للفرقة المناوبة.',
    mapTitle: 'خريطة أقرب نقطة أمان',
    mapSubtitle: 'خريطة تجريبية توضّح نقاط الظل القريبة ومستوى الازدحام.',
    masjid: 'الحرم المكي',
    available: 'متاح',
    approximateWait: 'وقت انتظار تقريبي',
    playVoice: 'تشغيل الإرشاد الصوتي',
    startNavigation: 'ابدأ التوجيه',
    nearbyPoints: 'النقاط القريبة',
    alertTitle: 'تنبيه صحي',
    alertSubtitle: 'رسالة وقائية مبكرة تساعد ضيف الرحمن على اتخاذ قرار آمن.',
    heatWarning: 'الحرارة مرتفعة والزحام أمامك عالٍ',
    restSeven: 'نوصي بالاستراحة الآن لمدة ٧ دقائق',
    currentRisk: 'مؤشر الخطر الحالي',
    goToShade: 'الانتقال إلى أقرب ظل',
    requestHelp: 'طلب المساعدة',
    seniorTitle: 'وضع كبار السن',
    seniorSubtitle: 'واجهة مبسطة جدًا بأزرار كبيرة وإرشاد صوتي واضح.',
    helpMe: 'ساعدني',
    autoVoice: 'إرشاد صوتي تلقائي',
    volunteerTitle: 'لوحة المتطوع',
    volunteerSubtitle: 'متابعة البلاغات والنقاط الأعلى خطورة لاتخاذ قرار سريع.',
    urgentReports: 'بلاغات عاجلة',
    newReportsNote: 'بلاغًا جديدًا',
    dangerousPoints: 'نقاط خطرة',
    needFollow: 'تحتاج متابعة',
    volunteersAvailable: 'متطوعون',
    availableNow: 'متاحون الآن',
    incomingHelpReports: 'بلاغات المساعدة الواردة',
    noReports: 'لا توجد بلاغات مساعدة حاليًا',
    noReportsNote: 'عند ضغط زر أحتاج مساعدة سيظهر البلاغ هنا مباشرة.',
    newReport: 'بلاغ جديد',
    closedReport: 'تم التعامل مع البلاغ',
    time: 'الوقت',
    priority: 'الأولوية',
    closeReport: 'تم التعامل',
    highRiskPoints: 'النقاط الأعلى خطورة',
    immediateRecommendation: 'توصية فورية',
    helpNeedsAction: 'يوجد بلاغ مساعدة جديد يحتاج تدخلًا',
    highCrowdPoint4: 'يوجد ازدحام مرتفع في النقطة ٤',
    recommendHelp: 'يرجى توجيه أقرب متطوع أو تحويل الحالة للفرقة الصحية عند الحاجة.',
    recommendCrowd: 'يفضل إرسال متطوع لتوجيه الحجاج إلى نقطة بديلة أقل ازدحامًا.',
    dispatchVolunteer: 'إرسال متطوع',
    transferHealth: 'تحويل للفرقة الصحية',
    volunteerDispatchedTitle: 'تم إرسال أقرب متطوع إلى موقع البلاغ',
    volunteerName: 'اسم المتطوع',
    location: 'الموقع',
    approximateDistance: 'المسافة التقريبية',
    expectedArrival: 'زمن الوصول المتوقع',
    healthTransferredTitle: 'تم تحويل البلاغ إلى الفرقة الصحية المناوبة',
    caseNumber: 'رقم الحالة',
    team: 'الفرقة',
    quickActions: 'إجراءات سريعة',
    closeAction: 'إغلاق بلاغ',
    sendPilgrimAlert: 'إرسال تنبيه للحجاج',
    operationIndex: 'مؤشر التشغيل',
    responseAvg: 'متوسط زمن الاستجابة: ٣ دقائق.',
    nearestVolunteer: 'أقرب متطوع: ١٢٠ مترًا.',
    nearestHealthTeam: 'أقرب فرقة صحية: ٥ دقائق.',
    systemStatus: 'حالة النظام: يعمل بكفاءة.',
    footerTitle: 'ظلّ رحمة — نموذج أولي تفاعلي',
    footerNote: 'هذا النموذج لأغراض العرض والبحث، ولا يُعد بديلًا عن الإرشادات الصحية أو تدخل الفرق المختصة.',
    meter: 'م',
    meters: 'مترًا',
    minutes: 'دقائق',
    point: 'نقطة ظل',
    pointOnly: 'النقطة',
    reportNear: 'طلب مساعدة قريب من',
    distanceApprox: 'والمسافة التقريبية',
    crowd: {
      low: 'منخفض',
      medium: 'متوسط',
      high: 'مرتفع',
    },
    priorityText: {
      high: 'عالية',
      medium: 'متوسطة',
    },
    risk: {
      low: 'منخفض',
      medium: 'متوسط',
      high: 'مرتفع',
      veryHigh: 'عالي جدًا',
      safeTitle: 'الوضع آمن',
      watchTitle: 'انتبه',
      moderateTitle: 'خطر متوسط',
      stopTitle: 'توقف الآن',
      safeAdvice: 'واصل بهدوء مع شرب الماء.',
      watchAdvice: 'خفف المشي وراقب حالتك.',
      moderateAdvice: 'ننصحك بالتوجه إلى أقرب نقطة ظل.',
      stopAdvice: 'اطلب المساعدة أو توجه لأقرب نقطة أمان.',
      safeAlert: 'يمكنك المتابعة مع الانتباه للسوائل.',
      watchAlert: 'يفضل البحث عن ظل قريب عند الشعور بالتعب.',
      moderateAlert: 'الحرارة والزحام مرتفعان، يُنصح بالاستراحة الآن.',
      stopAlert: 'مؤشر الخطر عالٍ جدًا، توقف واطلب المساعدة فورًا.',
    },
    statusMessages: {
      ready: 'مرحبًا بك في ظلّ رحمة',
      speechUnsupported: 'الإرشاد الصوتي غير مدعوم في هذا المتصفح',
      speechOn: 'تم تشغيل الإرشاد الصوتي',
      helpSent: 'تم إرسال طلب المساعدة إلى لوحة المتطوع',
      volunteerSent: 'تم إرسال المتطوع أحمد إلى موقع البلاغ',
      noVolunteerReport: 'لا يوجد بلاغ جديد يحتاج إرسال متطوع',
      healthTransferred: 'تم تحويل البلاغ إلى الفرقة الصحية المناوبة',
      noHealthReport: 'لا يوجد بلاغ جديد يحتاج تحويلًا صحيًا',
      reportClosed: 'تم التعامل مع البلاغ بنجاح',
      safeScenario: 'تم تشغيل سيناريو آمن',
      mediumScenario: 'تم تشغيل سيناريو متوسط',
      highScenario: 'تم تشغيل سيناريو خطر مرتفع',
    },
    speech: {
      helpSent: 'تم إرسال طلب المساعدة. ابق في مكانك وسيتم توجيه متطوع إليك.',
      nearestShade: 'سيتم توجيهك الآن إلى أقرب نقطة ظل.',
      seniorGuide: 'مرحبًا بك. اضغط ساعدني لطلب المساعدة، أو اضغط أقرب ظل للتوجه إلى نقطة أمان.',
      alert: 'الحرارة مرتفعة والزحام أمامك عالٍ. نوصي بالاستراحة الآن لمدة سبع دقائق.',
    },
  },

  en: {
    appName: 'Zil Rahma',
    badge: 'Interactive Prototype',
    subtitle: 'A smart preventive system for predicting heat stress and guiding pilgrims to safe points',
    currentStatus: 'Current status',
    riskIndicator: 'Risk indicator',
    preventiveAlert: 'Preventive alert',
    home: 'Home',
    nearestShade: 'Nearest Shade',
    healthAlert: 'Health Alert',
    seniorMode: 'Seniors',
    volunteer: 'Volunteer',
    map: 'Map',
    alert: 'Alert',
    homeTitle: 'Home Screen',
    homeSubtitle: 'Change heat and crowd factors to see the risk indicator update automatically.',
    smartRisk: 'Smart Risk Indicator',
    smartRiskNote: 'Based on heat, humidity, crowd density, and walking time.',
    safe: 'Safe',
    moderate: 'Moderate',
    danger: 'Danger',
    lowCrowd: 'Low crowd',
    watch: 'Watch',
    heatCrowd: 'Heat & crowd',
    temperature: 'Temperature',
    humidity: 'Humidity',
    crowdDensity: 'Crowd Density',
    walkingTime: 'Walking Time',
    needHelp: 'I Need Help',
    language: 'Language',
    healthReminder: 'Health Reminder',
    drinkWater: 'Drink water regularly',
    drinkWaterNote: 'A preventive reminder to stay active and safe while moving.',
    smartSuggestion: 'Smart Suggestion',
    openSenior: 'Open Senior Mode',
    outputs: 'Prototype Outputs',
    output1: 'Early alert based on risk level.',
    output2: 'Guidance to the nearest safe point.',
    output3: 'Voice support for seniors.',
    output4: 'Forwarding reports to volunteers.',
    output5: 'Escalating health cases to the on-duty medical team.',
    mapTitle: 'Nearest Safe Point Map',
    mapSubtitle: 'A demo map showing nearby shade points and crowd levels.',
    masjid: 'Makkah Grand Mosque',
    available: 'Available',
    approximateWait: 'Estimated waiting time',
    playVoice: 'Play Voice Guidance',
    startNavigation: 'Start Navigation',
    nearbyPoints: 'Nearby Points',
    alertTitle: 'Health Alert',
    alertSubtitle: 'An early preventive message that helps pilgrims make a safe decision.',
    heatWarning: 'High temperature and heavy crowd ahead',
    restSeven: 'We recommend resting now for 7 minutes',
    currentRisk: 'Current Risk Indicator',
    goToShade: 'Go to Nearest Shade',
    requestHelp: 'Request Help',
    seniorTitle: 'Senior Mode',
    seniorSubtitle: 'A very simple interface with large buttons and clear voice guidance.',
    helpMe: 'Help Me',
    autoVoice: 'Automatic Voice Guidance',
    volunteerTitle: 'Volunteer Dashboard',
    volunteerSubtitle: 'Track reports and high-risk points for quick decisions.',
    urgentReports: 'Urgent Reports',
    newReportsNote: 'new reports',
    dangerousPoints: 'Risk Points',
    needFollow: 'need follow-up',
    volunteersAvailable: 'Volunteers',
    availableNow: 'available now',
    incomingHelpReports: 'Incoming Help Reports',
    noReports: 'No help reports now',
    noReportsNote: 'When “I Need Help” is pressed, the report appears here immediately.',
    newReport: 'New Report',
    closedReport: 'Report Handled',
    time: 'Time',
    priority: 'Priority',
    closeReport: 'Mark as handled',
    highRiskPoints: 'Highest Risk Points',
    immediateRecommendation: 'Immediate Recommendation',
    helpNeedsAction: 'A new help report needs intervention',
    highCrowdPoint4: 'High crowd at Point 4',
    recommendHelp: 'Send the nearest volunteer or escalate to the medical team if needed.',
    recommendCrowd: 'Send a volunteer to guide pilgrims to a less crowded alternative point.',
    dispatchVolunteer: 'Send Volunteer',
    transferHealth: 'Transfer to Medical Team',
    volunteerDispatchedTitle: 'Nearest volunteer has been dispatched',
    volunteerName: 'Volunteer name',
    location: 'Location',
    approximateDistance: 'Approximate distance',
    expectedArrival: 'Expected arrival time',
    healthTransferredTitle: 'Report transferred to the on-duty medical team',
    caseNumber: 'Case number',
    team: 'Team',
    quickActions: 'Quick Actions',
    closeAction: 'Close Report',
    sendPilgrimAlert: 'Send Pilgrim Alert',
    operationIndex: 'Operation Index',
    responseAvg: 'Average response time: 3 minutes.',
    nearestVolunteer: 'Nearest volunteer: 120 meters.',
    nearestHealthTeam: 'Nearest medical team: 5 minutes.',
    systemStatus: 'System status: running efficiently.',
    footerTitle: 'Zil Rahma — Interactive Prototype',
    footerNote: 'This prototype is for presentation and research purposes and is not a substitute for medical guidance or official teams.',
    meter: 'm',
    meters: 'meters',
    minutes: 'minutes',
    point: 'Shade Point',
    pointOnly: 'Point',
    reportNear: 'Help request near',
    distanceApprox: 'approximate distance',
    crowd: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    },
    priorityText: {
      high: 'High',
      medium: 'Medium',
    },
    risk: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      veryHigh: 'Very High',
      safeTitle: 'Safe',
      watchTitle: 'Pay Attention',
      moderateTitle: 'Moderate Risk',
      stopTitle: 'Stop Now',
      safeAdvice: 'Continue calmly and drink water.',
      watchAdvice: 'Slow down and monitor your condition.',
      moderateAdvice: 'We recommend going to the nearest shade point.',
      stopAdvice: 'Request help or go to the nearest safe point.',
      safeAlert: 'You may continue while staying hydrated.',
      watchAlert: 'Look for nearby shade if you feel tired.',
      moderateAlert: 'Heat and crowd are high. Rest is recommended now.',
      stopAlert: 'Risk is very high. Stop and request help immediately.',
    },
    statusMessages: {
      ready: 'Welcome to Zil Rahma',
      speechUnsupported: 'Voice guidance is not supported in this browser',
      speechOn: 'Voice guidance started',
      helpSent: 'Help request sent to the volunteer dashboard',
      volunteerSent: 'Volunteer Ahmed has been sent to the report location',
      noVolunteerReport: 'No new report needs a volunteer',
      healthTransferred: 'Report transferred to the on-duty medical team',
      noHealthReport: 'No new report needs medical transfer',
      reportClosed: 'Report handled successfully',
      safeScenario: 'Safe scenario activated',
      mediumScenario: 'Medium scenario activated',
      highScenario: 'High-risk scenario activated',
    },
    speech: {
      helpSent: 'Help request has been sent. Stay where you are and a volunteer will be guided to you.',
      nearestShade: 'You will now be guided to the nearest shade point.',
      seniorGuide: 'Welcome. Press Help Me to request help, or press Nearest Shade to go to a safe point.',
      alert: 'Temperature is high and the crowd ahead is heavy. We recommend resting now for seven minutes.',
    },
  },

  ur: {
    appName: 'ظل رحمة',
    badge: 'تفاعلی نمونہ',
    subtitle: 'گرمی کے دباؤ کی پیش گوئی اور حجاج کو محفوظ مقامات تک رہنمائی کرنے والا ذہین نظام',
    currentStatus: 'موجودہ حالت',
    riskIndicator: 'خطرے کا اشارہ',
    preventiveAlert: 'احتیاطی تنبیہ',
    home: 'مرکزی صفحہ',
    nearestShade: 'قریب ترین سایہ',
    healthAlert: 'صحت کی تنبیہ',
    seniorMode: 'بزرگ افراد',
    volunteer: 'رضاکار',
    map: 'نقشہ',
    alert: 'تنبیہ',
    homeTitle: 'مرکزی صفحہ',
    homeSubtitle: 'حرارت اور رش کے عوامل بدلیں اور خطرے کا اشارہ دیکھیں۔',
    smartRisk: 'ذہین خطرے کا اشارہ',
    smartRiskNote: 'حرارت، نمی، رش اور چلنے کے وقت پر مبنی۔',
    safe: 'محفوظ',
    moderate: 'درمیانہ',
    danger: 'خطرہ',
    lowCrowd: 'کم رش',
    watch: 'توجہ دیں',
    heatCrowd: 'حرارت اور رش',
    temperature: 'درجہ حرارت',
    humidity: 'نمی',
    crowdDensity: 'رش کی کثافت',
    walkingTime: 'چلنے کا وقت',
    needHelp: 'مدد چاہیے',
    language: 'زبان',
    healthReminder: 'صحت یاد دہانی',
    drinkWater: 'باقاعدگی سے پانی پیئیں',
    drinkWaterNote: 'حرکت کے دوران حفاظت اور توانائی کے لیے احتیاطی یاد دہانی۔',
    smartSuggestion: 'ذہین تجویز',
    openSenior: 'بزرگ موڈ کھولیں',
    outputs: 'نمونے کے نتائج',
    output1: 'خطرے کی سطح کے مطابق ابتدائی تنبیہ۔',
    output2: 'قریب ترین محفوظ مقام تک رہنمائی۔',
    output3: 'بزرگوں کے لیے صوتی مدد۔',
    output4: 'بلاغ رضاکار تک پہنچانا۔',
    output5: 'صحت کی حالت کو طبی ٹیم تک منتقل کرنا۔',
    mapTitle: 'قریب ترین محفوظ مقام کا نقشہ',
    mapSubtitle: 'قریبی سایہ مقامات اور رش کی سطح دکھانے والا تجرباتی نقشہ۔',
    masjid: 'مسجد الحرام',
    available: 'دستیاب',
    approximateWait: 'تقریبی انتظار',
    playVoice: 'صوتی رہنمائی چلائیں',
    startNavigation: 'رہنمائی شروع کریں',
    nearbyPoints: 'قریبی مقامات',
    alertTitle: 'صحت کی تنبیہ',
    alertSubtitle: 'حاجی کو محفوظ فیصلہ کرنے میں مدد دینے والی ابتدائی تنبیہ۔',
    heatWarning: 'درجہ حرارت زیادہ ہے اور آگے رش زیادہ ہے',
    restSeven: 'ہم ابھی ۷ منٹ آرام کا مشورہ دیتے ہیں',
    currentRisk: 'موجودہ خطرے کا اشارہ',
    goToShade: 'قریب ترین سایہ پر جائیں',
    requestHelp: 'مدد طلب کریں',
    seniorTitle: 'بزرگ موڈ',
    seniorSubtitle: 'بڑے بٹن اور واضح صوتی رہنمائی کے ساتھ آسان انٹرفیس۔',
    helpMe: 'میری مدد کریں',
    autoVoice: 'خودکار صوتی رہنمائی',
    volunteerTitle: 'رضاکار ڈیش بورڈ',
    volunteerSubtitle: 'فوری فیصلے کے لیے بلاغات اور خطرناک مقامات کی نگرانی۔',
    urgentReports: 'فوری بلاغات',
    newReportsNote: 'نئے بلاغات',
    dangerousPoints: 'خطرناک مقامات',
    needFollow: 'پیروی درکار',
    volunteersAvailable: 'رضاکار',
    availableNow: 'اب دستیاب',
    incomingHelpReports: 'موصولہ مدد بلاغات',
    noReports: 'فی الحال کوئی مدد بلاغ نہیں',
    noReportsNote: 'مدد چاہیے دبانے پر بلاغ فوراً یہاں ظاہر ہوگا۔',
    newReport: 'نیا بلاغ',
    closedReport: 'بلاغ نمٹا دیا گیا',
    time: 'وقت',
    priority: 'ترجیح',
    closeReport: 'نمٹا دیا گیا',
    highRiskPoints: 'سب سے خطرناک مقامات',
    immediateRecommendation: 'فوری سفارش',
    helpNeedsAction: 'نیا مدد بلاغ فوری مداخلت چاہتا ہے',
    highCrowdPoint4: 'نقطہ ۴ پر زیادہ رش ہے',
    recommendHelp: 'قریب ترین رضاکار بھیجیں یا ضرورت پر طبی ٹیم کو منتقل کریں۔',
    recommendCrowd: 'حجاج کو کم رش والے مقام کی طرف رہنمائی کے لیے رضاکار بھیجیں۔',
    dispatchVolunteer: 'رضاکار بھیجیں',
    transferHealth: 'طبی ٹیم کو منتقل کریں',
    volunteerDispatchedTitle: 'قریب ترین رضاکار بلاغ کے مقام پر بھیج دیا گیا',
    volunteerName: 'رضاکار کا نام',
    location: 'مقام',
    approximateDistance: 'تقریبی فاصلہ',
    expectedArrival: 'متوقع آمد کا وقت',
    healthTransferredTitle: 'بلاغ ڈیوٹی طبی ٹیم کو منتقل کر دیا گیا',
    caseNumber: 'کیس نمبر',
    team: 'ٹیم',
    quickActions: 'فوری اقدامات',
    closeAction: 'بلاغ بند کریں',
    sendPilgrimAlert: 'حجاج کو تنبیہ بھیجیں',
    operationIndex: 'آپریشن انڈیکس',
    responseAvg: 'اوسط ردعمل وقت: ۳ منٹ۔',
    nearestVolunteer: 'قریب ترین رضاکار: ۱۲۰ میٹر۔',
    nearestHealthTeam: 'قریب ترین طبی ٹیم: ۵ منٹ۔',
    systemStatus: 'نظام کی حالت: مؤثر طریقے سے کام کر رہا ہے۔',
    footerTitle: 'ظل رحمة — تفاعلی نمونہ',
    footerNote: 'یہ نمونہ پیشکش اور تحقیق کے لیے ہے، طبی ہدایات یا سرکاری ٹیموں کا بدل نہیں۔',
    meter: 'م',
    meters: 'میٹر',
    minutes: 'منٹ',
    point: 'سایہ نقطہ',
    pointOnly: 'نقطہ',
    reportNear: 'مدد کی درخواست قریب',
    distanceApprox: 'تقریبی فاصلہ',
    crowd: {
      low: 'کم',
      medium: 'درمیانہ',
      high: 'زیادہ',
    },
    priorityText: {
      high: 'زیادہ',
      medium: 'درمیانہ',
    },
    risk: {
      low: 'کم',
      medium: 'درمیانہ',
      high: 'زیادہ',
      veryHigh: 'بہت زیادہ',
      safeTitle: 'محفوظ',
      watchTitle: 'توجہ دیں',
      moderateTitle: 'درمیانہ خطرہ',
      stopTitle: 'ابھی رکیں',
      safeAdvice: 'آرام سے جاری رکھیں اور پانی پیئیں۔',
      watchAdvice: 'رفتار کم کریں اور اپنی حالت دیکھیں۔',
      moderateAdvice: 'قریب ترین سایہ مقام کی طرف جائیں۔',
      stopAdvice: 'مدد طلب کریں یا محفوظ مقام پر جائیں۔',
      safeAlert: 'پانی کا خیال رکھتے ہوئے جاری رکھ سکتے ہیں۔',
      watchAlert: 'تھکن محسوس ہو تو قریب سایہ تلاش کریں۔',
      moderateAlert: 'حرارت اور رش زیادہ ہیں، ابھی آرام بہتر ہے۔',
      stopAlert: 'خطرہ بہت زیادہ ہے، رکیں اور فوراً مدد طلب کریں۔',
    },
    statusMessages: {
      ready: 'ظل رحمة میں خوش آمدید',
      speechUnsupported: 'یہ براؤزر صوتی رہنمائی کو سپورٹ نہیں کرتا',
      speechOn: 'صوتی رہنمائی شروع ہو گئی',
      helpSent: 'مدد کی درخواست رضاکار ڈیش بورڈ کو بھیج دی گئی',
      volunteerSent: 'رضاکار احمد کو بلاغ کے مقام پر بھیج دیا گیا',
      noVolunteerReport: 'کوئی نیا بلاغ رضاکار کا محتاج نہیں',
      healthTransferred: 'بلاغ ڈیوٹی طبی ٹیم کو منتقل کر دیا گیا',
      noHealthReport: 'کوئی نیا بلاغ طبی منتقلی کا محتاج نہیں',
      reportClosed: 'بلاغ کامیابی سے نمٹا دیا گیا',
      safeScenario: 'محفوظ منظرنامہ فعال ہوا',
      mediumScenario: 'درمیانہ منظرنامہ فعال ہوا',
      highScenario: 'زیادہ خطرہ منظرنامہ فعال ہوا',
    },
    speech: {
      helpSent: 'مدد کی درخواست بھیج دی گئی ہے۔ اپنی جگہ رہیں، رضاکار آپ تک پہنچے گا۔',
      nearestShade: 'اب آپ کو قریب ترین سایہ مقام تک رہنمائی کی جائے گی۔',
      seniorGuide: 'خوش آمدید۔ مدد کے لیے میری مدد کریں دبائیں، یا محفوظ مقام کے لیے قریب ترین سایہ دبائیں۔',
      alert: 'درجہ حرارت زیادہ ہے اور آگے رش زیادہ ہے۔ ہم سات منٹ آرام کا مشورہ دیتے ہیں۔',
    },
  },

  id: {
    appName: 'Zil Rahma',
    badge: 'Prototipe Interaktif',
    subtitle: 'Sistem pencegahan cerdas untuk memprediksi stres panas dan memandu jemaah ke titik aman',
    currentStatus: 'Status saat ini',
    riskIndicator: 'Indikator risiko',
    preventiveAlert: 'Peringatan preventif',
    home: 'Beranda',
    nearestShade: 'Naungan Terdekat',
    healthAlert: 'Peringatan Kesehatan',
    seniorMode: 'Lansia',
    volunteer: 'Relawan',
    map: 'Peta',
    alert: 'Peringatan',
    homeTitle: 'Beranda',
    homeSubtitle: 'Ubah faktor panas dan kepadatan untuk melihat indikator risiko berubah otomatis.',
    smartRisk: 'Indikator Risiko Cerdas',
    smartRiskNote: 'Berdasarkan panas, kelembapan, kepadatan, dan durasi berjalan.',
    safe: 'Aman',
    moderate: 'Sedang',
    danger: 'Bahaya',
    lowCrowd: 'Kepadatan rendah',
    watch: 'Waspada',
    heatCrowd: 'Panas & padat',
    temperature: 'Suhu',
    humidity: 'Kelembapan',
    crowdDensity: 'Kepadatan',
    walkingTime: 'Durasi berjalan',
    needHelp: 'Butuh Bantuan',
    language: 'Bahasa',
    healthReminder: 'Pengingat Kesehatan',
    drinkWater: 'Minum air secara teratur',
    drinkWaterNote: 'Pengingat preventif untuk tetap aktif dan aman saat bergerak.',
    smartSuggestion: 'Saran Cerdas',
    openSenior: 'Buka Mode Lansia',
    outputs: 'Keluaran Prototipe',
    output1: 'Peringatan dini berdasarkan tingkat risiko.',
    output2: 'Panduan ke titik aman terdekat.',
    output3: 'Dukungan suara untuk lansia.',
    output4: 'Meneruskan laporan ke relawan.',
    output5: 'Mengalihkan kasus kesehatan ke tim medis jaga.',
    mapTitle: 'Peta Titik Aman Terdekat',
    mapSubtitle: 'Peta demo yang menampilkan titik naungan terdekat dan tingkat kepadatan.',
    masjid: 'Masjidil Haram',
    available: 'Tersedia',
    approximateWait: 'Estimasi tunggu',
    playVoice: 'Putar Panduan Suara',
    startNavigation: 'Mulai Navigasi',
    nearbyPoints: 'Titik Terdekat',
    alertTitle: 'Peringatan Kesehatan',
    alertSubtitle: 'Pesan preventif dini untuk membantu jemaah mengambil keputusan aman.',
    heatWarning: 'Suhu tinggi dan kepadatan tinggi di depan',
    restSeven: 'Kami sarankan beristirahat selama 7 menit',
    currentRisk: 'Indikator Risiko Saat Ini',
    goToShade: 'Pergi ke Naungan Terdekat',
    requestHelp: 'Minta Bantuan',
    seniorTitle: 'Mode Lansia',
    seniorSubtitle: 'Antarmuka sederhana dengan tombol besar dan panduan suara jelas.',
    helpMe: 'Tolong Saya',
    autoVoice: 'Panduan Suara Otomatis',
    volunteerTitle: 'Dasbor Relawan',
    volunteerSubtitle: 'Pantau laporan dan titik berisiko untuk keputusan cepat.',
    urgentReports: 'Laporan Mendesak',
    newReportsNote: 'laporan baru',
    dangerousPoints: 'Titik Risiko',
    needFollow: 'perlu ditindaklanjuti',
    volunteersAvailable: 'Relawan',
    availableNow: 'tersedia sekarang',
    incomingHelpReports: 'Laporan Bantuan Masuk',
    noReports: 'Belum ada laporan bantuan',
    noReportsNote: 'Saat tombol Butuh Bantuan ditekan, laporan akan muncul di sini.',
    newReport: 'Laporan Baru',
    closedReport: 'Laporan Ditangani',
    time: 'Waktu',
    priority: 'Prioritas',
    closeReport: 'Sudah ditangani',
    highRiskPoints: 'Titik Risiko Tertinggi',
    immediateRecommendation: 'Rekomendasi Langsung',
    helpNeedsAction: 'Ada laporan bantuan baru yang butuh tindakan',
    highCrowdPoint4: 'Kepadatan tinggi di Titik 4',
    recommendHelp: 'Kirim relawan terdekat atau alihkan ke tim medis jika perlu.',
    recommendCrowd: 'Kirim relawan untuk mengarahkan jemaah ke titik alternatif yang lebih sepi.',
    dispatchVolunteer: 'Kirim Relawan',
    transferHealth: 'Alihkan ke Tim Medis',
    volunteerDispatchedTitle: 'Relawan terdekat telah dikirim',
    volunteerName: 'Nama relawan',
    location: 'Lokasi',
    approximateDistance: 'Jarak perkiraan',
    expectedArrival: 'Perkiraan tiba',
    healthTransferredTitle: 'Laporan dialihkan ke tim medis jaga',
    caseNumber: 'Nomor kasus',
    team: 'Tim',
    quickActions: 'Tindakan Cepat',
    closeAction: 'Tutup Laporan',
    sendPilgrimAlert: 'Kirim Peringatan Jemaah',
    operationIndex: 'Indeks Operasi',
    responseAvg: 'Rata-rata respons: 3 menit.',
    nearestVolunteer: 'Relawan terdekat: 120 meter.',
    nearestHealthTeam: 'Tim medis terdekat: 5 menit.',
    systemStatus: 'Status sistem: berjalan baik.',
    footerTitle: 'Zil Rahma — Prototipe Interaktif',
    footerNote: 'Prototipe ini untuk presentasi dan riset, bukan pengganti arahan medis atau tim resmi.',
    meter: 'm',
    meters: 'meter',
    minutes: 'menit',
    point: 'Titik Naungan',
    pointOnly: 'Titik',
    reportNear: 'Permintaan bantuan dekat',
    distanceApprox: 'jarak perkiraan',
    crowd: {
      low: 'Rendah',
      medium: 'Sedang',
      high: 'Tinggi',
    },
    priorityText: {
      high: 'Tinggi',
      medium: 'Sedang',
    },
    risk: {
      low: 'Rendah',
      medium: 'Sedang',
      high: 'Tinggi',
      veryHigh: 'Sangat Tinggi',
      safeTitle: 'Aman',
      watchTitle: 'Waspada',
      moderateTitle: 'Risiko Sedang',
      stopTitle: 'Berhenti Sekarang',
      safeAdvice: 'Lanjutkan dengan tenang dan minum air.',
      watchAdvice: 'Perlambat langkah dan pantau kondisi Anda.',
      moderateAdvice: 'Kami sarankan menuju titik naungan terdekat.',
      stopAdvice: 'Minta bantuan atau menuju titik aman terdekat.',
      safeAlert: 'Anda dapat melanjutkan sambil menjaga hidrasi.',
      watchAlert: 'Cari naungan terdekat jika merasa lelah.',
      moderateAlert: 'Panas dan kepadatan tinggi. Istirahat disarankan sekarang.',
      stopAlert: 'Risiko sangat tinggi. Berhenti dan minta bantuan segera.',
    },
    statusMessages: {
      ready: 'Selamat datang di Zil Rahma',
      speechUnsupported: 'Panduan suara tidak didukung di browser ini',
      speechOn: 'Panduan suara dimulai',
      helpSent: 'Permintaan bantuan dikirim ke dasbor relawan',
      volunteerSent: 'Relawan Ahmed dikirim ke lokasi laporan',
      noVolunteerReport: 'Tidak ada laporan baru yang membutuhkan relawan',
      healthTransferred: 'Laporan dialihkan ke tim medis jaga',
      noHealthReport: 'Tidak ada laporan baru yang membutuhkan pengalihan medis',
      reportClosed: 'Laporan berhasil ditangani',
      safeScenario: 'Skenario aman diaktifkan',
      mediumScenario: 'Skenario sedang diaktifkan',
      highScenario: 'Skenario risiko tinggi diaktifkan',
    },
    speech: {
      helpSent: 'Permintaan bantuan telah dikirim. Tetap di tempat Anda, relawan akan diarahkan kepada Anda.',
      nearestShade: 'Anda akan dipandu ke titik naungan terdekat.',
      seniorGuide: 'Selamat datang. Tekan Tolong Saya untuk meminta bantuan, atau tekan Naungan Terdekat untuk menuju titik aman.',
      alert: 'Suhu tinggi dan kepadatan di depan tinggi. Kami menyarankan istirahat selama tujuh menit.',
    },
  },

  fr: {
    appName: 'Zil Rahma',
    badge: 'Prototype interactif',
    subtitle: 'Système préventif intelligent pour anticiper le stress thermique et guider les pèlerins vers les points sûrs',
    currentStatus: 'État actuel',
    riskIndicator: 'Indicateur de risque',
    preventiveAlert: 'Alerte préventive',
    home: 'Accueil',
    nearestShade: 'Ombre proche',
    healthAlert: 'Alerte santé',
    seniorMode: 'Seniors',
    volunteer: 'Bénévole',
    map: 'Carte',
    alert: 'Alerte',
    homeTitle: 'Écran d’accueil',
    homeSubtitle: 'Modifiez les facteurs de chaleur et de foule pour voir le risque évoluer.',
    smartRisk: 'Indicateur de risque intelligent',
    smartRiskNote: 'Basé sur la chaleur, l’humidité, la foule et le temps de marche.',
    safe: 'Sûr',
    moderate: 'Moyen',
    danger: 'Danger',
    lowCrowd: 'Faible foule',
    watch: 'Attention',
    heatCrowd: 'Chaleur & foule',
    temperature: 'Température',
    humidity: 'Humidité',
    crowdDensity: 'Densité de foule',
    walkingTime: 'Temps de marche',
    needHelp: 'J’ai besoin d’aide',
    language: 'Langue',
    healthReminder: 'Rappel santé',
    drinkWater: 'Buvez de l’eau régulièrement',
    drinkWaterNote: 'Rappel préventif pour rester actif et en sécurité pendant le déplacement.',
    smartSuggestion: 'Suggestion intelligente',
    openSenior: 'Ouvrir le mode seniors',
    outputs: 'Sorties du prototype',
    output1: 'Alerte précoce selon le niveau de risque.',
    output2: 'Guidage vers le point sûr le plus proche.',
    output3: 'Assistance vocale pour les seniors.',
    output4: 'Transmission des rapports aux bénévoles.',
    output5: 'Transfert des cas de santé à l’équipe médicale.',
    mapTitle: 'Carte du point sûr le plus proche',
    mapSubtitle: 'Carte de démonstration montrant les points d’ombre et le niveau de foule.',
    masjid: 'Grande Mosquée de La Mecque',
    available: 'Disponible',
    approximateWait: 'Temps d’attente estimé',
    playVoice: 'Lire le guidage vocal',
    startNavigation: 'Démarrer le guidage',
    nearbyPoints: 'Points proches',
    alertTitle: 'Alerte santé',
    alertSubtitle: 'Message préventif précoce pour aider le pèlerin à prendre une décision sûre.',
    heatWarning: 'Température élevée et foule dense devant vous',
    restSeven: 'Nous recommandons de vous reposer pendant 7 minutes',
    currentRisk: 'Indicateur de risque actuel',
    goToShade: 'Aller à l’ombre proche',
    requestHelp: 'Demander de l’aide',
    seniorTitle: 'Mode seniors',
    seniorSubtitle: 'Interface très simple avec grands boutons et guidage vocal clair.',
    helpMe: 'Aidez-moi',
    autoVoice: 'Guidage vocal automatique',
    volunteerTitle: 'Tableau de bord bénévole',
    volunteerSubtitle: 'Suivi des rapports et des points à risque pour décider rapidement.',
    urgentReports: 'Rapports urgents',
    newReportsNote: 'nouveaux rapports',
    dangerousPoints: 'Points à risque',
    needFollow: 'à suivre',
    volunteersAvailable: 'Bénévoles',
    availableNow: 'disponibles maintenant',
    incomingHelpReports: 'Demandes d’aide reçues',
    noReports: 'Aucune demande d’aide actuellement',
    noReportsNote: 'Lorsque “J’ai besoin d’aide” est pressé, le rapport apparaît ici.',
    newReport: 'Nouveau rapport',
    closedReport: 'Rapport traité',
    time: 'Heure',
    priority: 'Priorité',
    closeReport: 'Marquer comme traité',
    highRiskPoints: 'Points les plus à risque',
    immediateRecommendation: 'Recommandation immédiate',
    helpNeedsAction: 'Une nouvelle demande d’aide nécessite une intervention',
    highCrowdPoint4: 'Forte foule au point 4',
    recommendHelp: 'Envoyez le bénévole le plus proche ou transférez à l’équipe médicale si besoin.',
    recommendCrowd: 'Envoyez un bénévole pour orienter les pèlerins vers un point moins dense.',
    dispatchVolunteer: 'Envoyer un bénévole',
    transferHealth: 'Transférer à l’équipe médicale',
    volunteerDispatchedTitle: 'Le bénévole le plus proche a été envoyé',
    volunteerName: 'Nom du bénévole',
    location: 'Lieu',
    approximateDistance: 'Distance approximative',
    expectedArrival: 'Arrivée estimée',
    healthTransferredTitle: 'Rapport transféré à l’équipe médicale de garde',
    caseNumber: 'Numéro du cas',
    team: 'Équipe',
    quickActions: 'Actions rapides',
    closeAction: 'Clôturer le rapport',
    sendPilgrimAlert: 'Envoyer une alerte aux pèlerins',
    operationIndex: 'Indice opérationnel',
    responseAvg: 'Temps moyen de réponse : 3 minutes.',
    nearestVolunteer: 'Bénévole le plus proche : 120 mètres.',
    nearestHealthTeam: 'Équipe médicale la plus proche : 5 minutes.',
    systemStatus: 'État du système : fonctionnement efficace.',
    footerTitle: 'Zil Rahma — Prototype interactif',
    footerNote: 'Ce prototype est destiné à la présentation et à la recherche. Il ne remplace pas les conseils médicaux ni les équipes officielles.',
    meter: 'm',
    meters: 'mètres',
    minutes: 'minutes',
    point: 'Point d’ombre',
    pointOnly: 'Point',
    reportNear: 'Demande d’aide près de',
    distanceApprox: 'distance approximative',
    crowd: {
      low: 'Faible',
      medium: 'Moyenne',
      high: 'Élevée',
    },
    priorityText: {
      high: 'Élevée',
      medium: 'Moyenne',
    },
    risk: {
      low: 'Faible',
      medium: 'Moyen',
      high: 'Élevé',
      veryHigh: 'Très élevé',
      safeTitle: 'Sûr',
      watchTitle: 'Attention',
      moderateTitle: 'Risque moyen',
      stopTitle: 'Arrêtez maintenant',
      safeAdvice: 'Continuez calmement et buvez de l’eau.',
      watchAdvice: 'Ralentissez et surveillez votre état.',
      moderateAdvice: 'Nous recommandons d’aller au point d’ombre le plus proche.',
      stopAdvice: 'Demandez de l’aide ou allez au point sûr le plus proche.',
      safeAlert: 'Vous pouvez continuer en restant hydraté.',
      watchAlert: 'Cherchez une ombre proche si vous vous sentez fatigué.',
      moderateAlert: 'La chaleur et la foule sont élevées. Repos recommandé maintenant.',
      stopAlert: 'Risque très élevé. Arrêtez-vous et demandez de l’aide immédiatement.',
    },
    statusMessages: {
      ready: 'Bienvenue dans Zil Rahma',
      speechUnsupported: 'Le guidage vocal n’est pas pris en charge par ce navigateur',
      speechOn: 'Guidage vocal lancé',
      helpSent: 'Demande d’aide envoyée au tableau de bord bénévole',
      volunteerSent: 'Le bénévole Ahmed a été envoyé au lieu du rapport',
      noVolunteerReport: 'Aucun nouveau rapport ne nécessite de bénévole',
      healthTransferred: 'Rapport transféré à l’équipe médicale de garde',
      noHealthReport: 'Aucun nouveau rapport ne nécessite de transfert médical',
      reportClosed: 'Rapport traité avec succès',
      safeScenario: 'Scénario sûr activé',
      mediumScenario: 'Scénario moyen activé',
      highScenario: 'Scénario à haut risque activé',
    },
    speech: {
      helpSent: 'La demande d’aide a été envoyée. Restez où vous êtes, un bénévole sera guidé vers vous.',
      nearestShade: 'Vous allez être guidé vers le point d’ombre le plus proche.',
      seniorGuide: 'Bienvenue. Appuyez sur Aidez-moi pour demander de l’aide ou sur Ombre proche pour aller vers un point sûr.',
      alert: 'La température est élevée et la foule devant vous est dense. Nous recommandons de vous reposer pendant sept minutes.',
    },
  },

  tr: {
    appName: 'Zil Rahma',
    badge: 'Etkileşimli Prototip',
    subtitle: 'Isı stresi riskini tahmin eden ve hacıları güvenli noktalara yönlendiren akıllı sistem',
    currentStatus: 'Mevcut durum',
    riskIndicator: 'Risk göstergesi',
    preventiveAlert: 'Önleyici uyarı',
    home: 'Ana sayfa',
    nearestShade: 'En Yakın Gölge',
    healthAlert: 'Sağlık Uyarısı',
    seniorMode: 'Yaşlılar',
    volunteer: 'Gönüllü',
    map: 'Harita',
    alert: 'Uyarı',
    homeTitle: 'Ana Sayfa',
    homeSubtitle: 'Risk göstergesinin otomatik değişimini görmek için sıcaklık ve kalabalık değerlerini değiştirin.',
    smartRisk: 'Akıllı Risk Göstergesi',
    smartRiskNote: 'Sıcaklık, nem, kalabalık ve yürüme süresine göre hesaplanır.',
    safe: 'Güvenli',
    moderate: 'Orta',
    danger: 'Tehlike',
    lowCrowd: 'Düşük kalabalık',
    watch: 'Dikkat',
    heatCrowd: 'Sıcaklık ve kalabalık',
    temperature: 'Sıcaklık',
    humidity: 'Nem',
    crowdDensity: 'Kalabalık Yoğunluğu',
    walkingTime: 'Yürüme Süresi',
    needHelp: 'Yardıma İhtiyacım Var',
    language: 'Dil',
    healthReminder: 'Sağlık Hatırlatması',
    drinkWater: 'Düzenli su için',
    drinkWaterNote: 'Hareket sırasında aktif ve güvende kalmak için önleyici hatırlatma.',
    smartSuggestion: 'Akıllı Öneri',
    openSenior: 'Yaşlı Modunu Aç',
    outputs: 'Prototip Çıktıları',
    output1: 'Risk seviyesine göre erken uyarı.',
    output2: 'En yakın güvenli noktaya yönlendirme.',
    output3: 'Yaşlılar için sesli destek.',
    output4: 'Raporları gönüllülere iletme.',
    output5: 'Sağlık durumlarını nöbetçi sağlık ekibine aktarma.',
    mapTitle: 'En Yakın Güvenli Nokta Haritası',
    mapSubtitle: 'Yakındaki gölge noktalarını ve kalabalık seviyesini gösteren demo harita.',
    masjid: 'Mescid-i Haram',
    available: 'Uygun',
    approximateWait: 'Tahmini bekleme',
    playVoice: 'Sesli Yönlendirmeyi Başlat',
    startNavigation: 'Yönlendirmeyi Başlat',
    nearbyPoints: 'Yakındaki Noktalar',
    alertTitle: 'Sağlık Uyarısı',
    alertSubtitle: 'Hacının güvenli karar almasına yardımcı olan erken önleyici mesaj.',
    heatWarning: 'Sıcaklık yüksek ve ileride kalabalık yoğun',
    restSeven: 'Şimdi 7 dakika dinlenmenizi öneriyoruz',
    currentRisk: 'Mevcut Risk Göstergesi',
    goToShade: 'En Yakın Gölgeye Git',
    requestHelp: 'Yardım İste',
    seniorTitle: 'Yaşlı Modu',
    seniorSubtitle: 'Büyük düğmeler ve net sesli rehberlik içeren sade arayüz.',
    helpMe: 'Bana Yardım Et',
    autoVoice: 'Otomatik Sesli Rehberlik',
    volunteerTitle: 'Gönüllü Paneli',
    volunteerSubtitle: 'Hızlı karar için raporları ve riskli noktaları takip edin.',
    urgentReports: 'Acil Raporlar',
    newReportsNote: 'yeni rapor',
    dangerousPoints: 'Riskli Noktalar',
    needFollow: 'takip gerekli',
    volunteersAvailable: 'Gönüllüler',
    availableNow: 'şu an uygun',
    incomingHelpReports: 'Gelen Yardım Raporları',
    noReports: 'Şu anda yardım raporu yok',
    noReportsNote: 'Yardıma İhtiyacım Var düğmesine basılınca rapor burada görünür.',
    newReport: 'Yeni Rapor',
    closedReport: 'Rapor Tamamlandı',
    time: 'Saat',
    priority: 'Öncelik',
    closeReport: 'Tamamlandı',
    highRiskPoints: 'En Riskli Noktalar',
    immediateRecommendation: 'Anlık Öneri',
    helpNeedsAction: 'Yeni bir yardım raporu müdahale istiyor',
    highCrowdPoint4: '4. noktada yoğun kalabalık var',
    recommendHelp: 'En yakın gönüllüyü gönderin veya gerekirse sağlık ekibine aktarın.',
    recommendCrowd: 'Hacıları daha az kalabalık bir noktaya yönlendirmek için gönüllü gönderin.',
    dispatchVolunteer: 'Gönüllü Gönder',
    transferHealth: 'Sağlık Ekibine Aktar',
    volunteerDispatchedTitle: 'En yakın gönüllü rapor noktasına gönderildi',
    volunteerName: 'Gönüllü adı',
    location: 'Konum',
    approximateDistance: 'Yaklaşık mesafe',
    expectedArrival: 'Tahmini varış',
    healthTransferredTitle: 'Rapor nöbetçi sağlık ekibine aktarıldı',
    caseNumber: 'Vaka numarası',
    team: 'Ekip',
    quickActions: 'Hızlı İşlemler',
    closeAction: 'Raporu Kapat',
    sendPilgrimAlert: 'Hacılara Uyarı Gönder',
    operationIndex: 'Operasyon Göstergesi',
    responseAvg: 'Ortalama yanıt süresi: 3 dakika.',
    nearestVolunteer: 'En yakın gönüllü: 120 metre.',
    nearestHealthTeam: 'En yakın sağlık ekibi: 5 dakika.',
    systemStatus: 'Sistem durumu: verimli çalışıyor.',
    footerTitle: 'Zil Rahma — Etkileşimli Prototip',
    footerNote: 'Bu prototip sunum ve araştırma amaçlıdır; tıbbi yönlendirme veya resmi ekiplerin yerine geçmez.',
    meter: 'm',
    meters: 'metre',
    minutes: 'dakika',
    point: 'Gölge Noktası',
    pointOnly: 'Nokta',
    reportNear: 'Yardım talebi yakınında',
    distanceApprox: 'yaklaşık mesafe',
    crowd: {
      low: 'Düşük',
      medium: 'Orta',
      high: 'Yüksek',
    },
    priorityText: {
      high: 'Yüksek',
      medium: 'Orta',
    },
    risk: {
      low: 'Düşük',
      medium: 'Orta',
      high: 'Yüksek',
      veryHigh: 'Çok yüksek',
      safeTitle: 'Güvenli',
      watchTitle: 'Dikkat',
      moderateTitle: 'Orta Risk',
      stopTitle: 'Şimdi Dur',
      safeAdvice: 'Sakin devam edin ve su için.',
      watchAdvice: 'Yavaşlayın ve durumunuzu takip edin.',
      moderateAdvice: 'En yakın gölge noktasına gitmenizi öneririz.',
      stopAdvice: 'Yardım isteyin veya en yakın güvenli noktaya gidin.',
      safeAlert: 'Su içmeye dikkat ederek devam edebilirsiniz.',
      watchAlert: 'Yorgun hissederseniz yakındaki gölgeyi arayın.',
      moderateAlert: 'Sıcaklık ve kalabalık yüksek. Şimdi dinlenmeniz önerilir.',
      stopAlert: 'Risk çok yüksek. Durun ve hemen yardım isteyin.',
    },
    statusMessages: {
      ready: 'Zil Rahma’ya hoş geldiniz',
      speechUnsupported: 'Bu tarayıcı sesli rehberliği desteklemiyor',
      speechOn: 'Sesli rehberlik başlatıldı',
      helpSent: 'Yardım talebi gönüllü paneline gönderildi',
      volunteerSent: 'Gönüllü Ahmed rapor konumuna gönderildi',
      noVolunteerReport: 'Gönüllü gerektiren yeni rapor yok',
      healthTransferred: 'Rapor nöbetçi sağlık ekibine aktarıldı',
      noHealthReport: 'Sağlık aktarımı gerektiren yeni rapor yok',
      reportClosed: 'Rapor başarıyla tamamlandı',
      safeScenario: 'Güvenli senaryo etkinleştirildi',
      mediumScenario: 'Orta senaryo etkinleştirildi',
      highScenario: 'Yüksek risk senaryosu etkinleştirildi',
    },
    speech: {
      helpSent: 'Yardım talebi gönderildi. Bulunduğunuz yerde kalın, bir gönüllü size yönlendirilecek.',
      nearestShade: 'Şimdi en yakın gölge noktasına yönlendirileceksiniz.',
      seniorGuide: 'Hoş geldiniz. Yardım istemek için Bana Yardım Et düğmesine, güvenli noktaya gitmek için En Yakın Gölge düğmesine basın.',
      alert: 'Sıcaklık yüksek ve ileride kalabalık yoğun. Yedi dakika dinlenmenizi öneriyoruz.',
    },
  },
} as const;

type Texts = (typeof TEXT)[Language];

const safePoints: SafePoint[] = [
  {
    id: 1,
    distance: 70,
    crowd: 'low',
    status: 'available',
    wait: 2,
    top: '18%',
    left: '52%',
  },
  {
    id: 2,
    distance: 120,
    crowd: 'medium',
    status: 'available',
    wait: 4,
    top: '47%',
    left: '70%',
  },
  {
    id: 3,
    distance: 180,
    crowd: 'low',
    status: 'available',
    wait: 3,
    top: '73%',
    left: '38%',
  },
];

const volunteerReports = [
  {
    pointId: 4,
    levelKey: 'veryHigh',
    noteKey: 'heat',
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
  {
    pointId: 8,
    levelKey: 'high',
    noteKey: 'guide',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  {
    pointId: 11,
    levelKey: 'high',
    noteKey: 'support',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
] as const;

function getLanguageConfig(language: Language) {
  return LANGUAGE_OPTIONS.find((item) => item.code === language) ?? LANGUAGE_OPTIONS[0];
}

function formatNumber(input: string | number, language: Language) {
  if (language === 'ar' || language === 'ur') {
    return String(input).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
  }

  return String(input);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function pointName(pointId: number, t: Texts, language: Language) {
  return `${t.point} ${formatNumber(pointId, language)}`;
}

function dangerPointName(pointId: number, t: Texts, language: Language) {
  return `${t.pointOnly} ${formatNumber(pointId, language)}`;
}

function getReportNote(
  t: Texts,
  language: Language,
  pointId: number,
  distance: number
) {
  return `${t.reportNear} ${pointName(pointId, t, language)}، ${t.distanceApprox} ${formatNumber(
    distance,
    language
  )} ${t.meter}`;
}

function getRiskData(risk: number, t: Texts) {
  if (risk < 35) {
    return {
      label: t.risk.low,
      title: t.risk.safeTitle,
      advice: t.risk.safeAdvice,
      gradient: 'from-emerald-400 to-green-600',
      badge: 'bg-emerald-50 text-emerald-700',
      alert: t.risk.safeAlert,
    };
  }

  if (risk < 60) {
    return {
      label: t.risk.medium,
      title: t.risk.watchTitle,
      advice: t.risk.watchAdvice,
      gradient: 'from-yellow-400 to-amber-500',
      badge: 'bg-amber-50 text-amber-700',
      alert: t.risk.watchAlert,
    };
  }

  if (risk < 80) {
    return {
      label: t.risk.high,
      title: t.risk.moderateTitle,
      advice: t.risk.moderateAdvice,
      gradient: 'from-orange-400 to-orange-600',
      badge: 'bg-orange-50 text-orange-700',
      alert: t.risk.moderateAlert,
    };
  }

  return {
    label: t.risk.veryHigh,
    title: t.risk.stopTitle,
    advice: t.risk.stopAdvice,
    gradient: 'from-red-500 to-red-700',
    badge: 'bg-red-50 text-red-700',
    alert: t.risk.stopAlert,
  };
}

function mapSpeechText(t: Texts, language: Language, point: SafePoint) {
  const name = pointName(point.id, t, language);
  const distance = `${formatNumber(point.distance, language)} ${t.meters}`;
  const crowd = t.crowd[point.crowd];

  if (language === 'ar') {
    return `توجه إلى ${name}. المسافة ${distance}. الازدحام ${crowd}.`;
  }

  if (language === 'ur') {
    return `${name} کی طرف جائیں۔ فاصلہ ${distance}۔ رش ${crowd}۔`;
  }

  if (language === 'id') {
    return `Pergi ke ${name}. Jarak ${distance}. Kepadatan ${crowd}.`;
  }

  if (language === 'fr') {
    return `Allez vers ${name}. Distance ${distance}. Foule ${crowd}.`;
  }

  if (language === 'tr') {
    return `${name} noktasına gidin. Mesafe ${distance}. Kalabalık ${crowd}.`;
  }

  return `Go to ${name}. Distance ${distance}. Crowd level ${crowd}.`;
}

export default function Home() {
  const [language, setLanguage] = useState<Language>('ar');
  const languageConfig = getLanguageConfig(language);
  const t = TEXT[language];

  const [screen, setScreen] = useState<Screen>('home');
  const [temperature, setTemperature] = useState(42);
  const [humidity, setHumidity] = useState(38);
  const [crowd, setCrowd] = useState(66);
  const [walking, setWalking] = useState(40);
  const [selectedPoint, setSelectedPoint] = useState<SafePoint>(safePoints[0]);
  const [statusKey, setStatusKey] = useState<keyof typeof TEXT.ar.statusMessages>('ready');
  const [helpReports, setHelpReports] = useState<HelpReport[]>([]);
  const [assignedVolunteer, setAssignedVolunteer] = useState<AssignedVolunteer | null>(null);
  const [healthTransfer, setHealthTransfer] = useState<HealthTransfer | null>(null);

  const risk = useMemo(() => {
    const value =
      10 +
      (temperature - 30) * 2.2 +
      humidity * 0.22 +
      crowd * 0.34 +
      walking * 0.28;

    return clamp(Math.round(value), 12, 95);
  }, [temperature, humidity, crowd, walking]);

  const riskData = useMemo(() => getRiskData(risk, t), [risk, t]);

  function speak(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatusKey('speechUnsupported');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languageConfig.voice;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
    setStatusKey('speechOn');
  }

  function requestHelp() {
    const time = new Date().toLocaleTimeString(languageConfig.locale, {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newReport: HelpReport = {
      id: Date.now(),
      pointId: selectedPoint.id,
      distance: selectedPoint.distance,
      time,
      priority: risk >= 60 ? 'high' : 'medium',
      status: 'new',
      note: getReportNote(t, language, selectedPoint.id, selectedPoint.distance),
    };

    setHelpReports((previousReports) => [newReport, ...previousReports]);
    setStatusKey('helpSent');
    setScreen('volunteer');
  }

  function dispatchVolunteer() {
    const activeReport = helpReports.find((report) => report.status === 'new');

    if (!activeReport) {
      setStatusKey('noVolunteerReport');
      return;
    }

    setAssignedVolunteer({
      reportId: activeReport.id,
      name: language === 'ar' ? 'المتطوع أحمد' : language === 'ur' ? 'رضاکار احمد' : 'Ahmed',
      distance: 120,
      eta: 3,
      pointId: activeReport.pointId,
    });

    setStatusKey('volunteerSent');
  }

  function transferToHealthTeam() {
    const activeReport = helpReports.find((report) => report.status === 'new');

    if (!activeReport) {
      setStatusKey('noHealthReport');
      return;
    }

    const caseNumber = `HC-${Math.floor(1000 + Math.random() * 9000)}`;

    setHealthTransfer({
      reportId: activeReport.id,
      caseNumber,
      teamName:
        language === 'ar'
          ? 'الفرقة الصحية المناوبة'
          : language === 'ur'
            ? 'ڈیوٹی طبی ٹیم'
            : language === 'id'
              ? 'Tim medis jaga'
              : language === 'fr'
                ? 'Équipe médicale de garde'
                : language === 'tr'
                  ? 'Nöbetçi sağlık ekibi'
                  : 'On-duty medical team',
      priority: activeReport.priority,
      eta: 5,
      pointId: activeReport.pointId,
      status: 'health-transferred',
    });

    setStatusKey('healthTransferred');
  }

  function closeReport(id: number) {
    setHelpReports((previousReports) =>
      previousReports.map((report) =>
        report.id === id ? { ...report, status: 'closed' } : report
      )
    );

    setAssignedVolunteer((currentVolunteer) =>
      currentVolunteer?.reportId === id ? null : currentVolunteer
    );

    setHealthTransfer((currentTransfer) =>
      currentTransfer?.reportId === id ? null : currentTransfer
    );

    setStatusKey('reportClosed');
  }

  function setScenario(type: 'safe' | 'medium' | 'high') {
    if (type === 'safe') {
      setTemperature(35);
      setHumidity(28);
      setCrowd(25);
      setWalking(15);
      setStatusKey('safeScenario');
    }

    if (type === 'medium') {
      setTemperature(40);
      setHumidity(35);
      setCrowd(55);
      setWalking(35);
      setStatusKey('mediumScenario');
    }

    if (type === 'high') {
      setTemperature(46);
      setHumidity(50);
      setCrowd(88);
      setWalking(70);
      setStatusKey('highScenario');
    }
  }

  return (
    <main
      dir={languageConfig.dir}
      className="min-h-screen overflow-hidden bg-[#f8f3ea] text-[#123d36]"
    >
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl" />
        <div className="absolute top-1/3 -left-24 h-80 w-80 rounded-full bg-amber-200/60 blur-3xl" />
        <div className="absolute bottom-0 right-1/3 h-72 w-72 rounded-full bg-green-100/70 blur-3xl" />
      </div>

      <section className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-5 sm:px-6">
        <Header message={t.statusMessages[statusKey]} risk={risk} riskData={riskData} t={t} language={language} />

        <div className="mt-5 grid flex-1 gap-5 lg:grid-cols-[300px_1fr]">
          <SidePanel
            screen={screen}
            setScreen={setScreen}
            risk={risk}
            riskData={riskData}
            t={t}
            language={language}
          />

          <section className="rounded-[2rem] border border-white/80 bg-white/80 p-3 shadow-[0_25px_80px_rgba(18,61,54,0.14)] backdrop-blur sm:p-5">
            {screen === 'home' && (
              <HomeScreen
              
                risk={risk}
                riskData={riskData}
                temperature={temperature}
                humidity={humidity}
                crowd={crowd}
                walking={walking}
                setTemperature={setTemperature}
                setHumidity={setHumidity}
                setCrowd={setCrowd}
                setWalking={setWalking}
                language={language}
                setLanguage={setLanguage}
                setScreen={setScreen}
                requestHelp={requestHelp}
                setScenario={setScenario}
                t={t}
              />
            )}
            {screen === 'home' && (
  <HomeScreen
    risk={risk}
    riskData={riskData}
    temperature={temperature}
    humidity={humidity}
    crowd={crowd}
    walking={walking}
    setTemperature={setTemperature}
    setHumidity={setHumidity}
    setCrowd={setCrowd}
    setWalking={setWalking}
    language={language}
    setLanguage={setLanguage}
    setScreen={setScreen}
    requestHelp={requestHelp}
    setScenario={setScenario}
    t={t}
  />
)}

{screen === 'map' && (
  <MapScreen
    selectedPoint={selectedPoint}
    setSelectedPoint={setSelectedPoint}
    setScreen={setScreen}
    speak={speak}
    t={t}
    language={language}
  />
)}

            {screen === 'volunteer' && (
  <VolunteerScreen
    helpReports={helpReports}
    closeReport={closeReport}
    assignedVolunteer={assignedVolunteer}
    dispatchVolunteer={dispatchVolunteer}
    healthTransfer={healthTransfer}
    transferToHealthTeam={transferToHealthTeam}
    t={t}
    language={language}
  />
)}
  {screen === 'about' && <AboutScreen t={t} />}
  

            {screen === 'alert' && (
              <AlertScreen
                risk={risk}
                riskData={riskData}
                setScreen={setScreen}
                speak={speak}
                requestHelp={requestHelp}
                t={t}
                language={language}
              />
            )}

            {screen === 'senior' && (
              <SeniorScreen
                setScreen={setScreen}
                speak={speak}
                requestHelp={requestHelp}
                t={t}
              />
            )}

            {screen === 'volunteer' && (
              <VolunteerScreen
                helpReports={helpReports}
                closeReport={closeReport}
                assignedVolunteer={assignedVolunteer}
                dispatchVolunteer={dispatchVolunteer}
                healthTransfer={healthTransfer}
                transferToHealthTeam={transferToHealthTeam}
                t={t}
                language={language}
              />
            )}
          </section>
        </div>

        <BottomNav screen={screen} setScreen={setScreen} t={t} />
        <Footer t={t} />
      </section>
    </main>
  );
}

function Header({
  message,
  risk,
  riskData,
  t,
  language,
}: {
  message: string;
  risk: number;
  riskData: ReturnType<typeof getRiskData>;
  t: Texts;
  language: Language;
}) {
  return (
    <header className="rounded-[2rem] border border-white/80 bg-white/85 p-4 shadow-xl backdrop-blur">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <div className="inline-flex rounded-full bg-[#f8f3ea] px-3 py-1 text-xs font-black text-[#0f6b5f]">
              {t.badge}
            </div>
            <h1 className="mt-1 text-2xl font-black sm:text-3xl">{t.appName}</h1>
            <p className="text-sm text-[#5d716b]">{t.subtitle}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#123d36] px-4 py-3 text-white shadow-md">
            <p className="text-xs text-emerald-100">{t.currentStatus}</p>
            <p className="font-bold">{message}</p>
          </div>

          <div className={`rounded-2xl px-4 py-3 shadow-md ${riskData.badge}`}>
            <p className="text-xs font-bold">{t.riskIndicator}</p>
            <p className="text-xl font-black">
              {formatNumber(risk, language)}٪ — {riskData.label}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <div className="relative grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-[#0f6b5f] to-[#d9a441] text-3xl text-white shadow-lg">
      ☂
      <span className="absolute -top-2 -left-1 text-lg text-[#d9a441]">☾</span>
    </div>
  );
}

function SidePanel({
  screen,
  setScreen,
  risk,
  riskData,
  t,
  language,
}: {
  screen: Screen;
  setScreen: (screen: Screen) => void;
  risk: number;
  riskData: ReturnType<typeof getRiskData>;
  t: Texts;
  language: Language;
}) {
  const items: { id: Screen; title: string; icon: string }[] = [
  { id: 'home', title: t.home, icon: '⌂' },
  { id: 'map', title: t.nearestShade, icon: '⌖' },
  { id: 'alert', title: t.healthAlert, icon: '!' },
  { id: 'senior', title: t.seniorMode, icon: '♡' },
  { id: 'volunteer', title: t.volunteer, icon: '✓' },
  { id: 'about', title: 'عن ظلّ رحمة', icon: '؟' },
];

  return (
    <aside className="hidden rounded-[2rem] border border-white/80 bg-white/80 p-4 shadow-xl backdrop-blur lg:block">
      <div className="rounded-3xl bg-[#123d36] p-5 text-white">
        <p className="text-sm text-emerald-100">{t.riskIndicator}</p>
        <h2 className="mt-1 text-3xl font-black">{riskData.title}</h2>
        <p className="mt-2 text-sm text-emerald-50">{riskData.advice}</p>

        <div className="mt-4 overflow-hidden rounded-full bg-white/20 p-1">
          <div
            className={`h-3 rounded-full bg-gradient-to-l ${riskData.gradient}`}
            style={{ width: `${risk}%` }}
          />
        </div>

        <p className="mt-2 text-left text-sm font-black">{formatNumber(risk, language)}٪</p>
      </div>

      <nav className="mt-4 space-y-2">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setScreen(item.id)}
            className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-right font-bold transition ${
              screen === item.id
                ? 'bg-[#d9a441] text-white shadow-md'
                : 'bg-[#f8f3ea] text-[#123d36] hover:bg-emerald-50'
            }`}
          >
            <span>{item.title}</span>
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/60">
              {item.icon}
            </span>
          </button>
        ))}
      </nav>

      <div className="mt-4 rounded-3xl bg-[#f8f3ea] p-4">
        <p className="text-sm font-black">{t.preventiveAlert}</p>
        <p className="mt-2 text-sm text-[#5d716b]">{riskData.alert}</p>
      </div>
    </aside>
  );
}

function HomeScreen({
  risk,
  riskData,
  temperature,
  humidity,
  crowd,
  walking,
  setTemperature,
  setHumidity,
  setCrowd,
  setWalking,
  language,
  setLanguage,
  setScreen,
  requestHelp,
  setScenario,
  t,
}: {
  risk: number;
  riskData: ReturnType<typeof getRiskData>;
  temperature: number;
  humidity: number;
  crowd: number;
  walking: number;
  setTemperature: (value: number) => void;
  setHumidity: (value: number) => void;
  setCrowd: (value: number) => void;
  setWalking: (value: number) => void;
  language: Language;
  setLanguage: (value: Language) => void;
  setScreen: (screen: Screen) => void;
  requestHelp: () => void;
  setScenario: (type: 'safe' | 'medium' | 'high') => void;
  t: Texts;
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <Title title={t.homeTitle} subtitle={t.homeSubtitle} />

        <div className="rounded-[2rem] bg-[#f8f3ea] p-5 shadow-inner">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-black">{t.smartRisk}</h3>
              <p className="mt-1 text-sm text-[#5d716b]">{t.smartRiskNote}</p>
            </div>
            <span className={`w-fit rounded-full px-4 py-2 text-sm font-black ${riskData.badge}`}>
              {riskData.label}
            </span>
          </div>

          <div className="mt-5 overflow-hidden rounded-full bg-white p-2 shadow">
            <div
              className={`h-9 rounded-full bg-gradient-to-l ${riskData.gradient} transition-all duration-700`}
              style={{ width: `${risk}%` }}
            />
          </div>

          <div className="mt-5 text-center">
            <p className="text-6xl font-black text-orange-600">{formatNumber(risk, language)}</p>
            <p className="mt-1 text-2xl font-black">{riskData.title}</p>
            <p className="mt-2 text-[#5d716b]">{riskData.advice}</p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <ScenarioButton title={t.safe} note={t.lowCrowd} onClick={() => setScenario('safe')} />
            <ScenarioButton title={t.moderate} note={t.watch} onClick={() => setScenario('medium')} />
            <ScenarioButton title={t.danger} note={t.heatCrowd} onClick={() => setScenario('high')} />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <SliderCard
            title={t.temperature}
            value={temperature}
            suffix="°"
            min={32}
            max={49}
            onChange={setTemperature}
            language={language}
          />
          <SliderCard
            title={t.humidity}
            value={humidity}
            suffix="٪"
            min={15}
            max={70}
            onChange={setHumidity}
            language={language}
          />
          <SliderCard
            title={t.crowdDensity}
            value={crowd}
            suffix="٪"
            min={10}
            max={95}
            onChange={setCrowd}
            language={language}
          />
          <SliderCard
            title={t.walkingTime}
            value={walking}
            suffix={t.minutes}
            min={5}
            max={90}
            onChange={setWalking}
            language={language}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => setScreen('map')}
            className="rounded-3xl bg-[#0f6b5f] px-5 py-5 text-xl font-black text-white shadow-lg transition hover:scale-[1.02]"
          >
            ☂ {t.nearestShade}
          </button>

          <button
            onClick={requestHelp}
            className="rounded-3xl bg-[#d9a441] px-5 py-5 text-xl font-black text-white shadow-lg transition hover:scale-[1.02]"
          >
            ◎ {t.needHelp}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <Card title={t.language} icon="◎">
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value as Language)}
            className="mt-3 w-full rounded-2xl border border-emerald-100 bg-white px-4 py-3 font-bold outline-none"
          >
            {LANGUAGE_OPTIONS.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </Card>

        <Card title={t.healthReminder} icon="💧">
          <p className="mt-2 text-xl font-black text-blue-600">{t.drinkWater}</p>
          <p className="mt-1 text-sm text-[#5d716b]">{t.drinkWaterNote}</p>
        </Card>

        <Card title={t.smartSuggestion} icon="✦">
          <p className="mt-2 text-[#5d716b]">{riskData.alert}</p>
          <button
            onClick={() => setScreen('senior')}
            className="mt-4 w-full rounded-2xl bg-[#123d36] py-3 font-black text-white"
          >
            {t.openSenior}
          </button>
        </Card>

        <Card title={t.outputs} icon="✓">
          <ul className="mt-3 space-y-2 text-sm text-[#5d716b]">
            <li>• {t.output1}</li>
            <li>• {t.output2}</li>
            <li>• {t.output3}</li>
            <li>• {t.output4}</li>
            <li>• {t.output5}</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

function MapScreen({
  selectedPoint,
  setSelectedPoint,
  setScreen,
  speak,
  t,
  language,
}: {
  selectedPoint: SafePoint;
  setSelectedPoint: (point: SafePoint) => void;
  setScreen: (screen: Screen) => void;
  speak: (text: string) => void;
  t: Texts;
  language: Language;
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_350px]">
      <div className="space-y-5">
        <Title title={t.mapTitle} subtitle={t.mapSubtitle} />

        <div className="relative min-h-[540px] overflow-hidden rounded-[2rem] border border-emerald-100 bg-[#efe7da] shadow-inner">
          <div className="absolute inset-0 opacity-70">
            <div className="absolute left-0 top-20 h-3 w-full rotate-12 bg-white/70" />
            <div className="absolute left-0 top-48 h-3 w-full -rotate-12 bg-white/70" />
            <div className="absolute left-0 top-80 h-3 w-full rotate-6 bg-white/70" />
            <div className="absolute right-28 top-0 h-full w-3 rotate-12 bg-white/70" />
            <div className="absolute right-56 top-0 h-full w-3 -rotate-12 bg-white/70" />
          </div>

          <div className="absolute right-8 top-8 rounded-3xl bg-black px-5 py-4 text-white shadow-lg">
            🕋 {t.masjid}
          </div>

          <div className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/20 p-3">
            <div className="h-full w-full rounded-full border-4 border-white bg-blue-500 shadow-lg" />
          </div>

          <div className="absolute left-[50%] top-[25%] h-[165px] w-1 -translate-x-1/2 border-r-4 border-dashed border-[#0f6b5f]" />

          {safePoints.map((point) => (
            <button
              key={point.id}
              onClick={() => setSelectedPoint(point)}
              className={`absolute grid h-16 w-16 place-items-center rounded-full border-4 bg-white text-3xl shadow-xl transition hover:scale-110 ${
                selectedPoint.id === point.id ? 'border-[#d9a441]' : 'border-[#0f6b5f]'
              }`}
              style={{ top: point.top, left: point.left }}
            >
              ☂
              <span className="absolute -bottom-9 rounded-full bg-[#0f6b5f] px-3 py-1 text-xs font-bold text-white">
                {formatNumber(point.distance, language)} {t.meter}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Card title={pointName(selectedPoint.id, t, language)} icon="☂">
          <p className="mt-3 text-5xl font-black">
            {formatNumber(selectedPoint.distance, language)} {t.meter}
          </p>
          <p className="mt-2 text-[#5d716b]">
            {t.crowd[selectedPoint.crowd]} — {t.available}
          </p>
          <p className="mt-1 text-sm text-[#5d716b]">
            {t.approximateWait}: {formatNumber(selectedPoint.wait, language)} {t.minutes}
          </p>

          <button
            onClick={() => speak(mapSpeechText(t, language, selectedPoint))}
            className="mt-4 w-full rounded-2xl bg-[#0f6b5f] py-3 font-black text-white"
          >
            {t.playVoice}
          </button>

          <button
            onClick={() => setScreen('alert')}
            className="mt-3 w-full rounded-2xl bg-[#d9a441] py-3 font-black text-white"
          >
            {t.startNavigation}
          </button>
        </Card>

        <Card title={t.nearbyPoints} icon="⌖">
          <div className="mt-3 space-y-2">
            {safePoints.map((point) => (
              <button
                key={point.id}
                onClick={() => setSelectedPoint(point)}
                className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-right transition ${
                  selectedPoint.id === point.id ? 'bg-emerald-50' : 'bg-[#f8f3ea]'
                }`}
              >
                <span className="font-bold">{pointName(point.id, t, language)}</span>
                <span className="text-sm text-[#0f6b5f]">
                  {formatNumber(point.distance, language)} {t.meter}
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function AlertScreen({
  risk,
  riskData,
  setScreen,
  speak,
  requestHelp,
  t,
  language,
}: {
  risk: number;
  riskData: ReturnType<typeof getRiskData>;
  setScreen: (screen: Screen) => void;
  speak: (text: string) => void;
  requestHelp: () => void;
  t: Texts;
  language: Language;
}) {
  return (
    <div className="mx-auto max-w-4xl">
      <Title title={t.alertTitle} subtitle={t.alertSubtitle} />

      <div className="mt-6 rounded-[2rem] border border-orange-200 bg-orange-50 p-6 text-center shadow-inner">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-orange-600 text-5xl font-black text-white shadow-lg">
          !
        </div>

        <h2 className="mt-6 text-3xl font-black text-[#123d36] sm:text-4xl">
          {t.heatWarning}
        </h2>

        <p className="mt-4 text-xl font-bold text-orange-700">{t.restSeven}</p>

        <div className="mx-auto mt-5 max-w-xl rounded-3xl bg-white p-4">
          <p className="text-sm font-bold text-[#5d716b]">{t.currentRisk}</p>
          <p className="mt-1 text-4xl font-black text-orange-600">
            {formatNumber(risk, language)}٪
          </p>
          <p className="mt-2 text-[#5d716b]">{riskData.advice}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          onClick={() => setScreen('map')}
          className="rounded-3xl bg-[#0f6b5f] px-5 py-5 text-xl font-black text-white shadow-lg"
        >
          ☂ {t.goToShade}
        </button>

        <button
          onClick={requestHelp}
          className="rounded-3xl bg-[#d9a441] px-5 py-5 text-xl font-black text-white shadow-lg"
        >
          ◎ {t.requestHelp}
        </button>
      </div>

      <button
        onClick={() => speak(t.speech.alert)}
        className="mt-4 w-full rounded-3xl border border-emerald-100 bg-white px-5 py-5 text-xl font-black text-[#123d36] shadow"
      >
        🔊 {t.playVoice}
      </button>
    </div>
  );
}

function SeniorScreen({
  setScreen,
  speak,
  requestHelp,
  t,
}: {
  setScreen: (screen: Screen) => void;
  speak: (text: string) => void;
  requestHelp: () => void;
  t: Texts;
}) {
  return (
    <div className="mx-auto max-w-4xl">
      <Title title={t.seniorTitle} subtitle={t.seniorSubtitle} />

      <div className="mt-6 grid gap-5">
        <button
          onClick={() => {
            requestHelp();
            speak(t.speech.helpSent);
          }}
          className="rounded-[2rem] bg-[#0f6b5f] px-8 py-14 text-5xl font-black text-white shadow-xl transition hover:scale-[1.01]"
        >
          ♡ {t.helpMe}
        </button>

        <button
          onClick={() => {
            setScreen('map');
            speak(t.speech.nearestShade);
          }}
          className="rounded-[2rem] bg-[#d9a441] px-8 py-14 text-5xl font-black text-white shadow-xl transition hover:scale-[1.01]"
        >
          ☂ {t.nearestShade}
        </button>

        <button
          onClick={() => speak(t.speech.seniorGuide)}
          className="rounded-[2rem] border border-emerald-100 bg-white px-8 py-8 text-3xl font-black text-[#123d36] shadow"
        >
          🎙 {t.autoVoice}
        </button>
      </div>
    </div>
  );
}

function VolunteerScreen({
  helpReports,
  closeReport,
  assignedVolunteer,
  dispatchVolunteer,
  healthTransfer,
  transferToHealthTeam,
  t,
  language,
}: {
  helpReports: HelpReport[];
  closeReport: (id: number) => void;
  assignedVolunteer: AssignedVolunteer | null;
  dispatchVolunteer: () => void;
  healthTransfer: HealthTransfer | null;
  transferToHealthTeam: () => void;
  t: Texts;
  language: Language;
}) {
  const newReports = helpReports.filter((report) => report.status === 'new');
  const activeReport = newReports[0];

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <Title title={t.volunteerTitle} subtitle={t.volunteerSubtitle} />

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title={t.urgentReports}
            value={String(newReports.length)}
            note={t.newReportsNote}
            color="bg-red-50 text-red-600"
            language={language}
          />
          <StatCard
            title={t.dangerousPoints}
            value="3"
            note={t.needFollow}
            color="bg-orange-50 text-orange-600"
            language={language}
          />
          <StatCard
            title={t.volunteersAvailable}
            value="24"
            note={t.availableNow}
            color="bg-emerald-50 text-emerald-700"
            language={language}
          />
        </div>

        {helpReports.length > 0 ? (
          <Card title={t.incomingHelpReports} icon="🚨">
            <div className="mt-3 space-y-3">
              {helpReports.map((report) => (
                <div
                  key={report.id}
                  className={`rounded-2xl border px-4 py-4 ${
                    report.status === 'new'
                      ? 'border-red-200 bg-red-50'
                      : 'border-emerald-100 bg-emerald-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-black">
                        {report.status === 'new' ? t.newReport : t.closedReport}
                      </p>
                      <p className="mt-1 text-sm text-[#5d716b]">
                        {getReportNote(t, language, report.pointId, report.distance)}
                      </p>
                      <p className="mt-2 text-xs font-bold text-[#5d716b]">
                        {t.time}: {report.time} — {t.priority}:{' '}
                        {t.priorityText[report.priority]}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black ${
                        report.status === 'new'
                          ? 'bg-red-600 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {report.status === 'new' ? t.newReport : t.closedReport}
                    </span>
                  </div>

                  {report.status === 'new' && (
                    <button
                      onClick={() => closeReport(report.id)}
                      className="mt-3 w-full rounded-2xl bg-red-600 py-3 font-black text-white"
                    >
                      {t.closeReport}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card title={t.incomingHelpReports} icon="🚨">
            <div className="mt-3 rounded-2xl bg-[#f8f3ea] p-5 text-center">
              <p className="font-black">{t.noReports}</p>
              <p className="mt-2 text-sm text-[#5d716b]">{t.noReportsNote}</p>
            </div>
          </Card>
        )}

        <Card title={t.highRiskPoints} icon="⌖">
          <div className="mt-3 space-y-3">
            {volunteerReports.map((report) => (
              <div
                key={report.pointId}
                className={`flex items-center justify-between rounded-2xl px-4 py-4 ${report.bg}`}
              >
                <div>
                  <p className="font-black">
                    {dangerPointName(report.pointId, t, language)}
                  </p>
                  <p className={`text-sm font-bold ${report.color}`}>
                    {report.levelKey === 'veryHigh' ? t.risk.veryHigh : t.risk.high}
                  </p>
                  <p className="text-xs text-[#5d716b]">
                    {report.noteKey === 'heat'
                      ? t.risk.moderateAlert
                      : report.noteKey === 'guide'
                        ? t.recommendCrowd
                        : t.recommendHelp}
                  </p>
                </div>
                <span className="text-2xl">⌖</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card title={t.immediateRecommendation} icon="✓">
          <p className="mt-2 text-xl font-black">
            {newReports.length > 0 ? t.helpNeedsAction : t.highCrowdPoint4}
          </p>

          <p className="mt-2 text-sm text-[#5d716b]">
            {newReports.length > 0 ? t.recommendHelp : t.recommendCrowd}
          </p>

          <button
            onClick={dispatchVolunteer}
            disabled={newReports.length === 0}
            className={`mt-4 w-full rounded-2xl py-4 text-lg font-black text-white ${
              newReports.length === 0
                ? 'cursor-not-allowed bg-gray-300'
                : 'bg-[#0f6b5f] hover:bg-[#0b4f46]'
            }`}
          >
            {t.dispatchVolunteer}
          </button>

          <button
            onClick={transferToHealthTeam}
            disabled={newReports.length === 0}
            className={`mt-3 w-full rounded-2xl py-4 text-lg font-black text-white ${
              newReports.length === 0
                ? 'cursor-not-allowed bg-gray-300'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {t.transferHealth}
          </button>

          {assignedVolunteer && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="font-black text-emerald-700">
                {t.volunteerDispatchedTitle}
              </p>

              <div className="mt-3 space-y-2 text-sm text-[#123d36]">
                <p>
                  <span className="font-black">{t.volunteerName}:</span>{' '}
                  {assignedVolunteer.name}
                </p>
                <p>
                  <span className="font-black">{t.location}:</span>{' '}
                  {pointName(assignedVolunteer.pointId, t, language)}
                </p>
                <p>
                  <span className="font-black">{t.approximateDistance}:</span>{' '}
                  {formatNumber(assignedVolunteer.distance, language)} {t.meters}
                </p>
                <p>
                  <span className="font-black">{t.expectedArrival}:</span>{' '}
                  {formatNumber(assignedVolunteer.eta, language)} {t.minutes}
                </p>
              </div>
            </div>
          )}

          {healthTransfer && (
            <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">
              <p className="font-black text-blue-700">
                {t.healthTransferredTitle}
              </p>

              <div className="mt-3 space-y-2 text-sm text-[#123d36]">
                <p>
                  <span className="font-black">{t.caseNumber}:</span>{' '}
                  {formatNumber(healthTransfer.caseNumber, language)}
                </p>
                <p>
                  <span className="font-black">{t.team}:</span>{' '}
                  {healthTransfer.teamName}
                </p>
                <p>
                  <span className="font-black">{t.location}:</span>{' '}
                  {pointName(healthTransfer.pointId, t, language)}
                </p>
                <p>
                  <span className="font-black">{t.priority}:</span>{' '}
                  {t.priorityText[healthTransfer.priority]}
                </p>
                <p>
                  <span className="font-black">{t.expectedArrival}:</span>{' '}
                  {formatNumber(healthTransfer.eta, language)} {t.minutes}
                </p>
              </div>
            </div>
          )}
        </Card>

        <Card title={t.quickActions} icon="✦">
          <div className="mt-3 grid gap-2">
            <button
              onClick={() => activeReport && closeReport(activeReport.id)}
              disabled={!activeReport}
              className={`rounded-2xl py-3 font-bold ${
                activeReport
                  ? 'bg-[#f8f3ea] text-[#123d36]'
                  : 'cursor-not-allowed bg-gray-100 text-gray-400'
              }`}
            >
              {t.closeAction}
            </button>

            <button
              onClick={transferToHealthTeam}
              disabled={!activeReport}
              className={`rounded-2xl py-3 font-bold ${
                activeReport
                  ? 'bg-blue-50 text-blue-700'
                  : 'cursor-not-allowed bg-gray-100 text-gray-400'
              }`}
            >
              {t.transferHealth}
            </button>

            <button className="rounded-2xl bg-[#f8f3ea] py-3 font-bold">
              {t.sendPilgrimAlert}
            </button>
          </div>
        </Card>

        <Card title={t.operationIndex} icon="◎">
          <div className="mt-3 space-y-3 text-sm text-[#5d716b]">
            <p>• {t.responseAvg}</p>
            <p>• {t.nearestVolunteer}</p>
            <p>• {t.nearestHealthTeam}</p>
            <p>• {t.systemStatus}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

function SliderCard({
  title,
  value,
  suffix,
  min,
  max,
  onChange,
  language,
}: {
  title: string;
  value: number;
  suffix: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
  language: Language;
}) {
  return (
    <div className="rounded-[2rem] bg-white p-5 shadow-lg">
      <div className="flex items-center justify-between">
        <h3 className="font-black">{title}</h3>
        <span className="rounded-full bg-[#f8f3ea] px-3 py-1 text-sm font-black text-[#0f6b5f]">
          {formatNumber(value, language)}
          {suffix}
        </span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-4 w-full accent-[#0f6b5f]"
      />
    </div>
  );
}

function ScenarioButton({
  title,
  note,
  onClick,
}: {
  title: string;
  note: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl bg-white px-4 py-4 text-center shadow transition hover:-translate-y-1 hover:shadow-lg"
    >
      <p className="text-lg font-black">{title}</p>
      <p className="mt-1 text-xs text-[#5d716b]">{note}</p>
    </button>
  );
}

function Title({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="text-2xl font-black sm:text-3xl">{title}</h2>
      <p className="mt-2 text-[#5d716b]">{subtitle}</p>
    </div>
  );
}

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-[2rem] border border-white/80 bg-white p-5 shadow-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black">{title}</h3>
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#f8f3ea] text-xl">
          {icon}
        </span>
      </div>
      {children}
    </div>
  );
}

function StatCard({
  title,
  value,
  note,
  color,
  language,
}: {
  title: string;
  value: string;
  note: string;
  color: string;
  language: Language;
}) {
  return (
    <div className={`rounded-[2rem] p-5 shadow-lg ${color}`}>
      <p className="font-bold">{title}</p>
      <p className="mt-2 text-4xl font-black">{formatNumber(value, language)}</p>
      <p className="mt-1 text-sm">{note}</p>
    </div>
  );
}

function BottomNav({
  screen,
  setScreen,
  t,
}: {
  screen: Screen;
  setScreen: (screen: Screen) => void;
  t: Texts;
}) {
  const items: { id: Screen; title: string; icon: string }[] = [
    { id: 'home', title: t.home, icon: '⌂' },
    { id: 'map', title: t.map, icon: '⌖' },
    { id: 'alert', title: t.alert, icon: '!' },
    { id: 'senior', title: t.seniorMode, icon: '♡' },
    { id: 'volunteer', title: t.volunteer, icon: '✓' },
    { id: 'about', title: 'عن', icon: '؟' },
  ];

  return (
    <nav className="sticky bottom-3 z-20 mt-5 grid grid-cols-3 gap-2 rounded-[2rem] border border-white/80 bg-white/90 p-2 shadow-2xl backdrop-blur sm:grid-cols-6 lg:hidden">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => setScreen(item.id)}
          className={`rounded-2xl px-2 py-3 text-xs font-black transition ${
            screen === item.id ? 'bg-[#0f6b5f] text-white' : 'bg-[#f8f3ea] text-[#123d36]'
          }`}
        >
          <span className="block text-lg">{item.icon}</span>
          {item.title}
        </button>
      ))}
    </nav>
  );
}
function AboutScreen({ t }: { t: Texts }) {
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Title
        title="عن ظلّ رحمة"
        subtitle="صفحة تعريفية مختصرة توضّح فكرة النموذج وآلية عمله أمام لجنة التحكيم."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="ما فكرة التطبيق؟" icon="☂">
          <p className="mt-3 leading-8 text-[#5d716b]">
            {t.appName} هو نموذج تفاعلي لنظام وقائي ذكي يساعد ضيوف الرحمن على تجنب
            الإجهاد الحراري، من خلال متابعة مؤشرات الخطر وتوجيه المستخدم إلى أقرب نقطة
            ظل أو مساعدة عند الحاجة.
          </p>
        </Card>

        <Card title="كيف يحمي ضيوف الرحمن؟" icon="🛡">
          <ul className="mt-3 space-y-3 leading-7 text-[#5d716b]">
            <li>• يراقب مستوى الخطر بناءً على الحرارة والرطوبة والزحام ومدة المشي.</li>
            <li>• يقدم تنبيهًا مبكرًا قبل تفاقم الحالة.</li>
            <li>• يوجه الحاج إلى أقرب نقطة أمان.</li>
            <li>• يدعم وضع كبار السن بإرشاد صوتي وأزرار كبيرة.</li>
          </ul>
        </Card>

        <Card title="كيف تعمل البلاغات؟" icon="🚨">
          <ul className="mt-3 space-y-3 leading-7 text-[#5d716b]">
            <li>• يضغط المستخدم زر أحتاج مساعدة.</li>
            <li>• ينتقل البلاغ مباشرة إلى لوحة المتطوع.</li>
            <li>• يستطيع المتطوع إرسال أقرب متطوع للموقع.</li>
            <li>• يمكن تحويل الحالة إلى الفرقة الصحية المناوبة.</li>
          </ul>
        </Card>

        <Card title="لماذا المشروع مبتكر؟" icon="✦">
          <p className="mt-3 leading-8 text-[#5d716b]">
            لا يكتفي النموذج بعرض معلومات عامة، بل يحاكي دورة خدمة كاملة:
            تنبؤ مبكر بالخطر، توجيه إلى نقطة أمان، طلب مساعدة، تدخل المتطوع،
            وتحويل الحالة الصحية عند الحاجة.
          </p>
        </Card>
      </div>

      <div className="rounded-[2rem] bg-[#123d36] p-6 text-white shadow-lg">
        <p className="text-lg font-black">القيمة البحثية للمشروع</p>
        <p className="mt-3 leading-8 text-emerald-50">
          يمكن استخدام هذا النموذج في عرض فكرة بحثية تطبيقية قابلة للقياس، من خلال
          اختبار أثر التنبيهات المبكرة والتوجيه الذكي على تحسين السلامة وتقليل
          مخاطر الإجهاد الحراري لدى ضيوف الرحمن.
        </p>
      </div>
    </div>
  );
}

function Footer({ t }: { t: Texts }) {
  return (
    <footer className="relative mt-5 rounded-[2rem] border border-white/80 bg-white/70 p-4 text-center text-sm text-[#5d716b] shadow backdrop-blur">
      <p className="font-bold text-[#123d36]">{t.footerTitle}</p>
      <p className="mt-1">{t.footerNote}</p>
    </footer>
  );
}
