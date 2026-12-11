# MAPROW
It is coconut, no matter what.

## Hospital MeeGo Portal (MeeGo 1.2 Harmattan Web OS)
หน้ารวม Web App โรงพยาบาลสไตล์ Nokia N9 (MeeGo Harmattan) พร้อมระบบปักลิงก์เว็บเป็นไอคอน Squircle, จัดหมวดหมู่แผนก, ลากสลับตำแหน่ง (Drag & Drop), เปลี่ยน Wallpaper, Multitasking (Open Apps), และบอร์ดประจำวัน (Events + Start Page Widgets)

### แอปเริ่มต้น
- **ห้องยา (Pharmacy):** `https://piyavutkkl-ch.github.io/pharmacy/#/` (เปิดแบบ In-OS iframe)
- แอประบบในตัว: โน้ต, นาฬิกา/จับเวลา, เครื่องคิดเลข
- รองรับการปักลิงก์เว็บโรงพยาบาลเพิ่มเอง (`+ ปักลิงก์`) แยกหมวดหมู่ `เภสัชกรรม`, `OPD / IPD`, `Lab & X-Ray`, `Back Office`, `เครื่องมือ`, `ทั่วไป`

### Deploy บน Vercel (Static PWA)
1. นำเข้า Repository `piyavutkkl-ch/MAPROW` ใน [Vercel](https://vercel.com)
2. ตั้งค่า **Framework Preset:** `Other` และ **Root Directory:** `./` (ปล่อย Build Command และ Output Directory ว่างไว้)
3. กด **Deploy** (ไฟล์ `vercel.json` ตั้งค่า `Cache-Control: no-cache` สำหรับ `sw.js` และ `manifest.webmanifest` ไว้แล้ว)

