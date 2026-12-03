/**
 * Google Apps Script — Checklist Baterias / Retificador (Zilor)
 * Suporta automaticamente os 4 retificadores em abas separadas e formatadas:
 *   - CGT -1      (Modelo Padrão AHC %)
 *   - SE 138 KV   (Modelo Padrão AHC %)
 *   - CGT -2      (Modelo Trifásico: Bateria 1, Consumidor 2, Retificador 3, Rede CA R/S/T)
 *   - SE 138      (RETIFICADOR 125 VCC/50A CTRL TECH — MODELO CCKRS 125-50-DA1M)
 *
 * Como implantar:
 * 1. Abra sua planilha no Google Sheets > Extensões > Apps Script.
 * 2. Cole este código completo e salve (Ctrl+S).
 * 3. Clique em Implantar > Nova implantação > App da Web.
 *    Executar como: "Eu" | Quem pode acessar: "Qualquer pessoa".
 * 4. Copie a URL gerada e cole em config.js (ou nas Configurações do app).
 */

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok", message: "Checklist Retificador Zilor API ativa" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheetName = (payload.equipamento || "CGT -1").toString().trim();
    var schemaType = (payload.schemaType || inferSchemaType_(sheetName)).toString();
    var sheet = ss.getSheetByName(sheetName);

    var headerRows = schemaType === "se138_ctrl" ? 3 : 4;

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      setupHeaderBySchema_(sheet, sheetName, schemaType);
    } else if (sheet.getLastRow() === 0) {
      setupHeaderBySchema_(sheet, sheetName, schemaType);
    }

    var nextIndex = Math.max(1, sheet.getLastRow() - (headerRows - 1));
    var nomeHora = payload.nomeHora || ((payload.nome || "") + " - " + (payload.hora || ""));
    var rowValues = buildRowValues_(nextIndex, payload, nomeHora, schemaType);

    sheet.appendRow(rowValues);

    var lastRow = sheet.getLastRow();
    var rowRange = sheet.getRange(lastRow, 1, 1, rowValues.length);
    rowRange.setHorizontalAlignment("center");
    rowRange.setVerticalAlignment("middle");
    rowRange.setBorder(true, true, true, true, true, true, "#000000", SpreadsheetApp.BorderStyle.SOLID);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "ok", sheet: sheetName, row: lastRow, index: nextIndex }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function inferSchemaType_(name) {
  var upper = name.toUpperCase();
  if (upper === "CGT -2" || upper === "CGT-2") return "cgt2";
  if (upper === "SE 138") return "se138_ctrl";
  return "standard_ahc";
}

function buildRowValues_(nextIndex, p, nomeHora, schemaType) {
  if (schemaType === "cgt2") {
    return [
      nextIndex,
      p.data || "",
      p.turno || "",
      p.alarme || "",
      val_(p.batTensao),
      val_(p.batCorrente),
      val_(p.consTensao),
      val_(p.consCorrente),
      val_(p.retTensao),
      val_(p.retCorrente),
      val_(p.redeR),
      val_(p.redeS),
      val_(p.redeT),
      nomeHora
    ];
  }

  if (schemaType === "se138_ctrl") {
    return [
      nextIndex,
      p.data || "",
      p.turno || "",
      p.alarme || "",
      val_(p.corAcR),
      val_(p.corAcS),
      val_(p.corAcT),
      val_(p.cons),
      val_(p.corBat),
      val_(p.corCons),
      val_(p.corTotal),
      val_(p.tempCarga),
      val_(p.redeFf1),
      val_(p.redeFf2),
      val_(p.redeFf3),
      nomeHora
    ];
  }

  // standard_ahc (CGT -1 e SE 138 KV)
  return [
    nextIndex,
    p.data || "",
    p.turno || "",
    p.alarme || "",
    val_(p.bateriaAhc),
    val_(p.retTensao),
    val_(p.retCorrente),
    val_(p.consTensao),
    val_(p.consCorrente),
    val_(p.acTensao),
    val_(p.acCorrente),
    nomeHora
  ];
}

function val_(v) {
  return v !== undefined && v !== null ? v : "";
}

function setupHeaderBySchema_(sheet, equipmentName, schemaType) {
  if (schemaType === "cgt2") {
    setupCgt2Header_(sheet, equipmentName);
  } else if (schemaType === "se138_ctrl") {
    setupSe138CtrlHeader_(sheet, equipmentName);
  } else {
    setupStandardAhcHeader_(sheet, equipmentName);
  }
}

