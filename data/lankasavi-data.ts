import {
  AssistantMessageData,
  Conversation,
  Language,
  OfficialSource,
  PublicNotice,
  SuggestedQuestionCard,
  TopicInfo,
  TrendingQuestion,
} from "@/types/lankasavi";

export const OFFICIAL_SOURCES: Record<string, OfficialSource> = {
  drpNicGuide: {
    id: "drp-nic-guide",
    title: {
      en: "NIC Renewal Instructions & Application Guide (DRP/1/7)",
      si: "ජාතික හැඳුනුම්පත අලුත් කිරීමේ උපදෙස් (DRP/1/7)",
      ta: "தேசிய அடையாள அட்டை புதுப்பித்தல் வழிகாட்டி (DRP/1/7)",
    },
    institution: {
      en: "Department for Registration of Persons",
      si: "පුද්ගලයන් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව",
      ta: "ஆட்பதிவுத் திணைக்களம்",
    },
    sourceType: "PDF",
    publishedDate: "14 Oct 2026",
    lastVerifiedDate: "02 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "drp.gov.lk",
    url: "https://drp.gov.lk/web/index.php/en/services/nic-renewal",
    status: "verified",
    documentCode: "DRP/1/7/8",
    fileSize: "380 KB",
    pageCount: 2,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Procedure for Renewal or Replacement of National Identity Card",
          paragraphs: [
            "1. Applicants renewing a damaged, faded, or outdated NIC must submit Form DRP/1/7/8 certified by the Grama Niladhari and countersigned by the Divisional Secretary.",
            "2. Required attachments include the existing NIC (or a certified police extract if lost), original Birth Certificate, and an ICAO-compliant photograph receipt obtained from an authorized studio.",
            "3. Standard applications are processed via the local Divisional Secretariat within 2 to 4 weeks. Urgent applications may use the One-Day Service at Battaramulla or provincial offices with an online appointment.",
          ],
        },
        {
          pageNumber: 2,
          heading: "Authorized Service Points & Verification",
          paragraphs: [
            "Provincial One-Day Service offices operate in Galle, Kandy, Kurunegala, and Vavuniya. Applicants must bring original civil documents for biometric verification.",
            "Note: This preview summarizes sample UI reference records. Always verify current slot availability on drp.gov.lk before visiting.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "ජාතික හැඳුනුම්පත අලුත් කිරීමේ හෝ නැවත නිකුත් කිරීමේ ක්‍රියාපටිපාටිය",
          paragraphs: [
            "1. හානි වූ හෝ අපැහැදිලි ජාතික හැඳුනුම්පතක් අලුත් කිරීම සඳහා ග්‍රාම නිලධාරී සහ ප්‍රාදේශීය ලේකම් විසින් සහතික කළ DRP/1/7/8 අයදුම්පත ඉදිරිපත් කළ යුතුය.",
            "2. පවතින ජාතික හැඳුනුම්පත (නැතිවී ඇත්නම් පොලිස් වාර්තාව), මුල් උප්පැන්න සහතිකය සහ බලයලත් ඡායාරූපාගාරයකින් ලබාගත් ICAO ප්‍රමිතියේ ඡායාරූප කුවිතාන්සිය අමුණන්න.",
            "3. සාමාන්‍ය සේවාව ප්‍රාදේශීය ලේකම් කාර්යාලය හරහා සති 2-4 කින් සිදු කෙරේ. එක්දින සේවාව බත්තරමුල්ල හෝ පළාත් කාර්යාලවලින් වෙන්කරවා ගත හැක.",
          ],
        },
        {
          pageNumber: 2,
          heading: "බලයලත් සේවා මධ්‍යස්ථාන",
          paragraphs: [
            "ගාල්ල, මහනුවර, කුරුණෑගල සහ වවුනියාව යන පළාත් කාර්යාලවලින්ද එක්දින සේවාව ලබා ගත හැක.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "தேசிய அடையாள அட்டையை புதுப்பித்தல் அல்லது மாற்றுதல்",
          paragraphs: [
            "1. சேதமடைந்த அல்லது பழைய அடையாள அட்டையை புதுப்பிக்க கிராம அலுவலர் மற்றும் பிரதேச செயலாளரால் சான்றளிக்கப்பட்ட DRP/1/7/8 விண்ணப்பப் படிவத்தைச் சமர்ப்பிக்க வேண்டும்.",
            "2. தற்போதைய அடையாள அட்டை (தொலைந்திருந்தால் பொலிஸ் அறிக்கை), அசல் பிறப்புச் சான்றிதழ் மற்றும் அங்கீகரிக்கப்பட்ட புகைப்பட நிலைய ICAO ரசீது இணைக்கப்பட வேண்டும்.",
            "3. சாதாரண சேவை பிரதேச செயலகம் வழியாக 2-4 வாரங்களில் வழங்கப்படும். ஒரு நாள் சேவைக்கு பத்தரமுல்லை அல்லது மாகாண அலுவலகங்களில் முன்பதிவு செய்யலாம்.",
          ],
        },
        {
          pageNumber: 2,
          heading: "மாகாண சேவை நிலையங்கள்",
          paragraphs: [
            "காலி, கண்டி, குருநாகல் மற்றும் வவுனியா ஆகிய மாகாண அலுவலகங்களிலும் ஒரு நாள் சேவை செயல்படுகிறது.",
          ],
        },
      ],
    },
  },
  drpFeeGazette: {
    id: "drp-fee-gazette",
    title: {
      en: "Registration of Persons Fee Schedule (Extraordinary Gazette)",
      si: "පුද්ගලයන් ලියාපදිංචි කිරීමේ ගාස්තු උපලේඛනය (අති විශේෂ ගැසට්)",
      ta: "ஆட்பதிவு கட்டண அட்டவணை (அதிவிசேட வர்த்தமானி)",
    },
    institution: {
      en: "Ministry of Public Security",
      si: "මහජන ආරක්ෂක අමාත්‍යාංශය",
      ta: "பொதுப் பாதுகாப்பு அமைச்சு",
    },
    sourceType: "Gazette",
    publishedDate: "08 Aug 2026",
    lastVerifiedDate: "01 Dec 2026",
    originalLanguage: "si",
    availableLanguages: ["en", "si"],
    domain: "documents.gov.lk",
    url: "https://documents.gov.lk",
    status: "verified",
    documentCode: "Gazette 2396/18",
    fileSize: "215 KB",
    pageCount: 1,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Prescribed Fees under Registration of Persons Act",
          paragraphs: [
            "Normal NIC renewal or amendment service: LKR 500.",
            "One-Day Priority Service (Battaramulla & Provincial Hubs): LKR 2,000.",
            "Duplicate NIC in case of loss: Additional surcharge applies as specified in Schedule II.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "පුද්ගලයන් ලියාපදිංචි කිරීමේ පනත යටතේ නියමිත ගාස්තු",
          paragraphs: [
            "සාමාන්‍ය ජාතික හැඳුනුම්පත් අලුත් කිරීම / සංශෝධනය: රු. 500.",
            "එක්දින ප්‍රමුඛතා සේවාව (බත්තරමුල්ල සහ පළාත් කාර්යාල): රු. 2,000.",
            "නැති වූ හැඳුනුම්පත් සඳහා අනුපිටපත් ගාස්තු II වැනි උපලේඛනය අනුව අදාළ වේ.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "ஆட்பதிவுச் சட்டத்தின் கீழ் நிர்ணயிக்கப்பட்ட கட்டணங்கள்",
          paragraphs: [
            "சாதாரண புதுப்பித்தல் / திருத்தம்: LKR 500.",
            "ஒரு நாள் முன்னுரிமைச் சேவை: LKR 2,000.",
            "தொலைந்த அட்டைக்கான நகல் கட்டணம் அட்டவணை II இன் படி பொருந்தும்.",
          ],
        },
      ],
    },
  },
  ugcHandbook: {
    id: "ugc-handbook",
    title: {
      en: "University Admissions Handbook & Online Intake Notice (2026/2027)",
      si: "විශ්වවිද්‍යාල ප්‍රවේශ අත්පොත සහ මාර්ගගත අයදුම්පත් නිවේදනය",
      ta: "பல்கலைக்கழக அனுமதி கையேடு மற்றும் இணையவழி விண்ணப்ப அறிவிப்பு",
    },
    institution: {
      en: "University Grants Commission (UGC)",
      si: "විශ්වවිද්‍යාල ප්‍රතිපාදන කොමිෂන් සභාව",
      ta: "பல்கலைக்கழக மானியங்கள் ஆணைக்குழு",
    },
    sourceType: "Official Website",
    publishedDate: "19 Nov 2026",
    lastVerifiedDate: "03 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "ugc.ac.lk",
    url: "https://www.ugc.ac.lk",
    status: "verified",
    documentCode: "UGC/ADM/2026",
    fileSize: "1.4 MB",
    pageCount: 2,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "State University Admission Calendar",
          paragraphs: [
            "1. Online applications open within 14 days following the release of G.C.E. A/L re-scrutiny / final Z-score lists by the Department of Examinations.",
            "2. Eligible candidates must submit applications exclusively through the UGC online admission portal (ugc.ac.lk) using their A/L index number and NIC.",
            "3. Aptitude test schedules for Architecture, Design, IT, and Performing Arts are published separately by respective universities.",
          ],
        },
        {
          pageNumber: 2,
          heading: "Key Documents Required for Registration",
          paragraphs: [
            "Keep your certified A/L result sheet, Birth Certificate, School Leaving Certificate, and NIC ready before completing the online preferences.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "රාජ්‍ය විශ්වවිද්‍යාල ප්‍රවේශ කාලසටහන",
          paragraphs: [
            "1. අ.පො.ස. උසස් පෙළ අවසන් ප්‍රතිඵල සහ Z-ලකුණු නිකුත් කිරීමෙන් දින 14ක් ඇතුළත මාර්ගගත අයදුම්පත් විවෘත කෙරේ.",
            "2. සුදුසුකම් ලත් සිසුන් ugc.ac.lk වෙබ් අඩවිය හරහා පමණක් අයදුම් කළ යුතුය.",
          ],
        },
        {
          pageNumber: 2,
          heading: "අවශ්‍ය ලියකියවිලි",
          paragraphs: [
            "සහතික කළ උසස් පෙළ ප්‍රතිඵල පත්‍රය, උප්පැන්න සහතිකය සහ ජාතික හැඳුනුම්පත සූදානම් කර තබා ගන්න.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "அரச பல்கலைக்கழக அனுமதி கால அட்டவணை",
          paragraphs: [
            "1. க.பொ.த. உயர்தர இறுதி Z-புள்ளிகள் வெளியிடப்பட்ட 14 நாட்களுக்குள் இணையவழி விண்ணப்பங்கள் திறக்கப்படும்.",
            "2. தகுதியான மாணவர்கள் ugc.ac.lk இணையதளம் மூலம் மட்டுமே விண்ணப்பிக்க வேண்டும்.",
          ],
        },
        {
          pageNumber: 2,
          heading: "தேவையான ஆவணங்கள்",
          paragraphs: [
            "உயர்தர பெறுபேற்றுத் தாள், பிறப்புச் சான்றிதழ் மற்றும் தேசிய அடையாள அட்டையைத் தயாராக வைத்திருக்கவும்.",
          ],
        },
      ],
    },
  },
  healthDirectory: {
    id: "health-directory",
    title: {
      en: "National Hospital & Regional Clinic Network Directory",
      si: "ජාතික රෝහල් සහ ප්‍රාදේශීය සායන ජාල නාමාවලිය",
      ta: "தேசிய வைத்தியசாலை மற்றும் பிராந்திய மருத்துவமனை விபரக்கோவை",
    },
    institution: {
      en: "Ministry of Health",
      si: "සෞඛ්‍ය අමාත්‍යාංශය",
      ta: "சுகாதார அமைச்சு",
    },
    sourceType: "Official Website",
    publishedDate: "10 Nov 2026",
    lastVerifiedDate: "04 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "health.gov.lk",
    url: "https://www.health.gov.lk",
    status: "verified",
    documentCode: "MOH/DIR/2026",
    fileSize: "540 KB",
    pageCount: 1,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Locating Nearest Public Healthcare Facilities",
          paragraphs: [
            "1. Sri Lanka's public health system operates through Primary Medical Care Units (PMCU), Divisional Hospitals, Base Hospitals, District General Hospitals, and National/Teaching Hospitals.",
            "2. For urgent emergencies across all 25 districts, citizens can call 1990 (Suwa Seriya Free Pre-Hospital Ambulance Service) 24/7.",
            "3. Outpatient departments (OPD) at Divisional and Base Hospitals typically operate from 8:00 AM to 4:00 PM on weekdays and Saturday mornings, with 24-hour Emergency Treatment Units (ETU).",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "ළඟම ඇති රජයේ රෝහල සොයා ගැනීම",
          paragraphs: [
            "1. ප්‍රාථමික වෛද්‍ය සත්කාර ඒකක, ප්‍රාදේශීය රෝහල්, මූලික රෝහල්, දිස්ත්‍රික් මහ රෝහල් සහ ශික්ෂණ රෝහල් හරහා නොමිලේ ප්‍රතිකාර ලබා ගත හැක.",
            "2. හදිසි අවස්ථා සඳහා දිවයින පුරා 1990 සුව සැරිය ගිලන්රථ සේවාව පැය 24 පුරා නොමිලේ අමතන්න.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "அருகிலுள்ள அரச மருத்துவமனையைக் கண்டறிதல்",
          paragraphs: [
            "1. ஆரம்ப மருத்துவ பராமரிப்பு அலகுகள், பிரதேச வைத்தியசாலைகள், ஆதார வைத்தியசாலைகள் மற்றும் மாவட்ட பொது வைத்தியசாலைகளில் இலவச சிகிச்சை வழங்கப்படுகிறது.",
            "2. அவசர மருத்துவ உதவிக்கு 24 மணி நேரமும் 1990 சுவ செரிய இலவச ஆம்புலன்ஸ் சேவையை அழைக்கலாம்.",
          ],
        },
      ],
    },
  },
  motorTrafficAct: {
    id: "motor-traffic-act",
    title: {
      en: "Motor Traffic (Demerit & Fixed Fine Revisions) Gazette",
      si: "මෝටර් රථ ප්‍රවාහන (දඩ මුදල් සහ රෙගුලාසි සංශෝධන) ගැසට් පත්‍රය",
      ta: "மோட்டார் போக்குவரத்து (அபராதம் மற்றும் விதி திருத்தங்கள்) வர்த்தமானி",
    },
    institution: {
      en: "Ministry of Transport, Highways, Ports & Civil Aviation",
      si: "ප්‍රවාහන හා මහාමාර්ග අමාත්‍යාංශය",
      ta: "போக்குவரத்து மற்றும் நெடுஞ்சாலைகள் அமைச்சு",
    },
    sourceType: "Gazette",
    publishedDate: "22 Sep 2026",
    lastVerifiedDate: "02 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "dmt.gov.lk",
    url: "https://dmt.gov.lk",
    status: "verified",
    documentCode: "Gazette 2402/11",
    fileSize: "490 KB",
    pageCount: 1,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Key Road Safety & Traffic Enforcement Updates",
          paragraphs: [
            "1. Digital spot-fine settlement options via GovPay are expanding across major police divisions alongside traditional post-office payments within 14 days.",
            "2. Mandatory third-party insurance, valid Revenue Licence, and emission test certificates must be carried or verifiable upon inspection.",
            "3. Stricter enforcement applies to mobile phone use while driving, crossing double white lines, and helmet safety for motorcycle pillion riders.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "මාර්ග ආරක්ෂාව සහ රථවාහන නීති යාවත්කාලීන කිරීම්",
          paragraphs: [
            "1. දින 14ක් ඇතුළත තැපැල් කාර්යාල මෙන්ම GovPay ඩිජිටල් ගෙවීම් ක්‍රම හරහාද ස්ථානීය දඩ ගෙවීමේ පහසුකම් පුළුල් කර ඇත.",
            "2. වලංගු ආදායම් බලපත්‍රය, රක්ෂණ සහතිකය සහ දුම් පරීක්ෂණ වාර්තාව වාහනයේ තබා ගැනීම අනිවාර්ය වේ.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "சாலை பாதுகாப்பு மற்றும் போக்குவரத்து விதி புதுப்பிப்புகள்",
          paragraphs: [
            "1. 14 நாட்களுக்குள் தபால் நிலையங்கள் மற்றும் GovPay டிஜிட்டல் கட்டண முறை மூலம் இடத்திலேயே அபராதம் செலுத்தும் வசதிகள் விரிவுபடுத்தப்பட்டுள்ளன.",
            "2. செல்லுபடியாகும் வருமான அனுமதிப்பத்திரம், காப்புறுதி மற்றும் புகைப் பரிசோதனைச் சான்றிதழ் கட்டாயமாகும்.",
          ],
        },
      ],
    },
  },
  agriSubsidyCircular: {
    id: "agri-subsidy-circular",
    title: {
      en: "Agricultural Input Subsidy Circular No. 2026/08 (Maha Season)",
      si: "මහ කන්නයේ කෘෂි යෙදවුම් සහනාධාර චක්‍රලේඛ අංක 2026/08",
      ta: "பெரும்போக விவசாய உள்ளீட்டு மானிய சுற்றறிக்கை இல. 2026/08",
    },
    institution: {
      en: "Ministry of Agriculture & Plantation Industries",
      si: "කෘෂිකර්ම හා වැවිලි කර්මාන්ත අමාත්‍යාංශය",
      ta: "விவசாய மற்றும் பெருந்தோட்ட கைத்தொழில் அமைச்சு",
    },
    sourceType: "Circular",
    publishedDate: "28 Nov 2026",
    lastVerifiedDate: "04 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "agrimin.gov.lk",
    url: "https://www.agrimin.gov.lk",
    status: "verified",
    documentCode: "AGR/SUB/2026/08",
    fileSize: "420 KB",
    pageCount: 4,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Maha Season 2026/2027 — Farmer Fertilizer & Seed Support Scheme",
          paragraphs: [
            "1. Eligible paddy and maize farmers cultivating up to 2 hectares are entitled to the seasonal input allowance credited directly to their registered bank account.",
            "2. Applications must be verified by the Agriculture Research and Production Assistant (ARPA) at the respective Agrarian Service Centre prior to 20 December 2026.",
            "3. Required attachments: Copy of National Identity Card, certified cultivation register extract, and active bank passbook page.",
          ],
        },
        {
          pageNumber: 2,
          heading: "Disbursement & Grievance Redressal",
          paragraphs: [
            "Payments are disbursed in two tranches aligned with land preparation and top-dressing stages. Farmers with land-registry disputes may submit a Grama Niladhari cultivation confirmation.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "2026/2027 මහ කන්නය — ගොවි පොහොර සහ බීජ සහනාධාර වැඩසටහන",
          paragraphs: [
            "1. හෙක්ටයාර 2ක් දක්වා වී සහ බඩඉරිඟු වගා කරන සුදුසුකම් ලත් ගොවීන්ට සෘජුවම බැංකු ගිණුමට සහනාධාර මුදල් බැර කෙරේ.",
            "2. 2026 දෙසැම්බර් 20ට පෙර අදාළ ගොවිජන සේවා මධ්‍යස්ථානයේ කෘෂිකර්ම පර්යේෂණ හා නිෂ්පාදන සහකාර (ARPA) විසින් අයදුම්පත් සත්‍යාපනය කළ යුතුය.",
            "3. අවශ්‍ය ලේඛන: ජාතික හැඳුනුම්පතේ පිටපතක්, වගා ලේඛන උපුටනය සහ බැංකු ගිණුම් පොතේ පිටපත.",
          ],
        },
        {
          pageNumber: 2,
          heading: "මුදල් නිදහස් කිරීම",
          paragraphs: [
            "බිම් සැකසීම සහ පොහොර යෙදීමේ අදියර අනුව වාරික දෙකකින් ගෙවීම් සිදු කෙරේ.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "பெரும்போகம் 2026/2027 — விவசாய உர மற்றும் விதை மானியத் திட்டம்",
          paragraphs: [
            "1. 2 ஹெக்டேயர் வரை நெல் மற்றும் சோளம் பயிரிடும் தகுதியான விவசாயிகளுக்கு மானியத் தொகை நேரடியாக வங்கிக் கணக்கில் வரவு வைக்கப்படும்.",
            "2. 2026 டிசம்பர் 20க்கு முன்னர் கமநல சேவை நிலையத்தின் விவசாய ஆராய்ச்சி மற்றும் உற்பத்தி உதவியாளர் (ARPA) மூலம் விண்ணப்பங்கள் உறுதிப்படுத்தப்பட வேண்டும்.",
            "3. தேவையான ஆவணங்கள்: தேசிய அடையாள அட்டை நகல், சான்றளிக்கப்பட்ட பயிர்ச்செய்கை பதிவேடு மற்றும் வங்கிக் கணக்குப் புத்தக நகல்.",
          ],
        },
        {
          pageNumber: 2,
          heading: "கொடுப்பனவு முறை",
          paragraphs: [
            "நிலம் தயாரிப்பு மற்றும் உரமிடும் கட்டங்களுக்கு ஏற்ப இரண்டு தவணைகளில் பணம் விடுவிக்கப்படும்.",
          ],
        },
      ],
    },
  },
  drivingLicenceGuide: {
    id: "driving-licence-guide",
    title: {
      en: "New & Renewal Driving Licence Application Guidelines",
      si: "නව රියදුරු බලපත්‍ර සහ අලුත් කිරීමේ මාර්ගෝපදේශ",
      ta: "புதிய மற்றும் புதுப்பித்தல் சாரதி அனுமதிப்பத்திர வழிகாட்டுதல்",
    },
    institution: {
      en: "Department of Motor Traffic (DMT)",
      si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව",
      ta: "மோட்டார் போக்குவரத்துத் திணைக்களம்",
    },
    sourceType: "Official Website",
    publishedDate: "05 Oct 2026",
    lastVerifiedDate: "01 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "dmt.gov.lk",
    url: "https://dmt.gov.lk",
    status: "verified",
    documentCode: "DMT/DL/2026",
    fileSize: "310 KB",
    pageCount: 1,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Steps to Obtain a Sri Lankan Driving Licence",
          paragraphs: [
            "1. Obtain a Medical Fitness Certificate from the National Transport Medical Institute (NTMI) at Nugegoda or a district NTMI branch.",
            "2. Book an appointment at Werahera or a district DMT office with your NIC, original Birth Certificate, and NTMI medical certificate to sit the written theory exam and receive a Learner's Permit.",
            "3. After the mandatory practice period (minimum 3 months for light vehicles), complete the practical driving test to receive your temporary licence and smart card.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "රියදුරු බලපත්‍රයක් ලබා ගැනීමේ පියවර",
          paragraphs: [
            "1. ජාතික ප්‍රවාහන වෛද්‍ය ආයතනයෙන් (NTMI) වෛද්‍ය යෝග්‍යතා සහතිකයක් ලබා ගන්න.",
            "2. හැඳුනුම්පත, උප්පැන්න සහතිකය සහ වෛද්‍ය සහතිකය සමඟ වේරහැර හෝ දිස්ත්‍රික් DMT කාර්යාලයේ ලිඛිත පරීක්ෂණයට පෙනී සිට පුහුණු බලපත්‍රය ලබා ගන්න.",
            "3. අවම වශයෙන් මාස 3කට පසු ප්‍රායෝගික පරීක්ෂණයෙන් සමත් වී රියදුරු බලපත්‍රය ලබා ගත හැක.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "சாரதி அனுமதிப்பத்திரம் பெறுவதற்கான படிகள்",
          paragraphs: [
            "1. தேசிய போக்குவரத்து மருத்துவ நிறுவனத்தில் (NTMI) மருத்துவத் தகுதிச் சான்றிதழைப் பெறவும்.",
            "2. தேசிய அடையாள அட்டை, பிறப்புச் சான்றிதழ் மற்றும் மருத்துவச் சான்றிதழுடன் வெரஹெர அல்லது மாவட்ட DMT அலுவலகத்தில் எழுத்துத் தேர்வில் பங்கேற்று பழகுநர் அனுமதிப்பத்திரம் பெறவும்.",
            "3. குறைந்தது 3 மாதங்களுக்குப் பிறகு செய்முறைத் தேர்வில் தேர்ச்சி பெற்று சாரதி அனுமதிப்பத்திரத்தைப் பெறலாம்.",
          ],
        },
      ],
    },
  },
  cbslInflationReport: {
    id: "cbsl-inflation-report",
    title: {
      en: "Monthly CCPI & NCPI Inflation Press Release (November 2026)",
      si: "මාසික CCPI සහ NCPI උද්ධමන මාධ්‍ය නිවේදනය (2026 නොවැම්බර්)",
      ta: "மாதாந்த CCPI மற்றும் NCPI பணவீக்க அறிக்கை (நவம்பர் 2026)",
    },
    institution: {
      en: "Central Bank of Sri Lanka & Dept. of Census and Statistics",
      si: "ශ්‍රී ලංකා මහ බැංකුව සහ ජනලේඛන හා සංඛ්‍යාලේඛන දෙපාර්තමේන්තුව",
      ta: "இலங்கை மத்திய வங்கி மற்றும் தொகைமதிப்பு புள்ளிவிபரத் திணைக்களம்",
    },
    sourceType: "Statistical Report",
    publishedDate: "30 Nov 2026",
    lastVerifiedDate: "04 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "cbsl.gov.lk",
    url: "https://www.cbsl.gov.lk",
    status: "verified",
    documentCode: "CBSL/STAT/2026-11",
    fileSize: "640 KB",
    pageCount: 1,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Consumer Price Index Summary (Sample Prototype Data)",
          paragraphs: [
            "Colombo Consumer Price Index (CCPI, 2021=100) year-on-year headline inflation is reported in the illustrative prototype dataset at ~2.1% for November 2026, remaining within the Central Bank's medium-term target band of ~5%.",
            "Note: For live monthly official CPI figures, consult statistics.gov.lk and cbsl.gov.lk directly.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "පාරිභෝගික මිල දර්ශක සාරාංශය (නියැදි දත්ත)",
          paragraphs: [
            "කොළඹ පාරිභෝගික මිල දර්ශකය (CCPI) මත පදනම් වූ වාර්ෂික උද්ධමනය නියැදි දත්ත අනුව 2.1% ක් ලෙස දැක්වේ. සජීවී නිල දත්ත සඳහා cbsl.gov.lk සහ statistics.gov.lk පරීක්ෂා කරන්න.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "நுகர்வோர் விலைச் சுட்டெண் சுருக்கம் (மாதிரி தரவு)",
          paragraphs: [
            "கொழும்பு நுகர்வோர் விலைச் சுட்டெண் (CCPI) அடிப்படையிலான வருடாந்த பணவீக்கம் மாதிரி தரவில் 2.1% ஆகக் காட்டப்பட்டுள்ளது. நேரடி அதிகாரப்பூர்வ புள்ளிவிவரங்களுக்கு cbsl.gov.lk ஐப் பார்க்கவும்.",
          ],
        },
      ],
    },
  },
  jaffnaFortHeritage: {
    id: "jaffna-fort-heritage",
    title: {
      en: "Jaffna Fort Archaeological Conservation & Heritage Dossier",
      si: "යාපනය කොටුව පුරාවිද්‍යා සංරක්ෂණ හා උරුම වාර්තාව",
      ta: "யாழ்ப்பாணக் கோட்டை தொல்லியல் பாதுகாப்பு மற்றும் பாரம்பரிய ஆவணம்",
    },
    institution: {
      en: "Department of Archaeology & Central Cultural Fund",
      si: "පුරාවිද්‍යා දෙපාර්තමේන්තුව සහ මධ්‍යම සංස්කෘතික අරමුදල",
      ta: "தொல்லியல் திணைக்களம் மற்றும் மத்திய கலாச்சார நிதியம்",
    },
    sourceType: "Official Website",
    publishedDate: "12 Jul 2026",
    lastVerifiedDate: "29 Nov 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "archaeology.gov.lk",
    url: "https://www.archaeology.gov.lk",
    status: "verified",
    documentCode: "ARCH/JAF/04",
    fileSize: "1.1 MB",
    pageCount: 1,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Historical Evolution of Jaffna Fort (1618–Present)",
          paragraphs: [
            "Originally built by the Portuguese in 1618 under Philip de Oliveira and later captured and substantially rebuilt into its iconic pentagonal star-fortress layout by the Dutch in 1658.",
            "Constructed primarily with coral limestone, the fort served administrative, military, and ecclesiastical functions, housing the Kruys Kerk (Dutch Reformed Church) and Governor's residence.",
            "Restoration led by the Department of Archaeology and the Central Cultural Fund has conserved the ramparts, moat, and Queen's House for public heritage access.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "යාපනය කොටුවේ ඓතිහාසික විකාශනය",
          paragraphs: [
            "1618 දී පෘතුගීසීන් විසින් මුලින් ඉදිකරන ලද අතර 1658 දී ලන්දේසීන් විසින් අත්පත් කරගෙන පංචාස්‍රාකාර තරු හැඩැති බලකොටුවක් ලෙස ප්‍රතිනිර්මාණය කරන ලදී.",
            "හිරිගල් පාෂාණ යොදා ඉදිකරන ලද මෙය පුරාවිද්‍යා දෙපාර්තමේන්තුව විසින් සංරක්ෂණය කර මහජන නැරඹුම සඳහා විවෘත කර ඇත.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "யாழ்ப்பாணக் கோட்டையின் வரலாற்றுப் பின்னணி",
          paragraphs: [
            "1618 இல் போர்த்துகீசியரால் கட்டப்பட்டு, 1658 இல் டச்சுக்காரர்களால் கைப்பற்றப்பட்டு ஐங்கோண நட்சத்திர வடிவக் கோட்டையாக மறுகட்டமைக்கப்பட்டது.",
            "பவளச் சுண்ணாம்புக் கற்களால் கட்டப்பட்ட இக்கோட்டை தற்போது தொல்லியல் திணைக்களத்தால் பாதுகாக்கப்பட்டு பொதுமக்கள் பார்வைக்குத் திறக்கப்பட்டுள்ளது.",
          ],
        },
      ],
    },
  },
  fuelGazette: {
    id: "fuel-gazette",
    title: {
      en: "Gazette No. 2412/04 — Monthly Fuel Price Formula Revision",
      si: "අංක 2412/04 දරන ගැසට් පත්‍රය — මාසික ඉන්ධන මිල සංශෝධනය",
      ta: "வர்த்தமானி இல. 2412/04 — மாதாந்த எரிபொருள் விலை திருத்தம்",
    },
    institution: {
      en: "Ministry of Power & Energy",
      si: "විදුලිබල හා බලශක්ති අමාත්‍යාංශය",
      ta: "மின்சக்தி மற்றும் எரிசக்தி அமைச்சு",
    },
    sourceType: "Gazette",
    publishedDate: "01 Dec 2026",
    lastVerifiedDate: "04 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si", "ta"],
    domain: "energymin.gov.lk",
    url: "https://energymin.gov.lk",
    status: "verified",
    documentCode: "Gazette 2412/04",
    fileSize: "190 KB",
    pageCount: 1,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Monthly Automated Fuel Pricing Adjustment",
          paragraphs: [
            "Issued under the monthly pricing formula review effective 01 December 2026 for Octane 92 Petrol, Octane 95 Petrol, Auto Diesel, Super Diesel, and Kerosene.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "මාසික ඉන්ධන මිල සූත්‍ර සමාලෝචනය",
          paragraphs: [
            "2026 දෙසැම්බර් 01 සිට ක්‍රියාත්මක වන පරිදි පෙට්‍රල්, ඩීසල් සහ භූමිතෙල් මිල සංශෝධන නිවේදනය කර ඇත.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "மாதாந்த எரிபொருள் விலை சூத்திர மீளாய்வு",
          paragraphs: [
            "2026 டிசம்பர் 01 முதல் அமுலுக்கு வரும் வகையில் பெட்ரோல், டீசல் மற்றும் மண்ணெண்ணெய் விலைகள் திருத்தப்பட்டுள்ளன.",
          ],
        },
      ],
    },
  },
  outdatedTariffGazette: {
    id: "outdated-tariff-gazette",
    title: {
      en: "Electricity Tariff Schedule Circular (July 2023 — Superseded)",
      si: "විදුලි ගාස්තු උපලේඛන චක්‍රලේඛය (2023 ජූලි — යල් පැන ගිය)",
      ta: "மின்சார கட்டண சுற்றறிக்கை (ஜூலை 2023 — காலாவதியானது)",
    },
    institution: {
      en: "Public Utilities Commission of Sri Lanka (PUCSL)",
      si: "ශ්‍රී ලංකා මහජන උපයෝගිතා කොමිෂන් සභාව",
      ta: "இலங்கை பொதுப் பயன்பாடுகள் ஆணைக்குழு",
    },
    sourceType: "Circular",
    publishedDate: "01 Jul 2023",
    lastVerifiedDate: "04 Dec 2026",
    originalLanguage: "en",
    availableLanguages: ["en", "si"],
    domain: "pucsl.gov.lk",
    url: "https://www.pucsl.gov.lk",
    status: "outdated",
    statusNote: {
      en: "Superseded by newer 2025/2026 PUCSL tariff revisions. Do not rely on 2023 block rates for current billing.",
      si: "මෙම 2023 ගාස්තු සංශෝධනය නව 2025/2026 තීරණ මගින් අවලංගු කර ඇත.",
      ta: "இந்த 2023 கட்டண அட்டவணை புதிய 2025/2026 திருத்தங்களால் மாற்றப்பட்டுள்ளது.",
    },
    documentCode: "PUCSL/TAR/2023-07",
    fileSize: "340 KB",
    pageCount: 1,
    previewContent: {
      en: [
        {
          pageNumber: 1,
          heading: "Archived 2023 Tariff Schedule (Historical Reference Only)",
          paragraphs: [
            "WARNING: This document has been superseded by subsequent PUCSL tariff orders. Visit pucsl.gov.lk or ceb.lk for active domestic block rates.",
          ],
        },
      ],
      si: [
        {
          pageNumber: 1,
          heading: "2023 පැරණි විදුලි ගාස්තු උපලේඛනය (සංරක්ෂිත)",
          paragraphs: [
            "අවවාදයයි: මෙම ලේඛනය නව ගාස්තු සංශෝධන මගින් ප්‍රතිස්ථාපනය කර ඇත.",
          ],
        },
      ],
      ta: [
        {
          pageNumber: 1,
          heading: "2023 பழைய மின் கட்டண அட்டவணை",
          paragraphs: [
            "எச்சரிக்கை: இந்த ஆவணம் புதிய கட்டண திருத்தங்களால் மாற்றப்பட்டுள்ளது.",
          ],
        },
      ],
    },
  },
};

