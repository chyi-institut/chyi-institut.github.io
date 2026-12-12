// Zero-dependency OOXML (.xlsx) Reader and Writer tailored to Chui Institute Course Journals.
(function () {
  const DISTRICT_COLS = [
    { key: 'oktyabr', col: 'F', label: 'Октябрь' },
    { key: 'birinchi_may', col: 'G', label: 'Биринчи май' },
    { key: 'sverdlov', col: 'H', label: 'Свердлов' },
    { key: 'lenin', col: 'I', label: 'Ленин' },
    { key: 'alamudun', col: 'J', label: 'Аламедин' },
    { key: 'jaiyl', col: 'K', label: 'Жайыл' },
    { key: 'kemin', col: 'L', label: 'Кемин' },
    { key: 'moscow', col: 'M', label: 'Москва' },
    { key: 'sokuluk', col: 'N', label: 'Сокулук' },
    { key: 'chui_tokmok', col: 'O', label: 'Чүй-Токмок' },
    { key: 'ysyk_ata', col: 'P', label: 'Ысык-Ата' },
    { key: 'panfilov', col: 'Q', label: 'Панфилов' },
  ];

  const ATTENDANCE_COLS = ['J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S'];

  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let c = i;
      for (let k = 0; k < 8; k += 1) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function xmlEscape(val) {
    return String(val ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&apos;');
  }

  function colToIndex(letters) {
    let n = 0;
    for (let i = 0; i < letters.length; i += 1) {
      n = n * 26 + (letters.charCodeAt(i) - 64);
    }
    return n;
  }

  function indexToCol(idx) {
    let s = '';
    let n = idx;
    while (n > 0) {
      const rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function excelSerialToIso(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num < 30000 || num > 70000) return '';
    const base = Date.UTC(1899, 11, 30);
    const dt = new Date(base + Math.round(num) * 86400000);
    return dt.toISOString().slice(0, 10);
  }

  function isoToExcelSerial(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
    if (!m) return null;
    const utc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const base = Date.UTC(1899, 11, 30);
    return Math.round((utc - base) / 86400000);
  }

  function normalizeDateValue(raw) {
    const s = String(raw ?? '').trim();
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    if (/^\d{5}(\.\d+)?$/.test(s)) return excelSerialToIso(s) || s;
    const dmY = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s);
    if (dmY) return `${dmY[3]}-${dmY[2]}-${dmY[1]}`;
    return s;
  }

  function formatDisplayDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
    if (!m) return String(iso || '');
    return `${m[3]}.${m[2]}.${m[1]}`;
  }

  // --- Minimal ZIP Reader (handles method 0 and method 8 deflate-raw) ---
  async function readZipEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    // Find EOCD signature 0x06054b50 from end
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset < 0) throw new Error('Неверный ZIP / XLSX файл');

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    const dec = new TextDecoder('utf-8');
    const files = new Map();
    let ptr = cdOffset;

    for (let i = 0; i < totalEntries; i += 1) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const method = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);
      const name = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;
      const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const compData = bytes.subarray(dataStart, dataStart + compSize);

      files.set(name, { method, compData });
    }

    async function getText(name) {
      const entry = files.get(name);
      if (!entry) return null;
      if (entry.method === 0) return dec.decode(entry.compData);
      if (entry.method === 8) {
        if (typeof DecompressionStream === 'undefined') {
          throw new Error('Браузер не поддерживает DecompressionStream');
        }
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(entry.compData);
        writer.close();
        const rawBuf = await new Response(ds.readable).arrayBuffer();
        return dec.decode(rawBuf);
      }
      throw new Error(`Unsupported ZIP compression method: ${entry.method}`);
    }

    return { has: (name) => files.has(name), getText };
  }

  // --- Minimal ZIP Writer (Method 0 STORED, UTF-8 names) ---
  function buildZipBlob(entries) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    const now = new Date();
    const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;

    for (const { name, content } of entries) {
      const nameBytes = enc.encode(name);
      const dataBytes = typeof content === 'string' ? enc.encode(content) : new Uint8Array(content);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      const lh = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true); // version needed
      lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lv.setUint16(8, 0, true); // method 0 stored
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lh, 30).set(nameBytes);
      localParts.push(new Uint8Array(lh), dataBytes);

      const ch = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameBytes);
      centralParts.push(new Uint8Array(ch));

      offset += 30 + nameBytes.length + size;
    }

    const cdSize = centralParts.reduce((acc, p) => acc + p.length, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
  }

  function parseXml(text) {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('XML parse error');
    return doc;
  }

  function isUnderscoreOnly(str) {
    return /^_+$/.test(String(str || '').trim());
  }

  function numOrEmpty(val) {
    if (val === null || val === undefined || String(val).trim() === '') return '';
    const n = Number(String(val).replace(',', '.'));
    return Number.isFinite(n) ? n : '';
  }

  function numOrZero(val) {
    const n = numOrEmpty(val);
    return n === '' ? 0 : n;
  }

  // --- Parse .xlsx workbook into Journal Courses array ---
  async function parseWorkbookXlsx(arrayBuffer) {
    const zip = await readZipEntries(arrayBuffer);
    const wbXml = await zip.getText('xl/workbook.xml');
    const relsXml = await zip.getText('xl/_rels/workbook.xml.rels');
    if (!wbXml || !relsXml) throw new Error('Не найден workbook.xml');

    const sharedStrings = [];
    const ssXml = await zip.getText('xl/sharedStrings.xml');
    if (ssXml) {
      const ssDoc = parseXml(ssXml);
      for (const si of ssDoc.getElementsByTagName('si')) {
        let txt = '';
        for (const t of si.getElementsByTagName('t')) txt += t.textContent || '';
        sharedStrings.push(txt);
      }
    }

    const relsDoc = parseXml(relsXml);
    const relMap = new Map();
    for (const rel of relsDoc.getElementsByTagName('Relationship')) {
      relMap.set(rel.getAttribute('Id'), rel.getAttribute('Target'));
    }

    const wbDoc = parseXml(wbXml);
    const courses = [];

    for (const sh of wbDoc.getElementsByTagName('sheet')) {
      const sheetName = sh.getAttribute('name') || `Курс ${courses.length + 1}`;
      const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      let target = relMap.get(rid) || '';
      target = target.replace(/^\/+/, '');
      if (!target.startsWith('xl/')) target = `xl/${target}`;

      const sheetXml = await zip.getText(target);
      if (!sheetXml) continue;

      const sDoc = parseXml(sheetXml);
      const cells = new Map();

      for (const c of sDoc.getElementsByTagName('c')) {
        const ref = c.getAttribute('r');
        const ctype = c.getAttribute('t') || '';
        const vEl = c.getElementsByTagName('v')[0];
        const isEl = c.getElementsByTagName('is')[0];
        let value = '';
        if (ctype === 's' && vEl) {
          value = sharedStrings[Number(vEl.textContent)] ?? '';
        } else if (ctype === 'inlineStr' && isEl) {
          for (const t of isEl.getElementsByTagName('t')) value += t.textContent || '';
        } else if (vEl) {
          value = vEl.textContent ?? '';
        }
        cells.set(ref, value);
      }

      const get = (ref) => String(cells.get(ref) ?? '').trim();

      // Build helper to locate section header rows dynamically (supports >34 listeners or >26 disciplines on round-trip)
      const rowTexts = new Map();
      let maxRow = 230;
      for (const [ref, val] of cells.entries()) {
        const m = /^([A-Z]+)(\d+)$/.exec(ref);
        if (!m) continue;
        const r = Number(m[2]);
        if (r > maxRow) maxRow = r;
        const txt = String(val ?? '').trim();
        if (txt && m[1] === 'A') rowTexts.set(r, txt.toUpperCase());
      }
      function findAnchor(substr, fallback) {
        for (const [r, txt] of rowTexts.entries()) {
          if (txt.includes(substr)) return r;
        }
        return fallback;
      }

      const rawTitle = get('A15');
      const rawCurator = get('L26');
      const rawCityYear = get('A40') || 'Бишкек - 2026';

      // Section 1: Districts (Row 49 plan, Row 50 done)
      const districtsPlan = {};
      const districtsDone = {};
      for (const d of DISTRICT_COLS) {
        const pv = numOrEmpty(get(`${d.col}49`));
        const dv = numOrEmpty(get(`${d.col}50`));
        if (pv !== '') districtsPlan[d.key] = pv;
        if (dv !== '') districtsDone[d.key] = dv;
      }

      // Section 2: Workload
      const workload = {
        lecturePlan: numOrZero(get('I56') || 30),
        lectureDone: numOrZero(get('O56')),
        practicalPlan: numOrZero(get('I57') || 42),
        practicalDone: numOrZero(get('O57')),
        leadershipPlan: numOrZero(get('I58') || 8),
        leadershipDone: numOrZero(get('O58')),
        consultationPlan: numOrZero(get('N59') || 12),
      };

      const sec3Row = findAnchor('УГУУЧУЛАРДЫ ЭСЕПКЕ АЛУУ', 73);
      const sec4Row = findAnchor('БАГЫТТАРДЫН АТАЛЫШТАРЫ', 111);
      const sec5Row = findAnchor('ЖЫЙЫНТЫКТООЧУ', 145);
      const sec6Row = findAnchor('СААТТАРДЫН СЕТКАСЫ', 188);

      const attHeadRow = sec3Row + 2;
      const attFirstRow = attHeadRow + 1;
      const attMaxCount = Math.max(34, sec4Row - attFirstRow - 1);

      // Section 3: Attendance Dates
      const dates = [];
      for (let colIdx = 10; colIdx <= 35; colIdx += 1) {
        const colLetter = indexToCol(colIdx);
        const rawDate = get(`${colLetter}${attHeadRow}`);
        if (!rawDate) continue;
        dates.push({ colLetter, date: normalizeDateValue(rawDate) });
      }
      if (dates.length === 0) {
        for (const colLetter of ATTENDANCE_COLS) {
          dates.push({ colLetter, date: '' });
        }
      }

      const finFirstRow = sec5Row + 4;
      const listeners = [];
      let lastNonEmptyIdx = -1;
      for (let i = 0; i < attMaxCount; i += 1) {
        const rowAtt = attFirstRow + i;
        const rowFin = finFirstRow + i;
        const name = get(`B${rowAtt}`);
        const attMarks = dates.map((d) => get(`${d.colLetter}${rowAtt}`));
        const testScore = numOrEmpty(get(`J${rowFin}`));
        const lessonScore = numOrEmpty(get(`L${rowFin}`));
        const totalScore = numOrEmpty(get(`N${rowFin}`));
        const hasAny = Boolean(name || attMarks.some(Boolean) || testScore !== '' || lessonScore !== '' || totalScore !== '');
        if (hasAny) lastNonEmptyIdx = i;
        listeners.push({
          id: `stu_${i + 1}`,
          name,
          district: '',
          marks: attMarks,
          testScore,
          lessonScore,
          totalScore,
        });
      }
      const trimmedListeners = listeners.slice(0, Math.max(10, lastNonEmptyIdx + 1));

      // Section 4: Disciplines
      const discFirstRow = sec4Row + 5;
      const discMaxCount = Math.max(26, sec5Row - discFirstRow - 3);
      const disciplines = [];
      let lastDiscIdx = -1;
      for (let i = 0; i < discMaxCount; i += 1) {
        const r = discFirstRow + i;
        if (get(`D${r}`).toLowerCase().includes('жалпы саат')) break;
        const date = normalizeDateValue(get(`A${r}`));
        const topic = get(`D${r}`);
        const lecHours = numOrEmpty(get(`K${r}`));
        const prHours = numOrEmpty(get(`L${r}`));
        const teacher = get(`M${r}`);
        const signed = get(`R${r}`);
        if (date || topic || lecHours !== '' || prHours !== '' || teacher || signed) {
          lastDiscIdx = i;
        }
        disciplines.push({
          id: `disc_${i + 1}`,
          date,
          topic,
          lecHours,
          prHours,
          teacher,
          signed,
        });
      }
      const trimmedDisciplines = disciplines.slice(0, Math.max(6, lastDiscIdx + 1));

      // Section 6: Hours Grid
      const gridFirstRow = sec6Row + 6;
      const hoursGrid = [];
      let lastGridIdx = -1;
      for (let i = 0; i < 20; i += 1) {
        const r = gridFirstRow + i;
        if (get(`A${r}`).toLowerCase().includes('жалпы')) break;
        const teacher = get(`B${r}`);
        const lec = numOrEmpty(get(`I${r}`));
        const pr = numOrEmpty(get(`K${r}`));
        const mon = numOrEmpty(get(`M${r}`));
        if (teacher || lec !== '' || pr !== '' || mon !== '') lastGridIdx = i;
        hoursGrid.push({
          id: `hg_${i + 1}`,
          teacher,
          lec,
          pr,
          mon,
        });
      }
      const trimmedGrid = hoursGrid.slice(0, Math.max(4, lastGridIdx + 1));

      // Deputy Director signature
      let deputyName = 'А.Сатинди';
      for (let r = gridFirstRow + 5; r <= maxRow + 5; r += 1) {
        for (const col of ['A', 'B', 'C', 'D']) {
          const val = get(`${col}${r}`);
          if (val.includes('Сатинди')) {
            const parts = val.split(/\s{2,}/);
            deputyName = parts[parts.length - 1] || 'А.Сатинди';
          }
        }
      }

      courses.push({
        id: `course_${courses.length + 1}`,
        tabName: sheetName,
        courseTitle: isUnderscoreOnly(rawTitle) ? '' : rawTitle,
        curator: isUnderscoreOnly(rawCurator) ? '' : rawCurator,
        cityYear: rawCityYear,
        startDate: dates[0]?.date || '',
        endDate: dates[dates.length - 1]?.date || '',
        districtsPlan,
        districtsDone,
        workload,
        dates: dates.map((d) => d.date),
        listeners: trimmedListeners,
        disciplines: trimmedDisciplines,
        hoursGrid: trimmedGrid,
        deputyName,
        scoreMode: 'auto_or_test',
      });
    }

    if (courses.length === 0) throw new Error('В файле не найдены листы курсов');
    return courses;
  }

  // --- Build clean OOXML Stylesheet ---
  function buildStylesXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1">
    <numFmt numFmtId="164" formatCode="dd.mm.yyyy"/>
  </numFmts>
  <fonts count="5">
    <font><sz val="10"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><name val="Times New Roman"/></font>
    <font><b/><sz val="13"/><color rgb="FF173550"/><name val="Times New Roman"/></font>
    <font><b/><sz val="10"/><color rgb="FF173550"/><name val="Times New Roman"/></font>
    <font><i/><sz val="9"/><color rgb="FF49637C"/><name val="Times New Roman"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE3F1FF"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF2F8FD"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FF94B4CF"/></left>
      <right style="thin"><color rgb="FF94B4CF"/></right>
      <top style="thin"><color rgb="FF94B4CF"/></top>
      <bottom style="thin"><color rgb="FF94B4CF"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="9">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="164" fontId="3" fillId="2" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
  </cellXfs>
