// The titles of the callouts, in the languages of Markdownazol: its own (`doc.callout.*` of the application's
// locales, in the order NOTE, TIP, IMPORTANT, WARNING, CAUTION). A document reads in VS Code as in Markdownazol, its
// callouts titled in the language of the interface. A change there is carried here (`test/conventions.test.js` compares
// them when the application's sources are next to this package).

export const CALLOUT_LABELS = {
  ar: ['ملاحظة', 'نصيحة', 'مهم', 'تحذير', 'انتباه'],
  de: ['Hinweis', 'Tipp', 'Wichtig', 'Warnung', 'Vorsicht'],
  en: ['Note', 'Tip', 'Important', 'Warning', 'Caution'],
  es: ['Nota', 'Consejo', 'Importante', 'Advertencia', 'Precaución'],
  fr: ['Note', 'Astuce', 'Important', 'Attention', 'Prudence'],
  he: ['הערה', 'טיפ', 'חשוב', 'אזהרה', 'זהירות'],
  hi: ['नोट', 'सुझाव', 'महत्वपूर्ण', 'चेतावनी', 'सावधानी'],
  id: ['Catatan', 'Tips', 'Penting', 'Peringatan', 'Awas'],
  it: ['Nota', 'Suggerimento', 'Importante', 'Avviso', 'Attenzione'],
  ja: ['メモ', 'ヒント', '重要', '警告', '注意'],
  ko: ['참고', '팁', '중요', '경고', '주의'],
  nl: ['Opmerking', 'Tip', 'Belangrijk', 'Waarschuwing', 'Let op'],
  pl: ['Uwaga', 'Wskazówka', 'Ważne', 'Ostrzeżenie', 'Ostrożnie'],
  'pt-br': ['Nota', 'Dica', 'Importante', 'Aviso', 'Cuidado'],
  'pt-pt': ['Nota', 'Dica', 'Importante', 'Aviso', 'Cuidado'],
  ru: ['Примечание', 'Совет', 'Важно', 'Предупреждение', 'Осторожно'],
  th: ['หมายเหตุ', 'เคล็ดลับ', 'สำคัญ', 'คำเตือน', 'ข้อควรระวัง'],
  tr: ['Not', 'İpucu', 'Önemli', 'Uyarı', 'Dikkat'],
  vi: ['Ghi chú', 'Mẹo', 'Quan trọng', 'Cảnh báo', 'Thận trọng'],
  zh: ['注意', '提示', '重要', '警告', '小心'],
};

/** The titles for a VS Code display language (`fr`, `pt-br`, `zh-cn`…): the language itself, then its first part, then
 *  English. */
export function calloutLabels(language) {
  const id = String(language ?? '').toLowerCase();
  const row = CALLOUT_LABELS[id] ?? CALLOUT_LABELS[id.split('-')[0]] ?? CALLOUT_LABELS.en;
  return { NOTE: row[0], TIP: row[1], IMPORTANT: row[2], WARNING: row[3], CAUTION: row[4] };
}
