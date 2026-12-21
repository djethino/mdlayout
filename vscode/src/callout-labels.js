// The words of Markdownazol shown in the preview, in its languages: the titles of the callouts (`doc.callout.*` of the
// application's locales, in the order of KINDS) and the word before a figure's number (`doc.figure`). A document reads
// in VS Code as in Markdownazol, in the language of the interface. A change there is carried here
// (`test/conventions.test.js` compares them when the application's sources are next to this package).

/** GitHub's five kinds, then Obsidian's ten others (`src/lib/doc/callouts.ts` of the application). */
export const KINDS = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION', 'ABSTRACT', 'INFO', 'TODO', 'SUCCESS', 'QUESTION', 'FAILURE', 'DANGER', 'BUG', 'EXAMPLE', 'QUOTE'];

export const LABELS = {
  ar: { kinds: ['ملاحظة', 'نصيحة', 'مهم', 'تحذير', 'انتباه', 'ملخص', 'معلومة', 'مهمة', 'نجاح', 'سؤال', 'إخفاق', 'خطر', 'خلل', 'مثال', 'اقتباس'], figure: 'الشكل' },
  de: { kinds: ['Hinweis', 'Tipp', 'Wichtig', 'Warnung', 'Vorsicht', 'Zusammenfassung', 'Info', 'Aufgabe', 'Erfolg', 'Frage', 'Fehlschlag', 'Gefahr', 'Bug', 'Beispiel', 'Zitat'], figure: 'Abbildung' },
  en: { kinds: ['Note', 'Tip', 'Important', 'Warning', 'Caution', 'Abstract', 'Info', 'To do', 'Success', 'Question', 'Failure', 'Danger', 'Bug', 'Example', 'Quote'], figure: 'Figure' },
  es: { kinds: ['Nota', 'Consejo', 'Importante', 'Advertencia', 'Precaución', 'Resumen', 'Info', 'Pendiente', 'Éxito', 'Pregunta', 'Fallo', 'Peligro', 'Error', 'Ejemplo', 'Cita'], figure: 'Figura' },
  fr: { kinds: ['Note', 'Astuce', 'Important', 'Attention', 'Prudence', 'Résumé', 'Info', 'À faire', 'Réussite', 'Question', 'Échec', 'Danger', 'Bogue', 'Exemple', 'Citation'], figure: 'Figure' },
  he: { kinds: ['הערה', 'טיפ', 'חשוב', 'אזהרה', 'זהירות', 'תקציר', 'מידע', 'משימה', 'הצלחה', 'שאלה', 'כישלון', 'סכנה', 'באג', 'דוגמה', 'ציטוט'], figure: 'איור' },
  hi: { kinds: ['नोट', 'सुझाव', 'महत्वपूर्ण', 'चेतावनी', 'सावधानी', 'सारांश', 'जानकारी', 'करना है', 'सफलता', 'प्रश्न', 'विफलता', 'खतरा', 'बग', 'उदाहरण', 'उद्धरण'], figure: 'चित्र' },
  id: { kinds: ['Catatan', 'Tips', 'Penting', 'Peringatan', 'Awas', 'Ringkasan', 'Info', 'Tugas', 'Berhasil', 'Pertanyaan', 'Gagal', 'Bahaya', 'Bug', 'Contoh', 'Kutipan'], figure: 'Gambar' },
  it: { kinds: ['Nota', 'Suggerimento', 'Importante', 'Avviso', 'Attenzione', 'Riassunto', 'Info', 'Da fare', 'Successo', 'Domanda', 'Errore', 'Pericolo', 'Bug', 'Esempio', 'Citazione'], figure: 'Figura' },
  ja: { kinds: ['メモ', 'ヒント', '重要', '警告', '注意', '要約', '情報', 'TODO', '成功', '質問', '失敗', '危険', 'バグ', '例', '引用'], figure: '図' },
  ko: { kinds: ['참고', '팁', '중요', '경고', '주의', '요약', '정보', '할 일', '성공', '질문', '실패', '위험', '버그', '예시', '인용'], figure: '그림' },
  nl: { kinds: ['Opmerking', 'Tip', 'Belangrijk', 'Waarschuwing', 'Let op', 'Samenvatting', 'Info', 'Te doen', 'Gelukt', 'Vraag', 'Mislukt', 'Gevaar', 'Bug', 'Voorbeeld', 'Citaat'], figure: 'Figuur' },
  pl: { kinds: ['Uwaga', 'Wskazówka', 'Ważne', 'Ostrzeżenie', 'Ostrożnie', 'Streszczenie', 'Informacja', 'Do zrobienia', 'Sukces', 'Pytanie', 'Niepowodzenie', 'Niebezpieczeństwo', 'Błąd', 'Przykład', 'Cytat'], figure: 'Rysunek' },
  'pt-br': { kinds: ['Nota', 'Dica', 'Importante', 'Aviso', 'Cuidado', 'Resumo', 'Info', 'A fazer', 'Sucesso', 'Pergunta', 'Falha', 'Perigo', 'Bug', 'Exemplo', 'Citação'], figure: 'Figura' },
  'pt-pt': { kinds: ['Nota', 'Dica', 'Importante', 'Aviso', 'Cuidado', 'Resumo', 'Info', 'A fazer', 'Sucesso', 'Pergunta', 'Falha', 'Perigo', 'Erro', 'Exemplo', 'Citação'], figure: 'Figura' },
  ru: { kinds: ['Примечание', 'Совет', 'Важно', 'Предупреждение', 'Осторожно', 'Аннотация', 'Информация', 'Задача', 'Успех', 'Вопрос', 'Неудача', 'Опасность', 'Ошибка', 'Пример', 'Цитата'], figure: 'Рисунок' },
  th: { kinds: ['หมายเหตุ', 'เคล็ดลับ', 'สำคัญ', 'คำเตือน', 'ข้อควรระวัง', 'บทคัดย่อ', 'ข้อมูล', 'สิ่งที่ต้องทำ', 'สำเร็จ', 'คำถาม', 'ล้มเหลว', 'อันตราย', 'บั๊ก', 'ตัวอย่าง', 'คำพูดอ้างอิง'], figure: 'รูปที่' },
  tr: { kinds: ['Not', 'İpucu', 'Önemli', 'Uyarı', 'Dikkat', 'Özet', 'Bilgi', 'Yapılacak', 'Başarılı', 'Soru', 'Başarısız', 'Tehlike', 'Hata', 'Örnek', 'Alıntı'], figure: 'Şekil' },
  vi: { kinds: ['Ghi chú', 'Mẹo', 'Quan trọng', 'Cảnh báo', 'Thận trọng', 'Tóm tắt', 'Thông tin', 'Việc cần làm', 'Thành công', 'Câu hỏi', 'Thất bại', 'Nguy hiểm', 'Lỗi', 'Ví dụ', 'Trích dẫn'], figure: 'Hình' },
  zh: { kinds: ['注意', '提示', '重要', '警告', '小心', '摘要', '信息', '待办', '成功', '问题', '失败', '危险', 'Bug', '示例', '引用'], figure: '图' },
};

/** The words for a VS Code display language (`fr`, `pt-br`, `zh-cn`…): the language itself, then its first part, then
 *  English. `callouts`: a title for each kind ; `figure`: the word before a figure's number. */
export function labelsFor(language) {
  const id = String(language ?? '').toLowerCase();
  const row = LABELS[id] ?? LABELS[id.split('-')[0]] ?? LABELS.en;
  return { callouts: Object.fromEntries(KINDS.map((kind, at) => [kind, row.kinds[at]])), figure: row.figure };
}

/** The callout titles alone (GitHub's five and Obsidian's others), as `labelsFor(language).callouts`. */
export const calloutLabels = (language) => labelsFor(language).callouts;