</styleSheet>`;
  }

  function buildSheetXml(course, teacherName) {
    const rows = new Map();
    const merges = [];

    function setCell(rowNum, colIdx, value, opts = {}) {
      if (!rows.has(rowNum)) rows.set(rowNum, new Map());
      const ref = `${indexToCol(colIdx)}${rowNum}`;
      rows.get(rowNum).set(colIdx, { ref, value, ...opts });
    }

    function mergeAndStyle(r1, c1, r2, c2, value, styleId, opts = {}) {
      if (r1 !== r2 || c1 !== c2) {
        merges.push(`${indexToCol(c1)}${r1}:${indexToCol(c2)}${r2}`);
      }
      for (let r = r1; r <= r2; r += 1) {
        for (let c = c1; c <= c2; c += 1) {
          const isTopLeft = r === r1 && c === c1;
          setCell(r, c, isTopLeft ? value : '', {
            style: styleId,
            ...(isTopLeft ? opts : {}),
          });
        }
      }
    }

    // --- Title Page (Rows 2..40) ---
    mergeAndStyle(2, 1, 2, 19, 'КЫРГЫЗ РЕСПУБЛИКАСЫНЫН АГАРТУУ МИНИСТРЛИГИ', 1);
    mergeAndStyle(3, 1, 3, 19, 'Чүй облустук билим берүү институту', 1);
    mergeAndStyle(4, 1, 4, 19, 'МИНИСТЕРСТВО ПРОСВЕЩЕНИЯ КЫРГЫЗСКОЙ РЕСПУБЛИКИ', 1);
    mergeAndStyle(5, 1, 5, 19, 'Чуйский областной институт образования', 1);

    mergeAndStyle(11, 1, 11, 19, 'ОКУУ САБАКТАРЫН ЭСЕПКЕ АЛУУ ЖУРНАЛЫ', 2);
    mergeAndStyle(12, 1, 12, 19, 'ЖУРНАЛ УЧЕТА ГРУППОВЫХ ЗАНЯТИЙ', 2);

    const titleText = course.courseTitle || '____________________________________________________';
    mergeAndStyle(15, 1, 15, 19, titleText, 1);
    mergeAndStyle(16, 1, 16, 19, '(курстун аталышы - Название курса)', 1);

    const curatorText = course.curator || teacherName || '_______________________';
    mergeAndStyle(24, 12, 24, 19, 'Тайпанын куратору', 1);
    mergeAndStyle(25, 12, 25, 19, 'Куратор группы (Ф.И.О.)', 1);
    mergeAndStyle(26, 12, 26, 19, curatorText, 1);

    const periodLabel = (course.startDate || course.endDate)
      ? `${formatDisplayDate(course.startDate)} – ${formatDisplayDate(course.endDate)}`
      : '';
    if (periodLabel) mergeAndStyle(38, 1, 38, 19, periodLabel, 1);
    mergeAndStyle(40, 1, 40, 19, course.cityYear || 'Бишкек - 2026', 1);

    // --- Section 1: District Attendance (Rows 43..50) ---
    mergeAndStyle(43, 1, 43, 19, 'УГУУЧУЛАРДЫН КАТЫШУУСУНУН ЖАЛПЫ ТАБЛИЦАСЫ', 2);
    mergeAndStyle(44, 1, 44, 19, 'СВОДНАЯ ТАБЛИЦА ПОСЕЩАЕМОСТИ СЛУШАТЕЛЕЙ', 1);

    mergeAndStyle(46, 3, 47, 5, 'Аймактардын, райондордун аталышы / Название районов, регионов', 3);
    mergeAndStyle(46, 6, 46, 9, 'Бишкек ш.', 3);
    mergeAndStyle(46, 10, 46, 17, 'Чүй облусу', 3);
    mergeAndStyle(46, 18, 47, 18, 'Бардыгы / Итого', 3);

    DISTRICT_COLS.forEach((d, idx) => {
      setCell(47, 6 + idx, d.label, { style: 3 });
    });

    mergeAndStyle(48, 3, 49, 5, 'План', 6);
    mergeAndStyle(48, 6, 48, 18, 'БЕКИТИЛГЕН ПЛАН-ГРАФИК МЕНЕН ДАЛ КЕЛҮҮСҮ ШАРТ', 7);
    let planTotal = 0;
    DISTRICT_COLS.forEach((d, idx) => {
      const val = numOrEmpty(course.districtsPlan?.[d.key]);
      if (val !== '') planTotal += val;
      setCell(49, 6 + idx, val, { style: 5, numeric: val !== '' });
    });
    setCell(49, 18, planTotal, { style: 6, formula: 'SUM(F49:Q49)', numeric: true });

    mergeAndStyle(50, 3, 50, 5, 'Аткарылышы / Выполнено', 6);
    let doneTotal = 0;
    DISTRICT_COLS.forEach((d, idx) => {
      const val = numOrEmpty(course.districtsDone?.[d.key]);
      if (val !== '') doneTotal += val;
      setCell(50, 6 + idx, val, { style: 5, numeric: val !== '' });
    });
    setCell(50, 18, doneTotal, { style: 6, formula: 'SUM(F50:Q50)', numeric: true });

    // --- Section 2: Workload Execution (Rows 52..60) ---
    mergeAndStyle(52, 1, 52, 19, 'ОКУУ ЖҮКТӨМҮН АТКАРУУ ТУУРАЛУУ ОТЧЕТ', 2);
    mergeAndStyle(53, 1, 53, 19, 'ОТЧЕТ О ВЫПОЛНЕНИИ УЧЕБНОЙ НАГРУЗКИ', 1);

    setCell(55, 1, '№', { style: 3 });
    mergeAndStyle(55, 2, 55, 8, 'Сабактын түрү / Виды занятий', 3);
    mergeAndStyle(55, 9, 55, 14, 'Окуу планы боюнча / Согласно учебному плану', 3);
    mergeAndStyle(55, 15, 55, 19, 'Аткарылышы / Выполнено', 3);

    const w = course.workload || {};
    const wlRows = [
      { r: 56, no: 1, title: 'Дарс / Лекция', plan: numOrZero(w.lecturePlan), done: numOrZero(w.lectureDone) },
      { r: 57, no: 2, title: 'Практикалык сабак / Практическое занятие', plan: numOrZero(w.practicalPlan), done: numOrZero(w.practicalDone) },
      { r: 58, no: 3, title: 'Курсту жетектөө / Руководство курсом', plan: numOrZero(w.leadershipPlan), done: numOrZero(w.leadershipDone) },
    ];
    for (const item of wlRows) {
      setCell(item.r, 1, item.no, { style: 5, numeric: true });
      mergeAndStyle(item.r, 2, item.r, 8, item.title, 4);
      mergeAndStyle(item.r, 9, item.r, 14, item.plan, 5, { numeric: true });
      mergeAndStyle(item.r, 15, item.r, 19, item.done, 5, { numeric: true });
    }

    setCell(59, 1, 4, { style: 5, numeric: true });
    mergeAndStyle(59, 2, 59, 8, 'Консультация', 4);
    mergeAndStyle(59, 9, 59, 13, '2 угуучуга — 1 саат / на 2 слушателей — 1 час', 7);
    setCell(59, 14, numOrZero(w.consultationPlan), { style: 5, numeric: true });
    const consDone = doneTotal / 2;
    mergeAndStyle(59, 15, 59, 19, consDone, 5, { formula: 'R50/2', numeric: true });

    const totalPlan = numOrZero(w.lecturePlan) + numOrZero(w.practicalPlan) + numOrZero(w.leadershipPlan) + numOrZero(w.consultationPlan);
    const totalDone = numOrZero(w.lectureDone) + numOrZero(w.practicalDone) + numOrZero(w.leadershipDone) + consDone;
    mergeAndStyle(60, 1, 60, 8, 'Жалпы: / Итого', 6);
    mergeAndStyle(60, 9, 60, 14, totalPlan, 6, { formula: 'I56+I57+I58+N59', numeric: true });
    mergeAndStyle(60, 15, 60, 19, totalDone, 6, { formula: 'SUM(O56:S59)', numeric: true });

    // --- Section 3: Listener Roster & Daily Attendance (Rows 73..109) ---
    mergeAndStyle(73, 1, 73, 19, 'УГУУЧУЛАРДЫ ЭСЕПКЕ АЛУУ', 2);
    mergeAndStyle(74, 1, 74, 19, 'УЧЁТ СЛУШАТЕЛЕЙ', 1);

    setCell(75, 1, '№', { style: 3 });
    mergeAndStyle(75, 2, 75, 9, 'А.А.А. / Ф.И.О.', 3);
    const dateList = Array.isArray(course.dates) && course.dates.length ? course.dates : new Array(10).fill('');
    dateList.forEach((dt, idx) => {
      const col = 10 + idx;
      const serial = isoToExcelSerial(dt);
      if (serial !== null) setCell(75, col, serial, { style: 8, numeric: true });
      else setCell(75, col, dt || `Күн ${idx + 1}`, { style: 3 });
    });

    const listeners = Array.isArray(course.listeners) ? course.listeners : [];
    const listenerCount = Math.max(34, listeners.length);
    for (let i = 0; i < listenerCount; i += 1) {
      const r = 76 + i;
      const stu = listeners[i] || {};
      setCell(r, 1, i + 1, { style: 5, numeric: true });
      mergeAndStyle(r, 2, r, 9, stu.name || '', 4);
      dateList.forEach((_, dIdx) => {
        const mark = (stu.marks && stu.marks[dIdx]) || '';
        setCell(r, 10 + dIdx, mark, { style: 5 });
      });
    }

    // Offset calculation in case >34 listeners exist
    const extraStu = Math.max(0, listenerCount - 34);

    // --- Section 4: Disciplines / Curriculum Plan (Rows 111+extra..142+extra) ---
    const sec4Start = 111 + extraStu;
    mergeAndStyle(sec4Start, 1, sec4Start, 19, 'БАГЫТТАРДЫН АТАЛЫШТАРЫ', 2);
    mergeAndStyle(sec4Start + 1, 1, sec4Start + 1, 19, 'НАЗВАНИЕ НАПРАВЛЕНИЙ', 1);
    mergeAndStyle(sec4Start + 2, 1, sec4Start + 2, 3, 'САБАК ӨТКӨН КҮНДӨРҮҢҮЗ, БЕКИТИЛГЕН ЖҮГҮРТМӨ МЕНЕН ДАЛ КЕЛҮҮСҮ ШАРТ', 7);
    mergeAndStyle(sec4Start + 2, 4, sec4Start + 2, 19, 'САБАКТАРДЫН МАЗМУНУ ЖАНА СААТТАРДЫН САНЫ БЕКИТИЛГЕН ЖУМУШЧУ ПРОГРАММА ЖАНА ЖҮГҮРТМӨ МЕНЕН ДАЛ КЕЛҮҮСҮ КЕРЕК', 7);

    mergeAndStyle(sec4Start + 3, 1, sec4Start + 4, 3, 'Күнү / Дата', 3);
    mergeAndStyle(sec4Start + 3, 4, sec4Start + 4, 10, 'Дисциплинанын мазмуну / Название дисциплин', 3);
    mergeAndStyle(sec4Start + 3, 11, sec4Start + 3, 12, 'Сааттардын саны / Кол-во часов', 3);
    setCell(sec4Start + 4, 11, 'Лек', { style: 3 });
    setCell(sec4Start + 4, 12, 'Пр.', { style: 3 });
    mergeAndStyle(sec4Start + 3, 13, sec4Start + 4, 17, 'Окутуучунун аты-жөнү / Ф.И.О. Преподавателя', 3);
    mergeAndStyle(sec4Start + 3, 18, sec4Start + 4, 19, 'Колу / Подпись', 3);

    const discs = Array.isArray(course.disciplines) ? course.disciplines : [];
    const discCount = Math.max(26, discs.length);
    const discFirstRow = sec4Start + 5;
    let sumLecDisc = 0;
    let sumPrDisc = 0;

    for (let i = 0; i < discCount; i += 1) {
      const r = discFirstRow + i;
      const item = discs[i] || {};
      const lh = numOrEmpty(item.lecHours);
      const ph = numOrEmpty(item.prHours);
      if (lh !== '') sumLecDisc += lh;
      if (ph !== '') sumPrDisc += ph;
      mergeAndStyle(r, 1, r, 3, item.date ? formatDisplayDate(item.date) : '', 5);
      mergeAndStyle(r, 4, r, 10, item.topic || '', 4);
      setCell(r, 11, lh, { style: 5, numeric: lh !== '' });
      setCell(r, 12, ph, { style: 5, numeric: ph !== '' });
      mergeAndStyle(r, 13, r, 17, item.teacher || '', 4);
      mergeAndStyle(r, 18, r, 19, item.signed || '', 5);
    }

    const discLastRow = discFirstRow + discCount - 1;
    const discSumRow = discLastRow + 1;
    mergeAndStyle(discSumRow, 1, discSumRow, 3, '', 6);
    mergeAndStyle(discSumRow, 4, discSumRow, 10, 'Жалпы саат', 6);
    setCell(discSumRow, 11, sumLecDisc, { style: 6, formula: `SUM(K${discFirstRow}:K${discLastRow})`, numeric: true });
    setCell(discSumRow, 12, sumPrDisc, { style: 6, formula: `SUM(L${discFirstRow}:L${discLastRow})`, numeric: true });
    mergeAndStyle(discSumRow, 13, discSumRow, 17, '', 6);
    mergeAndStyle(discSumRow, 18, discSumRow, 19, '', 6);

    // --- Section 5: Final Attestation Sheet ---
    const sec5Start = discSumRow + 3;
    mergeAndStyle(sec5Start, 1, sec5Start, 19, 'Жыйынтыктоочу баракча', 2);
    mergeAndStyle(sec5Start + 1, 1, sec5Start + 1, 19, 'Итоговая ведомость', 1);

    mergeAndStyle(sec5Start + 2, 1, sec5Start + 3, 1, '№', 3);
    mergeAndStyle(sec5Start + 2, 2, sec5Start + 3, 9, 'УГУУЧУНУН А.А.А.', 3);
    mergeAndStyle(sec5Start + 2, 10, sec5Start + 2, 13, 'Жыйынтыктоочу аттестация / Итоговая аттестация', 3);
    mergeAndStyle(sec5Start + 3, 10, sec5Start + 3, 11, 'Тестирлөө / Тестирование', 3);
    mergeAndStyle(sec5Start + 3, 12, sec5Start + 3, 13, 'Сабактын конспектисинин иштелмеси / Разработка конспекта урока', 3);
    mergeAndStyle(sec5Start + 2, 14, sec5Start + 3, 14, 'Жалпы балл / Итоговый балл', 3);
    mergeAndStyle(sec5Start + 2, 15, sec5Start + 3, 19, 'Өздөштүрүү деңгээли', 3);

    const finFirstRow = sec5Start + 4;
    for (let i = 0; i < listenerCount; i += 1) {
      const r = finFirstRow + i;
      const stu = listeners[i] || {};
      const srcRow = 76 + i;
      setCell(r, 1, i + 1, { style: 5, numeric: true });
      mergeAndStyle(r, 2, r, 9, stu.name || '', 4, { formula: `IF($B$${srcRow}="","",$B$${srcRow})` });

      const ts = numOrEmpty(stu.testScore);
      const ls = numOrEmpty(stu.lessonScore);
      let tot = numOrEmpty(stu.totalScore);
      if (tot === '') {
        if (ts !== '' && ls !== '') tot = Math.round(((ts + ls) / 2) * 10) / 10;
        else if (ts !== '') tot = ts;
        else if (ls !== '') tot = ls;
      }

      mergeAndStyle(r, 10, r, 11, ts, 5, { numeric: ts !== '' });
      mergeAndStyle(r, 12, r, 13, ls, 5, { numeric: ls !== '' });
      setCell(r, 14, tot, { style: 5, numeric: tot !== '' });

      let gradeText = '';
      if (tot !== '') {
        if (tot >= 85) gradeText = 'эң жакшы';
        else if (tot >= 70) gradeText = 'жакшы';
        else if (tot >= 50) gradeText = 'канаат.';
        else gradeText = 'начар';
      }
      mergeAndStyle(r, 15, r, 19, gradeText, 5, {
        formula: `IF(N${r}="","",IF(N${r}>=85,"эң жакшы",IF(N${r}>=70,"жакшы",IF(N${r}>=50,"канаат.","начар"))))`,
      });
    }

    // --- Section 6: Instructor Hours Grid ---
    const sec6Start = finFirstRow + listenerCount + 5;
    mergeAndStyle(sec6Start, 1, sec6Start + 1, 19, 'ОКУУ ЖҮКТӨМДӨРҮНҮН АТКАРЫЛЫШЫ БОЮНЧА СААТТАРДЫН СЕТКАСЫ', 2);
    mergeAndStyle(sec6Start + 2, 1, sec6Start + 2, 19, 'СЕТКА ЧАСОВ О ВЫПОЛНЕНИИ УЧЕБНОЙ НАГРУЗКИ', 1);

    const hHead = sec6Start + 4;
    mergeAndStyle(hHead, 1, hHead + 1, 1, '№', 3);
    mergeAndStyle(hHead, 2, hHead + 1, 8, 'Окутуучунун аты-жөнү', 3);
    mergeAndStyle(hHead, 9, hHead, 14, 'Окутулган жалпы сааттар', 3);
    mergeAndStyle(hHead + 1, 9, hHead + 1, 10, 'лек.', 3);
    mergeAndStyle(hHead + 1, 11, hHead + 1, 12, 'практ.', 3);
    mergeAndStyle(hHead + 1, 13, hHead + 1, 14, 'монитор.', 3);
    mergeAndStyle(hHead, 15, hHead + 1, 18, 'Жалпы сааттар / Всего часов', 3);

    const grid = Array.isArray(course.hoursGrid) ? course.hoursGrid : [];
    const gridCount = Math.max(9, grid.length);
    const gridFirst = hHead + 2;
    let sumL = 0;
    let sumP = 0;
    let sumM = 0;
    let sumAll = 0;

    for (let i = 0; i < gridCount; i += 1) {
      const r = gridFirst + i;
      const rowData = grid[i] || {};
      const lv = numOrEmpty(rowData.lec);
      const pv = numOrEmpty(rowData.pr);
      const mv = numOrEmpty(rowData.mon);
      const tot = (lv || 0) + (pv || 0) + (mv || 0);
      if (lv !== '') sumL += lv;
      if (pv !== '') sumP += pv;
      if (mv !== '') sumM += mv;
      sumAll += tot;

      setCell(r, 1, i + 1, { style: 5, numeric: true });
      mergeAndStyle(r, 2, r, 8, rowData.teacher || '', 4);
      mergeAndStyle(r, 9, r, 10, lv, 5, { numeric: lv !== '' });
      mergeAndStyle(r, 11, r, 12, pv, 5, { numeric: pv !== '' });
      mergeAndStyle(r, 13, r, 14, mv, 5, { numeric: mv !== '' });
      mergeAndStyle(r, 15, r, 18, tot, 5, { formula: `SUM(I${r}:N${r})`, numeric: true });
    }

    const gridLast = gridFirst + gridCount - 1;
    const gridTotalRow = gridLast + 1;
    mergeAndStyle(gridTotalRow, 1, gridTotalRow, 8, 'Жалпы:', 6);
    mergeAndStyle(gridTotalRow, 9, gridTotalRow, 10, sumL, 6, { formula: `SUM(I${gridFirst}:J${gridLast})`, numeric: true });
    mergeAndStyle(gridTotalRow, 11, gridTotalRow, 12, sumP, 6, { formula: `SUM(K${gridFirst}:L${gridLast})`, numeric: true });
    mergeAndStyle(gridTotalRow, 13, gridTotalRow, 14, sumM, 6, { formula: `SUM(M${gridFirst}:N${gridLast})`, numeric: true });
    mergeAndStyle(gridTotalRow, 15, gridTotalRow, 18, sumAll, 6, { formula: `SUM(O${gridFirst}:R${gridLast})`, numeric: true });

    const signRow = gridTotalRow + 3;
    mergeAndStyle(signRow, 3, signRow, 18, 'Директордун окуу-методикалык иштер боюнча орун басары', 1);
    mergeAndStyle(signRow + 1, 3, signRow + 1, 18, `_________________________   ${course.deputyName || 'А.Сатинди'}`, 1);

    // Fix merged cells value options cleanly (mergeAndStyle passed opts properly; check mergeAndStyle call for J/L numeric)
    // Generate XML
    let colsXml = '<cols>';
    colsXml += '<col min="1" max="1" width="5.5" customWidth="1"/>';
    colsXml += '<col min="2" max="9" width="5.5" customWidth="1"/>';
    for (let c = 10; c <= Math.max(19, 9 + dateList.length); c += 1) {
      colsXml += `<col min="${c}" max="${c}" width="11.5" customWidth="1"/>`;
    }
    colsXml += '</cols>';

    let rowsXml = '';
    const sortedRows = [...rows.keys()].sort((a, b) => a - b);
    for (const rNum of sortedRows) {
      const colMap = rows.get(rNum);
      const sortedCols = [...colMap.keys()].sort((a, b) => a - b);
      let rowInner = '';
      for (const cIdx of sortedCols) {
        const cell = colMap.get(cIdx);
        const sAttr = cell.style !== undefined ? ` s="${cell.style}"` : '';
        if (cell.formula) {
          const valTag = (cell.value !== '' && cell.value !== null && cell.value !== undefined)
            ? `<v>${xmlEscape(cell.value)}</v>`
            : '';
          const tAttr = cell.numeric ? '' : ' t="str"';
          rowInner += `<c r="${cell.ref}"${sAttr}${tAttr}><f>${xmlEscape(cell.formula)}</f>${valTag}</c>`;
        } else if (cell.numeric && cell.value !== '' && cell.value !== null && cell.value !== undefined) {
          rowInner += `<c r="${cell.ref}"${sAttr}><v>${Number(cell.value)}</v></c>`;
        } else if (cell.value !== '' && cell.value !== null && cell.value !== undefined) {
          rowInner += `<c r="${cell.ref}"${sAttr} t="inlineStr"><is><t>${xmlEscape(cell.value)}</t></is></c>`;
        } else {
          rowInner += `<c r="${cell.ref}"${sAttr}/>`;
        }
      }
      rowsXml += `<row r="${rNum}">${rowInner}</row>`;
    }

    const mergesXml = merges.length
      ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>`
      : '';

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  ${colsXml}
  <sheetData>${rowsXml}</sheetData>
  ${mergesXml}
  <pageSetup paperSize="9" orientation="landscape"/>
