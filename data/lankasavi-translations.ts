import { Language } from "@/types/lankasavi";

export interface UIStrings {
  appName: string;
  appTagline: string;
  newChat: string;
  searchPlaceholder: string;
  today: string;
  yesterday: string;
  previous7Days: string;
  savedConversations: string;
  recentConversations: string;
  noConversationsFound: string;
  exploreTopics: string;
  language: string;
  settings: string;
  userRole: string;
  newInquiryTitle: string;
  sourcesSynced: string;
  verifiedSourcesBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  popularQuestionsTitle: string;
  clickToStart: string;
  importantNoticesTitle: string;
  updatedLabel: string;
  trendingQuestionsTitle: string;
  composerPlaceholder: string;
  composerFollowUpPlaceholder: string;
  attachPdf: string;
  voiceInput: string;
  voiceListening: string;
  send: string;
  trustFooterDisclaimer: string;
  trustBannerTitle: string;
  trustBannerBody: string;
  lankasaviAnswer: string;
  sampleUiPreview: string;
  listen: string;
  stopListening: string;
  saveConversation: string;
  saved: string;
  translatedFrom: (lang: string) => string;
  viewOriginalAlongside: string;
  hideOriginal: string;
  officialSourcesTitle: string;
  documentsCited: (count: number) => string;
  viewSource: string;
  helpful: string;
  notHelpful: string;
  feedbackThanks: string;
  reportIncorrect: string;
  followUpLabel: string;
  searchingSources: string;
  verifyingDates: string;
  formattingSummary: string;
  docViewerTitle: string;
  publishedLabel: string;
  verifiedLabel: string;
  originalLabel: string;
  downloadPdf: string;
  downloading: string;
  closeViewer: string;
  pageOf: (page: number, total: number) => string;
  statusVerified: string;
  statusOutdated: string;
  statusUnavailable: string;
  languageNames: Record<Language, string>;
  settingsModalTitle: string;
  settingsAccessibilityLabel: string;
  largeTextTitle: string;
  largeTextDesc: string;
  highContrastTitle: string;
  highContrastDesc: string;
  preferredLangTitle: string;
  demoStatesTitle: string;
  demoStatesDesc: string;
  triggerOutdatedDemo: string;
  triggerNoInfoDemo: string;
  reportModalTitle: string;
  reportModalDesc: string;
  reportReasonLabel: string;
  reportDetailsLabel: string;
  reportSubmit: string;
  reportCancel: string;
  reportSuccess: string;
  topicEmptyTitle: (topic: string) => string;
  topicEmptySubtitle: string;
  officialPortalsLabel: string;
  readInOtherLang: string;
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  en: {
    appName: "LankaCivic",
    appTagline: "Public Info AI",
    newChat: "New chat",
    searchPlaceholder: "Search conversations...",
    today: "Today",
    yesterday: "Yesterday",
    previous7Days: "Previous 7 Days",
    savedConversations: "Saved",
    recentConversations: "Recent",
    noConversationsFound: "No matching conversations found.",
    exploreTopics: "Explore topics",
    language: "Language",
    settings: "Settings",
    userRole: "Colombo • Citizen",
    newInquiryTitle: "New citizen inquiry",
    sourcesSynced: "Sources synced 2h ago",
    verifiedSourcesBadge: "Verified Sri Lankan Public Sources",
    heroTitle: "Your trusted guide to Sri Lanka.",
    heroSubtitle:
      "Ask anything about Sri Lankan public services, laws, education, healthcare and more. Get clear answers backed by reliable sources.",
    popularQuestionsTitle: "Popular citizen questions",
    clickToStart: "Click any question to start",
    importantNoticesTitle: "Important public notices",
    updatedLabel: "Updated 04 Dec 2026",
    trendingQuestionsTitle: "Trending citizen questions",
    composerPlaceholder: "Ask anything about Sri Lanka...",
    composerFollowUpPlaceholder: "Ask a follow-up question...",
    attachPdf: "Attach PDF",
    voiceInput: "Voice",
    voiceListening: "Listening...",
    send: "Send",
    trustFooterDisclaimer:
      "LankaCivic grounds answers in verified Sri Lankan public sources. Not an official government endorsement.",
    trustBannerTitle: "Grounded in official public records",
    trustBannerBody:
      "Every factual summary cites Sri Lankan ministries, gazettes, circulars, or statutory bodies. Always verify time-sensitive fees or deadlines via the linked source.",
    lankasaviAnswer: "LankaCivic Answer",
    sampleUiPreview: "Verified Summary",
    listen: "Listen",
    stopListening: "Stop audio",
    saveConversation: "Save",
    saved: "Saved",
    translatedFrom: (lang) => `Translated from ${lang}`,
    viewOriginalAlongside: "Compare original language",
    hideOriginal: "Hide comparison",
    officialSourcesTitle: "Official sources",
    documentsCited: (count) =>
      count === 1 ? "1 document cited" : `${count} documents cited`,
    viewSource: "View source",
    helpful: "Helpful",
    notHelpful: "Not helpful",
    feedbackThanks: "Thank you — your feedback helps improve clarity.",
    reportIncorrect: "Report incorrect information",
    followUpLabel: "Follow-up:",
    searchingSources: "Searching Sri Lankan government gazettes & portals...",
    verifyingDates: "Cross-checking circular dates & official institutions...",
    formattingSummary: "Preparing a clear, citizen-friendly explanation...",
    docViewerTitle: "Official Document Viewer",
    publishedLabel: "Published",
    verifiedLabel: "Verified",
    originalLabel: "Original",
    downloadPdf: "Download PDF Summary",
    downloading: "Prepared for download",
    closeViewer: "Close document preview",
    pageOf: (page, total) => `Page ${page} of ${total}`,
    statusVerified: "Verified",
    statusOutdated: "Outdated / Superseded",
    statusUnavailable: "Source Unavailable",
    languageNames: {
      en: "English",
      si: "Sinhala (සිංහල)",
      ta: "Tamil (தமிழ்)",
    },
    settingsModalTitle: "Accessibility & Preferences",
    settingsAccessibilityLabel: "Citizen Accessibility",
    largeTextTitle: "Large readable text",
    largeTextDesc:
      "Increases font size across menus, answers, and citations for comfortable reading.",
    highContrastTitle: "Enhanced card borders",
    highContrastDesc:
      "Strengthens borders and badges for clearer visual separation.",
    preferredLangTitle: "Preferred response language",
    demoStatesTitle: "Test interaction states",
    demoStatesDesc:
      "Preview how LankaCivic handles outdated circulars or queries without reliable official data.",
    triggerOutdatedDemo: "Preview outdated warning",
    triggerNoInfoDemo: "Preview no-source state",
    reportModalTitle: "Report incorrect or outdated information",
    reportModalDesc:
      "Help keep LankaCivic accurate. Tell us what looks wrong or superseded so it can be reviewed against official records.",
    reportReasonLabel: "Issue type",
    reportDetailsLabel: "Details (optional)",
    reportSubmit: "Submit report",
    reportCancel: "Cancel",
    reportSuccess:
      "Report recorded. Thank you for helping keep public guidance accurate.",
    topicEmptyTitle: (topic) => `Ask about ${topic}`,
    topicEmptySubtitle:
      "Start a conversation below or choose a common citizen inquiry from official records.",
    officialPortalsLabel: "Authoritative sources monitored",
    readInOtherLang: "Switch response language",
  },
  si: {
    appName: "LankaCivic",
    appTagline: "මහජන තොරතුරු AI",
    newChat: "නව සංවාදයක්",
    searchPlaceholder: "සංවාද සොයන්න...",
    today: "අද",
    yesterday: "ඊයේ",
    previous7Days: "පසුගිය දින 7",
    savedConversations: "සුරැකි",
    recentConversations: "මෑතකාලීන",
    noConversationsFound: "ගැළපෙන සංවාද හමු නොවීය.",
    exploreTopics: "විෂයයන් ගවේෂණය",
    language: "භාෂාව",
    settings: "සැකසුම්",
    userRole: "කොළඹ • පුරවැසි",
    newInquiryTitle: "නව පුරවැසි විමසුම",
    sourcesSynced: "මූලාශ්‍ර පැය 2කට පෙර යාවත්කාලීනයි",
    verifiedSourcesBadge: "තහවුරු කළ ශ්‍රී ලංකා රාජ්‍ය මූලාශ්‍ර",
    heroTitle: "ශ්‍රී ලංකාව පිළිබඳ ඔබේ විශ්වාසදායක මඟ පෙන්වන්නා.",
    heroSubtitle:
      "ශ්‍රී ලංකාවේ රාජ්‍ය සේවා, නීති, අධ්‍යාපනය, සෞඛ්‍ය සේවා සහ තවත් බොහෝ දේ ගැන විමසන්න. විශ්වාසදායක මූලාශ්‍ර මත පදනම් වූ පැහැදිලි පිළිතුරු ලබා ගන්න.",
    popularQuestionsTitle: "ජනප්‍රිය පුරවැසි ප්‍රශ්න",
    clickToStart: "ආරම්භ කිරීමට ප්‍රශ්නයක් තෝරන්න",
    importantNoticesTitle: "වැදගත් රාජ්‍ය නිවේදන",
    updatedLabel: "යාවත්කාලීන: 2026 දෙසැ. 04",
    trendingQuestionsTitle: "නිතර විමසන ප්‍රශ්න",
    composerPlaceholder: "ශ්‍රී ලංකාව ගැන ඕනෑම දෙයක් අසන්න...",
    composerFollowUpPlaceholder: "තවදුරටත් ප්‍රශ්නයක් අසන්න...",
    attachPdf: "PDF අමුණන්න",
    voiceInput: "හඬ",
    voiceListening: "සවන් දෙමින්...",
    send: "යවන්න",
    trustFooterDisclaimer:
      "LankaCivic පිළිතුරු සපයන්නේ තහවුරු කළ ශ්‍රී ලංකා රාජ්‍ය මූලාශ්‍ර මතයි. මෙය නිල රජයේ අනුමැතියක් නොවේ.",
    trustBannerTitle: "නිල රාජ්‍ය ලේඛන මත පදනම් වේ",
    trustBannerBody:
      "සෑම කරුණුමය පිළිතුරක්ම ශ්‍රී ලංකාවේ අමාත්‍යාංශ, ගැසට් පත්‍ර හෝ චක්‍රලේඛ උපුටා දක්වයි. ගාස්තු හා දිනයන් සබැඳි මූලාශ්‍රයෙන් තහවුරු කර ගන්න.",
    lankasaviAnswer: "LankaCivic පිළිතුර",
    sampleUiPreview: "තහවුරු කළ සාරාංශය",
    listen: "අසන්න",
    stopListening: "නවත්වන්න",
    saveConversation: "සුරකින්න",
    saved: "සුරැකිණි",
    translatedFrom: (lang) => `${lang} භාෂාවෙන් පරිවර්තනය කරන ලදී`,
    viewOriginalAlongside: "මුල් භාෂාව සමඟ සසඳන්න",
    hideOriginal: "සැසඳීම සඟවන්න",
    officialSourcesTitle: "නිල මූලාශ්‍ර",
    documentsCited: (count) => `මූලාශ්‍ර ${count}ක් උපුටා දක්වා ඇත`,
    viewSource: "මූලාශ්‍රය බලන්න",
    helpful: "ප්‍රයෝජනවත්",
    notHelpful: "ප්‍රයෝජනවත් නැත",
    feedbackThanks: "ස්තූතියි — ඔබේ ප්‍රතිචාරය අපට උපකාරී වේ.",
    reportIncorrect: "වැරදි තොරතුරු වාර්තා කරන්න",
    followUpLabel: "ඊළඟ පියවර:",
    searchingSources: "ශ්‍රී ලංකා ගැසට් පත්‍ර සහ රාජ්‍ය ද්වාර පරීක්ෂා කරමින්...",
    verifyingDates: "චක්‍රලේඛ දිනයන් සහ ආයතන තහවුරු කරමින්...",
    formattingSummary: "පැහැදිලි පුරවැසි සාරාංශයක් සකසමින්...",
    docViewerTitle: "නිල ලේඛන දසුන",
    publishedLabel: "ප්‍රකාශිත",
    verifiedLabel: "තහවුරු කළේ",
    originalLabel: "මුල් භාෂාව",
    downloadPdf: "PDF සාරාංශය බාගන්න",
    downloading: "බාගත කිරීමට සූදානම්",
    closeViewer: "ලේඛන දසුන වසන්න",
    pageOf: (page, total) => `පිටුව ${page} / ${total}`,
    statusVerified: "තහවුරු කළ",
    statusOutdated: "පැරණි / සංශෝධිත",
    statusUnavailable: "මූලාශ්‍රය නොමැත",
    languageNames: {
      en: "ඉංග්‍රීසි (English)",
      si: "සිංහල",
      ta: "දෙමළ (தமிழ்)",
    },
    settingsModalTitle: "ප්‍රවේශ්‍යතා සහ මනාප",
    settingsAccessibilityLabel: "පුරවැසි ප්‍රවේශ්‍යතාව",
    largeTextTitle: "විශාල පැහැදිලි අකුරු",
    largeTextDesc: "පහසුවෙන් කියවීම සඳහා මෙනු සහ පිළිතුරු අකුරු විශාල කරයි.",
    highContrastTitle: "වැඩිදියුණු කළ මායිම්",
    highContrastDesc: "කාඩ්පත් සහ බොත්තම් වඩාත් පැහැදිලිව වෙන් කර පෙන්වයි.",
    preferredLangTitle: "කැමති පිළිතුරු භාෂාව",
    demoStatesTitle: "ප්‍රතිචාර තත්ත්ව පරීක්ෂා කරන්න",
    demoStatesDesc:
      "පැරණි චක්‍රලේඛ අනතුරු ඇඟවීම් හෝ මූලාශ්‍ර නොමැති අවස්ථා පරීක්ෂා කරන්න.",
    triggerOutdatedDemo: "පැරණි තොරතුරු අනතුරු ඇඟවීම",
    triggerNoInfoDemo: "මූලාශ්‍ර නොමැති අවස්ථාව",
    reportModalTitle: "වැරදි හෝ පැරණි තොරතුරු වාර්තා කරන්න",
    reportModalDesc:
      "නිවැරදි මහජන තොරතුරු පවත්වා ගැනීමට අපට උදව් කරන්න.",
    reportReasonLabel: "ගැටලුවේ ස්වභාවය",
    reportDetailsLabel: "වැඩිදුර විස්තර (විකල්ප)",
    reportSubmit: "වාර්තාව යවන්න",
    reportCancel: "අවලංගු කරන්න",
    reportSuccess: "වාර්තාව සටහන් කර ගන්නා ලදී. ස්තූතියි.",
    topicEmptyTitle: (topic) => `${topic} පිළිබඳ විමසන්න`,
    topicEmptySubtitle:
      "පහතින් ප්‍රශ්නයක් අසන්න හෝ ජනප්‍රිය විමසුමක් තෝරන්න.",
    officialPortalsLabel: "අධීක්ෂණය කරන නිල ද්වාර",
    readInOtherLang: "පිළිතුරු භාෂාව මාරු කරන්න",
  },
  ta: {
    appName: "LankaCivic",
    appTagline: "பொது தகவல் AI",
    newChat: "புதிய உரையாடல்",
    searchPlaceholder: "உரையாடல்களைத் தேடு...",
    today: "இன்று",
    yesterday: "நேற்று",
    previous7Days: "கடந்த 7 நாட்கள்",
    savedConversations: "சேமித்தவை",
    recentConversations: "சமீபத்தியவை",
    noConversationsFound: "பொருத்தமான உரையாடல்கள் இல்லை.",
    exploreTopics: "தலைப்புகளை ஆராய்க",
    language: "மொழி",
    settings: "அமைப்புகள்",
    userRole: "கொழும்பு • குடிமகன்",
    newInquiryTitle: "புதிய குடிமகன் கேள்வி",
    sourcesSynced: "ஆதாரங்கள் 2 மணி முன் புதுப்பிக்கப்பட்டன",
    verifiedSourcesBadge: "சரிபார்க்கப்பட்ட இலங்கை பொது ஆதாரங்கள்",
    heroTitle: "இலங்கை குறித்த உங்கள் நம்பகமான வழிகாட்டி.",
    heroSubtitle:
      "இலங்கையின் பொது சேவைகள், சட்டங்கள், கல்வி, சுகாதாரம் மற்றும் பலவற்றைப் பற்றி எதையும் கேளுங்கள். நம்பகமான ஆதாரங்களுடன் தெளிவான பதில்களைப் பெறுங்கள்.",
    popularQuestionsTitle: "பிரபலமான பொதுமக்கள் கேள்விகள்",
    clickToStart: "தொடங்க ஒரு கேள்வியை அழுத்தவும்",
    importantNoticesTitle: "முக்கிய பொது அறிவிப்புகள்",
    updatedLabel: "புதுப்பிப்பு: 04 டிசம் 2026",
    trendingQuestionsTitle: "அதிகம் கேட்கப்படும் கேள்விகள்",
    composerPlaceholder: "இலங்கை பற்றி எதையும் கேளுங்கள்...",
    composerFollowUpPlaceholder: "தொடர் கேள்வி கேளுங்கள்...",
    attachPdf: "PDF இணைக்க",
    voiceInput: "குரல்",
    voiceListening: "கேட்கிறது...",
    send: "அனுப்பு",
    trustFooterDisclaimer:
      "LankaCivic சரிபார்க்கப்பட்ட இலங்கை பொது ஆதாரங்களின் அடிப்படையில் பதிலளிக்கிறது. இது அரசாங்கத்தின் அதிகாரப்பூர்வ ஒப்புதல் அல்ல.",
    trustBannerTitle: "அதிகாரப்பூர்வ பொது பதிவுகளின் அடிப்படையில்",
    trustBannerBody:
      "ஒவ்வொரு பதிலும் இலங்கை அமைச்சுகள், வர்த்தமானிகள் அல்லது சுற்றறிக்கைகளை மேற்கோள் காட்டுகிறது. கட்டணங்கள் மற்றும் திகதிகளை இணைக்கப்பட்ட மூலத்தில் உறுதிப்படுத்தவும்.",
    lankasaviAnswer: "LankaCivic பதில்",
    sampleUiPreview: "சரிபார்க்கப்பட்ட சுருக்கம்",
    listen: "கேளுங்கள்",
    stopListening: "நிறுத்து",
    saveConversation: "சேமி",
    saved: "சேமிக்கப்பட்டது",
    translatedFrom: (lang) => `${lang} மொழியிலிருந்து மொழிபெயர்க்கப்பட்டது`,
    viewOriginalAlongside: "மூல மொழியுடன் ஒப்பிடுக",
    hideOriginal: "ஒப்பீட்டை மறை",
    officialSourcesTitle: "அதிகாரப்பூர்வ ஆதாரங்கள்",
    documentsCited: (count) => `${count} ஆவணங்கள் மேற்கோள் காட்டப்பட்டுள்ளன`,
    viewSource: "ஆதாரத்தைக் காண்க",
    helpful: "பயனுள்ளது",
    notHelpful: "பயனில்லை",
    feedbackThanks: "நன்றி — உங்கள் கருத்து சேவையை மேம்படுத்த உதவுகிறது.",
    reportIncorrect: "தவறான தகவலைப் புகாரளிக்கவும்",
    followUpLabel: "தொடர் கேள்விகள்:",
    searchingSources: "இலங்கை அரச வர்த்தமானிகள் மற்றும் இணையதளங்களைத் தேடுகிறது...",
    verifyingDates: "சுற்றறிக்கை திகதிகள் மற்றும் நிறுவனங்களைச் சரிபார்க்கிறது...",
    formattingSummary: "தெளிவான பொதுமக்கள் விளக்கத்தைத் தயாரிக்கிறது...",
    docViewerTitle: "அதிகாரப்பூர்வ ஆவணப் பார்வை",
    publishedLabel: "வெளியீடு",
    verifiedLabel: "சரிபார்த்தது",
    originalLabel: "மூலம்",
    downloadPdf: "PDF சுருக்கத்தைப் பதிவிறக்கு",
    downloading: "பதிவிறக்கத்திற்குத் தயார்",
    closeViewer: "ஆவணப் பார்வையை மூடு",
    pageOf: (page, total) => `பக்கம் ${page} / ${total}`,
    statusVerified: "சரிபார்க்கப்பட்டது",
    statusOutdated: "பழையது / மாற்றப்பட்டது",
    statusUnavailable: "ஆதாரம் கிடைக்கவில்லை",
    languageNames: {
      en: "ஆங்கிலம் (English)",
      si: "சிங்களம் (සිංහල)",
      ta: "தமிழ்",
    },
    settingsModalTitle: "அணுகல்தன்மை & விருப்பங்கள்",
    settingsAccessibilityLabel: "குடிமகன் அணுகல்தன்மை",
    largeTextTitle: "பெரிய தெளிவான எழுத்து",
    largeTextDesc: "பட்டியல் மற்றும் பதில்களில் எழுத்து அளவைப் பெரிதாக்கும்.",
    highContrastTitle: "தெளிவான எல்லைக் கோடுகள்",
    highContrastDesc: "அட்டைகள் மற்றும் பொத்தான்களைத் தெளிவாகப் பிரித்துக் காட்டும்.",
    preferredLangTitle: "விருப்பமான பதில் மொழி",
    demoStatesTitle: "பதில் நிலைகளைச் சோதிக்கவும்",
    demoStatesDesc:
      "பழைய சுற்றறிக்கை எச்சரிக்கை அல்லது ஆதாரமற்ற நிலைகளைக் காண்க.",
    triggerOutdatedDemo: "பழைய தகவல் எச்சரிக்கை",
    triggerNoInfoDemo: "ஆதாரம் இல்லாத நிலை",
    reportModalTitle: "தவறான அல்லது பழைய தகவலைப் புகாரளிக்கவும்",
    reportModalDesc:
      "பொதுத் தகவல்களைச் சரியாக வைத்திருக்க உதவுங்கள்.",
    reportReasonLabel: "சிக்கலின் வகை",
    reportDetailsLabel: "விவரங்கள் (விருப்பத்தேர்வு)",
    reportSubmit: "புகாரை அனுப்பு",
    reportCancel: "ரத்து செய்",
    reportSuccess: "புகார் பதிவு செய்யப்பட்டது. நன்றி.",
    topicEmptyTitle: (topic) => `${topic} குறித்து கேளுங்கள்`,
    topicEmptySubtitle:
      "கீழே கேள்வியைத் தட்டச்சு செய்யவும் அல்லது பொதுவான கேள்வியைத் தேர்ந்தெடுக்கவும்.",
    officialPortalsLabel: "கண்காணிக்கப்படும் அதிகாரப்பூர்வ தளங்கள்",
    readInOtherLang: "பதில் மொழியை மாற்றுக",
  },
};
