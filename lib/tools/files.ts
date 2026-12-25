/**
 * Writes PDF, Word and Excel files in the browser, so nothing typed leaves the device.
 * No libraries and no imports. The files carry no author, company or date properties.
 */
const BLUE = '2563EB';
const INK = '0E1116';
const MUTED = '636A75';
const GREY = 'F3F4F6';
const LINE = 'E4E6EA';

/** One document, three formats. Figures arrive already formatted as text. */
export type Doc = {
  title: string;
  meta: [string, string][];
  parties: { heading: string; lines: string[] }[];
  table: { head: string[]; widths: number[]; right: number[]; rows: string[][] };
  totals: [string, string][];
  notes: { heading: string; text: string }[];
  signatures?: string[];
};

/* ---------------------------------------------------------------- ZIP (stored, fixed timestamp) */
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b: Uint8Array) => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const join = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
const bytes = (values: [number, 2 | 4][]) => {
  const out = new Uint8Array(values.reduce((n, v) => n + v[1], 0));
  const view = new DataView(out.buffer);
  let at = 0;
  for (const [v, size] of values) {
    if (size === 2) view.setUint16(at, v, true);
    else view.setUint32(at, v, true);
    at += size;
  }
  return out;
};

export function zip(files: [string, string][]): Uint8Array {
  const enc = new TextEncoder();
  const local: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const DATE = 0x21; // 1 January 1980: says nothing about when or where it was made.
  for (const [name, text] of files) {
    const n = enc.encode(name);
    const data = enc.encode(text);
    const crc = crc32(data);
    const head = join([bytes([[0x04034b50, 4], [20, 2], [0x800, 2], [0, 2], [0, 2], [DATE, 2], [crc, 4], [data.length, 4], [data.length, 4], [n.length, 2], [0, 2]]), n]);
    central.push(join([bytes([[0x02014b50, 4], [20, 2], [20, 2], [0x800, 2], [0, 2], [0, 2], [DATE, 2], [crc, 4], [data.length, 4], [data.length, 4], [n.length, 2], [0, 2], [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]]), n]));
    local.push(head, data);
    offset += head.length + data.length;
  }
  const dir = join(central);
  return join([...local, dir, bytes([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [dir.length, 4], [offset, 4], [0, 2]])]);
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rels = (items: [string, string, string][]) =>
  `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;
const types = (parts: [string, string][]) =>
  `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${parts.map(([p, t]) => `<Override PartName="${p}" ContentType="application/vnd.openxmlformats-officedocument.${t}+xml"/>`).join('')}</Types>`;

/* ---------------------------------------------------------------- Word */
export function docx(doc: Doc): Uint8Array {
  const run = (text: string, size = 10, color = INK, bold = false) =>
    `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${bold ? '<w:b/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${size * 2}"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  const p = (runs: string, right = false, after = 40) => `<w:p><w:pPr><w:spacing w:after="${after}"/>${right ? '<w:jc w:val="right"/>' : ''}</w:pPr>${runs}</w:p>`;
  const TOTAL = 9638; // A4 less 20 mm margins, in twentieths of a point.
  const table = (widths: number[], rows: { cells: string[]; fill?: string }[], border: string) => {
    const sum = widths.reduce((a, b) => a + b, 0);
    const cols = widths.map((w) => Math.floor((w / sum) * TOTAL));
    const NONE = 'w:val="none" w:sz="0" w:space="0" w:color="auto"';
    const side = (s: string) => `<w:${s} ${NONE}/>`;
    const line = (s: string) => (border ? `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="${border}"/>` : side(s));
    return `<w:tbl><w:tblPr><w:tblW w:w="${TOTAL}" w:type="dxa"/><w:tblBorders>${side('top')}${side('left')}${line('bottom')}${side('right')}${line('insideH')}${side('insideV')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cols.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows
      .map((r) => `<w:tr>${r.cells.map((c, i) => `<w:tc><w:tcPr><w:tcW w:w="${cols[i]}" w:type="dxa"/>${r.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${r.fill}"/>` : ''}<w:tcMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tcMar></w:tcPr>${c}</w:tc>`).join('')}</w:tr>`)
      .join('')}</w:tbl>`;
  };
  const right = (i: number) => doc.table.right.includes(i);
  const body = [
    p(run(doc.title, 22, BLUE, true), false, 120),
    ...doc.meta.map(([k, v]) => p(run(`${k}: `, 9, MUTED) + run(v, 10))),
    p(''),
    table(doc.parties.map(() => 1), [{ cells: doc.parties.map((x) => p(run(x.heading, 9, MUTED, true)) + x.lines.map((l) => p(run(l), false, 0)).join('')) }], ''),
    p(''),
    table(doc.table.widths, [
      { cells: doc.table.head.map((h, i) => p(run(h, 9, MUTED, true), right(i), 0)), fill: GREY },
      ...doc.table.rows.map((r) => ({ cells: r.map((c, i) => p(run(c), right(i), 0)) })),
    ], LINE),
    ...(doc.totals.length
      ? [p(''), table([3, 2], doc.totals.map(([k, v], i) => {
          const last = i === doc.totals.length - 1;
          return { cells: [p(run(k, last ? 12 : 10, last ? INK : MUTED, last), true, 0), p(run(v, last ? 14 : 10, last ? BLUE : INK, last), true, 0)] };
        }), '')]
      : []),
    ...doc.notes.flatMap((n) => [p('', false, 80), p(run(n.heading, 10, INK, true)), ...n.text.split('\n').map((l) => p(run(l, 9, MUTED)))]),
    ...(doc.signatures ?? []).flatMap((s) => [p('', false, 360), p(run(`${s}: ______________________________`, 10))]),
  ].join('');
  return zip([
    ['[Content_Types].xml', types([['/word/document.xml', 'wordprocessingml.document.main']])],
    ['_rels/.rels', rels([['rId1', 'officeDocument', 'word/document.xml']])],
    ['word/document.xml', `${XML}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`],
  ]);
}

/* ---------------------------------------------------------------- Excel */
export type CellStyle = 'title' | 'head' | 'bold' | 'muted' | 'text' | 'wrap' | 'money' | 'total' | 'number';
export type Cell = { v?: string | number; f?: string; s?: CellStyle } | null;
const STYLE: Record<CellStyle, number> = { text: 0, title: 1, head: 2, bold: 3, muted: 4, money: 5, total: 6, number: 7, wrap: 8 };

export function xlsx(rows: Cell[][], widths: number[], name = 'Sheet1'): Uint8Array {
  const col = (i: number) => String.fromCharCode(65 + i);
  const data = rows
    .map((r, y) => {
      const cells = r
        .map((c, x) => {
          if (!c) return '';
          const at = `r="${col(x)}${y + 1}" s="${STYLE[c.s ?? 'text']}"`;
          if (c.f) return typeof c.v === 'number' ? `<c ${at}><f>${esc(c.f)}</f><v>${c.v}</v></c>` : `<c ${at} t="str"><f>${esc(c.f)}</f><v>${esc(c.v ?? '')}</v></c>`;
          if (typeof c.v === 'number') return `<c ${at}><v>${c.v}</v></c>`;
          return c.v ? `<c ${at} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>` : `<c ${at}/>`;
        })
        .join('');
      return `<row r="${y + 1}">${cells}</row>`;
    })
    .join('');
  const font = (size: number, color: string, bold = false) => `<font>${bold ? '<b/>' : ''}<sz val="${size}"/><color rgb="FF${color}"/><name val="Arial"/><family val="2"/></font>`;
  const xf = (fontId: number, fill = 0, border = 0, numFmt = 0, align = '') =>
    `<xf numFmtId="${numFmt}" fontId="${fontId}" fillId="${fill}" borderId="${border}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1"${align ? ` applyAlignment="1"><alignment ${align}/></xf>` : '/>'}`;
  const styles = `${XML}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;R &quot;#,##0.00"/></numFmts><fonts count="5">${font(10, INK)}${font(18, BLUE, true)}${font(10, MUTED, true)}${font(10, INK, true)}${font(10, MUTED)}</fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${GREY}"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FF${LINE}"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">${[
    xf(0), xf(1), xf(2, 2, 1, 0, 'wrapText="1" vertical="top"'), xf(3), xf(4), xf(0, 0, 1, 164, 'vertical="top"'), xf(3, 0, 1, 164), xf(0, 0, 1, 0, 'vertical="top"'), xf(0, 0, 1, 0, 'wrapText="1" vertical="top"'),
  ].join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  return zip([
    ['[Content_Types].xml', types([['/xl/workbook.xml', 'spreadsheetml.sheet.main'], ['/xl/worksheets/sheet1.xml', 'spreadsheetml.worksheet'], ['/xl/styles.xml', 'spreadsheetml.styles']])],
    ['_rels/.rels', rels([['rId1', 'officeDocument', 'xl/workbook.xml']])],
    ['xl/workbook.xml', `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets><sheet name="${esc(name)}" sheetId="1" r:id="rId1"/></sheets><calcPr fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels', rels([['rId1', 'worksheet', 'worksheets/sheet1.xml'], ['rId2', 'styles', 'styles.xml']])],
    ['xl/styles.xml', styles],
    ['xl/worksheets/sheet1.xml', `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${data}</sheetData><pageMargins left="0.6" right="0.6" top="0.6" bottom="0.6" header="0" footer="0"/><pageSetup paperSize="9" orientation="portrait" fitToHeight="0"/></worksheet>`],
  ]);
}

/* ---------------------------------------------------------------- PDF (A4, the built-in Helvetica) */
// Helvetica advance widths for characters 32 to 126, in thousandths of the size.
const W = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const tidy = (s: string) => s.normalize('NFC').replace(/[\u00a0\u202f]/g, ' ').replace(/\u2212/g, '-').replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ');
// The characters WinAnsi keeps at 128 to 159, among them the š of Northern Sotho.
const WIN: Record<string, number> = { '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159 };
const WIN_WIDTH: Record<string, number> = { 'Š': 667, 'š': 500, 'Ž': 611, 'ž': 500, 'Œ': 1000, 'œ': 944, '‘': 222, '’': 222, '“': 333, '”': 333, '–': 556, '—': 1000, '…': 1000, '•': 350 };
const byte = (ch: string) => {
  const c = ch.charCodeAt(0);
  return (c >= 32 && c <= 126) || (c >= 160 && c <= 255) ? ch : WIN[ch] ? String.fromCharCode(WIN[ch]) : null;
};
const charWidth = (ch: string) => WIN_WIDTH[ch] ?? W[ch.normalize('NFD').charCodeAt(0) - 32] ?? 556;
const width = (s: string, size: number, bold: boolean) => ([...s].reduce((n, ch) => n + charWidth(ch), 0) / 1000) * size * (bold ? 1.06 : 1);
// Marks the built-in font has no letter for (Tshivenda ḓ ḽ ṋ ṱ ṅ): drawn under or over the plain letter.
const MARKS: Record<string, { glyph: string; rise: number; tall: number }> = {
  '\u032d': { glyph: String.fromCharCode(136), rise: -0.8, tall: -0.8 },
  '\u0307': { glyph: '.', rise: 0.64, tall: 0.82 },
};

function wrap(text: string, max: number, size: number, bold = false) {
  const out: string[] = [];
  for (const para of text.split('\n').map(tidy)) {
    let line = '';
    for (let word of para.split(' ')) {
      while (width(word, size, bold) > max) {
        let n = word.length - 1;
        while (n > 1 && width(word.slice(0, n), size, bold) > max) n--;
        if (line) out.push(line);
        out.push(word.slice(0, n));
        line = '';
        word = word.slice(n);
      }
      const next = line ? `${line} ${word}` : word;
      if (width(next, size, bold) > max) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  return out;
}

export function pdf(doc: Doc): Uint8Array {
  const L = 51;
  const R = 544;
  const pages: string[] = [''];
  let y = 790;
  const rgb = (hex: string) => [0, 2, 4].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
  const draw = (cmd: string) => (pages[pages.length - 1] += `${cmd}\n`);
  const show = (bytes: string, x: number, at: number, size: number, color: string, bold: boolean) =>
    `BT /F${bold ? 2 : 1} ${size} Tf ${rgb(color)} rg ${x.toFixed(2)} ${at.toFixed(2)} Td (${bytes.replace(/[\\()]/g, '\\$&')}) Tj ET`;
  const text = (s: string, x: number, at: number, size: number, color = INK, bold = false) => {
    const clean = tidy(s);
    let line = '';
    let before = '';
    const marks: string[] = [];
    for (const ch of clean) {
      let out = byte(ch);
      if (out === null) {
        const [base, ...rest] = ch.normalize('NFD');
        out = byte(base) ?? '?';
        for (const m of rest) {
          const mark = MARKS[m];
          if (!mark) continue;
          const glyph = mark.glyph === '.' ? '.' : 'ˆ';
          const mx = x + width(before, size, bold) + (width(base, size, bold) - width(glyph, size, bold)) / 2;
          marks.push(show(mark.glyph, mx, at + size * (base === base.toUpperCase() ? mark.tall : mark.rise), size, color, bold));
        }
      }
      line += out;
      before += ch;
    }
    const cmd = [show(line, x, at, size, color, bold), ...marks].join('\n');
    // With drawn marks, say what the words are, so copying and searching still work.
    const hex = [...`\ufeff${clean}`].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
    draw(marks.length ? `/Span << /ActualText <${hex}> >> BDC\n${cmd}\nEMC` : cmd);
  };
  const textRight = (s: string, x: number, at: number, size: number, color = INK, bold = false) => text(s, x - width(tidy(s), size, bold), at, size, color, bold);
  const room = (h: number) => {
    if (y - h < 45) {
      pages.push('');
      y = 790;
    }
  };

  text(doc.title, L, y, 22, BLUE, true);
  y -= 28;
  for (const [k, v] of doc.meta) {
    text(`${k}:`, L, y, 9, MUTED);
    for (const part of wrap(v, R - L - 110, 10)) {
      text(part, L + 110, y, 10);
      y -= 15;
    }
  }
  y -= 14;
  const colW = (R - L) / Math.max(doc.parties.length, 1);
  const blocks = doc.parties.map((party) => party.lines.flatMap((l) => wrap(l, colW - 14, 10)));
  doc.parties.forEach((party, i) => {
    text(party.heading, L + i * colW, y, 9, MUTED, true);
    blocks[i].forEach((l, n) => text(l, L + i * colW, y - 15 - n * 13, 10));
  });
  y -= 30 + Math.max(0, ...blocks.map((b) => b.length)) * 13;

  const sum = doc.table.widths.reduce((a, b) => a + b, 0);
  const widths = doc.table.widths.map((w) => (w / sum) * (R - L));
  const row = (cells: string[], head: boolean) => {
    const size = head ? 9 : 10;
    const lines = cells.map((c, i) => wrap(c, widths[i] - 12, size, head));
    const h = Math.max(...lines.map((l) => l.length)) * 13 + 10;
    room(h);
    if (head) draw(`${rgb(GREY)} rg ${L} ${(y - h).toFixed(2)} ${R - L} ${h} re f`);
    else draw(`${rgb(LINE)} RG 0.6 w ${L} ${(y - h).toFixed(2)} m ${R} ${(y - h).toFixed(2)} l S`);
    let x = L;
    lines.forEach((ls, i) => {
      ls.forEach((l, n) => {
        const at = y - 14 - n * 13;
        if (doc.table.right.includes(i)) textRight(l, x + widths[i] - 6, at, size, head ? MUTED : INK, head);
        else text(l, x + 6, at, size, head ? MUTED : INK, head);
      });
      x += widths[i];
    });
    y -= h;
  };
  row(doc.table.head, true);
  for (const r of doc.table.rows) row(r, false);

  y -= 20;
  doc.totals.forEach(([k, v], i) => {
    const last = i === doc.totals.length - 1;
    room(22);
    textRight(k, Math.min(R - 120, R - 18 - width(v, last ? 14 : 10, last)), y, last ? 12 : 10, last ? INK : MUTED, last);
    textRight(v, R - 6, y, last ? 14 : 10, last ? BLUE : INK, last);
    y -= last ? 24 : 16;
  });
  for (const note of doc.notes) {
    const lines = wrap(note.text, R - L, 9);
    room(30);
    y -= 8;
    text(note.heading, L, y, 10, INK, true);
    y -= 14;
    for (const l of lines) {
      room(12);
      text(l, L, y, 9, MUTED);
      y -= 12;
    }
  }
  for (const s of doc.signatures ?? []) {
    room(36);
    y -= 30;
    text(`${s}:`, L, y, 10);
    draw(`${rgb(MUTED)} RG 0.6 w ${L + 150} ${y - 2} m ${L + 400} ${y - 2} l S`);
  }

  const n = pages.length;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    ...pages.flatMap((c, i) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`,
      `<< /Length ${c.length} >>\nstream\n${c}endstream`,
    ]),
  ];
  // Every character is one byte here (WinAnsi), so string offsets are byte offsets.
  let out = '%PDF-1.4\n';
  const at = objects.map((o, i) => {
    const start = out.length;
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return start;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((a) => `${String(a).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Uint8Array.from(out, (ch) => ch.charCodeAt(0));
}
