import { flags } from "./flags";
import { assertToolVoice } from "./neverSay";
import {
  BASELINE_DAYS,
  type Commitment,
  type Language,
  type RationaleItem,
  isOpenCommitment,
  isOpenRationale,
} from "./types";

export interface QuestionCard {
  id: string;
  priority: number;
  kind: "promise" | "rationale" | "escalation";
  sourceId: string;
  text: string;
}

export function dayIndex(dayOneIso: string, now: Date): number {
  const start = new Date(dayOneIso);
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.floor((nowUtc - startUtc) / 86_400_000);
  return diff + 1;
}

export function questionsUnlocked(day: number, sample: boolean): boolean {
  if (!flags.baselineHoldout) return true;
  if (sample) return true;
  return day > BASELINE_DAYS;
}

export function isSaturday(now: Date): boolean {
  return now.getDay() === 6;
}

function fill(template: string, slots: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => slots[key] ?? "");
}

const promiseMissing: Record<Language, string> = {
  en: 'The update mentioned "{action}", and no time was given. When will this be done, and who will tell the family the result?',
  hi: 'अपडेट में "{action}" कहा गया, और कोई समय नहीं दिया गया। यह कब होगा, और नतीजा परिवार को कौन बताएगा?',
  hinglish: 'Update mein "{action}" kaha gaya, aur koi time nahi diya gaya. Yeh kab hoga, aur result family ko kaun batayega?',
};

const promiseTimed: Record<Language, string> = {
  en: 'The plan included "{action}" ({when}). What is the status, and what is the next check time?',
  hi: 'योजना में "{action}" ({when}) शामिल था। अभी स्थिति क्या है, और अगली जाँच कब है?',
  hinglish: 'Plan mein "{action}" ({when}) tha. Ab status kya hai, aur next check kab hai?',
};

const rationale: Record<Language, string> = {
  en: 'Today\'s record notes "{verbatim}". Help us understand how this fits the current plan and why this approach was chosen.',
  hi: 'आज के रिकॉर्ड में लिखा है: "{verbatim}"। यह मौजूदा योजना में कैसे बैठता है, और यह तरीका अभी क्यों चुना गया?',
  hinglish: 'Aaj ke record mein likha hai: "{verbatim}". Yeh current plan mein kaise fit hota hai, aur yeh approach abhi kyun chuni gayi?',
};

const escalation: Record<Language, string> = {
  en: 'We still do not have a clear update on "{topic}" after two conversations. Could we have a short alignment update with the senior consultant or ICU head today?',
  hi: '"{topic}" पर दो बातचीत के बाद भी साफ़ अपडेट नहीं मिला। क्या आज सीनियर कंसल्टेंट या ICU हेड से एक छोटी सी बात हो सकती है?',
  hinglish: '"{topic}" par do baat ke baad bhi clear update nahi mila. Kya aaj senior consultant ya ICU head se ek chhoti si baat ho sakti hai?',
};

export const RIGHTS_CHIP: Record<Language, string> = {
  en: "For our family's records, could we get copies of the reports? We may also ask for a second opinion.",
  hi: "परिवार के रिकॉर्ड के लिए, क्या हमें रिपोर्ट की प्रतियाँ मिल सकती हैं? हम दूसरी राय भी ले सकते हैं।",
  hinglish: "Family ke records ke liye, kya humein reports ki copies mil sakti hain? Hum second opinion bhi le sakte hain.",
};

export const WEEKEND_QUESTION: Record<Language, string> = {
  en: "Who is the senior consultant covering this weekend, and what is the specific plan until Monday morning?",
  hi: "इस सप्ताहांत कौन से सीनियर कंसल्टेंट कवर कर रहे हैं, और सोमवार सुबह तक योजना क्या है?",
  hinglish: "Is weekend kaun se senior consultant cover kar rahe hain, aur Monday subah tak plan kya hai?",
};

export const TRANSFER_QUESTIONS: Record<Language, string[]> = {
  en: [
    "Is the patient in a condition to move safely right now?",
    "What specific capability would a transfer add that is not available here?",
    "Will the full records go with them?",
  ],
  hi: [
    "क्या मरीज़ अभी सुरक्षित रूप से जाने की स्थिति में हैं?",
    "स्थानांतरण से कौन सी सुविधा मिलेगी जो यहाँ उपलब्ध नहीं है?",
    "क्या पूरे रिकॉर्ड साथ जाएँगे?",
  ],
  hinglish: [
    "Kya patient abhi safely jaane ki condition mein hain?",
    "Transfer se kaun si facility milegi jo yahan available nahi hai?",
    "Kya poore records saath jaayenge?",
  ],
};

export const ESCALATION_LADDER: Record<Language, string[]> = {
  en: [
    "Duty or treating doctor",
    "Senior consultant or ICU head",
    "Formal family meeting",
    "Written records and an external second opinion",
    "Hospital patient-relations desk",
  ],
  hi: [
    "ड्यूटी या उपचार करने वाले डॉक्टर",
    "सीनियर कंसल्टेंट या ICU हेड",
    "औपचारिक पारिवारिक बैठक",
    "लिखित रिकॉर्ड और बाहरी दूसरी राय",
    "अस्पताल का रोगी-संबंध डेस्क",
  ],
  hinglish: [
    "Duty ya treating doctor",
    "Senior consultant ya ICU head",
    "Formal family meeting",
    "Written records aur bahari second opinion",
    "Hospital patient-relations desk",
  ],
};

function voice(text: string): string {
  assertToolVoice(text);
  return text;
}

export function selectQuestions(
  language: Language,
  commitments: Commitment[],
  rationaleItems: RationaleItem[],
): QuestionCard[] {
  const cards: QuestionCard[] = [];

  for (const item of commitments) {
    if (!isOpenCommitment(item)) continue;
    const escalated = item.escalationRung >= 1;
    const text = escalated
      ? fill(escalation[language], { topic: item.promisedAction })
      : item.timelineStatus === "MISSING_TIMELINE" || !item.promisedByWhen
        ? fill(promiseMissing[language], { action: item.promisedAction })
        : fill(promiseTimed[language], { action: item.promisedAction, when: item.promisedByWhen });
    cards.push({
      id: `q-${item.id}`,
      priority: escalated ? 0 : 1,
      kind: escalated ? "escalation" : "promise",
      sourceId: item.id,
      text: voice(text),
    });
  }

  for (const item of rationaleItems) {
    if (!isOpenRationale(item)) continue;
    const escalated = item.escalationRung >= 1;
    const text = escalated
      ? fill(escalation[language], { topic: item.verbatimText })
      : fill(rationale[language], { verbatim: item.verbatimText });
    cards.push({
      id: `q-${item.id}`,
      priority: escalated ? 0 : 2,
      kind: escalated ? "escalation" : "rationale",
      sourceId: item.id,
      text: voice(text),
    });
  }

  return cards
    .sort((a, b) => a.priority - b.priority || a.sourceId.localeCompare(b.sourceId))
    .slice(0, 3);
}

export function staticToolVoice(language: Language): string[] {
  return [
    RIGHTS_CHIP[language],
    WEEKEND_QUESTION[language],
    ...TRANSFER_QUESTIONS[language],
    ...ESCALATION_LADDER[language],
  ];
}