export const SUGGESTED_QUESTIONS: SuggestedQuestionCard[] = [
  {
    id: "sq-nic",
    topic: "government",
    iconName: "id-card",
    categoryLabel: {
      en: "Government Services",
      si: "රාජ්‍ය සේවා",
      ta: "அரச சேவைகள்",
    },
    question: {
      en: "What documents do I need to renew my NIC?",
      si: "මගේ ජාතික හැඳුනුම්පත අලුත් කිරීමට අවශ්‍ය ලියකියවිලි මොනවාද?",
      ta: "எனது தேசிய அடையாள அட்டையைப் புதுப்பிக்க என்ன ஆவணங்கள் தேவை?",
    },
    responseKey: "nic-renewal",
  },
  {
    id: "sq-edu",
    topic: "education",
    iconName: "graduation-cap",
    categoryLabel: {
      en: "Education",
      si: "අධ්‍යාපනය",
      ta: "கல்வி",
    },
    question: {
      en: "When will university applications open?",
      si: "විශ්වවිද්‍යාල ප්‍රවේශ අයදුම්පත් විවෘත වන්නේ කවදාද?",
      ta: "பல்கலைக்கழக விண்ணப்பங்கள் எப்போது திறக்கப்படும்?",
    },
    responseKey: "university-admissions",
  },
  {
    id: "sq-health",
    topic: "health",
    iconName: "hospital",
    categoryLabel: {
      en: "Healthcare",
      si: "සෞඛ්‍ය සේවා",
      ta: "சுகாதாரம்",
    },
    question: {
      en: "How can I find a government hospital near me?",
      si: "මට ආසන්න රජයේ රෝහලක් සොයා ගන්නේ කෙසේද?",
      ta: "எனக்கு அருகிலுள்ள அரச வைத்தியசாலையை எவ்வாறு கண்டறிவது?",
    },
    responseKey: "government-hospital",
  },
  {
    id: "sq-laws",
    topic: "laws",
    iconName: "scale",
    categoryLabel: {
      en: "Laws & Regulations",
      si: "නීති හා රෙගුලාසි",
      ta: "சட்டங்கள் & விதிகள்",
    },
    question: {
      en: "Explain the latest changes to traffic regulations.",
      si: "නවතම රථවාහන නීති සංශෝධන පැහැදිලි කරන්න.",
      ta: "சமீபத்திய போக்குவரத்து விதி மாற்றங்களை விளக்கவும்.",
    },
    responseKey: "traffic-regulations",
  },
  {
    id: "sq-agri",
    topic: "agriculture",
    iconName: "sprout",
    categoryLabel: {
      en: "Agriculture",
      si: "කෘෂිකර්මය",
      ta: "விவசாயம்",
    },
    question: {
      en: "What government support is available for farmers?",
      si: "ගොවීන් සඳහා රජයෙන් ලබා දෙන සහනාධාර මොනවාද?",
      ta: "விவசாயிகளுக்கு அரசாங்கம் வழங்கும் உதவிகள் என்ன?",
    },
    responseKey: "farmer-support",
  },
  {
    id: "sq-transport",
    topic: "transport",
    iconName: "car",
    categoryLabel: {
      en: "Transport",
      si: "ප්‍රවාහනය",
      ta: "போக்குவரத்து",
    },
    question: {
      en: "How do I apply for a driving licence?",
      si: "රියදුරු බලපත්‍රයක් සඳහා අයදුම් කරන්නේ කෙසේද?",
      ta: "சாரதி அனுமதிப்பத்திரத்திற்கு எவ்வாறு விண்ணப்பிப்பது?",
    },
    responseKey: "driving-licence",
  },
  {
    id: "sq-economy",
    topic: "economy",
    iconName: "bar-chart-3",
    categoryLabel: {
      en: "Economy",
      si: "ආර්ථිකය",
      ta: "பொருளாதாரம்",
    },
    question: {
      en: "What is the current inflation rate in Sri Lanka?",
      si: "ශ්‍රී ලංකාවේ වත්මන් උද්ධමන අනුපාතය කුමක්ද?",
      ta: "இலங்கையின் தற்போதைய பணவீக்க விகிதம் என்ன?",
    },
    responseKey: "inflation-rate",
  },
  {
    id: "sq-heritage",
    topic: "heritage",
    iconName: "landmark",
    categoryLabel: {
      en: "Heritage",
      si: "උරුමය",
      ta: "பாரம்பரியம்",
    },
    question: {
      en: "Tell me about the history of the Jaffna Fort.",
      si: "යාපනය කොටුවේ ඉතිහාසය ගැන මට කියන්න.",
      ta: "யாழ்ப்பாணக் கோட்டையின் வரலாற்றைக் கூறுங்கள்.",
    },
    responseKey: "jaffna-fort",
  },
];

