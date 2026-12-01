/**
 * Shifa Health Care — website reviews backend (Google Apps Script).
 * Stores reviews in the Google Sheet this script is attached to.
 * New reviews are saved with Approved = FALSE. Only rows you tick
 * Approved = TRUE are shown on the website.
 *
 * Setup: see REVIEWS-SETUP.md in the repository.
 */

const SHEET_NAME = 'Reviews';
const HEADERS = ['Submitted', 'Name', 'Area', 'Service', 'Rating', 'Review', 'Consent', 'Approved'];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange('H2:H').insertCheckboxes();
  }
  return sheet;
}

function clean_(value, maxLength) {
  return String(value || '')
    .replace(/[<>]/g, '')          // no HTML
    .replace(/^[=+\-@]/, "'$&")     // stop formula injection in Sheets
    .trim()
    .slice(0, maxLength);
}

// Receives a review from the website form.
function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return json_({ ok: true });                 // spam trap filled = bot
  const name = clean_(p.name, 60);
  const text = clean_(p.text, 1000);
  const rating = Math.max(1, Math.min(5, parseInt(p.rating, 10) || 0));
  if (!name || text.length < 10 || !rating || p.consent !== 'yes') {
    return json_({ ok: false, error: 'missing fields' });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    sheet.appendRow([new Date(), name, clean_(p.area, 60), clean_(p.service, 80), rating, text, 'Yes', false]);
    sheet.getRange(sheet.getLastRow(), 8).insertCheckboxes();
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

// Returns approved reviews to the website.
function doGet() {
  const rows = getSheet_().getDataRange().getValues().slice(1);
  const reviews = rows
    .filter(r => r[7] === true)
    .map(r => ({
      name: r[1],
      area: r[2],
      service: r[3],
      rating: Number(r[4]),
      text: r[5],
      date: r[0] instanceof Date ? Utilities.formatDate(r[0], 'Asia/Karachi', 'yyyy-MM') : ''
    }))
    .reverse();
  return json_({ ok: true, reviews: reviews });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
