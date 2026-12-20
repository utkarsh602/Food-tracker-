/**
 * NutriThali Pro — Real-Time Google Sheets Sync Script
 *
 * Setup (2 minutes):
 * 1. Open Google Sheets (sheets.new) -> Extensions -> Apps Script.
 * 2. Replace any default code with this script and click Save.
 * 3. Click Deploy -> New deployment -> Web app.
 * 4. Execute as: Me | Who has access: Anyone -> Deploy.
 * 5. Copy the Web App URL and paste it inside NutriThali Pro -> Real-Time Excel Sheet tab.
 */
function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('NutriThali_Pro_Log') || ss.insertSheet('NutriThali_Pro_Log');

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp', 'Day', 'Week', 'Weight_kg', 'Calories',
      'Protein_g', 'Carbs_g', 'Fibre_g', 'Breakfast', 'Lunch',
      'Snacks', 'Dinner', 'Water_L', 'Steps', 'Gym_Done', 'Habits', 'Notes'
    ]);
    sheet.getRange(1, 1, 1, 17).setFontWeight('bold');
  }

  var data = JSON.parse(e.postData.contents);
  var rows = Array.isArray(data.rows) ? data.rows : [data];

  rows.forEach(function(r) {
    sheet.appendRow([
      new Date(),
      r.day,
      'Week ' + r.week,
      r.weight === '' ? '' : r.weight,
      r.kcal,
      r.protein,
      r.carbs,
      r.fibre,
      r.breakfast || '',
      r.lunch || '',
      r.snack || '',
      r.dinner || '',
      r.water,
      r.steps,
      r.gym ? 'Yes' : 'No',
      r.habits + '/6',
      r.notes || ''
    ]);
  });

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', saved: rows.length }))
    .setMimeType(ContentService.MimeType.JSON);
}
