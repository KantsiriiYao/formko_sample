# Formko ใบงานตัวอย่าง (แบบฟอร์มขอขึ้นตัวอย่าง)

ฟอร์มบนเว็บสำหรับเปิดใบงานตัวอย่าง กดบันทึกแล้วข้อมูลเข้า Google Sheet รูปและ PDF ใบงานเก็บเข้า Google Drive

- `index.html` หน้าฟอร์ม (เปิดผ่าน GitHub Pages)
- `Code.gs` โค้ด Apps Script ที่รับข้อมูลแล้วบันทึกลง Sheet + Drive

## ที่เก็บข้อมูล

- ชีต: [Formko: ใบงานตัวอย่าง (Sample Requests)](https://docs.google.com/spreadsheets/d/1Nho7cITtfSFbIM6Zl7o2WiVrDOXUNkEI13ozLOrN7XE/edit)
- โฟลเดอร์รูปและ PDF: [ใบงานตัวอย่าง Formko (Sample Files)](https://drive.google.com/drive/folders/1SjXBWum1yYaCZwCwOftsOPNxn8C-848f) แยกโฟลเดอร์ตามเดือน และแยกโฟลเดอร์ย่อยต่อ 1 ใบงาน

## ตั้งค่าครั้งแรก

1. เปิดชีตด้านบน → ส่วนขยาย → Apps Script
2. ลบโค้ดเดิม วางโค้ดจาก `Code.gs` แล้วกดบันทึก
3. กด Deploy → New deployment → เลือกประเภท Web app
   - Execute as: **Me**
   - Who has access: **Anyone**
4. กด Deploy แล้วอนุญาตสิทธิ์ คัดลอก Web app URL (ลงท้าย `/exec`)
5. แก้ `index.html` บรรทัด `const SCRIPT_URL='';` ใส่ URL นั้นในเครื่องหมายคำพูด แล้ว commit
6. เปิด GitHub Pages: Settings → Pages → Branch `main` / root → Save

ถ้าแก้ `Code.gs` ภายหลัง ให้ Deploy → Manage deployments → แก้ไข → New version เพื่อใช้ URL เดิม
