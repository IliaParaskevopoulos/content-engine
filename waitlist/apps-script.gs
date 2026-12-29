/**
 * techne waitlist: saves each sign-up as a row in this Google Sheet and emails you.
 *
 * Setup (5 minutes):
 * 1. Create a Google Sheet called "techne waitlist".
 * 2. In the sheet: Extensions > Apps Script. Delete what is there, paste this whole file, click Save.
 * 3. Deploy > New deployment > type "Web app".
 *    Execute as: Me.   Who has access: Anyone.   Click Deploy, then allow access with your Google account.
 * 4. Copy the "Web app URL" (ends in /exec) and give it to Claude, or paste it into WAITLIST_SHEET in index.html.
 * If you change this code later: Deploy > Manage deployments > edit > Version: New version.
 */

const SEND_EMAIL = true;          // an email to you for every new sign-up
const DAILY_EMAIL_LIMIT = 80;     // Gmail allows about 100 script emails a day; the rest are still saved

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let d = {};
    try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return out('bad'); }
    const email = String(d.email || '').trim().toLowerCase().slice(0, 254);
    if (!/^[^\s@=+\-][^\s@]*@[^\s@]+\.[^\s@]{2,}$/.test(email) || d.consent !== true || d.company) return out('ignored');

    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName('Waitlist') || book.insertSheet('Waitlist');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Joined', 'Email', 'Consent to launch emails', 'Came from', 'Language']);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, 5).setFontWeight('bold');
    }
    const n = sheet.getLastRow() - 1;
    const known = n > 0 ? sheet.getRange(2, 2, n, 1).getValues().map(r => String(r[0]).toLowerCase()) : [];
    if (known.indexOf(email) !== -1) return out('exists');

    sheet.appendRow([new Date(), email, 'yes', clean(d.source), clean(d.lang)]);

    if (SEND_EMAIL && MailApp.getRemainingDailyQuota() > 100 - DAILY_EMAIL_LIMIT) {
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        subject: 'techne waitlist: ' + email,
        body: 'New sign-up #' + (n + 1) + '\n\nEmail: ' + email + '\nCame from: ' + (clean(d.source) || 'direct') +
              '\nLanguage: ' + (clean(d.lang) || '-') + '\n\nAll sign-ups: ' + book.getUrl()
      });
    }
    return out('ok');
  } finally {
    lock.releaseLock();
  }
}

// Stops spreadsheet formulas sneaking in through the form.
function clean(v) { return String(v || '').replace(/^[=+\-@\t\r]+/, '').slice(0, 200); }
function out(s) { return ContentService.createTextOutput(JSON.stringify({ status: s })).setMimeType(ContentService.MimeType.JSON); }
