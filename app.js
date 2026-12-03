(() => {
  const STORAGE_KEYS = {
    URL: "checklist_retificador_sheets_url",
    HISTORY: "checklist_retificador_history",
    EQUIPMENTS: "checklist_retificador_equipments",
    ACTIVE_EQUIPMENT: "checklist_retificador_active_equipment",
    LAST_OPERATOR: "checklist_retificador_last_operator",
    THEME: "checklist_retificador_theme",
  };

  const STEP_META = [
    { label: "Baterias", short: "Baterias" },
    { label: "Status & AHC", short: "Alarme" },
    { label: "Retificador", short: "Retif." },
    { label: "Consumidor", short: "Cons." },
    { label: "Entrada AC", short: "AC" },
    { label: "Revisão", short: "Enviar" },
  ];

  const GAS_SCRIPT_SNIPPET = `/**
 * Google Apps Script — Checklist Baterias / Retificador
 * Cole este código em Extensões > Apps Script na sua planilha do Google Sheets
 * e implante como "App da Web" (Executar como: Eu | Acesso: Qualquer pessoa).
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

  // Linha 4: Colunas finais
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
}`;

  // ==================== STATE ====================
  const appConfig = window.APP_CONFIG || {};
  const defaultSheetsUrl = (appConfig.SHEETS_URL || "").trim();
  const defaultEquipment = (appConfig.DEFAULT_EQUIPMENT || "CGT -1").trim();

  let currentStep = 0;
  let sheetsUrl = (localStorage.getItem(STORAGE_KEYS.URL) || "").trim() || defaultSheetsUrl;
  let equipments = loadJson(STORAGE_KEYS.EQUIPMENTS, [defaultEquipment]);
  let activeEquipment = localStorage.getItem(STORAGE_KEYS.ACTIVE_EQUIPMENT) || equipments[0] || defaultEquipment;
  let historyItems = loadJson(STORAGE_KEYS.HISTORY, []);
  let currentTheme =
    localStorage.getItem(STORAGE_KEYS.THEME) ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  const formState = {
    equipamento: activeEquipment,
    data: getTodayIso(),
    turno: "",
    alarme: "",
    bateriaAhc: "",
    retTensao: "",
    retCorrente: "",
    consTensao: "",
    consCorrente: "",
    acTensao: "",
    acCorrente: "",
    nome: localStorage.getItem(STORAGE_KEYS.LAST_OPERATOR) || "",
    hora: getCurrentTime(),
  };

  // ==================== DOM REFS ====================
  const els = {
    headerEquipmentBadge: document.getElementById("header-equipment-badge"),
    connectionStatusText: document.getElementById("connection-status-text"),
    setupBanner: document.getElementById("setup-banner"),
    historyCountBadge: document.getElementById("history-count-badge"),
    navTabs: document.querySelectorAll(".nav-tab"),
    views: {
      wizard: document.getElementById("view-wizard"),
      history: document.getElementById("view-history"),
    },

    // Wizard
    form: document.getElementById("checklist-form"),
    steps: document.querySelectorAll(".wizard-step"),
    stepCounter: document.getElementById("step-counter"),
    stepSectionLabel: document.getElementById("step-section-label"),
    progressFill: document.getElementById("progress-fill"),
    stepDots: document.getElementById("step-dots"),
    btnPrev: document.getElementById("btn-prev"),
    btnNext: document.getElementById("btn-next"),
    btnSubmit: document.getElementById("btn-submit"),
    reviewGrid: document.getElementById("review-grid"),

    // Inputs
    equipmentSelectorGroup: document.getElementById("equipment-selector-group"),
    inputEquipment: document.getElementById("input-equipment"),
    inputData: document.getElementById("input-data"),
    inputBateriaAhc: document.getElementById("input-bateria-ahc"),
    batteryMeterFill: document.getElementById("battery-meter-fill"),
    inputRetTensao: document.getElementById("input-ret-tensao"),
    inputRetCorrente: document.getElementById("input-ret-corrente"),
    inputConsTensao: document.getElementById("input-cons-tensao"),
    inputConsCorrente: document.getElementById("input-cons-corrente"),
    inputAcTensao: document.getElementById("input-ac-tensao"),
    inputAcCorrente: document.getElementById("input-ac-corrente"),
    inputNome: document.getElementById("input-nome"),
    inputHora: document.getElementById("input-hora"),

    // History
    historyTbody: document.getElementById("history-tbody"),
    historyEmpty: document.getElementById("history-empty"),
    historyTableContainer: document.getElementById("history-table-container"),
    btnSyncPending: document.getElementById("btn-sync-pending"),
    btnExportCsv: document.getElementById("btn-export-csv"),
    btnClearHistory: document.getElementById("btn-clear-history"),
    btnGoNew: document.getElementById("btn-go-new"),

    // Settings Modal
    btnToggleTheme: document.getElementById("btn-toggle-theme"),
    themeOptionBtns: document.querySelectorAll(".theme-option-btn"),
    settingsModal: document.getElementById("settings-modal"),
    btnOpenSettings: document.getElementById("btn-open-settings"),
    btnBannerSettings: document.getElementById("btn-banner-settings"),
    btnCloseSettings: document.getElementById("btn-close-settings"),
    inputSheetsUrl: document.getElementById("input-sheets-url"),
    btnSaveUrl: document.getElementById("btn-save-url"),
    btnTestUrl: document.getElementById("btn-test-url"),
    urlTestFeedback: document.getElementById("url-test-feedback"),
    btnCopyGas: document.getElementById("btn-copy-gas"),
    settingsEquipmentList: document.getElementById("settings-equipment-list"),
    inputNewEquipment: document.getElementById("input-new-equipment"),
    btnAddEquipment: document.getElementById("btn-add-equipment"),

    toastContainer: document.getElementById("toast-container"),
  };

  // ==================== INIT ====================
  function init() {
    applyTheme(currentTheme);
    renderStepDots();
    hydrateInputsFromState();
    syncEquipmentUi();
    updateConnectionUi();
    renderHistory();
    bindEvents();
    goToStep(0);
  }

  function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", currentTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, currentTheme);

    if (els.btnToggleTheme) {
      els.btnToggleTheme.title =
        currentTheme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro";
    }

    els.themeOptionBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === currentTheme);
    });
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getCurrentTime() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }

  function formatDateBr(iso) {
    if (!iso) return "";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function hydrateInputsFromState() {
    els.inputData.value = formState.data;
    els.inputBateriaAhc.value = formState.bateriaAhc;
    els.inputRetTensao.value = formState.retTensao;
    els.inputRetCorrente.value = formState.retCorrente;
    els.inputConsTensao.value = formState.consTensao;
    els.inputConsCorrente.value = formState.consCorrente;
    els.inputAcTensao.value = formState.acTensao;
    els.inputAcCorrente.value = formState.acCorrente;
    els.inputNome.value = formState.nome;
    els.inputHora.value = formState.hora;
    updateBatteryMeter(formState.bateriaAhc);

    document.querySelectorAll(".choice-card").forEach((btn) => {
      const field = btn.dataset.field;
      const val = btn.dataset.value;
      btn.classList.toggle("selected", formState[field] === val);
    });
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    // Navigation tabs
    els.navTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    els.btnGoNew.addEventListener("click", () => switchView("wizard"));

    // Choice cards (Turno & Alarme)
    document.querySelectorAll(".choice-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const field = btn.dataset.field;
        const val = btn.dataset.value;
        formState[field] = val;
        document.querySelectorAll(`.choice-card[data-field="${field}"]`).forEach((b) => {
          b.classList.toggle("selected", b === btn);
        });
        clearError(field);
      });
    });

    // Inputs binding
    els.inputEquipment.addEventListener("change", (e) => {
      activeEquipment = e.target.value;
      formState.equipamento = activeEquipment;
      localStorage.setItem(STORAGE_KEYS.ACTIVE_EQUIPMENT, activeEquipment);
      els.headerEquipmentBadge.textContent = activeEquipment;
    });

    els.inputData.addEventListener("input", (e) => (formState.data = e.target.value));
    els.inputBateriaAhc.addEventListener("input", (e) => {
      formState.bateriaAhc = e.target.value;
      updateBatteryMeter(e.target.value);
      clearError("bateriaAhc");
    });
    els.inputRetTensao.addEventListener("input", (e) => {
      formState.retTensao = e.target.value;
      clearError("retTensao");
    });
    els.inputRetCorrente.addEventListener("input", (e) => {
      formState.retCorrente = e.target.value;
      clearError("retCorrente");
    });
    els.inputConsTensao.addEventListener("input", (e) => {
      formState.consTensao = e.target.value;
      clearError("consTensao");
    });
    els.inputConsCorrente.addEventListener("input", (e) => {
      formState.consCorrente = e.target.value;
      clearError("consCorrente");
    });
    els.inputAcTensao.addEventListener("input", (e) => {
      formState.acTensao = e.target.value;
      clearError("acTensao");
    });
    els.inputAcCorrente.addEventListener("input", (e) => {
      formState.acCorrente = e.target.value;
      clearError("acCorrente");
    });
    els.inputNome.addEventListener("input", (e) => {
      formState.nome = e.target.value;
      clearError("nome");
    });
    els.inputHora.addEventListener("input", (e) => {
      formState.hora = e.target.value;
      clearError("hora");
    });

    // Wizard navigation
    els.btnPrev.addEventListener("click", () => {
      if (currentStep > 0) goToStep(currentStep - 1);
    });

    els.btnNext.addEventListener("click", () => {
      if (validateStep(currentStep)) {
        goToStep(currentStep + 1);
      }
    });

    // Enter key advances step on inputs (except last step)
    els.form.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") {
        e.preventDefault();
        if (currentStep < STEP_META.length - 1) {
          if (validateStep(currentStep)) goToStep(currentStep + 1);
        } else {
          handleSubmit();
        }
      }
    });

    els.form.addEventListener("submit", (e) => {
      e.preventDefault();
      handleSubmit();
    });

    // History actions
    els.btnSyncPending.addEventListener("click", syncPendingRecords);
    els.btnExportCsv.addEventListener("click", exportCsv);
    els.btnClearHistory.addEventListener("click", () => {
      if (!historyItems.length) return;
      if (confirm("Deseja apagar todo o histórico salvo neste dispositivo? (Os dados já enviados ao Google Sheets não serão afetados.)")) {
        historyItems = [];
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(historyItems));
        renderHistory();
        showToast("Histórico local limpo.", "success");
      }
    });

    // Theme toggle
    els.btnToggleTheme.addEventListener("click", () => {
      applyTheme(currentTheme === "dark" ? "light" : "dark");
    });

    els.themeOptionBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.dataset.themeChoice));
    });

    // Settings modal
    els.btnOpenSettings.addEventListener("click", openSettings);
    els.btnBannerSettings.addEventListener("click", openSettings);
    els.btnCloseSettings.addEventListener("click", closeSettings);
    els.settingsModal.addEventListener("click", (e) => {
      if (e.target === els.settingsModal) closeSettings();
    });

    els.btnSaveUrl.addEventListener("click", saveSheetsUrl);
    els.btnTestUrl.addEventListener("click", testSheetsConnection);
    els.btnCopyGas.addEventListener("click", copyGasScript);
    els.btnAddEquipment.addEventListener("click", addEquipment);
    els.inputNewEquipment.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addEquipment();
      }
    });
  }

  function switchView(viewName) {
    els.navTabs.forEach((t) => t.classList.toggle("active", t.dataset.view === viewName));
    Object.entries(els.views).forEach(([key, sec]) => {
      sec.classList.toggle("active", key === viewName);
    });
    if (viewName === "history") {
      renderHistory();
    }
  }

  // ==================== WIZARD LOGIC ====================
  function renderStepDots() {
    els.stepDots.innerHTML = "";
    STEP_META.forEach((step, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "step-dot";
      btn.innerHTML = `<span class="step-dot-num">${idx + 1}</span><span class="step-dot-label">${step.short}</span>`;
      btn.addEventListener("click", () => {
        if (idx <= currentStep || validateUpTo(idx - 1)) {
          goToStep(idx);
        }
      });
      els.stepDots.appendChild(btn);
    });
  }

  function goToStep(stepIdx) {
    currentStep = stepIdx;
    els.steps.forEach((el, idx) => el.classList.toggle("active", idx === stepIdx));

    const total = STEP_META.length;
    els.stepCounter.textContent = `Passo ${stepIdx + 1} de ${total}`;
    els.stepSectionLabel.textContent = STEP_META[stepIdx].label;
    els.progressFill.style.width = `${((stepIdx + 1) / total) * 100}%`;

    const dotBtns = els.stepDots.querySelectorAll(".step-dot");
    dotBtns.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === stepIdx);
      dot.classList.toggle("completed", idx < stepIdx);
    });

    els.btnPrev.disabled = stepIdx === 0;
    const isLast = stepIdx === total - 1;
    els.btnNext.hidden = isLast;
    els.btnSubmit.hidden = !isLast;

    if (isLast) {
      if (!formState.hora) {
        formState.hora = getCurrentTime();
        els.inputHora.value = formState.hora;
      }
      renderReviewGrid();
    }

    // Focus first text/number input on desktop
    const activeStepEl = els.steps[stepIdx];
    const firstInput = activeStepEl.querySelector('input[type="number"], input[type="text"]');
    if (firstInput && window.innerWidth > 640) {
      setTimeout(() => firstInput.focus(), 60);
    }
  }

  function validateUpTo(targetStep) {
    for (let i = 0; i <= targetStep; i++) {
      if (!validateStep(i)) {
        goToStep(i);
        return false;
      }
    }
    return true;
  }

  function setError(field, message) {
    const el = document.getElementById(`error-${field}`);
    if (el) el.textContent = message;
  }

  function clearError(field) {
    const el = document.getElementById(`error-${field}`);
    if (el) el.textContent = "";
  }

  function validateStep(stepIdx) {
    if (stepIdx === 0) {
      if (!formState.data) {
        showToast("Informe a data da inspeção.", "error");
        return false;
      }
      if (!formState.turno) {
        setError("turno", "Selecione o turno (A, B ou C).");
        return false;
      }
      return true;
    }

    if (stepIdx === 1) {
      let ok = true;
      if (!formState.alarme) {
        setError("alarme", "Informe se há alarme ativo (SIM ou NÃO).");
        ok = false;
      }
      if (formState.bateriaAhc === "") {
        setError("bateriaAhc", "Informe o percentual AHC % da bateria.");
        ok = false;
      }
      return ok;
    }

    if (stepIdx === 2) {
      let ok = true;
      if (formState.retTensao === "") {
        setError("retTensao", "Informe a tensão do retificador.");
        ok = false;
      }
      if (formState.retCorrente === "") {
        setError("retCorrente", "Informe a corrente do retificador.");
        ok = false;
      }
      return ok;
    }

    if (stepIdx === 3) {
      let ok = true;
      if (formState.consTensao === "") {
        setError("consTensao", "Informe a tensão do consumidor.");
        ok = false;
      }
      if (formState.consCorrente === "") {
        setError("consCorrente", "Informe a corrente do consumidor.");
        ok = false;
      }
      return ok;
    }

    if (stepIdx === 4) {
      let ok = true;
      if (formState.acTensao === "") {
        setError("acTensao", "Informe a tensão AC do retificador.");
        ok = false;
      }
      if (formState.acCorrente === "") {
        setError("acCorrente", "Informe a corrente AC do retificador.");
        ok = false;
      }
      return ok;
    }

    if (stepIdx === 5) {
      let ok = true;
      if (!formState.nome.trim()) {
        setError("nome", "Informe o nome do operador.");
        ok = false;
      }
      if (!formState.hora) {
        setError("hora", "Informe a hora.");
        ok = false;
      }
      return ok;
    }

    return true;
  }

  function updateBatteryMeter(val) {
    const num = parseFloat(val);
    if (isNaN(num)) {
      els.batteryMeterFill.style.width = "0%";
      return;
    }
    const clamped = Math.max(0, Math.min(100, num));
    els.batteryMeterFill.style.width = `${clamped}%`;
    if (clamped < 40) {
      els.batteryMeterFill.style.backgroundColor = "#c9302c";
    } else if (clamped < 75) {
      els.batteryMeterFill.style.backgroundColor = "#d9820b";
    } else {
      els.batteryMeterFill.style.backgroundColor = "#6cb43b";
    }
  }

  function renderReviewGrid() {
    const items = [
      { label: "Equipamento", value: formState.equipamento, step: 0 },
      { label: "Data / Turno", value: `${formatDateBr(formState.data)} — Turno ${formState.turno}`, step: 0 },
      {
        label: "Alarme",
        value: formState.alarme,
        step: 1,
        extraClass: formState.alarme === "SIM" ? "alert-yes" : "alert-no",
      },
      { label: "Bateria AHC %", value: `${formState.bateriaAhc} %`, step: 1 },
      { label: "Retificador — Tensão", value: `${formState.retTensao} V`, step: 2 },
      { label: "Retificador — Corrente", value: `${formState.retCorrente} A`, step: 2 },
      { label: "Consumidor — Tensão", value: `${formState.consTensao} V`, step: 3 },
      { label: "Consumidor — Corrente", value: `${formState.consCorrente} A`, step: 3 },
      { label: "Retificador AC", value: `${formState.acTensao} V AC`, step: 4 },
      { label: "Retificador AC — Corrente", value: `${formState.acCorrente} A`, step: 4 },
    ];

    els.reviewGrid.innerHTML = items
      .map(
        (item) => `
      <button type="button" class="review-item" data-jump-step="${item.step}">
        <span class="review-item-label">${item.label}</span>
        <span class="review-item-value ${item.extraClass || ""}">${escapeHtml(item.value)}</span>
      </button>
    `
      )
      .join("");

    els.reviewGrid.querySelectorAll(".review-item").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(Number(btn.dataset.jumpStep)));
    });
  }

  // ==================== SUBMIT & GOOGLE SHEETS ====================
  async function handleSubmit() {
    if (!validateUpTo(STEP_META.length - 1)) return;

    const record = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      equipamento: formState.equipamento,
      data: formatDateBr(formState.data),
      turno: formState.turno,
      alarme: formState.alarme,
      bateriaAhc: formState.bateriaAhc,
      retTensao: formState.retTensao,
      retCorrente: formState.retCorrente,
      consTensao: formState.consTensao,
      consCorrente: formState.consCorrente,
      acTensao: formState.acTensao,
      acCorrente: formState.acCorrente,
      nome: formState.nome.trim(),
      hora: formState.hora,
      nomeHora: `${formState.nome.trim()} - ${formState.hora}`,
      synced: false,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEYS.LAST_OPERATOR, record.nome);

    setSubmitting(true);

    if (sheetsUrl) {
      const ok = await sendToGoogleSheets(record);
      record.synced = ok;
      if (ok) {
        showToast("Checklist enviado para o Google Sheets!", "success");
      } else {
        showToast("Sem conexão com o Sheets. Salvo no histórico como Pendente.", "error");
      }
    } else {
      showToast("Salvo no histórico local! Configure a URL do Google Sheets para sincronizar.", "success");
    }

    historyItems.unshift(record);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(historyItems));
    renderHistory();

    setSubmitting(false);
    resetFormForNext();
  }

  async function sendToGoogleSheets(record) {
    if (!sheetsUrl) return false;
    try {
      // text/plain evita preflight CORS no Google Apps Script
      const res = await fetch(sheetsUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(record),
      });
      if (!res.ok) return false;
      const data = await res.json().catch(() => ({ status: "ok" }));
      return data.status === "ok";
    } catch (err) {
      console.error("Erro ao enviar para Google Sheets:", err);
      return false;
    }
  }

  async function syncPendingRecords() {
    if (!sheetsUrl) {
      openSettings();
      showToast("Configure primeiro a URL do Google Sheets.", "error");
      return;
    }

    const pending = historyItems.filter((item) => !item.synced);
    if (!pending.length) return;

    els.btnSyncPending.disabled = true;
    els.btnSyncPending.textContent = "Enviando...";

    let syncedCount = 0;
    // Envia do mais antigo para o mais recente
    for (const item of [...pending].reverse()) {
      const ok = await sendToGoogleSheets(item);
      if (ok) {
        item.synced = true;
        syncedCount++;
      }
    }

    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(historyItems));
    els.btnSyncPending.disabled = false;
    els.btnSyncPending.textContent = "↻ Reenviar Pendentes";
    renderHistory();

    if (syncedCount > 0) {
      showToast(`${syncedCount} registro(s) sincronizado(s) com o Google Sheets!`, "success");
    } else {
      showToast("Não foi possível enviar os registros pendentes. Verifique a URL.", "error");
    }
  }

  function setSubmitting(isLoading) {
    els.btnSubmit.disabled = isLoading;
    els.btnPrev.disabled = isLoading;
    const label = els.btnSubmit.querySelector(".btn-label");
    const spinner = els.btnSubmit.querySelector(".spinner");
    label.textContent = isLoading ? "Enviando..." : "Enviar para Google Sheets";
    spinner.hidden = !isLoading;
  }

  function resetFormForNext() {
    formState.data = getTodayIso();
    formState.turno = "";
    formState.alarme = "";
    formState.bateriaAhc = "";
    formState.retTensao = "";
    formState.retCorrente = "";
    formState.consTensao = "";
    formState.consCorrente = "";
    formState.acTensao = "";
    formState.acCorrente = "";
    formState.hora = getCurrentTime();
    hydrateInputsFromState();
    goToStep(0);
  }

  // ==================== HISTORY & CSV ====================
  function renderHistory() {
    els.historyCountBadge.textContent = historyItems.length;
    const pendingCount = historyItems.filter((i) => !i.synced).length;
    els.btnSyncPending.hidden = pendingCount === 0;
    if (pendingCount > 0) {
      els.btnSyncPending.textContent = `↻ Reenviar Pendentes (${pendingCount})`;
    }

    if (!historyItems.length) {
      els.historyTableContainer.hidden = true;
      els.historyEmpty.hidden = false;
      return;
    }

    els.historyTableContainer.hidden = false;
    els.historyEmpty.hidden = true;

    els.historyTbody.innerHTML = historyItems
      .map(
        (item, idx) => `
      <tr>
        <td><strong>${historyItems.length - idx}</strong></td>
        <td>${escapeHtml(item.equipamento)}</td>
        <td>${escapeHtml(item.data)}</td>
        <td><strong>${escapeHtml(item.turno)}</strong></td>
        <td style="color:${item.alarme === "SIM" ? "var(--danger)" : "var(--text-brand)"};font-weight:700">${escapeHtml(item.alarme)}</td>
        <td>${escapeHtml(item.bateriaAhc)}%</td>
        <td>${escapeHtml(item.retTensao)}</td>
        <td>${escapeHtml(item.retCorrente)}</td>
        <td>${escapeHtml(item.consTensao)}</td>
        <td>${escapeHtml(item.consCorrente)}</td>
        <td>${escapeHtml(item.acTensao)}</td>
        <td>${escapeHtml(item.acCorrente)}</td>
        <td>${escapeHtml(item.nomeHora)}</td>
        <td>
          <span class="status-pill ${item.synced ? "synced" : "pending"}">
            ${item.synced ? "✓ Enviado" : "● Pendente"}
          </span>
        </td>
      </tr>
    `
      )
      .join("");
  }

  function exportCsv() {
    if (!historyItems.length) {
      showToast("Não há registros para exportar.", "error");
      return;
    }

    const headers = [
      "#",
      "EQUIPAMENTO",
      "DATA",
      "TURNO",
      "ALARME",
      "BATERIA AHC %",
      "RETIFICADOR TENSAO",
      "RETIFICADOR CORRENTE",
      "CONSUMIDOR TENSAO",
      "CONSUMIDOR CORRENTE",
      "RETIFICADOR AC",
      "RETIFICADOR AC CORRENTE",
      "NOME/HORA",
      "STATUS",
    ];

    const rows = [...historyItems].reverse().map((item, idx) => [
      idx + 1,
      item.equipamento,
      item.data,
      item.turno,
      item.alarme,
      item.bateriaAhc,
      item.retTensao,
      item.retCorrente,
      item.consTensao,
      item.consCorrente,
      item.acTensao,
      item.acCorrente,
      item.nomeHora,
      item.synced ? "Enviado" : "Pendente",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";"))
        .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `checklist-retificador-${getTodayIso()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ==================== SETTINGS & EQUIPMENTS ====================
  function openSettings() {
    els.inputSheetsUrl.value = sheetsUrl;
    els.urlTestFeedback.textContent = "";
    els.urlTestFeedback.className = "status-feedback";
    renderSettingsEquipments();
    els.settingsModal.hidden = false;
  }

  function closeSettings() {
    els.settingsModal.hidden = true;
  }

  function saveSheetsUrl() {
    const val = els.inputSheetsUrl.value.trim();
    if (val) {
      localStorage.setItem(STORAGE_KEYS.URL, val);
      sheetsUrl = val;
    } else {
      localStorage.removeItem(STORAGE_KEYS.URL);
      sheetsUrl = defaultSheetsUrl;
    }
    updateConnectionUi();
    els.urlTestFeedback.textContent = sheetsUrl
      ? "URL salva com sucesso!"
      : "URL removida. Os registros serão salvos apenas localmente.";
    els.urlTestFeedback.className = "status-feedback ok";
    showToast("Configuração salva.", "success");
  }

  async function testSheetsConnection() {
    const url = els.inputSheetsUrl.value.trim();
    if (!url) {
      els.urlTestFeedback.textContent = "Cole a URL do Google Apps Script primeiro.";
      els.urlTestFeedback.className = "status-feedback err";
      return;
    }
    els.urlTestFeedback.textContent = "Testando conexão...";
    els.urlTestFeedback.className = "status-feedback";
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data && data.status === "ok") {
        els.urlTestFeedback.textContent = "✓ Conexão bem-sucedida com o Google Sheets!";
        els.urlTestFeedback.className = "status-feedback ok";
      } else {
        throw new Error("Resposta inesperada");
      }
    } catch {
      els.urlTestFeedback.textContent =
        "✗ Não foi possível conectar. Verifique se implantou como App da Web com acesso 'Qualquer pessoa'.";
      els.urlTestFeedback.className = "status-feedback err";
    }
  }

  async function copyGasScript() {
    try {
      await navigator.clipboard.writeText(GAS_SCRIPT_SNIPPET);
      showToast("Código do Apps Script copiado!", "success");
    } catch {
      showToast("Não foi possível copiar automaticamente. Abra o arquivo google-apps-script/Code.gs.", "error");
    }
  }

  function updateConnectionUi() {
    if (sheetsUrl) {
      els.connectionStatusText.textContent = "Conectado ao Google Sheets";
      els.connectionStatusText.classList.add("connected");
      els.setupBanner.hidden = true;
    } else {
      els.connectionStatusText.textContent = "Google Sheets não configurado";
      els.connectionStatusText.classList.remove("connected");
      els.setupBanner.hidden = false;
    }
  }

  function syncEquipmentUi() {
    if (!equipments.includes(activeEquipment)) {
      activeEquipment = equipments[0] || "CGT -1";
    }
    formState.equipamento = activeEquipment;
    els.headerEquipmentBadge.textContent = activeEquipment;

    els.inputEquipment.innerHTML = equipments
      .map((eq) => `<option value="${escapeHtml(eq)}" ${eq === activeEquipment ? "selected" : ""}>${escapeHtml(eq)}</option>`)
      .join("");

    // Só exibe seletor no passo 1 se houver mais de 1 equipamento cadastrado
    els.equipmentSelectorGroup.hidden = equipments.length <= 1;
  }

  function renderSettingsEquipments() {
    els.settingsEquipmentList.innerHTML = "";
    equipments.forEach((eq) => {
      const chip = document.createElement("span");
      chip.className = `equipment-chip ${eq === activeEquipment ? "active" : ""}`;
      chip.innerHTML = `
        <span style="cursor:pointer">${escapeHtml(eq)}</span>
        ${equipments.length > 1 ? `<button type="button" title="Remover">✕</button>` : ""}
      `;

      chip.querySelector("span").addEventListener("click", () => {
        activeEquipment = eq;
        localStorage.setItem(STORAGE_KEYS.ACTIVE_EQUIPMENT, activeEquipment);
        syncEquipmentUi();
        renderSettingsEquipments();
      });

      const delBtn = chip.querySelector("button");
      if (delBtn) {
        delBtn.addEventListener("click", () => {
          equipments = equipments.filter((item) => item !== eq);
          localStorage.setItem(STORAGE_KEYS.EQUIPMENTS, JSON.stringify(equipments));
          syncEquipmentUi();
          renderSettingsEquipments();
        });
      }

      els.settingsEquipmentList.appendChild(chip);
    });
  }

  function addEquipment() {
    const val = els.inputNewEquipment.value.trim();
    if (!val) return;
    if (equipments.includes(val)) {
      showToast("Este equipamento já está cadastrado.", "error");
      return;
    }
    equipments.push(val);
    localStorage.setItem(STORAGE_KEYS.EQUIPMENTS, JSON.stringify(equipments));
    els.inputNewEquipment.value = "";
    syncEquipmentUi();
    renderSettingsEquipments();
    showToast(`Equipamento "${val}" adicionado!`, "success");
  }

  // ==================== UTILS ====================
  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  init();
})();
