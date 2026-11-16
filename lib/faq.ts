// FAQ extraction for FAQPage JSON-LD. Two writer formats are supported:
//   1) <strong>Question?</strong> in its own <p>, then <p>Ответ: ...</p>
//   2) <h3>Question</h3> followed by one or more <p> answers.
// Section heading: «Часто задаваемые вопросы», «Частые вопросы»,
// «Вопросы и ответы», «FAQ» (h2 or h3, case-insensitive, optional id attr).
export type FaqItem = { question: string; answer: string };

const SECTION_RE =
  /<(h[23])[^>]*>\s*(?:Часто\s+задаваемые\s+вопросы|Частые\s+вопросы|Вопросы\s+и\s+ответы|FAQ)\s*[?:.]?\s*<\/\1>([\s\S]*?)(?=<h2[\s>]|$)/i;

const strip = (s: string) =>
  s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

export function extractFaq(html: string): FaqItem[] {
  const section = html.match(SECTION_RE);
  if (!section) return [];
  const body = section[2];
  const pairs: FaqItem[] = [];

  const reStrong = /<p>\s*<strong>([^<]+)<\/strong>\s*<\/p>\s*<p>([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = reStrong.exec(body)) !== null) {
    const question = m[1].trim();
    const answer = strip(m[2]).replace(/^Ответ:\s*/i, "");
    if (question && answer) pairs.push({ question, answer });
  }
  if (pairs.length) return pairs;

  const reH3 = /<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3[\s>]|$)/gi;
  while ((m = reH3.exec(body)) !== null) {
    const question = strip(m[1]);
    const answer = strip(
      Array.from(m[2].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi))
        .map((x) => x[1])
        .join(" "),
    ).replace(/^Ответ:\s*/i, "");
    if (question && answer) pairs.push({ question, answer });
  }
  return pairs;
}