export const TOPICS: TopicInfo[] = [
  {
    id: "government",
    iconName: "building-2",
    label: {
      en: "Government Services",
      si: "රාජ්‍ය සේවා",
      ta: "அரச சேவைகள்",
    },
    description: {
      en: "NIC, passports, birth certificates, Divisional Secretariats, and Grama Niladhari procedures.",
      si: "ජාතික හැඳුනුම්පත්, විදේශ ගමන් බලපත්‍ර, උප්පැන්න සහතික සහ ප්‍රාදේශීය ලේකම් සේවා.",
      ta: "தேசிய அடையாள அட்டை, கடவுச்சீட்டு, பிறப்புச் சான்றிதழ் மற்றும் பிரதேச செயலக சேவைகள்.",
    },
    officialPortals: ["drp.gov.lk", "immigration.gov.lk", "gov.lk"],
    starterQuestions: {
      en: [
        "What documents do I need to renew my NIC?",
        "How do I obtain a certified copy of a birth certificate?",
      ],
      si: [
        "මගේ ජාතික හැඳුනුම්පත අලුත් කිරීමට අවශ්‍ය ලියකියවිලි මොනවාද?",
        "උප්පැන්න සහතික පිටපතක් ලබා ගන්නේ කෙසේද?",
      ],
      ta: [
        "எனது தேசிய அடையாள அட்டையைப் புதுப்பிக்க என்ன ஆவணங்கள் தேவை?",
        "பிறப்புச் சான்றிதழின் சான்றளிக்கப்பட்ட நகலை எவ்வாறு பெறுவது?",
      ],
    },
  },
  {
    id: "laws",
    iconName: "scale",
    label: {
      en: "Laws & Gazettes",
      si: "නීති හා ගැසට්",
      ta: "சட்டங்கள் & வர்த்தமானிகள்",
    },
    description: {
      en: "Parliamentary Acts, Extraordinary Gazettes, traffic rules, and consumer rights.",
      si: "පාර්ලිමේන්තු පනත්, අති විශේෂ ගැසට් පත්‍ර සහ රථවාහන නීති.",
      ta: "பாராளுமன்றச் சட்டங்கள், அதிவிசேட வர்த்தமானிகள் மற்றும் நுகர்வோர் உரிமைகள்.",
    },
    officialPortals: ["documents.gov.lk", "parliament.lk", "moj.gov.lk"],
    starterQuestions: {
      en: [
        "Explain the latest changes to traffic regulations.",
        "Preview outdated 2023 electricity tariff circular warning",
      ],
      si: [
        "නවතම රථවාහන නීති සංශෝධන පැහැදිලි කරන්න.",
        "2023 පැරණි විදුලි ගාස්තු චක්‍රලේඛය ගැන විමසන්න",
      ],
      ta: [
        "சமீபத்திய போக்குவரத்து விதி மாற்றங்களை விளக்கவும்.",
        "2023 பழைய மின்சார கட்டண சுற்றறிக்கை எச்சரிக்கையைப் பார்க்கவும்",
      ],
    },
  },
  {
    id: "health",
    iconName: "heart-pulse",
    label: {
      en: "Health",
      si: "සෞඛ්‍යය",
      ta: "சுகாதாரம்",
    },
    description: {
      en: "Government hospitals, clinics, 1990 Suwa Seriya emergency care, and public health alerts.",
      si: "රජයේ රෝහල්, සායන, 1990 සුව සැරිය හදිසි සේවා සහ සෞඛ්‍ය නිවේදන.",
      ta: "அரச வைத்தியசாலைகள், 1990 சுவ செரிய அவசர சேவை மற்றும் சுகாதார அறிவிப்புகள்.",
    },
    officialPortals: ["health.gov.lk", "epid.gov.lk", "1990.lk"],
    starterQuestions: {
      en: ["How can I find a government hospital near me?"],
      si: ["මට ආසන්න රජයේ රෝහලක් සොයා ගන්නේ කෙසේද?"],
      ta: ["எனக்கு அருகிலுள்ள அரச வைத்தியசாலையை எவ்வாறு கண்டறிவது?"],
    },
  },
  {
    id: "education",
    iconName: "graduation-cap",
    label: {
      en: "Education",
      si: "අධ්‍යාපනය",
      ta: "கல்வி",
    },
    description: {
      en: "UGC university admissions, Z-scores, G.C.E. O/L & A/L exams, and scholarships.",
      si: "විශ්වවිද්‍යාල ප්‍රවේශය, Z-ලකුණු, සා/පෙළ සහ උ/පෙළ විභාග තොරතුරු.",
      ta: "பல்கலைக்கழக அனுமதி, Z-புள்ளிகள், சாதாரண/உயர்தரப் பரீட்சைகள் மற்றும் புலமைப்பரிசில்கள்.",
    },
    officialPortals: ["ugc.ac.lk", "doenets.lk", "moe.gov.lk"],
    starterQuestions: {
      en: ["When will university applications open?"],
      si: ["විශ්වවිද්‍යාල ප්‍රවේශ අයදුම්පත් විවෘත වන්නේ කවදාද?"],
      ta: ["பல்கலைக்கழக விண்ணப்பங்கள் எப்போது திறக்கப்படும்?"],
    },
  },
  {
    id: "economy",
    iconName: "trending-up",
    label: {
      en: "Economy",
      si: "ආර්ථිකය",
      ta: "பொருளாதாரம்",
    },
    description: {
      en: "Inflation (CCPI/NCPI), Central Bank rates, household statistics, and tax guidelines.",
      si: "උද්ධමනය, මහ බැංකු පොලී අනුපාත, සංඛ්‍යාලේඛන සහ බදු මාර්ගෝපදේශ.",
      ta: "பணவீக்கம், மத்திய வங்கி விகிதங்கள், புள்ளிவிவரங்கள் மற்றும் வரி வழிகாட்டல்கள்.",
    },
    officialPortals: ["cbsl.gov.lk", "statistics.gov.lk", "ird.gov.lk"],
    starterQuestions: {
      en: ["What is the current inflation rate in Sri Lanka?"],
      si: ["ශ්‍රී ලංකාවේ වත්මන් උද්ධමන අනුපාතය කුමක්ද?"],
      ta: ["இலங்கையின் தற்போதைய பணவீக்க விகிதம் என்ன?"],
    },
  },
  {
    id: "agriculture",
    iconName: "sprout",
    label: {
      en: "Agriculture",
      si: "කෘෂිකර්මය",
      ta: "விவசாயம்",
    },
    description: {
      en: "Fertilizer subsidies, Agrarian Service Centres, crop insurance, and seed support.",
      si: "පොහොර සහනාධාර, ගොවිජන සේවා මධ්‍යස්ථාන සහ වගා රක්ෂණ.",
      ta: "உர மானியம், கமநல சேவை நிலையங்கள், பயிர் காப்புறுதி மற்றும் விதை உதவி.",
    },
    officialPortals: ["agrimin.gov.lk", "doa.gov.lk", "agrariandept.gov.lk"],
    starterQuestions: {
      en: ["What government support is available for farmers?"],
      si: ["ගොවීන් සඳහා රජයෙන් ලබා දෙන සහනාධාර මොනවාද?"],
      ta: ["விவசாயிகளுக்கு அரசாங்கம் வழங்கும் உதவிகள் என்ன?"],
    },
  },
  {
    id: "transport",
    iconName: "train-front",
    label: {
      en: "Transport",
      si: "ප්‍රවාහනය",
      ta: "போக்குவரத்து",
    },
    description: {
      en: "Driving licences, vehicle revenue licences, railway timetables, and bus routes.",
      si: "රියදුරු බලපත්‍ර, ආදායම් බලපත්‍ර, දුම්රිය සහ බස් ගමන් තොරතුරු.",
      ta: "சாரதி அனுமதிப்பத்திரம், வாகன வருமான அனுமதிப்பத்திரம், புகையிரத நேர அட்டவணைகள்.",
    },
    officialPortals: ["dmt.gov.lk", "railway.gov.lk", "ntc.gov.lk"],
    starterQuestions: {
      en: ["How do I apply for a driving licence?"],
      si: ["රියදුරු බලපත්‍රයක් සඳහා අයදුම් කරන්නේ කෙසේද?"],
      ta: ["சாரதி அனுமதிப்பத்திரத்திற்கு எவ்வாறு விண்ணப்பிப்பது?"],
    },
  },
  {
    id: "heritage",
    iconName: "compass",
    label: {
      en: "Heritage",
      si: "උරුමය",
      ta: "பாரம்பரியம்",
    },
    description: {
      en: "Archaeological monuments, cultural triangle sites, forts, and national archives.",
      si: "පුරාවිද්‍යා ස්මාරක, සංස්කෘතික උරුම ස්ථාන සහ ජාතික ලේඛනාරක්ෂක තොරතුරු.",
      ta: "தொல்லியல் நினைவுச்சின்னங்கள், கலாச்சாரத் தளங்கள் மற்றும் தேசிய ஆவணக் காப்பகம்.",
    },
    officialPortals: ["archaeology.gov.lk", "ccf.gov.lk", "archives.gov.lk"],
    starterQuestions: {
      en: ["Tell me about the history of the Jaffna Fort."],
      si: ["යාපනය කොටුවේ ඉතිහාසය ගැන මට කියන්න."],
      ta: ["யாழ்ப்பாணக் கோட்டையின் வரலாற்றைக் கூறுங்கள்."],
    },
  },
];

