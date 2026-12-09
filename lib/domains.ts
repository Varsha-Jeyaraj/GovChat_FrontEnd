import type { ElementType } from "react";
import {
  Building2,
  Clock,
  FileCheck2,
  HeartPulse,
  Hospital,
  Landmark,
  Scale,
  Wallet,
} from "lucide-react";
import { LanguageCode } from "@/types/api";

export interface DomainGuideItem {
  id: string;
  label: string;
  icon: ElementType;
  prompt: Record<LanguageCode, string>;
}

export interface CivicDomain {
  id: string;
  title: string;
  icon: ElementType;
  defaultOpen?: boolean;
  items: DomainGuideItem[];
}

/**
 * Modular registry of Sri Lankan civic service domains and quick-start guides.
 * Add future domains (e.g. NIC, Healthcare, Education, Transport) as additional
 * CivicDomain entries and they automatically appear as collapsible sidebar sections.
 */
export const CIVIC_DOMAINS: CivicDomain[] = [
  {
    id: "death-pensions",
    title: "Death Process & Pensions",
    icon: Landmark,
    defaultOpen: true,
    items: [
      {
        id: "home-natural-death",
        label: "Home Natural Death (RGD)",
        icon: HeartPulse,
        prompt: {
          en: "My father passed away at home. Do I need to go to the Grama Niladhari?",
          si: "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?",
          ta: "அப்பா வீட்டில் இறந்துவிட்டார், கிராம அலுவலரிடம் செல்ல வேண்டுமா?",
          auto: "thaththa nathi una, grama sevaka lagata yanna onada?",
        },
      },
      {
        id: "hospital-death-b33",
        label: "Hospital Death (Form B33)",
        icon: Hospital,
        prompt: {
          en: "How do I register a hospital death and get Form B33?",
          si: "රෝහලේදී සිදු වූ මරණයක් ලියාපදිංචි කර Form B33 ලබා ගන්නේ කෙසේද?",
          ta: "மருத்துவமனையில் நிகழ்ந்த இறப்பைப் பதிவு செய்து Form B33 பெறுவது எப்படி?",
          auto: "How do I register a hospital death and get Form B33?",
        },
      },
      {
        id: "sudden-inquest-b18",
        label: "Sudden / Inquest (Form B18)",
        icon: Scale,
        prompt: {
          en: "What is the procedure for a sudden or accidental death inquest?",
          si: "හදිසි හෝ අනතුරුදායක මරණයක් සඳහා මරණ පරීක්ෂණ ක්‍රියාපටිපාටිය කුමක්ද?",
          ta: "திடீர் அல்லது விபத்து மரணத்திற்கான விசாரணை நடைமுறை என்ன?",
          auto: "What is the procedure for a sudden or accidental death inquest?",
        },
      },
      {
        id: "late-registration",
        label: "Late Registration (> 3 mo)",
        icon: Clock,
        prompt: {
          en: "How do I register an unregistered death after 3 months?",
          si: "මාස 3කට පසු ලියාපදිංචි නොකළ මරණයක් ලියාපදිංචි කරන්නේ කෙසේද?",
          ta: "3 மாதங்களுக்குப் பிறகு பதிவு செய்யப்படாத இறப்பை எவ்வாறு பதிவு செய்வது?",
          auto: "How do I register an unregistered death after 3 months?",
        },
      },
      {
        id: "gratuity-wop-pension",
        label: "Death Gratuity & W&OP Pension",
        icon: Wallet,
        prompt: {
          en: "How does a spouse claim W&OP pension and death gratuity?",
          si: "වැන්දඹු හා අනත්දරු විශ්‍රාම වැටුප (W&OP) සහ මරණ පාරිතෝෂිකය ඉල්ලුම් කරන්නේ කෙසේද?",
          ta: "W&OP ஓய்வூதியம் மற்றும் இறப்புப் பணிக்கொடை கோருவது எப்படி?",
          auto: "How does a spouse claim W&OP pension and death gratuity?",
        },
      },
      {
        id: "ebmd-copies",
        label: "e-BMD Copies & Translations",
        icon: FileCheck2,
        prompt: {
          en: "How do I obtain certified or translated death certificate copies?",
          si: "මරණ සහතිකයේ සහතික කළ පිටපත් හෝ පරිවර්තන ලබා ගන්නේ කෙසේද?",
          ta: "இறப்புச் சான்றிதழின் சான்றளிக்கப்பட்ட பிரதிகள் அல்லது மொழிபெயர்ப்புகளைப் பெறுவது எப்படி?",
          auto: "How do I obtain certified or translated death certificate copies?",
        },
      },
      {
        id: "divisional-secretariat-eds",
        label: "Divisional Secretariat / eDS",
        icon: Building2,
        prompt: {
          en: "Death registration process",
          si: "මරණ ලියාපදිංචි කිරීමේ ක්‍රියාවලිය කුමක්ද?",
          ta: "இறப்புப் பதிவு நடைமுறை என்ன?",
          auto: "Death registration process",
        },
      },
    ],
  },
];