// ==================== LAYOUT 1: CGT -1 / SE 138 KV ====================
function setupStandardAhcHeader_(sheet, equipmentName) {
  sheet.getRange("A1:K1").merge().setValue("Checklist Baterias / Retificador")
    .setBackground("#0f4c29").setFontColor("#ffffff").setFontSize(14).setFontWeight("bold").setVerticalAlignment("middle");
  sheet.getRange("L1").setValue(equipmentName)
    .setBackground("#ffffff").setFontColor("#0f4c29").setFontWeight("bold").setHorizontalAlignment("center").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 36);

  sheet.getRange("A2:C3").merge().setValue("BATERIAS");
  sheet.getRange("D2:L2").merge().setValue("RETIFICADOR");

  sheet.getRange("D3").setValue("ALARME");
  sheet.getRange("E3").setValue("BATERIA");
  sheet.getRange("F3:G3").merge().setValue("RETIFICADOR");
  sheet.getRange("H3:I3").merge().setValue("CONSUMIDOR");
  sheet.getRange("J3:K3").merge().setValue("RETIFICADOR");
  sheet.getRange("L3:L4").merge().setValue("NOME/HORA");

  var row4 = ["#", "DATA", "TURNO", "SIM/NÃO", "AHC %", "TENSÃO", "CORRENTE", "TENSÃO", "CORRENTE", "AC", "CORRENTE"];
  sheet.getRange(4, 1, 1, row4.length).setValues([row4]);

  styleHeader_(sheet, "A2:L4", 4);
  setWidths_(sheet, [42, 95, 68, 82, 82, 85, 90, 85, 90, 75, 90, 180]);
}

// ==================== LAYOUT 2: CGT -2 ====================
function setupCgt2Header_(sheet, equipmentName) {
  sheet.getRange("A1:M1").merge().setValue("Checklist Baterias / Retificador")
    .setBackground("#0f4c29").setFontColor("#ffffff").setFontSize(14).setFontWeight("bold").setVerticalAlignment("middle");
  sheet.getRange("N1").setValue(equipmentName)
    .setBackground("#ffffff").setFontColor("#0f4c29").setFontWeight("bold").setHorizontalAlignment("center").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 36);

  sheet.getRange("A2:C3").merge().setValue("BATERIAS");
  sheet.getRange("D2:N2").merge().setValue("RETIFICADOR");

  sheet.getRange("D3").setValue("ALARME");
  sheet.getRange("E3:F3").merge().setValue("BATERIA (1)");
  sheet.getRange("G3:H3").merge().setValue("CONSUMIDOR (2)");
  sheet.getRange("I3:J3").merge().setValue("RETIFICADOR (3)");
  sheet.getRange("K3:M3").merge().setValue("REDE CA (6)");
  sheet.getRange("N3:N4").merge().setValue("NOME/HORA");

  var row4 = ["#", "DATA", "TURNO", "SIM/NÃO", "TENSÃO", "CORRENTE", "TENSÃO", "CORRENTE", "TENSÃO", "CORRENTE", "R", "S", "T"];
  sheet.getRange(4, 1, 1, row4.length).setValues([row4]);

  styleHeader_(sheet, "A2:N4", 4);
  setWidths_(sheet, [42, 95, 68, 82, 80, 88, 80, 88, 80, 88, 65, 65, 65, 180]);
}

// ==================== LAYOUT 3: SE 138 (CTRL TECH) ====================
function setupSe138CtrlHeader_(sheet, equipmentName) {
  sheet.getRange("A1:O1").merge().setValue("Checklist Baterias / Retificador")
    .setBackground("#0f4c29").setFontColor("#ffffff").setFontSize(14).setFontWeight("bold").setVerticalAlignment("middle");
  sheet.getRange("P1").setValue(equipmentName)
    .setBackground("#ffffff").setFontColor("#0f4c29").setFontWeight("bold").setHorizontalAlignment("center").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 36);

  sheet.getRange("A2:P2").merge().setValue("RETIFICADOR 125 VCC/50A (CTRL TECH) MODELO - CCKRS 125-50-DA1M")
    .setFontSize(12).setFontWeight("bold").setHorizontalAlignment("left").setVerticalAlignment("middle");
  sheet.setRowHeight(2, 28);

  sheet.getRange("A3").setValue("#");
  sheet.getRange("B3").setValue("DATA");
  sheet.getRange("C3").setValue("TURNO");
  sheet.getRange("D3").setValue("SIM/NÃO");
  sheet.getRange("E3:G3").merge().setValue("CORRENTE (AC)");
  sheet.getRange("H3").setValue("CONS");
  sheet.getRange("I3").setValue("COR BAT");
  sheet.getRange("J3").setValue("COR CONS");
  sheet.getRange("K3").setValue("COR TOTAL");
  sheet.getRange("L3").setValue("TEMP CARGA");
  sheet.getRange("M3:O3").merge().setValue("REDE (FF)");
  sheet.getRange("P3").setValue("NOME /HORA");

  styleHeader_(sheet, "A2:P3", 3);
  setWidths_(sheet, [42, 95, 68, 82, 62, 62, 62, 72, 78, 82, 86, 95, 62, 62, 62, 180]);
}

function styleHeader_(sheet, rangeA1, freezeRows) {
  sheet.getRange(rangeA1)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setFontWeight("bold")
    .setBackground("#eef4f0")
    .setBorder(true, true, true, true, true, true, "#000000", SpreadsheetApp.BorderStyle.SOLID);
  sheet.setFrozenRows(freezeRows);
}

function setWidths_(sheet, widths) {
  for (var i = 0; i < widths.length; i++) {
    sheet.setColumnWidth(i + 1, widths[i]);
  }
}