export const PUBLIC_NOTICES: PublicNotice[] = [
  {
    id: "notice-fuel",
    title: {
      en: "Gazette No. 2412/04 — Fuel Price Revision",
      si: "ගැසට් 2412/04 — මාසික ඉන්ධන මිල සංශෝධනය",
      ta: "வர்த்தமானி 2412/04 — எரிபொருள் விலை திருத்தம்",
    },
    institution: {
      en: "Ministry of Power & Energy",
      si: "විදුලිබල හා බලශක්ති අමාත්‍යාංශය",
      ta: "மின்சக்தி மற்றும் எரிசக்தி அமைச்சு",
    },
    date: "01 Dec 2026",
    type: "Gazette",
    sourceId: "fuel-gazette",
    askQuestion: {
      en: "What was announced in Gazette No. 2412/04 on fuel prices?",
      si: "අංක 2412/04 ඉන්ධන මිල ගැසට් නිවේදනයේ සඳහන් වන්නේ කුමක්ද?",
      ta: "வர்த்தமானி 2412/04 இல் எரிபொருள் விலை குறித்து என்ன அறிவிக்கப்பட்டது?",
    },
  },
  {
    id: "notice-agri",
    title: {
      en: "Maha Season Fertilizer Subsidy Circular",
      si: "මහ කන්නයේ පොහොර සහනාධාර චක්‍රලේඛය",
      ta: "பெரும்போக உர மானிய சுற்றறிக்கை",
    },
    institution: {
      en: "Ministry of Agriculture",
      si: "කෘෂිකර්ම අමාත්‍යාංශය",
      ta: "விவசாய அமைச்சு",
    },
    date: "28 Nov 2026",
    type: "Circular",
    sourceId: "agri-subsidy-circular",
    askQuestion: {
      en: "What government support is available for farmers?",
      si: "ගොවීන් සඳහා රජයෙන් ලබා දෙන සහනාධාර මොනවාද?",
      ta: "விவசாயிகளுக்கு அரசாங்கம் வழங்கும் உதவிகள் என்ன?",
    },
  },
];

export const TRENDING_QUESTIONS: TrendingQuestion[] = [
  {
    id: "tq-1",
    topic: "government",
    question: {
      en: "NIC one-day service fee & booking",
      si: "එක්දින හැඳුනුම්පත් ගාස්තු සහ වෙන්කිරීම්",
      ta: "ஒரு நாள் அடையாள அட்டை கட்டணம் & முன்பதிவு",
    },
    responseKey: "nic-renewal",
  },
  {
    id: "tq-2",
    topic: "agriculture",
    question: {
      en: "Maha 2026 farmer subsidy deadline",
      si: "2026 මහ කන්න ගොවි සහනාධාර අවසන් දිනය",
      ta: "2026 பெரும்போக விவசாய மானிய இறுதித் திகதி",
    },
    responseKey: "farmer-support",
  },
  {
    id: "tq-3",
    topic: "education",
    question: {
      en: "UGC online university application window",
      si: "UGC විශ්වවිද්‍යාල මාර්ගගත අයදුම්පත් කාලය",
      ta: "UGC பல்கலைக்கழக இணையவழி விண்ணப்ப காலம்",
    },
    responseKey: "university-admissions",
  },
  {
    id: "tq-4",
    topic: "laws",
    question: {
      en: "2023 electricity tariff circular (outdated example)",
      si: "2023 විදුලි ගාස්තු චක්‍රලේඛය (පැරණි උදාහරණය)",
      ta: "2023 மின்சார கட்டண சுற்றறிக்கை (பழைய உதாரணம்)",
    },
    responseKey: "outdated-tariff",
  },
];

export const RESPONSE_TEMPLATES: Record<
  string,
  Record<Language, AssistantMessageData>
