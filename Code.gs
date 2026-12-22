/**
 * Formko ใบงานตัวอย่าง — รับข้อมูลจากฟอร์มบน GitHub Pages
 * บันทึกลง Google Sheet + เก็บรูปและ PDF ใบงานลง Google Drive
 */
const SHEET_ID  = '1Nho7cITtfSFbIM6Zl7o2WiVrDOXUNkEI13ozLOrN7XE'; // Formko: ใบงานตัวอย่าง (Sample Requests)
const FOLDER_ID = '1SjXBWum1yYaCZwCwOftsOPNxn8C-848f';            // ใบงานตัวอย่าง Formko (Sample Files)
const TAB = 'ใบงานตัวอย่าง';

const HEAD = ['เวลาบันทึก','รหัสตัวอย่าง','วันที่ขอ','ลูกค้า / แบรนด์','ชื่อสินค้า / รุ่น','สี','ประเภทสินค้า','กำหนดส่ง',
  'สถานที่ผลิต','อ้างอิงงาน','ข้อควรระวัง','ผ้าและวัตถุดิบ','ไซส์ตัวอย่าง','อุปกรณ์ตกแต่ง / อะไหล่','ผู้ขอ','ช่างแพทเทิร์น',
  'สถานะ','หมายเหตุ','เช็กผ้าก่อนตัด','โฟลเดอร์งาน','PDF ใบงาน'];

function doGet() {
  return json({ ok: true, msg: 'Formko sample form API is running' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const d = JSON.parse(e.postData.contents);
    const f = d.f || {};
    const sh = getSheet();
    const id = nextId(sh, f.dReq);

    // โฟลเดอร์: เดือน / รหัส ลูกค้า สินค้า
    const month = (f.dReq || Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM')).slice(0, 7);
    const root = DriveApp.getFolderById(FOLDER_ID);
    const mFolder = child(root, month);
    const job = mFolder.createFolder([id, f.cust, f.prod].filter(Boolean).join(' '));

    // รูปอ้างอิง + รูปผ้า
    const pics = d.pics || {};
    const names = { front: 'ด้านหน้า', back: 'ด้านหลัง', detail: 'สกรีน-อะไหล่' };
    Object.keys(pics).forEach(k => { if (pics[k]) saveImg(job, pics[k], id + '_' + (names[k] || k)); });
    (d.fab || []).forEach((r, i) => { if (r.img) saveImg(job, r.img, id + '_ผ้า' + (i + 1) + '_' + (r.code || r.n || '')); });

    // PDF ใบงาน
    const html = '<html><head><meta charset="utf-8"><style>' + (d.css || '') +
      ' body{background:#fff;margin:0} .sheet{max-width:none;border:0;font-size:13px}</style></head><body>' +
      String(d.sheetHtml || '').replace('รหัสออกหลังบันทึก', id) + '</body></html>';
    const pdf = job.createFile(Utilities.newBlob(html, 'text/html', id + '.html').getAs('application/pdf').setName(id + ' ใบงานตัวอย่าง.pdf'));

    const rows = (arr, cols) => (arr || []).filter(r => Object.keys(r).some(k => k !== 'img' && k !== 'unit' && String(r[k] || '').trim()))
      .map(r => cols.map(c => r[c]).filter(Boolean).join(' | ')).join('\n');

    sh.appendRow([
      new Date(), id, f.dReq || '', f.cust || '', f.prod || '', f.color || '', f.ptype || '', f.dDue || '',
      f.place || '', f.ref || '', (d.warns || []).join('\n'),
      rows(d.fab, ['n', 'code', 'type', 'color', 'lot', 'qty', 'src']),
      rows(d.size, ['n', 'qty', 'chest', 'waist', 'hip', 'unit']),
      rows(d.acc, ['n', 'det', 'cs', 'pos', 'qty']),
      f.by || '', f.pat || '', f.status || '', f.note || '',
      f.fabOk ? ('ตรง · ' + (f.fabBy || '') + ' ' + (f.fabDate || '')) : '',
      job.getUrl(), pdf.getUrl()
    ]);

    return json({ ok: true, id: id, folderUrl: job.getUrl(), pdfUrl: pdf.getUrl() });
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName(TAB);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#242960').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

// รหัส S-YYMM-001 เรียงต่อในเดือนเดียวกัน
function nextId(sh, dReq) {
  const d = dReq ? new Date(dReq) : new Date();
  const pre = 'S-' + Utilities.formatDate(d, 'Asia/Bangkok', 'yyMM') + '-';
  const last = sh.getLastRow();
  let n = 0;
  if (last > 1) {
    sh.getRange(2, 2, last - 1, 1).getValues().forEach(r => {
      const v = String(r[0]);
      if (v.indexOf(pre) === 0) n = Math.max(n, parseInt(v.slice(pre.length), 10) || 0);
    });
  }
  return pre + String(n + 1).padStart(3, '0');
}

function child(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function saveImg(folder, dataUrl, name) {
  const m = String(dataUrl).match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
  if (!m) return;
  const ext = m[1].split('/')[1].replace('jpeg', 'jpg');
  folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], name + '.' + ext));
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
