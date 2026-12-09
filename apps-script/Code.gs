const SPREADSHEET_ID = "1RTa3OvKDPfSfjWHSZCFtzjGP-DueIGpp9FBifCdhPQk";
const SHEET_NAME = "Aspirasi";

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const expectedToken = PropertiesService.getScriptProperties().getProperty("API_SECRET");

    if (!expectedToken || data.token !== expectedToken) {
      return jsonResponse({ success: false, message: "Akses tidak diizinkan." });
    }

    const isi = String(data.isi || "").trim();
    if (!isi) return jsonResponse({ success: false, message: "Aspirasi tidak boleh kosong." });
    if (isi.length > 3000) return jsonResponse({ success: false, message: "Maksimal 3.000 karakter." });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);

    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      let sheet = spreadsheet.getSheetByName(SHEET_NAME);

      if (!sheet) {
        sheet = spreadsheet.insertSheet(SHEET_NAME);
        sheet.getRange(1, 1, 1, 2).setValues([["Waktu", "Aspirasi"]]);
        sheet.setFrozenRows(1);
        sheet.getRange(1, 1, 1, 2).setFontWeight("bold");
      } else if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, 2).setValues([["Waktu", "Aspirasi"]]);
        sheet.setFrozenRows(1);
        sheet.getRange(1, 1, 1, 2).setFontWeight("bold");
      }

      sheet.appendRow([new Date(), isi]);
      return jsonResponse({ success: true });
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    return jsonResponse({ success: false, message: error.message || "Terjadi kesalahan." });
  }
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