> = {
  "nic-renewal": {
    en: {
      state: "verified",
      summary:
        "Sample UI guide for National Identity Card (NIC) renewal procedures through the Department for Registration of Persons. Always confirm current appointment availability and fees on drp.gov.lk before visiting.",
      sections: [
        {
          heading: "1. Documents required",
          bullets: [
            {
              label: "Existing National Identity Card",
              text: "Your current or damaged NIC (or a certified police extract if the card was lost).",
            },
            {
              label: "Relevant application form",
              text: "Completed Form DRP/1/7/8 certified by your Grama Niladhari and countersigned by the Divisional Secretary.",
            },
            {
              label: "Required supporting documents",
              text: "Original Birth Certificate and an ICAO-standard photograph receipt issued by an authorized photo studio.",
            },
          ],
        },
        {
          heading: "2. Where to apply",
          orderedSteps: [
            {
              title: "Standard service",
              text: "Submit your certified application through your local Divisional Secretariat (Grama Niladhari division). Typical processing is 2–4 weeks.",
            },
            {
              title: "One-day priority service",
              text: "Book an appointment and visit the Department for Registration of Persons head office in Battaramulla or a provincial office (Galle, Kandy, Kurunegala, Vavuniya).",
            },
          ],
          table: {
            headers: ["Service type", "Typical processing", "Sample fee (Verify)"],
            rows: [
              ["Normal renewal", "2–4 weeks", "LKR 500"],
              ["One-day service", "Same day", "LKR 2,000"],
            ],
          },
        },
      ],
      notice: {
        type: "warning",
        title: "Important information (Sample UI Content)",
        message:
          "Fee schedules and one-day slot quotas are subject to revision by Gazette. Confirm the latest instructions and appointment availability on drp.gov.lk before travelling.",
      },
      sources: [
        OFFICIAL_SOURCES.drpNicGuide,
        OFFICIAL_SOURCES.drpFeeGazette,
      ],
      followUps: [
        "How do I book a Battaramulla one-day slot?",
        "What if my birth certificate is missing?",
      ],
      ttsText:
        "To renew your National Identity Card, you need your existing NIC or a certified police report if lost, completed Form DRP 1 7 8 certified by your Grama Niladhari, your original birth certificate, and an ICAO photograph receipt. Apply via your Divisional Secretariat for normal service or book an appointment at Battaramulla or a provincial office for one-day service.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "පුද්ගලයන් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව හරහා ජාතික හැඳුනුම්පත අලුත් කිරීමේ නියැදි මඟ පෙන්වීමකි. පැමිණීමට පෙර drp.gov.lk වෙතින් නවතම ගාස්තු හා වේලාවන් තහවුරු කර ගන්න.",
      sections: [
        {
          heading: "1. අවශ්‍ය ලියකියවිලි",
          bullets: [
            {
              label: "පවතින ජාතික හැඳුනුම්පත",
              text: "ඔබගේ පැරණි හෝ හානි වූ හැඳුනුම්පත (නැතිවී ඇත්නම් සහතික කළ පොලිස් වාර්තාව).",
            },
            {
              label: "අයදුම්පත",
              text: "ග්‍රාම නිලධාරී සහ ප්‍රාදේශීය ලේකම් සහතික කළ DRP/1/7/8 පෝරමය.",
            },
            {
              label: "සහායක ලේඛන",
              text: "මුල් උප්පැන්න සහතිකය සහ බලයලත් ඡායාරූපාගාරයකින් ලබාගත් ICAO ඡායාරූප කුවිතාන්සිය.",
            },
          ],
        },
        {
          heading: "2. අයදුම් කළ යුතු ස්ථාන",
          orderedSteps: [
            {
              title: "සාමාන්‍ය සේවාව",
              text: "ඔබේ ප්‍රාදේශීය ලේකම් කාර්යාලය (ග්‍රාම නිලධාරී මගින්) හරහා ඉදිරිපත් කරන්න. සති 2–4 ක් පමණ ගත වේ.",
            },
            {
              title: "එක්දින සේවාව",
              text: "දිනයක් වෙන්කරවාගෙන බත්තරමුල්ල ප්‍රධාන කාර්යාලයට හෝ පළාත් කාර්යාලයකට (ගාල්ල, මහනුවර, කුරුණෑගල, වවුනියාව) පැමිණෙන්න.",
            },
          ],
          table: {
            headers: ["සේවා වර්ගය", "සාමාන්‍ය කාලය", "නියැදි ගාස්තුව"],
            rows: [
              ["සාමාන්‍ය අලුත් කිරීම", "සති 2–4", "රු. 500"],
              ["එක්දින සේවාව", "එදිනම", "රු. 2,000"],
            ],
          },
        },
      ],
      notice: {
        type: "warning",
        title: "වැදගත් දැනුම්දීම (නියැදි තොරතුරු)",
        message:
          "ගාස්තු ගැසට් මගින් වෙනස් විය හැකිය. ගමන් කිරීමට පෙර drp.gov.lk හරහා එක්දින වෙන්කිරීම් තහවුරු කර ගන්න.",
      },
      sources: [
        OFFICIAL_SOURCES.drpNicGuide,
        OFFICIAL_SOURCES.drpFeeGazette,
      ],
      followUps: [
        "බත්තරමුල්ල එක්දින වේලාවක් වෙන් කරන්නේ කෙසේද?",
        "උප්පැන්න සහතිකය නොමැති නම් කුමක් කළ යුතුද?",
      ],
      ttsText:
        "ජාතික හැඳුනුම්පත අලුත් කිරීම සඳහා පවතින හැඳුනුම්පත, ග්‍රාම නිලධාරී සහතික කළ අයදුම්පත, මුල් උප්පැන්න සහතිකය සහ ICAO ඡායාරූප කුවිතාන්සිය අවශ්‍ය වේ.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "ஆட்பதிவுத் திணைக்களம் மூலம் தேசிய அடையாள அட்டையைப் புதுப்பிப்பதற்கான மாதிரி வழிகாட்டல். நேரில் செல்லும் முன் drp.gov.lk இல் கட்டணம் மற்றும் நேரத்தை உறுதிப்படுத்தவும்.",
      sections: [
        {
          heading: "1. தேவையான ஆவணங்கள்",
          bullets: [
            {
              label: "தற்போதைய தேசிய அடையாள அட்டை",
              text: "உங்கள் தற்போதைய அல்லது சேதமடைந்த அட்டை (தொலைந்திருந்தால் பொலிஸ் அறிக்கை).",
            },
            {
              label: "விண்ணப்பப் படிவம்",
              text: "கிராம அலுவலர் மற்றும் பிரதேச செயலாளரால் சான்றளிக்கப்பட்ட DRP/1/7/8 படிவம்.",
            },
            {
              label: "துணை ஆவணங்கள்",
              text: "அசல் பிறப்புச் சான்றிதழ் மற்றும் அங்கீகரிக்கப்பட்ட ஸ்டுடியோ ICAO புகைப்பட ரசீது.",
            },
          ],
        },
        {
          heading: "2. விண்ணப்பிக்கும் இடங்கள்",
          orderedSteps: [
            {
              title: "சாதாரண சேவை",
              text: "உங்கள் பிரதேச செயலகம் (கிராம அலுவலர் ஊடாக) சமர்ப்பிக்கவும். 2–4 வாரங்கள் ஆகும்.",
            },
            {
              title: "ஒரு நாள் சேவை",
              text: "முன்பதிவு செய்து பத்தரமுல்லை தலைமை அலுவலகம் அல்லது மாகாண அலுவலகங்களுக்கு (காலி, கண்டி, குருநாகல், வவுனியா) செல்லவும்.",
            },
          ],
          table: {
            headers: ["சேவை வகை", "கால அளவு", "மாதிரி கட்டணம்"],
            rows: [
              ["சாதாரண புதுப்பித்தல்", "2–4 வாரங்கள்", "LKR 500"],
              ["ஒரு நாள் சேவை", "அதே நாள்", "LKR 2,000"],
            ],
          },
        },
      ],
      notice: {
        type: "warning",
        title: "முக்கிய தகவல் (மாதிரி உள்ளடக்கம்)",
        message:
          "கட்டணங்கள் வர்த்தமானி மூலம் மாறக்கூடும். பயணிக்கும் முன் drp.gov.lk இல் முன்பதிவை உறுதிப்படுத்தவும்.",
      },
      sources: [
        OFFICIAL_SOURCES.drpNicGuide,
        OFFICIAL_SOURCES.drpFeeGazette,
      ],
      followUps: [
        "பத்தரமுல்லை ஒரு நாள் நேரத்தை எவ்வாறு முன்பதிவு செய்வது?",
        "பிறப்புச் சான்றிதழ் இல்லையெனில் என்ன செய்வது?",
      ],
      ttsText:
        "தேசிய அடையாள அட்டையைப் புதுப்பிக்க பழைய அட்டை, கிராம அலுவலர் சான்றளித்த விண்ணப்பம், அசல் பிறப்புச் சான்றிதழ் மற்றும் ICAO புகைப்பட ரசீது தேவை.",
    },
  },
  "university-admissions": {
    en: {
      state: "verified",
      summary:
        "State university admissions in Sri Lanka are managed centrally by the University Grants Commission (UGC) shortly after G.C.E. A/L final Z-score results are published.",
      sections: [
        {
          heading: "1. Admission timeline",
          orderedSteps: [
            {
              title: "A/L Z-score publication",
              text: "The Department of Examinations releases final district and island-wide Z-scores after re-scrutiny checks.",
            },
            {
              title: "Online application window",
              text: "The UGC typically opens online intake within 2 weeks of final Z-score release for a 3-week submission window via ugc.ac.lk.",
            },
            {
              title: "Aptitude tests",
              text: "Degree courses requiring practical or aptitude tests (Architecture, Design, IT, Law/Arts streams) announce separate university dates.",
            },
          ],
        },
        {
          heading: "2. What to prepare early",
          bullets: [
            { label: "Official A/L result sheet", text: "Certified copy from your school principal or Examinations Department." },
            { label: "NIC & Birth Certificate", text: "Details must match your A/L index registration." },
            { label: "Order of preference list", text: "Review the latest UGC Handbook cut-off Z-scores by district before locking choices." },
          ],
        },
      ],
      notice: {
        type: "info",
        title: "Verify live cut-off dates",
        message: "Exact opening and closing dates are notified via official press releases on ugc.ac.lk.",
      },
      sources: [OFFICIAL_SOURCES.ugcHandbook],
      followUps: [
        "How are district Z-score cut-off marks calculated?",
        "Which degree programmes require aptitude tests?",
      ],
      ttsText:
        "University applications open via ugc.ac.lk shortly after the Department of Examinations releases final G.C.E. A/L Z-score lists. Keep your NIC, birth certificate, and certified result sheet ready.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "ශ්‍රී ලංකාවේ රාජ්‍ය විශ්වවිද්‍යාල ප්‍රවේශය විභාග දෙපාර්තමේන්තුව විසින් අ.පො.ස. උසස් පෙළ අවසන් Z-ලකුණු නිකුත් කිරීමෙන් පසු විශ්වවිද්‍යාල ප්‍රතිපාදන කොමිෂන් සභාව (UGC) මගින් සිදු කරයි.",
      sections: [
        {
          heading: "1. අයදුම්පත් කාලසටහන",
          orderedSteps: [
            { title: "Z-ලකුණු නිකුත් කිරීම", text: "නැවත සමීක්ෂණ ප්‍රතිඵලවලින් පසු අවසන් Z-ලකුණු ප්‍රකාශයට පත් කෙරේ." },
            { title: "මාර්ගගත අයදුම්පත් කැඳවීම", text: "Z-ලකුණු නිකුත් කර සති 2ක් ඇතුළත ugc.ac.lk හරහා අයදුම්පත් භාරගැනීම ආරම්භ වේ." },
          ],
        },
        {
          heading: "2. සූදානම් කළ යුතු ලේඛන",
          bullets: [
            { label: "උසස් පෙළ ප්‍රතිඵල පත්‍රය", text: "විදුහල්පති හෝ විභාග දෙපාර්තමේන්තුව සහතික කළ පිටපත." },
            { label: "හැඳුනුම්පත සහ උප්පැන්න සහතිකය", text: "විභාග අංකයට අනුරූප නිවැරදි තොරතුරු." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.ugcHandbook],
      followUps: [
        "දිස්ත්‍රික් Z-ලකුණු කඩඉම් තීරණය වන්නේ කෙසේද?",
        "යෝග්‍යතා පරීක්ෂණ පවත්වන පාඨමාලා මොනවාද?",
      ],
      ttsText:
        "අ.පො.ස. උසස් පෙළ අවසන් Z-ලකුණු නිකුත් වීමෙන් පසු ugc.ac.lk හරහා විශ්වවිද්‍යාල ප්‍රවේශ අයදුම්පත් විවෘත කෙරේ.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "இலங்கையில் அரச பல்கலைக்கழக அனுமதி, க.பொ.த. உயர்தர இறுதி Z-புள்ளிகள் வெளியிடப்பட்டவுடன் பல்கலைக்கழக மானியங்கள் ஆணைக்குழு (UGC) மூலம் நிர்வகிக்கப்படுகிறது.",
      sections: [
        {
          heading: "1. விண்ணப்ப கால அட்டவணை",
          orderedSteps: [
            { title: "Z-புள்ளிகள் வெளியீடு", text: "மறுபரிசீலனை முடிவுகளுக்குப் பிறகு இறுதி Z-புள்ளிகள் வெளியிடப்படும்." },
            { title: "இணையவழி விண்ணப்பம்", text: "ugc.ac.lk தளம் வழியாக சுமார் 3 வார கால அவகாசத்தில் விண்ணப்பிக்கலாம்." },
          ],
        },
        {
          heading: "2. தயாராக வைக்க வேண்டியவை",
          bullets: [
            { label: "உயர்தரப் பெறுபேற்றுத் தாள்", text: "பாடசாலை அதிபர் அல்லது பரீட்சைத் திணைக்களத்தால் சான்றளிக்கப்பட்டது." },
            { label: "தேசிய அடையாள அட்டை & பிறப்புச் சான்றிதழ்", text: "பரீட்சை இலக்கத்துடன் பொருந்தும் விவரங்கள்." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.ugcHandbook],
      followUps: [
        "மாவட்ட Z-புள்ளி வெட்டுப்புள்ளிகள் எவ்வாறு கணக்கிடப்படுகின்றன?",
        "திறனாய்வுப் பரீட்சை தேவைப்படும் கற்கைகள் எவை?",
      ],
      ttsText:
        "உயர்தர இறுதி Z-புள்ளிகள் வெளியிடப்பட்டவுடன் ugc.ac.lk இணையதளம் மூலம் பல்கலைக்கழக விண்ணப்பங்கள் திறக்கப்படும்.",
    },
  },
  "government-hospital": {
    en: {
      state: "verified",
      summary:
        "Sri Lanka provides free public healthcare across a nationwide network of clinics, Divisional Hospitals, Base Hospitals, District General Hospitals, and Teaching Hospitals.",
      sections: [
        {
          heading: "1. How to find your nearest hospital",
          orderedSteps: [
            {
              title: "Check the Ministry of Health directory",
              text: "Visit health.gov.lk or contact your Regional Director of Health Services (RDHS) office to locate your nearest Base or District General Hospital.",
            },
            {
              title: "Primary care & OPD",
              text: "For routine consultations, visit your local Primary Medical Care Unit (PMCU) or Divisional Hospital OPD (typically 8:00 AM–4:00 PM weekdays).",
            },
            {
              title: "24/7 Emergency Ambulance",
              text: "Dial 1990 (Suwa Seriya) free of charge from any mobile or landline across all 25 districts for rapid transport to the nearest equipped emergency unit.",
            },
          ],
        },
        {
          heading: "2. What to bring",
          bullets: [
            { label: "Identity & Clinic Book", text: "Your NIC and any previous diagnosis cards, clinic books, or current prescriptions." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.healthDirectory],
      followUps: [
        "What emergency services does 1990 Suwa Seriya cover?",
        "How do specialist clinic referrals work in government hospitals?",
      ],
      ttsText:
        "For urgent medical emergencies anywhere in Sri Lanka, dial 1990 for the free Suwa Seriya ambulance service. For routine care, visit your nearest Primary Medical Care Unit or Base Hospital listed on health.gov.lk.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "ශ්‍රී ලංකාවේ දිස්ත්‍රික්ක 25 පුරාම රජයේ රෝහල් සහ ප්‍රාථමික සෞඛ්‍ය මධ්‍යස්ථාන මගින් නොමිලේ ප්‍රතිකාර ලබා ගත හැක.",
      sections: [
        {
          heading: "1. ළඟම රෝහල සොයා ගැනීම",
          orderedSteps: [
            { title: "සෞඛ්‍ය අමාත්‍යාංශ නාමාවලිය", text: "health.gov.lk වෙබ් අඩවියෙන් හෝ ප්‍රාදේශීය සෞඛ්‍ය සේවා අධ්‍යක්ෂ කාර්යාලයෙන් විස්තර ලබා ගන්න." },
            { title: "පැය 24 හදිසි සේවාව", text: "ඕනෑම හදිසි රෝගී අවස්ථාවකදී නොමිලේ 1990 සුව සැරිය ගිලන්රථ සේවාව අමතන්න." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.healthDirectory],
      followUps: [
        "1990 සුව සැරිය සේවාව ලබා ගන්නේ කෙසේද?",
        "විශේෂඥ සායන සඳහා යොමු වන්නේ කෙසේද?",
      ],
      ttsText:
        "හදිසි වෛද්‍ය අවස්ථාවකදී නොමිලේ 1990 සුව සැරිය අමතන්න. සාමාන්‍ය ප්‍රතිකාර සඳහා ළඟම ඇති ප්‍රාදේශීය හෝ මූලික රෝහලට පිවිසෙන්න.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "இலங்கையின் 25 மாவட்டங்களிலும் உள்ள அரச வைத்தியசாலைகள் மற்றும் ஆரம்ப சுகாதார நிலையங்கள் மூலம் இலவச மருத்துவ சேவைகளைப் பெறலாம்.",
      sections: [
        {
          heading: "1. அருகிலுள்ள வைத்தியசாலையைக் கண்டறிதல்",
          orderedSteps: [
            { title: "சுகாதார அமைச்சின் விபரக்கோவை", text: "health.gov.lk தளத்தில் அல்லது பிராந்திய சுகாதார சேவைகள் பணிப்பாளர் அலுவலகத்தில் தகவல்களைப் பெறலாம்." },
            { title: "24 மணி நேர அவசர சேவை", text: "எந்தவொரு மருத்துவ அவசரத்திற்கும் 1990 சுவ செரிய இலவச ஆம்புலன்ஸ் சேவையை அழைக்கவும்." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.healthDirectory],
      followUps: [
        "1990 சுவ செரிய சேவை எவ்வாறு செயல்படுகிறது?",
        "அரச மருத்துவமனை சிறப்பு கிளினிக்குகளுக்கு எவ்வாறு பதிவு செய்வது?",
      ],
      ttsText:
        "அவசர மருத்துவ உதவிக்கு 1990 சுவ செரிய சேவையை இலவசமாக அழைக்கவும். அருகிலுள்ள அரச வைத்தியசாலை விவரங்களை health.gov.lk இல் காணலாம்.",
    },
  },
  "traffic-regulations": {
    en: {
      state: "verified",
      summary:
        "Recent Motor Traffic updates focus on digital fine payment channels, stricter road-safety enforcement, and mandatory vehicle compliance documents.",
      sections: [
        {
          heading: "1. Key updates for drivers & riders",
          bullets: [
            {
              label: "Digital & Post Office spot fines",
              text: "Spot fines can be settled within 14 days via post offices or supported digital GovPay channels in participating police divisions.",
            },
            {
              label: "Mandatory documents",
              text: "Carry your valid Driving Licence, Revenue Licence, Third-Party Insurance, and Vehicle Emission Test (VET) certificate.",
            },
            {
              label: "Zero-tolerance offences",
              text: "Using handheld mobile phones while driving, crossing double white lines, and riding without approved protective helmets carry stricter penalties.",
            },
          ],
        },
      ],
      notice: {
        type: "info",
        title: "Gazette verification",
        message: "Fine amounts vary by offence code under the Motor Traffic Act. Review the official Gazette PDF for exact schedules.",
      },
      sources: [OFFICIAL_SOURCES.motorTrafficAct],
      followUps: [
        "How many days do I have to pay a Sri Lanka Police spot fine?",
        "How do I renew my vehicle revenue licence online?",
      ],
      ttsText:
        "Recent traffic updates expand digital spot-fine payments via GovPay alongside post offices within 14 days, and enforce strict compliance for driving licences, insurance, revenue licences, and helmet safety.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "මෝටර් රථ ප්‍රවාහන රෙගුලාසි යාවත්කාලීන කිරීම් මගින් ඩිජිටල් දඩ ගෙවීම් සහ මාර්ග ආරක්ෂාව තර කර ඇත.",
      sections: [
        {
          heading: "1. ප්‍රධාන සංශෝධන",
          bullets: [
            { label: "ස්ථානීය දඩ ගෙවීම", text: "දින 14ක් ඇතුළත තැපැල් කාර්යාල හෝ GovPay ඩිජිටල් පද්ධති හරහා ගෙවීම් කළ හැක." },
            { label: "අනිවාර්ය ලේඛන", text: "රියදුරු බලපත්‍රය, ආදායම් බලපත්‍රය, රක්ෂණය සහ දුම් සහතිකය ළඟ තබා ගන්න." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.motorTrafficAct],
      followUps: ["ස්ථානීය දඩයක් ගෙවීමට කොපමණ දින ගණනක් තිබේද?"],
      ttsText:
        "නව රථවාහන රෙගුලාසි යටතේ දින 14ක් ඇතුළත තැපැල් කාර්යාල හෝ GovPay හරහා දඩ ගෙවිය හැකි අතර වලංගු රියදුරු හා ආදායම් බලපත්‍ර ළඟ තබා ගැනීම අනිවාර්ය වේ.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "சமீபத்திய போக்குவரத்து விதி மாற்றங்கள் டிஜிட்டல் அபராதம் செலுத்துதல் மற்றும் சாலை பாதுகாப்பை வலுப்படுத்துகின்றன.",
      sections: [
        {
          heading: "1. முக்கிய திருத்தங்கள்",
          bullets: [
            { label: "அபராதம் செலுத்துதல்", text: "14 நாட்களுக்குள் தபால் நிலையங்கள் அல்லது GovPay மூலம் செலுத்தலாம்." },
            { label: "கட்டாய ஆவணங்கள்", text: "சாரதி அனுமதிப்பத்திரம், வருமான அனுமதிப்பத்திரம், காப்புறுதி மற்றும் புகைச் சான்றிதழ் வைத்திருக்க வேண்டும்." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.motorTrafficAct],
      followUps: ["இடத்திலேயே வழங்கப்படும் அபராதத்தை எத்தனை நாட்களுக்குள் செலுத்த வேண்டும்?"],
      ttsText:
        "புதிய போக்குவரத்து விதிகளின் கீழ் 14 நாட்களுக்குள் அபராதங்களை GovPay அல்லது தபால் நிலையத்தில் செலுத்தலாம்.",
    },
  },
  "farmer-support": {
    en: {
      state: "verified",
      translatedFrom: "si",
      summary:
        "Under the Maha 2026/2027 Agricultural Input Subsidy Circular (No. 2026/08), eligible paddy and maize farmers can receive direct bank-credited input allowances through their local Agrarian Service Centre.",
      sections: [
        {
          heading: "1. Application steps",
          orderedSteps: [
            {
              title: "Visit your Agrarian Service Centre",
              text: "Meet the Agriculture Research and Production Assistant (ARPA) for your Grama Niladhari division.",
            },
            {
              title: "Submit verification documents",
              text: "Provide your NIC copy, certified cultivation register extract (or lease/Grama Niladhari cultivation note), and active bank account passbook page.",
            },
            {
              title: "Complete registration before deadline",
              text: "Ensure your Maha 2026 registration form is verified before 20 December 2026 and retain your receipt.",
            },
          ],
        },
        {
          heading: "2. Eligibility overview",
          bullets: [
            { label: "Eligible crops", text: "Paddy and maize cultivators registered up to 2 hectares." },
            { label: "Disbursement", text: "Credited in two tranches directly to the farmer's registered bank account." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.agriSubsidyCircular],
      followUps: [
        "What if I cultivate leased paddy land without a deed?",
        "How do I check if my bank account is verified with the Agrarian Centre?",
      ],
      ttsText:
        "Eligible paddy and maize farmers cultivating up to 2 hectares can apply for the Maha 2026 input subsidy by visiting their local Agrarian Service Centre ARPA officer with their NIC, cultivation extract, and bank passbook before 20 December 2026.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "2026/08 දරන කෘෂි යෙදවුම් සහනාධාර චක්‍රලේඛය යටතේ මහ කන්නයේ වී සහ බඩඉරිඟු ගොවීන් සඳහා සෘජු බැංකු ගිණුම් සහනාධාර ක්‍රියාත්මක වේ.",
      sections: [
        {
          heading: "අයදුම් කිරීමේ පියවර",
          orderedSteps: [
            {
              text: "ඔබගේ ප්‍රදේශයේ ගොවිජන සේවා මධ්‍යස්ථානයේ කෘෂිකර්ම පර්යේෂණ හා නිෂ්පාදන සහකාර (ARPA) හමුවන්න.",
            },
            {
              text: "ජාතික හැඳුනුම්පත, වගා කළ ඉඩමේ අයිතිය/බදු ඔප්පුව සහ බැංකු ගිණුම් විස්තර ඉදිරිපත් කරන්න.",
            },
            {
              text: "2026 මහ කන්නයේ ලියාපදිංචි පෝරමය 2026 දෙසැම්බර් 20ට පෙර සම්පූර්ණ කර කුවිතාන්සිය ලබා ගන්න.",
            },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.agriSubsidyCircular],
      followUps: [
        "බදු ඉඩමක වගා කරන ගොවියෙකුට අයදුම් කළ හැකිද?",
        "පළමු සහනාධාර වාරිකය ගිණුමට ලැබෙන්නේ කවදාද?",
      ],
      ttsText:
        "මහ කන්නයේ ගොවි පොහොර සහනාධාරය ලබා ගැනීමට ඔබගේ ප්‍රදේශයේ ගොවිජන සේවා මධ්‍යස්ථානයේ ARPA නිලධාරියා හමුවී හැඳුනුම්පත, ඉඩම් ලේඛන සහ බැංකු ගිණුම් විස්තර ඉදිරිපත් කරන්න.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "சுற்றறிக்கை 2026/08 இன் கீழ் 2 ஹெக்டேயர் வரை நெல் மற்றும் சோளம் பயிரிடும் விவசாயிகளுக்கு நேரடி வங்கி மானியம் வழங்கப்படுகிறது.",
      sections: [
        {
          heading: "விண்ணப்பிக்கும் படிகள்",
          orderedSteps: [
            { text: "உங்கள் பகுதி கமநல சேவை நிலையத்தின் ARPA அலுவலரைச் சந்திக்கவும்." },
            { text: "தேசிய அடையாள அட்டை, பயிர்ச்செய்கை பதிவேடு மற்றும் வங்கிக் கணக்கு விவரங்களைச் சமர்ப்பிக்கவும்." },
            { text: "2026 டிசம்பர் 20க்கு முன்னர் பதிவுப் படிவத்தைப் பூர்த்தி செய்து ரசீதைப் பெறவும்." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.agriSubsidyCircular],
      followUps: ["குத்தகை நிலத்தில் பயிரிடும் விவசாயிகள் விண்ணப்பிக்கலாமா?"],
      ttsText:
        "2026 பெரும்போக உர மானியத்தைப் பெற கமநல சேவை நிலையத்தில் ARPA அலுவலரைச் சந்தித்து அடையாள அட்டை, நில ஆவணம் மற்றும் வங்கி விவரங்களைச் சமர்ப்பிக்கவும்.",
    },
  },
  "driving-licence": {
    en: {
      state: "verified",
      summary:
        "New and renewal driving licences are issued by the Department of Motor Traffic (DMT) after completing a medical fitness assessment from the National Transport Medical Institute (NTMI).",
      sections: [
        {
          heading: "1. Documents required",
          bullets: [
            { label: "NTMI Medical Certificate", text: "Obtained in person at NTMI Nugegoda or a district NTMI branch (valid for 6 months)." },
            { label: "National Identity Card", text: "Original NIC and photocopy." },
            { label: "Birth Certificate", text: "Original Birth Certificate (for new applicants)." },
          ],
        },
        {
          heading: "2. Step-by-step procedure",
          orderedSteps: [
            { title: "Medical exam", text: "Book an NTMI appointment and pass the vision and general medical check." },
            { title: "Theory test & Learner's Permit", text: "Apply at DMT Werahera or your district office to sit the written exam and obtain a Learner's Permit." },
            { title: "Practical driving trial", text: "After at least 3 months of supervised practice, complete the practical road trial to receive your licence." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.drivingLicenceGuide],
      followUps: [
        "How do I renew an expired driving licence?",
        "How do I book an NTMI medical appointment?",
      ],
      ttsText:
        "To apply for a driving licence, first get a medical fitness certificate from NTMI, then visit DMT Werahera or a district office with your NIC and birth certificate for the theory test and learner permit, followed by the practical trial after 3 months.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "නව රියදුරු බලපත්‍රයක් ලබා ගැනීම සඳහා ජාතික ප්‍රවාහන වෛද්‍ය ආයතනයෙන් (NTMI) වෛද්‍ය සහතිකයක් ලබා මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුවට අයදුම් කළ යුතුය.",
      sections: [
        {
          heading: "1. අවශ්‍ය ලියකියවිලි",
          bullets: [
            { label: "NTMI වෛද්‍ය සහතිකය", text: "නුගේගොඩ හෝ දිස්ත්‍රික් NTMI ශාඛාවකින් ලබා ගත් වෛද්‍ය යෝග්‍යතා සහතිකය." },
            { label: "හැඳුනුම්පත සහ උප්පැන්න සහතිකය", text: "මුල් පිටපත් සමඟ." },
          ],
        },
        {
          heading: "2. ක්‍රියාපටිපාටිය",
          orderedSteps: [
            { text: "NTMI වෛද්‍ය පරීක්ෂණයට පෙනී සිටින්න." },
            { text: "DMT කාර්යාලයේ ලිඛිත පරීක්ෂණය සමත් වී පුහුණු බලපත්‍රය ලබා ගන්න." },
            { text: "මාස 3කට පසු ප්‍රායෝගික පරීක්ෂණයෙන් සමත් වී රියදුරු බලපත්‍රය ලබා ගන්න." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.drivingLicenceGuide],
      followUps: ["කල් ඉකුත් වූ රියදුරු බලපත්‍රයක් අලුත් කරන්නේ කෙසේද?"],
      ttsText:
        "රියදුරු බලපත්‍රයක් ලබා ගැනීමට ප්‍රථමයෙන් NTMI වෛද්‍ය සහතිකය ලබා DMT කාර්යාලයේ ලිඛිත හා ප්‍රායෝගික පරීක්ෂණ සමත් විය යුතුය.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "புதிய சாரதி அனுமதிப்பத்திரம் பெற NTMI மருத்துவச் சான்றிதழுடன் மோட்டார் போக்குவரத்துத் திணைக்களத்தில் (DMT) விண்ணப்பிக்க வேண்டும்.",
      sections: [
        {
          heading: "1. தேவையான ஆவணங்கள்",
          bullets: [
            { label: "NTMI மருத்துவச் சான்றிதழ்", text: "நுகேகொட அல்லது மாவட்ட NTMI கிளையிலிருந்து பெற்றது." },
            { label: "தேசிய அடையாள அட்டை & பிறப்புச் சான்றிதழ்", text: "அசல் ஆவணங்கள்." },
          ],
        },
        {
          heading: "2. விண்ணப்பப் படிகள்",
          orderedSteps: [
            { text: "NTMI மருத்துவப் பரிசோதனையை முடிக்கவும்." },
            { text: "DMT அலுவலகத்தில் எழுத்துத் தேர்வில் தேர்ச்சி பெற்று பழகுநர் அனுமதிப்பத்திரம் பெறவும்." },
            { text: "3 மாதங்களுக்குப் பிறகு செய்முறைத் தேர்வை முடித்து அனுமதிப்பத்திரத்தைப் பெறவும்." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.drivingLicenceGuide],
      followUps: ["காலாவதியான சாரதி அனுமதிப்பத்திரத்தை எவ்வாறு புதுப்பிப்பது?"],
      ttsText:
        "சாரதி அனுமதிப்பத்திரம் பெற முதலில் NTMI மருத்துவச் சான்றிதழ் பெற்று DMT அலுவலகத்தில் எழுத்து மற்றும் செய்முறைத் தேர்வுகளில் தேர்ச்சி பெற வேண்டும்.",
    },
  },
  "inflation-rate": {
    en: {
      state: "verified",
      summary:
        "Official inflation statistics in Sri Lanka are published monthly by the Department of Census and Statistics (CCPI & NCPI) and analyzed by the Central Bank of Sri Lanka.",
      sections: [
        {
          heading: "1. Headline inflation snapshot (Sample UI Dataset)",
          table: {
            headers: ["Index", "Reference Period", "Sample YoY Rate"],
            rows: [
              ["Colombo CPI (CCPI, 2021=100)", "November 2026 (Sample)", "~2.1%"],
              ["CBSL Medium-Term Target", "Monetary Policy Framework", "~5.0%"],
            ],
          },
          paragraphs: [
            "The Colombo Consumer Price Index (CCPI) is released on the last working day of each month, while the National Consumer Price Index (NCPI) covers all provinces and is published around the 21st of the following month.",
          ],
        },
      ],
      notice: {
        type: "info",
        title: "Verify live monthly releases",
        message: "Values above are illustrative sample prototype figures. Always check cbsl.gov.lk or statistics.gov.lk for the latest official monthly release.",
      },
      sources: [OFFICIAL_SOURCES.cbslInflationReport],
      followUps: [
        "What is the difference between CCPI and NCPI?",
        "Where can I find the current CBSL Overnight Policy Rate?",
      ],
      ttsText:
        "Sri Lanka tracks inflation primarily through the Colombo Consumer Price Index and National Consumer Price Index published by the Department of Census and Statistics and the Central Bank of Sri Lanka.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "ශ්‍රී ලංකාවේ උද්ධමන දත්ත මාසිකව ජනලේඛන හා සංඛ්‍යාලේඛන දෙපාර්තමේන්තුව (CCPI / NCPI) සහ ශ්‍රී ලංකා මහ බැංකුව විසින් ප්‍රකාශයට පත් කෙරේ.",
      sections: [
        {
          heading: "1. උද්ධමන දර්ශක සාරාංශය (නියැදි දත්ත)",
          table: {
            headers: ["දර්ශකය", "කාලසීමාව", "නියැදි අගය"],
            rows: [
              ["කොළඹ පාරිභෝගික මිල දර්ශකය (CCPI)", "2026 නොවැම්බර්", "~2.1%"],
              ["මහ බැංකු මධ්‍ය කාලීන ඉලක්කය", "මූල්‍ය ප්‍රතිපත්තිය", "~5.0%"],
            ],
          },
        },
      ],
      notice: {
        type: "info",
        title: "සජීවී දත්ත තහවුරු කරන්න",
        message: "නවතම නිල මාසික දත්ත සඳහා cbsl.gov.lk සහ statistics.gov.lk පරීක්ෂා කරන්න.",
      },
      sources: [OFFICIAL_SOURCES.cbslInflationReport],
      followUps: ["CCPI සහ NCPI අතර වෙනස කුමක්ද?"],
      ttsText:
        "ශ්‍රී ලංකාවේ උද්ධමන දත්ත ජනලේඛන හා සංඛ්‍යාලේඛන දෙපාර්තමේන්තුව සහ මහ බැංකුව මගින් මාසිකව නිකුත් කෙරේ.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "இலங்கையின் பணவீக்கப் புள்ளிவிவரங்கள் மாதாந்தம் தொகைமதிப்பு புள்ளிவிபரத் திணைக்களம் மற்றும் இலங்கை மத்திய வங்கியால் வெளியிடப்படுகின்றன.",
      sections: [
        {
          heading: "1. பணவீக்க சுருக்கம் (மாதிரி தரவு)",
          table: {
            headers: ["சுட்டெண்", "காலம்", "மாதிரி விகிதம்"],
            rows: [
              ["கொழும்பு நுகர்வோர் விலைச் சுட்டெண் (CCPI)", "நவம்பர் 2026", "~2.1%"],
              ["மத்திய வங்கி நடுத்தர கால இலக்கு", "நாணயக் கொள்கை", "~5.0%"],
            ],
          },
        },
      ],
      sources: [OFFICIAL_SOURCES.cbslInflationReport],
      followUps: ["CCPI மற்றும் NCPI ஆகியவற்றுக்கு இடையிலான வேறுபாடு என்ன?"],
      ttsText:
        "இலங்கையின் பணவீக்க விகிதங்கள் மாதாந்தம் தொகைமதிப்பு புள்ளிவிபரத் திணைக்களம் மற்றும் இலங்கை மத்திய வங்கியால் வெளியிடப்படுகின்றன.",
    },
  },
  "jaffna-fort": {
    en: {
      state: "verified",
      summary:
        "Jaffna Fort is one of Sri Lanka's best-preserved coastal star fortresses, shaped by Portuguese, Dutch, and British eras and conserved today as a protected archaeological monument.",
      sections: [
        {
          heading: "1. Historical timeline",
          orderedSteps: [
            { title: "1618 — Portuguese foundation", text: "Originally constructed by the Portuguese under Philip de Oliveira near the Jaffna lagoon." },
            { title: "1658 — Dutch star-fort expansion", text: "Captured by the Dutch VOC, who rebuilt it into its distinctive five-bastion pentagonal star layout using coral limestone." },
            { title: "1795 — British administration", text: "Came under British control and served as a garrison and administrative precinct." },
            { title: "Conservation & public access", text: "Conserved jointly by the Department of Archaeology and Central Cultural Fund for heritage visitors." },
          ],
        },
        {
          heading: "2. Notable architectural features",
          bullets: [
            { label: "Five bastions", text: "Named Holland, Zeeland, Friesland, Utrecht, and Gelderland." },
            { label: "Coral stone ramparts & moat", text: "Surrounded by a wide moat overlooking the Jaffna Lagoon." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.jaffnaFortHeritage],
      followUps: [
        "What are the visiting hours for Jaffna Fort?",
        "Tell me about other protected monuments in Jaffna.",
      ],
      ttsText:
        "Jaffna Fort was originally built by the Portuguese in 1618 and rebuilt by the Dutch in 1658 into a pentagonal star fortress made of coral stone. Today it is conserved by Sri Lanka's Department of Archaeology.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "යාපනය කොටුව ශ්‍රී ලංකාවේ පෘතුගීසි, ලන්දේසි සහ බ්‍රිතාන්‍ය යුග හරහා විකාශනය වූ ප්‍රමුඛතම වෙරළබඩ තරු බලකොටුවකි.",
      sections: [
        {
          heading: "1. ඓතිහාසික කාලරේඛාව",
          orderedSteps: [
            { title: "1618 — පෘතුගීසි ඉදිකිරීම", text: "පිලිප් ද ඔලිවේරා යටතේ මුල් බලකොටුව ඉදිකරන ලදී." },
            { title: "1658 — ලන්දේසි පංචාස්‍ර බලකොටුව", text: "ලන්දේසීන් විසින් හිරිගල් පාෂාණ යොදා තරු හැඩැති කොටුව ලෙස ප්‍රතිනිර්මාණය කරන ලදී." },
            { title: "සංරක්ෂණය", text: "පුරාවිද්‍යා දෙපාර්තමේන්තුව සහ මධ්‍යම සංස්කෘතික අරමුදල මගින් සංරක්ෂණය කර ඇත." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.jaffnaFortHeritage],
      followUps: ["යාපනය කොටුව නැරඹීමේ වේලාවන් මොනවාද?"],
      ttsText:
        "යාපනය කොටුව 1618 දී පෘතුගීසීන් විසින් ආරම්භ කර 1658 දී ලන්දේසීන් විසින් පංචාස්‍ර බලකොටුවක් ලෙස ගොඩනඟන ලදී.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "யாழ்ப்பாணக் கோட்டை போர்த்துகீசியர், டச்சுக்காரர் மற்றும் பிரித்தானியர் காலங்களில் உருவான இலங்கையின் முக்கிய கடற்கரை நட்சத்திரக் கோட்டையாகும்.",
      sections: [
        {
          heading: "1. வரலாற்றுக் காலவரிசை",
          orderedSteps: [
            { title: "1618 — போர்த்துகீசியர் காலம்", text: "பிலிப் டி ஒலிவெய்ரா தலைமையில் முதன்முதலில் கட்டப்பட்டது." },
            { title: "1658 — டச்சு நட்சத்திரக் கோட்டை", text: "டச்சுக்காரர்களால் பவளச் சுண்ணாம்புக் கற்களால் ஐங்கோண நட்சத்திரக் கோட்டையாக விரிவுபடுத்தப்பட்டது." },
            { title: "பாதுகாப்பு", text: "தொல்லியல் திணைக்களம் மற்றும் மத்திய கலாச்சார நிதியத்தால் பாதுகாக்கப்படுகிறது." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.jaffnaFortHeritage],
      followUps: ["யாழ்ப்பாணக் கோட்டையைப் பார்வையிடும் நேரங்கள் என்ன?"],
      ttsText:
        "யாழ்ப்பாணக் கோட்டை 1618 இல் போர்த்துகீசியரால் கட்டப்பட்டு 1658 இல் டச்சுக்காரர்களால் ஐங்கோணக் கோட்டையாக விரிவுபடுத்தப்பட்டது.",
    },
  },
  "fuel-gazette": {
    en: {
      state: "verified",
      summary:
        "Gazette No. 2412/04 sets out the monthly automated fuel pricing revision issued by the Ministry of Power & Energy effective 01 December 2026.",
      sections: [
        {
          heading: "1. What this Gazette covers",
          bullets: [
            { label: "Scope", text: "Applies to retail ceiling prices for Petrol (92 & 95 Octane), Auto Diesel, Super Diesel, and Kerosene." },
            { label: "Pricing mechanism", text: "Calculated under the monthly cost-reflective formula considering Platts benchmarks, freight, and exchange rates." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.fuelGazette],
      followUps: ["How does the monthly fuel pricing formula work?"],
      ttsText:
        "Gazette number 2412 slash 04 outlines the monthly fuel price revision effective 1 December 2026 issued by the Ministry of Power and Energy.",
    },
    si: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "විදුලිබල හා බලශක්ති අමාත්‍යාංශය විසින් 2026 දෙසැම්බර් 01 සිට ක්‍රියාත්මක වන පරිදි නිකුත් කළ අංක 2412/04 ඉන්ධන මිල සංශෝධන ගැසට් පත්‍රයයි.",
      sections: [
        {
          heading: "1. ප්‍රධාන කරුණු",
          bullets: [
            { label: "ආවරණය", text: "ඔක්ටේන් 92/95 පෙට්‍රල්, ඩීසල් සහ භූමිතෙල් සඳහා මාසික මිල සූත්‍ර සමාලෝචනය." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.fuelGazette],
      followUps: ["මාසික ඉන්ධන මිල සූත්‍රය ක්‍රියාත්මක වන්නේ කෙසේද?"],
      ttsText: "2412/04 දරන ගැසට් පත්‍රය මගින් මාසික ඉන්ධන මිල සංශෝධනය ප්‍රකාශයට පත් කර ඇත.",
    },
    ta: {
      state: "verified",
      translatedFrom: "en",
      summary:
        "2026 டிசம்பர் 01 முதல் அமுலுக்கு வரும் எரிபொருள் விலை திருத்தம் தொடர்பான வர்த்தமானி 2412/04.",
      sections: [
        {
          heading: "1. முக்கிய விவரங்கள்",
          bullets: [
            { label: "உள்ளடக்கம்", text: "பெட்ரோல், டீசல் மற்றும் மண்ணெண்ணெய் மாதாந்த விலை சூத்திர மீளாய்வு." },
          ],
        },
      ],
      sources: [OFFICIAL_SOURCES.fuelGazette],
      followUps: ["மாதாந்த எரிபொருள் விலை சூத்திரம் எவ்வாறு கணக்கிடப்படுகிறது?"],
      ttsText: "வர்த்தமானி 2412/04 மாதாந்த எரிபொருள் விலை திருத்தத்தை அறிவிக்கிறது.",
    },
  },
  "outdated-tariff": {
    en: {
      state: "outdated",
      summary:
        "The July 2023 electricity tariff schedule located in the archive has been superseded by newer PUCSL tariff revisions and should not be used to estimate current electricity bills.",
      sections: [
        {
          heading: "1. Why this information is flagged",
          bullets: [
            { label: "Superseded circular", text: "PUCSL issued subsequent tariff revisions in 2024, 2025, and 2026 replacing the July 2023 block rates." },
            { label: "Where to check current rates", text: "Consult pucsl.gov.lk or ceb.lk / leco.lk for the active domestic and commercial tariff schedule." },
          ],
        },
      ],
      notice: {
        type: "outdated",
        title: "Outdated information warning",
        message:
          "This cited circular (July 2023) is marked Superseded. LankaCivic highlights outdated records so citizens do not rely on expired rates.",
      },
      sources: [OFFICIAL_SOURCES.outdatedTariffGazette],
      followUps: [
        "How can I verify the active electricity tariff on PUCSL?",
        "What documents do I need to renew my NIC?",
      ],
      ttsText:
        "Warning: the July 2023 electricity tariff circular has been superseded by newer PUCSL revisions. Please check pucsl.gov.lk or ceb.lk for active rates.",
    },
    si: {
      state: "outdated",
      translatedFrom: "en",
      summary:
        "2023 ජූලි විදුලි ගාස්තු චක්‍රලේඛය නව PUCSL සංශෝධන මගින් යල් පැන ගොස් ඇති බැවින් වත්මන් බිල්පත් ගණනය සඳහා භාවිතා නොකරන්න.",
      sections: [
        {
          heading: "1. අවවාදාත්මක සටහන",
          bullets: [
            { label: "සංශෝධිත ලේඛනයකි", text: "නවතම ගාස්තු සඳහා pucsl.gov.lk හෝ ceb.lk වෙබ් අඩවි පරීක්ෂා කරන්න." },
          ],
        },
      ],
      notice: {
        type: "outdated",
        title: "පැරණි තොරතුරු අනතුරු ඇඟවීම",
        message: "මෙම 2023 චක්‍රලේඛය යල් පැන ගොස් ඇත. නවතම නිල ගාස්තු පරීක්ෂා කරන්න.",
      },
      sources: [OFFICIAL_SOURCES.outdatedTariffGazette],
      followUps: ["වත්මන් විදුලි ගාස්තු PUCSL වෙතින් තහවුරු කරන්නේ කෙසේද?"],
      ttsText: "අවවාදයයි: 2023 ජූලි විදුලි ගාස්තු චක්‍රලේඛය යල් පැන ගොස් ඇත.",
    },
    ta: {
      state: "outdated",
      translatedFrom: "en",
      summary:
        "ஜூலை 2023 மின்சாரக் கட்டண சுற்றறிக்கை புதிய PUCSL திருத்தங்களால் காலாவதியாகிவிட்டது. தற்போதைய கட்டணங்களுக்கு அதைப் பயன்படுத்த வேண்டாம்.",
      sections: [
        {
          heading: "1. எச்சரிக்கை குறிப்பு",
          bullets: [
            { label: "மாற்றப்பட்ட ஆவணம்", text: "தற்போதைய கட்டணங்களுக்கு pucsl.gov.lk அல்லது ceb.lk ஐப் பார்க்கவும்." },
          ],
        },
      ],
      notice: {
        type: "outdated",
        title: "பழைய தகவல் எச்சரிக்கை",
        message: "இந்த 2023 சுற்றறிக்கை காலாவதியானது. புதிய கட்டணங்களை அதிகாரப்பூர்வ தளத்தில் சரிபார்க்கவும்.",
      },
      sources: [OFFICIAL_SOURCES.outdatedTariffGazette],
      followUps: ["PUCSL இல் தற்போதைய மின்சாரக் கட்டணத்தை எவ்வாறு சரிபார்ப்பது?"],
      ttsText: "எச்சரிக்கை: ஜூலை 2023 மின்சாரக் கட்டண சுற்றறிக்கை காலாவதியாகிவிட்டது.",
    },
  },
  "no-reliable-info": {
    en: {
      state: "no_reliable_info",
      summary:
        "No verified Sri Lankan government circular, gazette, or official ministry record could be found to reliably answer this specific query.",
      sections: [
        {
          heading: "What LankaCivic checked",
          bullets: [
            { label: "Official repositories searched", text: "Department of Government Printing (documents.gov.lk), ministry portals (gov.lk), Central Bank, and statutory directories." },
            { label: "Why no answer is generated", text: "To protect citizens from inaccurate or unverified claims, LankaCivic does not guess policies, private fees, or unofficial rumours." },
          ],
        },
        {
          heading: "Recommended next steps",
          orderedSteps: [
            { text: "Call the Government Information Centre (GIC) hotline 1919 for live directory assistance in Sinhala, Tamil, or English." },
            { text: "Rephrase your question with a specific ministry, form code, or public service name." },
          ],
        },
      ],
      notice: {
        type: "unavailable",
        title: "No reliable official source found",
        message: "Unable to verify this topic in official public records. Please contact 1919 (Government Information Centre) or the relevant Divisional Secretariat.",
      },
      sources: [],
      followUps: [
        "What documents do I need to renew my NIC?",
        "What government support is available for farmers?",
      ],
      ttsText:
        "No reliable official Sri Lankan public record was found for this question. Please contact the Government Information Centre on 1919 or try asking about a specific public service.",
    },
    si: {
      state: "no_reliable_info",
      summary:
        "මෙම විමසුමට නිවැරදිව පිළිතුරු දීම සඳහා තහවුරු කළ ශ්‍රී ලංකා රාජ්‍ය ගැසට් පත්‍රයක් හෝ නිල මූලාශ්‍රයක් හමු නොවීය.",
      sections: [
        {
          heading: "ඊළඟ පියවර",
          orderedSteps: [
            { text: "සිංහල, දෙමළ හෝ ඉංග්‍රීසි භාෂාවෙන් නිල තොරතුරු සඳහා 1919 රාජ්‍ය තොරතුරු කේන්ද්‍රය අමතන්න." },
            { text: "අදාළ අමාත්‍යාංශය හෝ රාජ්‍ය සේවාව සඳහන් කර නැවත විමසන්න." },
          ],
        },
      ],
      notice: {
        type: "unavailable",
        title: "විශ්වාසදායක නිල මූලාශ්‍රයක් හමු නොවීය",
        message: "සාවද්‍ය තොරතුරු වැළැක්වීම සඳහා තහවුරු නොකළ කරුණු ලබා නොදේ. 1919 අමතන්න.",
      },
      sources: [],
      followUps: ["මගේ ජාතික හැඳුනුම්පත අලුත් කිරීමට අවශ්‍ය ලියකියවිලි මොනවාද?"],
      ttsText:
        "මෙම ප්‍රශ්නය සඳහා තහවුරු කළ නිල රාජ්‍ය මූලාශ්‍රයක් හමු නොවීය. කරුණාකර 1919 රාජ්‍ය තොරතුරු කේන්ද්‍රය අමතන්න.",
    },
    ta: {
      state: "no_reliable_info",
      summary:
        "இந்தக் கேள்விக்கு நம்பகமான பதிலளிக்க சரிபார்க்கப்பட்ட இலங்கை அரச வர்த்தமானி அல்லது அதிகாரப்பூர்வ பதிவுகள் எதுவும் கிடைக்கவில்லை.",
      sections: [
        {
          heading: "அடுத்த கட்ட நடவடிக்கைகள்",
          orderedSteps: [
            { text: "தமிழ், சிங்களம் அல்லது ஆங்கிலத்தில் தகவல்களைப் பெற 1919 அரச தகவல் மையத்தை அழைக்கவும்." },
            { text: "குறிப்பிட்ட அமைச்சு அல்லது பொது சேவையின் பெயருடன் மீண்டும் கேட்கவும்." },
          ],
        },
      ],
      notice: {
        type: "unavailable",
        title: "நம்பகமான அதிகாரப்பூர்வ ஆதாரம் கிடைக்கவில்லை",
        message: "சரிபார்க்கப்படாத தகவல்களைத் தவிர்க்க பதில் உருவாக்கப்படவில்லை. 1919 ஐத் தொடர்பு கொள்ளவும்.",
      },
      sources: [],
      followUps: ["எனது தேசிய அடையாள அட்டையைப் புதுப்பிக்க என்ன ஆவணங்கள் தேவை?"],
      ttsText:
        "இந்தக் கேள்விக்கு சரிபார்க்கப்பட்ட அதிகாரப்பூர்வ ஆதாரம் கிடைக்கவில்லை. 1919 அரச தகவல் மையத்தைத் தொடர்பு கொள்ளவும்.",
    },
  },
};

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-nic",
    title: {
      en: "NIC one-day renewal documents",
      si: "ජාතික හැඳුනුම්පත එක්දින අලුත් කිරීම",
      ta: "அடையாள அட்டை ஒரு நாள் புதுப்பித்தல்",
    },
    dateGroup: "Today",
    saved: false,
    topic: "government",
    preferredLanguage: "en",
    updatedLabel: "2h ago",
    messages: [
      {
        id: "m-nic-1",
        role: "user",
        timestamp: "10:14 AM",
        userText: {
          en: "What documents do I need to renew my NIC?",
          si: "මගේ ජාතික හැඳුනුම්පත අලුත් කිරීමට අවශ්‍ය ලියකියවිලි මොනවාද?",
          ta: "எனது தேசிய அடையாள அட்டையைப் புதுப்பிக்க என்ன ஆவணங்கள் தேவை?",
        },
      },
      {
        id: "m-nic-2",
        role: "assistant",
        timestamp: "10:14 AM",
        assistantContent: RESPONSE_TEMPLATES["nic-renewal"],
      },
    ],
  },
  {
    id: "conv-agri",
    title: {
      en: "Maha Season Farmer Subsidy",
      si: "ගොවි සහනාධාර වැඩසටහන",
      ta: "விவசாய உர மானியத் திட்டம்",
    },
    dateGroup: "Today",
    saved: false,
    topic: "agriculture",
    preferredLanguage: "si",
    updatedLabel: "5h ago",
    messages: [
      {
        id: "m-agri-1",
        role: "user",
        timestamp: "07:40 AM",
        userText: {
          en: "How do I apply for the Maha season farmer fertilizer subsidy?",
          si: "මහ කන්නයේ ගොවි පොහොර සහනාධාරය ලබා ගැනීමට අයදුම් කරන්නේ කෙසේද?",
          ta: "பெரும்போக விவசாய உர மானியத்திற்கு எவ்வாறு விண்ணப்பிப்பது?",
        },
      },
      {
        id: "m-agri-2",
        role: "assistant",
        timestamp: "07:40 AM",
        assistantContent: RESPONSE_TEMPLATES["farmer-support"],
      },
    ],
  },
  {
    id: "conv-ugc",
    title: {
      en: "UGC 2026 Cut-off & Admissions",
      si: "UGC 2026 විශ්වවිද්‍යාල ප්‍රවේශය",
      ta: "UGC 2026 பல்கலைக்கழக அனுமதி",
    },
    dateGroup: "Yesterday",
    saved: true,
    topic: "education",
    preferredLanguage: "en",
    updatedLabel: "Yesterday",
    messages: [
      {
        id: "m-ugc-1",
        role: "user",
        timestamp: "Yesterday",
        userText: {
          en: "When will university applications open?",
          si: "විශ්වවිද්‍යාල ප්‍රවේශ අයදුම්පත් විවෘත වන්නේ කවදාද?",
          ta: "பல்கலைக்கழக விண்ணப்பங்கள் எப்போது திறக்கப்படும்?",
        },
      },
      {
        id: "m-ugc-2",
        role: "assistant",
        timestamp: "Yesterday",
        assistantContent: RESPONSE_TEMPLATES["university-admissions"],
      },
    ],
  },
  {
    id: "conv-dl",
    title: {
      en: "Driving Licence Renewal Steps",
      si: "රියදුරු බලපත්‍රය අලුත් කිරීම",
      ta: "ஓட்டுநர் உரிமம் புதுப்பித்தல்",
    },
    dateGroup: "Yesterday",
    saved: false,
    topic: "transport",
    preferredLanguage: "ta",
    updatedLabel: "Yesterday",
    messages: [
      {
        id: "m-dl-1",
        role: "user",
        timestamp: "Yesterday",
        userText: {
          en: "How do I apply for a driving licence?",
          si: "රියදුරු බලපත්‍රයක් සඳහා අයදුම් කරන්නේ කෙසේද?",
          ta: "சாரதி அனுமதிப்பத்திரத்திற்கு எவ்வாறு விண்ணப்பிப்பது?",
        },
      },
      {
        id: "m-dl-2",
        role: "assistant",
        timestamp: "Yesterday",
        assistantContent: RESPONSE_TEMPLATES["driving-licence"],
      },
    ],
  },
];

/**
 * Matches an arbitrary user query to the closest realistic mock response template,
 * or falls back cleanly to either a helpful contextual answer or the "no reliable info" state.
 */
export function resolveMockResponse(
  query: string,
  attachmentName?: string
): Record<Language, AssistantMessageData> {
  const q = query.toLowerCase();

  if (
    q.includes("nic") ||
    q.includes("identity card") ||
    q.includes("හැඳුනුම්පත") ||
    q.includes("அடையாள அட்டை") ||
    q.includes("battaramulla") ||
    q.includes("birth certificate")
  ) {
    return RESPONSE_TEMPLATES["nic-renewal"];
  }
  if (
    q.includes("university") ||
    q.includes("ugc") ||
    q.includes("z-score") ||
    q.includes("cut-off") ||
    q.includes("විශ්වවිද්‍යාල") ||
    q.includes("பல்கலைக்கழக")
  ) {
    return RESPONSE_TEMPLATES["university-admissions"];
  }
  if (
    q.includes("hospital") ||
    q.includes("health") ||
    q.includes("1990") ||
    q.includes("clinic") ||
    q.includes("රෝහල") ||
    q.includes("வைத்தியசாலை")
  ) {
    return RESPONSE_TEMPLATES["government-hospital"];
  }
  if (
    q.includes("traffic") ||
    q.includes("fine") ||
    q.includes("police") ||
    q.includes("රථවාහන") ||
    q.includes("போக்குவரத்து")
  ) {
    return RESPONSE_TEMPLATES["traffic-regulations"];
  }
  if (
    q.includes("farmer") ||
    q.includes("fertilizer") ||
    q.includes("maha") ||
    q.includes("subsidy") ||
    q.includes("ගොවි") ||
    q.includes("පොහොර") ||
    q.includes("விவசாய") ||
    q.includes("உர")
  ) {
    return RESPONSE_TEMPLATES["farmer-support"];
  }
  if (
    q.includes("driving") ||
    q.includes("licence") ||
    q.includes("license") ||
    q.includes("ntmi") ||
    q.includes("රියදුරු") ||
    q.includes("சாரதி") ||
    q.includes("ஓட்டுநர்")
  ) {
    return RESPONSE_TEMPLATES["driving-licence"];
  }
  if (
    q.includes("inflation") ||
    q.includes("ccpi") ||
    q.includes("ncpi") ||
    q.includes("cbsl") ||
    q.includes("economy") ||
    q.includes("උද්ධමන") ||
    q.includes("பணவீக்க")
  ) {
    return RESPONSE_TEMPLATES["inflation-rate"];
  }
  if (
    q.includes("jaffna") ||
    q.includes("fort") ||
    q.includes("heritage") ||
    q.includes("යාපනය") ||
    q.includes("யாழ்ப்பாண")
  ) {
    return RESPONSE_TEMPLATES["jaffna-fort"];
  }
  if (q.includes("2412") || q.includes("fuel")) {
    return RESPONSE_TEMPLATES["fuel-gazette"];
  }
  if (
    q.includes("2023") ||
    q.includes("tariff") ||
    q.includes("outdated") ||
    q.includes("electricity") ||
    q.includes("පැරණි") ||
    q.includes("பழைய")
  ) {
    return RESPONSE_TEMPLATES["outdated-tariff"];
  }

  if (attachmentName) {
    return {
      en: {
        state: "verified",
        summary: `Uploaded document "${attachmentName}" was scanned in prototype preview mode. Cross-referencing public guidelines with verified Department records:`,
        sections: [
          {
            heading: "Document check summary (Preview)",
            bullets: [
              { label: "File received", text: attachmentName },
              {
                label: "Next step",
                text: "In production RAG mode, LankaCivic extracts clauses, translates Sinhala/Tamil/English notices, and matches them against official gazettes on documents.gov.lk.",
              },
            ],
          },
        ],
        sources: [OFFICIAL_SOURCES.drpNicGuide],
        followUps: [
          "What documents do I need to renew my NIC?",
          "Explain the latest changes to traffic regulations.",
        ],
        ttsText: `Uploaded document ${attachmentName} has been attached in prototype preview mode.`,
      },
      si: {
        state: "verified",
        summary: `ඔබ අමුණන ලද "${attachmentName}" ලේඛනය නියැදි පරීක්ෂාවට ලක් කරන ලදී.`,
        sections: [
          {
            heading: "ලේඛන පරීක්ෂා සාරාංශය",
            bullets: [
              { label: "ගොනුව", text: attachmentName },
              {
                label: "ඊළඟ පියවර",
                text: "සජීවී පද්ධතියේදී මෙම ලේඛනය රාජ්‍ය ගැසට් පත්‍ර සමඟ සසඳා පරිවර්තනය කරනු ලැබේ.",
              },
            ],
          },
        ],
        sources: [OFFICIAL_SOURCES.drpNicGuide],
        followUps: ["මගේ ජාතික හැඳුනුම්පත අලුත් කිරීමට අවශ්‍ය ලියකියවිලි මොනවාද?"],
        ttsText: `ඔබ අමුණන ලද ${attachmentName} ලේඛනය සූදානම් කර ඇත.`,
      },
      ta: {
        state: "verified",
        summary: `நீங்கள் இணைத்த "${attachmentName}" ஆவணம் மாதிரிப் பார்வையில் சேர்க்கப்பட்டுள்ளது.`,
        sections: [
          {
            heading: "ஆவணப் பரிசோதனை சுருக்கம்",
            bullets: [
              { label: "கோப்பு", text: attachmentName },
              {
                label: "அடுத்த படி",
                text: "முழுமையான அமைப்பில் இந்த ஆவணம் அரச வர்த்தமானிகளுடன் ஒப்பிட்டு மொழிபெயர்க்கப்படும்.",
              },
            ],
          },
        ],
        sources: [OFFICIAL_SOURCES.drpNicGuide],
        followUps: ["எனது தேசிய அடையாள அட்டையைப் புதுப்பிக்க என்ன ஆவணங்கள் தேவை?"],
        ttsText: `நீங்கள் இணைத்த ${attachmentName} ஆவணம் சேர்க்கப்பட்டுள்ளது.`,
      },
    };
  }

  return RESPONSE_TEMPLATES["no-reliable-info"];
}