</worksheet>`;
  }

  function buildWorkbookXlsx(courses, teacherName) {
    const safeCourses = Array.isArray(courses) && courses.length ? courses : [];
    const usedNames = new Set();
    const sheets = safeCourses.map((course, idx) => {
      let baseName = String(course.tabName || `${idx + 1} курс`)
        .replace(/[\\/*?:[\]]/g, '')
        .trim()
        .slice(0, 28) || `Курс ${idx + 1}`;
      let unique = baseName;
      let suffix = 2;
      while (usedNames.has(unique)) {
        unique = `${baseName.slice(0, 25)} (${suffix})`;
        suffix += 1;
      }
      usedNames.add(unique);
      return { name: unique, xml: buildSheetXml(course, teacherName) };
    });

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('\n  ')}
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const wbXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheets.map((s, i) => `<sheet name="${xmlEscape(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('\n    ')}
  </sheets>
</workbook>`;

    const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('\n  ')}
  <Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const entries = [
      { name: '[Content_Types].xml', content: contentTypes },
      { name: '_rels/.rels', content: rootRels },
      { name: 'xl/workbook.xml', content: wbXml },
      { name: 'xl/_rels/workbook.xml.rels', content: wbRels },
      { name: 'xl/styles.xml', content: buildStylesXml() },
      ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, content: s.xml })),
    ];

    return buildZipBlob(entries);
  }

  window.CHYI_XLSX = {
    DISTRICT_COLS,
    parseWorkbookXlsx,
    buildWorkbookXlsx,
    formatDisplayDate,
    normalizeDateValue,
  };
}());
