import type { Language } from "./types";

export interface GlossaryEntry {
  code: string;
  label: Record<Language, string>;
  about: Record<Language, string>;
}

const about = {
  en: "This describes what the test measures in general. It does not interpret this result.",
  hi: "यह सामान्य रूप से बताता है कि यह जाँच क्या मापती है। यह इस नतीजे की व्याख्या नहीं करता।",
  hinglish: "Yeh general mein batata hai ki yeh test kya measure karta hai. Yeh is result ki interpretation nahi hai.",
};

export const GLOSSARY: GlossaryEntry[] = [
  {
    code: "haemoglobin",
    label: { en: "Haemoglobin", hi: "हीमोग्लोबिन", hinglish: "Haemoglobin" },
    about: {
      en: `Measures the oxygen-carrying protein in blood. ${about.en}`,
      hi: `खून में ऑक्सीजन ले जाने वाले प्रोटीन को मापता है। ${about.hi}`,
      hinglish: `Khoon mein oxygen le jaane wale protein ko measure karta hai. ${about.hinglish}`,
    },
  },
  {
    code: "creatinine",
    label: { en: "Creatinine", hi: "क्रिएटिनिन", hinglish: "Creatinine" },
    about: {
      en: `A blood marker related to kidney filtration. ${about.en}`,
      hi: `गुर्दे की सफाई से जुड़ा एक रक्त चिह्न। ${about.hi}`,
      hinglish: `Kidney filtration se juda ek blood marker. ${about.hinglish}`,
    },
  },
  {
    code: "lactate",
    label: { en: "Lactate", hi: "लैक्टेट", hinglish: "Lactate" },
    about: {
      en: `A blood marker of how tissues are handling oxygen. ${about.en}`,
      hi: `एक रक्त चिह्न कि ऊतक ऑक्सीजन को कैसे संभाल रहे हैं। ${about.hi}`,
      hinglish: `Ek blood marker ki tissues oxygen ko kaise handle kar rahe hain. ${about.hinglish}`,
    },
  },
  {
    code: "crp",
    label: { en: "CRP", hi: "सीआरपी", hinglish: "CRP" },
    about: {
      en: `A blood marker that can rise with inflammation. ${about.en}`,
      hi: `एक रक्त चिह्न जो सूजन के साथ बढ़ सकता है। ${about.hi}`,
      hinglish: `Ek blood marker jo inflammation ke saath badh sakta hai. ${about.hinglish}`,
    },
  },
  {
    code: "wbc",
    label: { en: "White cell count", hi: "श्वेत रक्त कोशिकाएँ", hinglish: "White cell count" },
    about: {
      en: `Counts white blood cells. ${about.en}`,
      hi: `श्वेत रक्त कोशिकाओं की गिनती। ${about.hi}`,
      hinglish: `White blood cells ki counting. ${about.hinglish}`,
    },
  },
  {
    code: "other",
    label: { en: "Other test", hi: "अन्य जाँच", hinglish: "Other test" },
    about: {
      en: about.en,
      hi: about.hi,
      hinglish: about.hinglish,
    },
  },
];

export function glossaryEntry(code: string): GlossaryEntry | undefined {
  return GLOSSARY.find((entry) => entry.code === code);
}
