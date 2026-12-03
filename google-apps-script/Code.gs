/**
 * Google Apps Script — Checklist Baterias / Retificador
 *
 * Como usar:
 * 1. Abra a sua planilha no Google Sheets.
 * 2. Vá em Extensões > Apps Script.
 * 3. Apague o conteúdo padrão e cole este código completo.
 * 4. Salve (Ctrl+S) e clique em "Implantar" > "Nova implantação".
 * 5. Tipo: "App da Web" | Executar como: "Eu" | Quem pode acessar: "Qualquer pessoa".
 * 6. Clique em "Implantar", autorize o acesso e copie a URL do App da Web.
 * 7. Cole essa URL nas Configurações do Web App do Checklist.
 */

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok", message: "Checklist Retificador API ativa" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheetName = (payload.equipamento || "CGT -1").toString().trim();
    var sheet = ss.getSheetByName(sheetName);

    // Cria a aba formatada automaticamente se ainda não existir
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      setupChecklistHeader_(sheet, sheetName);
    } else if (sheet.getLastRow() === 0) {
      setupChecklistHeader_(sheet, sheetName);
    }

    var nextIndex = Math.max(1, sheet.getLastRow() - 3);
    var nomeHora = payload.nomeHora || ((payload.nome || "") + " - " + (payload.hora || ""));

    var rowValues = [
      nextIndex,
      payload.data || "",
      payload.turno || "",
      payload.alarme || "",
      payload.bateriaAhc !== undefined ? payload.bateriaAhc : "",
      payload.retTensao !== undefined ? payload.retTensao : "",
      payload.retCorrente !== undefined ? payload.retCorrente : "",
      payload.consTensao !== undefined ? payload.consTensao : "",
      payload.consCorrente !== undefined ? payload.consCorrente : "",
      payload.acTensao !== undefined ? payload.acTensao : "",
      payload.acCorrente !== undefined ? payload.acCorrente : "",
      nomeHora
    ];

    sheet.appendRow(rowValues);

    var lastRow = sheet.getLastRow();
    var rowRange = sheet.getRange(lastRow, 1, 1, rowValues.length);
    rowRange.setHorizontalAlignment("center");
    rowRange.setVerticalAlignment("middle");
    rowRange.setBorder(true, true, true, true, true, true, "#000000", SpreadsheetApp.BorderStyle.SOLID);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "ok", row: lastRow, index: nextIndex }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function setupChecklistHeader_(sheet, equipmentName) {
  // Banner superior
  sheet.getRange("A1:K1").merge().setValue("Checklist Baterias / Retificador");
  sheet.getRange("A1:K1")
    .setBackground("#0f4c29")
    .setFontColor("#ffffff")
    .setFontSize(14)
    .setFontWeight("bold")
    .setVerticalAlignment("middle");

  sheet.getRange("L1").setValue(equipmentName)
    .setBackground("#ffffff")
    .setFontColor("#0f4c29")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.setRowHeight(1, 36);

  // Linha 2: Grupos principais
  sheet.getRange("A2:C3").merge().setValue("BATERIAS");
  sheet.getRange("D2:L2").merge().setValue("RETIFICADOR");

  // Linha 3: Subgrupos
  sheet.getRange("D3").setValue("ALARME");
  sheet.getRange("E3").setValue("BATERIA");
  sheet.getRange("F3:G3").merge().setValue("RETIFICADOR");
  sheet.getRange("H3:I3").merge().setValue("CONSUMIDOR");
  sheet.getRange("J3:K3").merge().setValue("RETIFICADOR");
  sheet.getRange("L3:L4").merge().setValue("NOME/HORA");

  // Linha 4: Colunas finais (sem o campo Nível)
  var row4 = ["#", "DATA", "TURNO", "SIM/NÃO", "AHC %", "TENSÃO", "CORRENTE", "TENSÃO", "CORRENTE", "AC", "CORRENTE"];
  sheet.getRange(4, 1, 1, row4.length).setValues([row4]);

  var headerRange = sheet.getRange("A2:L4");
  headerRange
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setFontWeight("bold")
    .setBackground("#eef4f0")
    .setBorder(true, true, true, true, true, true, "#000000", SpreadsheetApp.BorderStyle.SOLID);

  sheet.setFrozenRows(4);
  sheet.setColumnWidth(1, 42);
  sheet.setColumnWidth(2, 95);
  sheet.setColumnWidth(3, 68);
  sheet.setColumnWidth(4, 82);
  sheet.setColumnWidth(5, 82);
  sheet.setColumnWidth(6, 85);
  sheet.setColumnWidth(7, 90);
  sheet.setColumnWidth(8, 85);
  sheet.setColumnWidth(9, 90);
  sheet.setColumnWidth(10, 75);
  sheet.setColumnWidth(11, 90);
  sheet.setColumnWidth(12, 180);
}
