(() => {
  const STORAGE_KEYS = {
    URL: "checklist_retificador_sheets_url",
    HISTORY: "checklist_retificador_history",
    ACTIVE_EQUIPMENT: "checklist_retificador_active_equipment",
    LAST_OPERATOR: "checklist_retificador_last_operator",
    THEME: "checklist_retificador_theme",
  };

  // ==================== PERFIS DOS 4 RETIFICADORES ====================
  const RECTIFIER_PROFILES = {
    "CGT -1": {
      id: "CGT -1",
      name: "CGT -1",
      subtitle: "Retificador Padrão — Bateria AHC %",
      schemaType: "standard_ahc",
      steps: [
        { id: "identificacao", short: "Início", tag: "Baterias", title: "Retificador, Data e Turno", desc: "Selecione o retificador, confirme a data e escolha o turno." },
        {
          id: "status_ahc",
          short: "Alarme",
          tag: "Retificador",
          title: "Alarme e Bateria (AHC %)",
          desc: "Verifique se há alarme ativo e informe o percentual AHC da bateria.",
          fields: [
            { key: "alarme", label: "Alarme Ativo?", type: "alarm" },
            { key: "bateriaAhc", label: "Bateria — AHC %", type: "number", unit: "%", placeholder: "Ex: 100", batteryMeter: true },
          ],
        },
        {
          id: "retificador",
          short: "Retif.",
          tag: "Retificador",
          title: "Leitura do Retificador",
          desc: "Informe a tensão e a corrente do bloco Retificador.",
          fields: [
            { key: "retTensao", label: "Retificador — Tensão", type: "number", unit: "V", placeholder: "Ex: 135.2" },
            { key: "retCorrente", label: "Retificador — Corrente", type: "number", unit: "A", placeholder: "Ex: 12.5" },
          ],
        },
        {
          id: "consumidor",
          short: "Cons.",
          tag: "Consumidor",
          title: "Leitura do Consumidor",
          desc: "Informe a tensão e a corrente fornecidas ao consumidor.",
          fields: [
            { key: "consTensao", label: "Consumidor — Tensão", type: "number", unit: "V", placeholder: "Ex: 125.0" },
            { key: "consCorrente", label: "Consumidor — Corrente", type: "number", unit: "A", placeholder: "Ex: 10.8" },
          ],
        },
        {
          id: "retificador_ac",
          short: "AC",
          tag: "Retificador AC",
          title: "Entrada AC do Retificador",
          desc: "Informe a tensão AC e a corrente AC do retificador.",
          fields: [
            { key: "acTensao", label: "AC (Tensão)", type: "number", unit: "V AC", placeholder: "Ex: 380" },
            { key: "acCorrente", label: "Corrente", type: "number", unit: "A", placeholder: "Ex: 4.2" },
          ],
        },
        { id: "revisao", short: "Enviar", tag: "Conclusão", title: "Responsável e Revisão", desc: "Confirme seu nome, a hora e revise os dados antes de enviar." },
      ],
      tableHeaders: {
        groups: [
          { label: "BATERIAS", span: 2, cls: "th-group-baterias" },
          { label: "RETIFICADOR", span: 9, cls: "th-group-retificador" },
        ],
        cols: ["DATA", "TURNO", "ALARME", "AHC %", "RET. TENSÃO", "RET. CORR.", "CONS. TENSÃO", "CONS. CORR.", "RET. AC", "AC CORR.", "NOME/HORA"],
      },
      rowMapper: (r) => [r.data, r.turno, r.alarme, `${r.bateriaAhc}%`, r.retTensao, r.retCorrente, r.consTensao, r.consCorrente, r.acTensao, r.acCorrente, r.nomeHora],
      csvHeaders: ["#", "EQUIPAMENTO", "DATA", "TURNO", "ALARME", "BATERIA AHC %", "RETIFICADOR TENSAO", "RETIFICADOR CORRENTE", "CONSUMIDOR TENSAO", "CONSUMIDOR CORRENTE", "RETIFICADOR AC", "RETIFICADOR AC CORRENTE", "NOME/HORA", "STATUS"],
    },

    "SE 138 KV": {
      id: "SE 138 KV",
      name: "SE 138 KV",
      subtitle: "Retificador Padrão — Bateria AHC %",
      schemaType: "standard_ahc",
      // Mesmo layout de passos e tabela do CGT -1
      cloneFrom: "CGT -1",
    },

    "CGT -2": {
      id: "CGT -2",
      name: "CGT -2",
      subtitle: "Bateria (1), Cons. (2), Retif. (3) e Rede CA (R/S/T)",
      schemaType: "cgt2",
      steps: [
        { id: "identificacao", short: "Início", tag: "Baterias", title: "Retificador, Data e Turno", desc: "Selecione o retificador, confirme a data e escolha o turno." },
        {
          id: "alarme_bateria",
          short: "Bat (1)",
          tag: "Alarme & Bateria (1)",
          title: "Alarme e Bateria (1)",
          desc: "Verifique o alarme e informe tensão e corrente da Bateria (1).",
          fields: [
            { key: "alarme", label: "Alarme Ativo?", type: "alarm" },
            { key: "batTensao", label: "Bateria (1) — Tensão", type: "number", unit: "V", placeholder: "Ex: 135.0" },
            { key: "batCorrente", label: "Bateria (1) — Corrente", type: "number", unit: "A", placeholder: "Ex: 2.5" },
          ],
        },
        {
          id: "consumidor2",
          short: "Cons (2)",
          tag: "Consumidor (2)",
          title: "Consumidor (2)",
          desc: "Informe a tensão e a corrente do Consumidor (2).",
          fields: [
            { key: "consTensao", label: "Consumidor (2) — Tensão", type: "number", unit: "V", placeholder: "Ex: 125.0" },
            { key: "consCorrente", label: "Consumidor (2) — Corrente", type: "number", unit: "A", placeholder: "Ex: 11.2" },
          ],
        },
        {
          id: "retificador3",
          short: "Ret (3)",
          tag: "Retificador (3)",
          title: "Retificador (3)",
          desc: "Informe a tensão e a corrente do Retificador (3).",
          fields: [
            { key: "retTensao", label: "Retificador (3) — Tensão", type: "number", unit: "V", placeholder: "Ex: 135.4" },
            { key: "retCorrente", label: "Retificador (3) — Corrente", type: "number", unit: "A", placeholder: "Ex: 13.7" },
          ],
        },
        {
          id: "rede_ca6",
          short: "Rede CA",
          tag: "Rede CA (6)",
          title: "Rede CA (6) — Fases R, S e T",
          desc: "Informe as medições das fases R, S e T da Rede CA (6).",
          fields: [
            {
              type: "triple",
              label: "Rede CA (6)",
              items: [
                { key: "redeR", label: "Fase R", unit: "V", placeholder: "R" },
                { key: "redeS", label: "Fase S", unit: "V", placeholder: "S" },
                { key: "redeT", label: "Fase T", unit: "V", placeholder: "T" },
              ],
            },
          ],
        },
        { id: "revisao", short: "Enviar", tag: "Conclusão", title: "Responsável e Revisão", desc: "Confirme seu nome, a hora e revise os dados antes de enviar." },
      ],
      tableHeaders: {
        groups: [
          { label: "BATERIAS", span: 2, cls: "th-group-baterias" },
          { label: "RETIFICADOR", span: 11, cls: "th-group-retificador" },
        ],
        cols: ["DATA", "TURNO", "ALARME", "BAT (1) V", "BAT (1) A", "CONS (2) V", "CONS (2) A", "RET (3) V", "RET (3) A", "REDE R", "REDE S", "REDE T", "NOME/HORA"],
      },
      rowMapper: (r) => [r.data, r.turno, r.alarme, r.batTensao, r.batCorrente, r.consTensao, r.consCorrente, r.retTensao, r.retCorrente, r.redeR, r.redeS, r.redeT, r.nomeHora],
      csvHeaders: ["#", "EQUIPAMENTO", "DATA", "TURNO", "ALARME", "BATERIA (1) TENSAO", "BATERIA (1) CORRENTE", "CONSUMIDOR (2) TENSAO", "CONSUMIDOR (2) CORRENTE", "RETIFICADOR (3) TENSAO", "RETIFICADOR (3) CORRENTE", "REDE CA R", "REDE CA S", "REDE CA T", "NOME/HORA", "STATUS"],
    },

    "SE 138": {
      id: "SE 138",
      name: "SE 138",
      subtitle: "CTRL TECH 125 VCC/50A — CCKRS 125-50-DA1M",
      schemaType: "se138_ctrl",
      steps: [
        { id: "identificacao", short: "Início", tag: "SE 138 — CTRL TECH", title: "Retificador, Data e Turno", desc: "Selecione o retificador, confirme a data e escolha o turno." },
        {
          id: "alarme_cor_ac",
          short: "Alarme/AC",
          tag: "CCKRS 125-50-DA1M",
          title: "Alarme e Corrente (AC)",
          desc: "Informe se há alarme e as 3 leituras de Corrente (AC).",
          fields: [
            { key: "alarme", label: "Alarme (SIM/NÃO)", type: "alarm" },
            {
              type: "triple",
              label: "Corrente (AC) — 3 Fases",
              items: [
                { key: "corAcR", label: "Fase R", unit: "A", placeholder: "R" },
                { key: "corAcS", label: "Fase S", unit: "A", placeholder: "S" },
                { key: "corAcT", label: "Fase T", unit: "A", placeholder: "T" },
              ],
            },
          ],
        },
        {
          id: "correntes",
          short: "Correntes",
          tag: "CCKRS 125-50-DA1M",
          title: "Consumidor e Correntes CC",
          desc: "Informe CONS, COR BAT, COR CONS e COR TOTAL.",
          fields: [
            { key: "cons", label: "CONS", type: "number", unit: "V", placeholder: "Ex: 125.0" },
            { key: "corBat", label: "COR BAT", type: "number", unit: "A", placeholder: "Ex: 1.5" },
            { key: "corCons", label: "COR CONS", type: "number", unit: "A", placeholder: "Ex: 12.0" },
            { key: "corTotal", label: "COR TOTAL", type: "number", unit: "A", placeholder: "Ex: 13.5" },
          ],
        },
        {
          id: "temp_rede",
          short: "Temp/Rede",
          tag: "CCKRS 125-50-DA1M",
          title: "Temp. Carga e Rede (FF)",
          desc: "Informe TEMP CARGA e as 3 medições de REDE (FF).",
          fields: [
            { key: "tempCarga", label: "TEMP CARGA", type: "number", unit: "°C", placeholder: "Ex: 28" },
            {
              type: "triple",
              label: "Rede (FF) — Tensão entre Fases",
              items: [
                { key: "redeFf1", label: "RS", unit: "V", placeholder: "RS" },
                { key: "redeFf2", label: "ST", unit: "V", placeholder: "ST" },
                { key: "redeFf3", label: "TR", unit: "V", placeholder: "TR" },
              ],
            },
          ],
        },
        { id: "revisao", short: "Enviar", tag: "Conclusão", title: "Responsável e Revisão", desc: "Confirme seu nome, a hora e revise os dados antes de enviar." },
      ],
      tableHeaders: {
        groups: [
          { label: "RETIFICADOR 125 VCC/50A (CTRL TECH) — CCKRS 125-50-DA1M", span: 15, cls: "th-group-retificador" },
        ],
        cols: ["DATA", "TURNO", "SIM/NÃO", "AC R", "AC S", "AC T", "CONS", "COR BAT", "COR CONS", "COR TOTAL", "TEMP CARGA", "FF RS", "FF ST", "FF TR", "NOME/HORA"],
      },
      rowMapper: (r) => [r.data, r.turno, r.alarme, r.corAcR, r.corAcS, r.corAcT, r.cons, r.corBat, r.corCons, r.corTotal, r.tempCarga, r.redeFf1, r.redeFf2, r.redeFf3, r.nomeHora],
      csvHeaders: ["#", "EQUIPAMENTO", "DATA", "TURNO", "SIM/NAO", "CORRENTE AC R", "CORRENTE AC S", "CORRENTE AC T", "CONS", "COR BAT", "COR CONS", "COR TOTAL", "TEMP CARGA", "REDE FF RS", "REDE FF ST", "REDE FF TR", "NOME/HORA", "STATUS"],
    },
  };

  // Resolve cloneFrom (SE 138 KV herda de CGT -1)
  Object.values(RECTIFIER_PROFILES).forEach((p) => {
    if (p.cloneFrom && RECTIFIER_PROFILES[p.cloneFrom]) {
      const base = RECTIFIER_PROFILES[p.cloneFrom];
      p.steps = base.steps;
      p.tableHeaders = base.tableHeaders;
      p.rowMapper = base.rowMapper;
      p.csvHeaders = base.csvHeaders;
    }
  });

  const PROFILE_IDS = Object.keys(RECTIFIER_PROFILES);

  const GAS_SCRIPT_SNIPPET = `/**
 * Cole o arquivo google-apps-script/Code.gs completo em Extensões > Apps Script
 * na sua planilha do Google Sheets e implante como "App da Web" (Acesso: Qualquer pessoa).
 */
function doGet(){return ContentService.createTextOutput(JSON.stringify({status:"ok",message:"Checklist Retificador Zilor API ativa"})).setMimeType(ContentService.MimeType.JSON);}
function doPost(e){try{var p=JSON.parse(e.postData.contents),ss=SpreadsheetApp.getActiveSpreadsheet(),sn=(p.equipamento||"CGT -1").toString().trim(),st=(p.schemaType||inferSchemaType_(sn)).toString(),sh=ss.getSheetByName(sn),hr=st==="se138_ctrl"?3:4;if(!sh){sh=ss.insertSheet(sn);setupHeaderBySchema_(sh,sn,st);}else if(sh.getLastRow()===0){setupHeaderBySchema_(sh,sn,st);}var idx=Math.max(1,sh.getLastRow()-(hr-1)),nh=p.nomeHora||((p.nome||"")+" - "+(p.hora||"")),rv=buildRowValues_(idx,p,nh,st);sh.appendRow(rv);var lr=sh.getLastRow();sh.getRange(lr,1,1,rv.length).setHorizontalAlignment("center").setVerticalAlignment("middle").setBorder(true,true,true,true,true,true,"#000000",SpreadsheetApp.BorderStyle.SOLID);return ContentService.createTextOutput(JSON.stringify({status:"ok",sheet:sn,row:lr,index:idx})).setMimeType(ContentService.MimeType.JSON);}catch(err){return ContentService.createTextOutput(JSON.stringify({status:"error",message:err.toString()})).setMimeType(ContentService.MimeType.JSON);}}
function inferSchemaType_(n){var u=n.toUpperCase();if(u==="CGT -2"||u==="CGT-2")return"cgt2";if(u==="SE 138")return"se138_ctrl";return"standard_ahc";}
function v_(x){return x!==undefined&&x!==null?x:"";}
function buildRowValues_(i,p,nh,st){if(st==="cgt2")return[i,p.data||"",p.turno||"",p.alarme||"",v_(p.batTensao),v_(p.batCorrente),v_(p.consTensao),v_(p.consCorrente),v_(p.retTensao),v_(p.retCorrente),v_(p.redeR),v_(p.redeS),v_(p.redeT),nh];if(st==="se138_ctrl")return[i,p.data||"",p.turno||"",p.alarme||"",v_(p.corAcR),v_(p.corAcS),v_(p.corAcT),v_(p.cons),v_(p.corBat),v_(p.corCons),v_(p.corTotal),v_(p.tempCarga),v_(p.redeFf1),v_(p.redeFf2),v_(p.redeFf3),nh];return[i,p.data||"",p.turno||"",p.alarme||"",v_(p.bateriaAhc),v_(p.retTensao),v_(p.retCorrente),v_(p.consTensao),v_(p.consCorrente),v_(p.acTensao),v_(p.acCorrente),nh];}
function setupHeaderBySchema_(sh,en,st){if(st==="cgt2"){sh.getRange("A1:M1").merge().setValue("Checklist Baterias / Retificador").setBackground("#0f4c29").setFontColor("#ffffff").setFontSize(14).setFontWeight("bold").setVerticalAlignment("middle");sh.getRange("N1").setValue(en).setBackground("#ffffff").setFontColor("#0f4c29").setFontWeight("bold").setHorizontalAlignment("center").setVerticalAlignment("middle");sh.setRowHeight(1,36);sh.getRange("A2:C3").merge().setValue("BATERIAS");sh.getRange("D2:N2").merge().setValue("RETIFICADOR");sh.getRange("D3").setValue("ALARME");sh.getRange("E3:F3").merge().setValue("BATERIA (1)");sh.getRange("G3:H3").merge().setValue("CONSUMIDOR (2)");sh.getRange("I3:J3").merge().setValue("RETIFICADOR (3)");sh.getRange("K3:M3").merge().setValue("REDE CA (6)");sh.getRange("N3:N4").merge().setValue("NOME/HORA");sh.getRange(4,1,1,13).setValues([["#","DATA","TURNO","SIM/NÃO","TENSÃO","CORRENTE","TENSÃO","CORRENTE","TENSÃO","CORRENTE","R","S","T"]]);sh.getRange("A2:N4").setHorizontalAlignment("center").setVerticalAlignment("middle").setFontWeight("bold").setBackground("#eef4f0").setBorder(true,true,true,true,true,true,"#000000",SpreadsheetApp.BorderStyle.SOLID);sh.setFrozenRows(4);}else if(st==="se138_ctrl"){sh.getRange("A1:O1").merge().setValue("Checklist Baterias / Retificador").setBackground("#0f4c29").setFontColor("#ffffff").setFontSize(14).setFontWeight("bold").setVerticalAlignment("middle");sh.getRange("P1").setValue(en).setBackground("#ffffff").setFontColor("#0f4c29").setFontWeight("bold").setHorizontalAlignment("center").setVerticalAlignment("middle");sh.setRowHeight(1,36);sh.getRange("A2:P2").merge().setValue("RETIFICADOR 125 VCC/50A (CTRL TECH) MODELO - CCKRS 125-50-DA1M");sh.getRange("A3").setValue("#");sh.getRange("B3").setValue("DATA");sh.getRange("C3").setValue("TURNO");sh.getRange("D3").setValue("SIM/NÃO");sh.getRange("E3:G3").merge().setValue("CORRENTE (AC)");sh.getRange("H3").setValue("CONS");sh.getRange("I3").setValue("COR BAT");sh.getRange("J3").setValue("COR CONS");sh.getRange("K3").setValue("COR TOTAL");sh.getRange("L3").setValue("TEMP CARGA");sh.getRange("M3:O3").merge().setValue("REDE (FF)");sh.getRange("P3").setValue("NOME /HORA");sh.getRange("A2:P3").setHorizontalAlignment("center").setVerticalAlignment("middle").setFontWeight("bold").setBackground("#eef4f0").setBorder(true,true,true,true,true,true,"#000000",SpreadsheetApp.BorderStyle.SOLID);sh.setFrozenRows(3);}else{sh.getRange("A1:K1").merge().setValue("Checklist Baterias / Retificador").setBackground("#0f4c29").setFontColor("#ffffff").setFontSize(14).setFontWeight("bold").setVerticalAlignment("middle");sh.getRange("L1").setValue(en).setBackground("#ffffff").setFontColor("#0f4c29").setFontWeight("bold").setHorizontalAlignment("center").setVerticalAlignment("middle");sh.setRowHeight(1,36);sh.getRange("A2:C3").merge().setValue("BATERIAS");sh.getRange("D2:L2").merge().setValue("RETIFICADOR");sh.getRange("D3").setValue("ALARME");sh.getRange("E3").setValue("BATERIA");sh.getRange("F3:G3").merge().setValue("RETIFICADOR");sh.getRange("H3:I3").merge().setValue("CONSUMIDOR");sh.getRange("J3:K3").merge().setValue("RETIFICADOR");sh.getRange("L3:L4").merge().setValue("NOME/HORA");sh.getRange(4,1,1,11).setValues([["#","DATA","TURNO","SIM/NÃO","AHC %","TENSÃO","CORRENTE","TENSÃO","CORRENTE","AC","CORRENTE"]]);sh.getRange("A2:L4").setHorizontalAlignment("center").setVerticalAlignment("middle").setFontWeight("bold").setBackground("#eef4f0").setBorder(true,true,true,true,true,true,"#000000",SpreadsheetApp.BorderStyle.SOLID);sh.setFrozenRows(4);}}`;

  // ==================== STATE ====================
  const appConfig = window.APP_CONFIG || {};
  const defaultSheetsUrl = (appConfig.SHEETS_URL || "").trim();
  const defaultEquipment = RECTIFIER_PROFILES[appConfig.DEFAULT_EQUIPMENT] ? appConfig.DEFAULT_EQUIPMENT : "CGT -1";

  let activeEquipment = localStorage.getItem(STORAGE_KEYS.ACTIVE_EQUIPMENT) || defaultEquipment;
  if (!RECTIFIER_PROFILES[activeEquipment]) activeEquipment = defaultEquipment;

  let historyFilter = activeEquipment;
  let currentStep = 0;
  let sheetsUrl = (localStorage.getItem(STORAGE_KEYS.URL) || "").trim() || defaultSheetsUrl;
  let historyItems = loadJson(STORAGE_KEYS.HISTORY, []);
  let currentTheme =
    localStorage.getItem(STORAGE_KEYS.THEME) ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  let deferredInstallPrompt = null;

  let formState = createFreshFormState(activeEquipment);

  function createFreshFormState(equipId) {
    return {
      equipamento: equipId,
      data: getTodayIso(),
      turno: "",
      alarme: "",
      nome: localStorage.getItem(STORAGE_KEYS.LAST_OPERATOR) || "",
      hora: getCurrentTime(),
    };
  }

  function getActiveProfile() {
    return RECTIFIER_PROFILES[activeEquipment];
  }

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
    stepContainer: document.getElementById("wizard-step-container"),
    stepCounter: document.getElementById("step-counter"),
    stepSectionLabel: document.getElementById("step-section-label"),
    progressFill: document.getElementById("progress-fill"),
    stepDots: document.getElementById("step-dots"),
    btnPrev: document.getElementById("btn-prev"),
    btnNext: document.getElementById("btn-next"),
    btnSubmit: document.getElementById("btn-submit"),

    // History
    historyFilterBar: document.getElementById("history-filter-bar"),
    historyThead: document.getElementById("history-thead"),
    historyTbody: document.getElementById("history-tbody"),
    historyEmpty: document.getElementById("history-empty"),
    historyTableContainer: document.getElementById("history-table-container"),
    btnSyncPending: document.getElementById("btn-sync-pending"),
    btnExportCsv: document.getElementById("btn-export-csv"),
    btnClearHistory: document.getElementById("btn-clear-history"),
    btnGoNew: document.getElementById("btn-go-new"),

    // PWA & Settings
    btnInstallApp: document.getElementById("btn-install-app"),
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
    toastContainer: document.getElementById("toast-container"),
  };

  // ==================== INIT ====================
  function init() {
    applyTheme(currentTheme);
    updateEquipmentBadge();
    updateConnectionUi();
    bindGlobalEvents();
    renderStepDots();
    goToStep(0);
    renderHistory();
    initPwa();
  }

  function initPwa() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      els.btnInstallApp.hidden = false;
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      els.btnInstallApp.hidden = true;
      showToast("Aplicativo instalado com sucesso!", "success");
    });

    els.btnInstallApp.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      els.btnInstallApp.hidden = true;
    });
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

  function updateEquipmentBadge() {
    els.headerEquipmentBadge.textContent = activeEquipment;
  }

  function selectEquipment(equipId) {
    if (!RECTIFIER_PROFILES[equipId] || equipId === activeEquipment) return;
    activeEquipment = equipId;
    historyFilter = equipId;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_EQUIPMENT, activeEquipment);

    // Preserva data, turno, nome e hora ao trocar de retificador
    const prev = formState;
    formState = {
      ...createFreshFormState(activeEquipment),
      data: prev.data || getTodayIso(),
      turno: prev.turno || "",
      nome: prev.nome || localStorage.getItem(STORAGE_KEYS.LAST_OPERATOR) || "",
      hora: prev.hora || getCurrentTime(),
    };

    updateEquipmentBadge();
    renderStepDots();
    goToStep(0);
  }

  // ==================== GLOBAL EVENTS ====================
  function bindGlobalEvents() {
    els.navTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    els.btnGoNew.addEventListener("click", () => switchView("wizard"));

    els.btnPrev.addEventListener("click", () => {
      if (currentStep > 0) goToStep(currentStep - 1);
    });

    els.btnNext.addEventListener("click", () => {
      if (validateStep(currentStep)) goToStep(currentStep + 1);
    });

    els.form.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") {
        e.preventDefault();
        const total = getActiveProfile().steps.length;
        if (currentStep < total - 1) {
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

    // History
    els.btnSyncPending.addEventListener("click", syncPendingRecords);
    els.btnExportCsv.addEventListener("click", exportCsv);
    els.btnClearHistory.addEventListener("click", () => {
      const filtered = historyItems.filter((i) => i.equipamento === historyFilter);
      if (!filtered.length) return;
      if (confirm(`Deseja apagar o histórico local de ${historyFilter}? (Os dados já enviados ao Google Sheets não serão afetados.)`)) {
        historyItems = historyItems.filter((i) => i.equipamento !== historyFilter);
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(historyItems));
        renderHistory();
        showToast(`Histórico local de ${historyFilter} limpo.`, "success");
      }
    });

    // Theme
    els.btnToggleTheme.addEventListener("click", () => {
      applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
    els.themeOptionBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.dataset.themeChoice));
    });

    // Settings
    els.btnOpenSettings.addEventListener("click", openSettings);
    els.btnBannerSettings.addEventListener("click", openSettings);
    els.btnCloseSettings.addEventListener("click", closeSettings);
    els.settingsModal.addEventListener("click", (e) => {
      if (e.target === els.settingsModal) closeSettings();
    });
    els.btnSaveUrl.addEventListener("click", saveSheetsUrl);
    els.btnTestUrl.addEventListener("click", testSheetsConnection);
    els.btnCopyGas.addEventListener("click", copyGasScript);
  }

  function switchView(viewName) {
    els.navTabs.forEach((t) => t.classList.toggle("active", t.dataset.view === viewName));
    Object.entries(els.views).forEach(([key, sec]) => sec.classList.toggle("active", key === viewName));
    if (viewName === "history") renderHistory();
  }

  // ==================== DYNAMIC WIZARD RENDER ====================
  function renderStepDots() {
    const profile = getActiveProfile();
    els.stepDots.innerHTML = "";
    profile.steps.forEach((step, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "step-dot";
      btn.innerHTML = `<span class="step-dot-num">${idx + 1}</span><span class="step-dot-label">${escapeHtml(step.short)}</span>`;
      btn.addEventListener("click", () => {
        if (idx <= currentStep || validateUpTo(idx - 1)) goToStep(idx);
      });
      els.stepDots.appendChild(btn);
    });
  }

  function goToStep(stepIdx) {
    const profile = getActiveProfile();
    const total = profile.steps.length;
    currentStep = Math.max(0, Math.min(stepIdx, total - 1));
    const step = profile.steps[currentStep];

    els.stepCounter.textContent = `Passo ${currentStep + 1} de ${total}`;
    els.stepSectionLabel.textContent = step.tag;
    els.progressFill.style.width = `${((currentStep + 1) / total) * 100}%`;

    els.stepDots.querySelectorAll(".step-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentStep);
      dot.classList.toggle("completed", idx < currentStep);
    });

    els.btnPrev.disabled = currentStep === 0;
    const isLast = currentStep === total - 1;
    els.btnNext.hidden = isLast;
    els.btnSubmit.hidden = !isLast;

    renderCurrentStepHtml(step);

    const firstInput = els.stepContainer.querySelector('input[type="number"], input[type="text"]');
    if (firstInput && window.innerWidth > 640) {
      setTimeout(() => firstInput.focus(), 50);
    }
  }

  function renderCurrentStepHtml(step) {
    let bodyHtml = "";

    if (step.id === "identificacao") {
      const cards = PROFILE_IDS.map((id) => {
        const p = RECTIFIER_PROFILES[id];
        return `
          <button type="button" class="rectifier-card ${id === activeEquipment ? "selected" : ""}" data-select-rectifier="${escapeHtml(id)}">
            <span class="rectifier-card-name">${escapeHtml(p.name)}</span>
            <span class="rectifier-card-desc">${escapeHtml(p.subtitle)}</span>
          </button>
        `;
      }).join("");

      bodyHtml = `
        <div class="field-group">
          <label>Retificador</label>
          <div class="rectifier-grid">${cards}</div>
        </div>
        <div class="field-group">
          <label for="input-data">Data</label>
          <input type="date" id="input-data" class="form-input form-input-lg" value="${escapeHtml(formState.data)}" required />
        </div>
        <div class="field-group">
          <label>Turno</label>
          <div class="segmented-grid cols-3" role="radiogroup" aria-label="Turno">
            ${["A", "B", "C"]
              .map(
                (t) => `
              <button type="button" class="choice-card ${formState.turno === t ? "selected" : ""}" data-choice-field="turno" data-choice-value="${t}">
                <span class="choice-letter">${t}</span>
                <span class="choice-sub">Turno ${t}</span>
              </button>
            `
              )
              .join("")}
          </div>
          <p class="field-error" id="error-turno"></p>
        </div>
      `;
    } else if (step.id === "revisao") {
      if (!formState.hora) formState.hora = getCurrentTime();
      bodyHtml = `
        <div class="two-col-fields">
          <div class="field-group">
            <label for="input-nome">Nome do Operador</label>
            <input type="text" id="input-nome" class="form-input" placeholder="Seu nome" autocomplete="name" value="${escapeHtml(formState.nome)}" required />
            <p class="field-error" id="error-nome"></p>
          </div>
          <div class="field-group">
            <label for="input-hora">Hora</label>
            <input type="time" id="input-hora" class="form-input" value="${escapeHtml(formState.hora)}" required />
            <p class="field-error" id="error-hora"></p>
          </div>
        </div>
        <div class="review-box">
          <div class="review-box-header">
            <span>Resumo — ${escapeHtml(activeEquipment)}</span>
            <span class="review-hint">Toque em um item para editar</span>
          </div>
          <div class="review-grid" id="review-grid">${buildReviewItemsHtml()}</div>
        </div>
      `;
    } else {
      bodyHtml = (step.fields || []).map((f) => renderFieldHtml(f)).join("");
    }

    els.stepContainer.innerHTML = `
      <div class="wizard-step active">
        <div class="step-header">
          <span class="step-tag">${escapeHtml(step.tag)}</span>
          <h2>${escapeHtml(step.title)}</h2>
          <p>${escapeHtml(step.desc)}</p>
        </div>
        ${bodyHtml}
      </div>
    `;

    bindStepInputs();
  }

  function renderFieldHtml(f) {
    if (f.type === "alarm") {
      return `
        <div class="field-group">
          <label>${escapeHtml(f.label)}</label>
          <div class="segmented-grid cols-2" role="radiogroup" aria-label="${escapeHtml(f.label)}">
            <button type="button" class="choice-card choice-ok ${formState[f.key] === "NÃO" ? "selected" : ""}" data-choice-field="${f.key}" data-choice-value="NÃO">
              <span class="choice-icon" aria-hidden="true">✓</span>
              <span class="choice-title">NÃO</span>
              <span class="choice-sub">Sem alarme</span>
            </button>
            <button type="button" class="choice-card choice-alert ${formState[f.key] === "SIM" ? "selected" : ""}" data-choice-field="${f.key}" data-choice-value="SIM">
              <span class="choice-icon" aria-hidden="true">!</span>
              <span class="choice-title">SIM</span>
              <span class="choice-sub">Alarme ativo</span>
            </button>
          </div>
          <p class="field-error" id="error-${f.key}"></p>
        </div>
      `;
    }

    if (f.type === "triple") {
      return `
        <div class="field-group">
          <label>${escapeHtml(f.label)}</label>
          <div class="three-col-fields">
            ${f.items
              .map(
                (item) => `
              <div>
                <label for="input-${item.key}" style="font-size:0.78rem;color:var(--text-muted)">${escapeHtml(item.label)}</label>
                <div class="input-with-unit">
                  <input
                    type="number"
                    id="input-${item.key}"
                    data-state-key="${item.key}"
                    class="form-input"
                    inputmode="decimal"
                    step="0.01"
                    placeholder="${escapeHtml(item.placeholder || "")}"
                    value="${escapeHtml(formState[item.key] ?? "")}"
                    required
                  />
                  ${item.unit ? `<span class="unit-badge">${escapeHtml(item.unit)}</span>` : ""}
                </div>
                <p class="field-error" id="error-${item.key}"></p>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }

    // Numeric input
    const meterHtml = f.batteryMeter
      ? `<div class="battery-meter" aria-hidden="true"><div class="battery-meter-fill" id="battery-meter-fill" style="width: 0%"></div></div>`
      : "";

    return `
      <div class="field-group">
        <label for="input-${f.key}">${escapeHtml(f.label)}</label>
        <div class="input-with-unit">
          <input
            type="number"
            id="input-${f.key}"
            data-state-key="${f.key}"
            data-battery-meter="${f.batteryMeter ? "1" : ""}"
            class="form-input form-input-lg"
            inputmode="decimal"
            step="0.01"
            placeholder="${escapeHtml(f.placeholder || "")}"
            value="${escapeHtml(formState[f.key] ?? "")}"
            required
          />
          ${f.unit ? `<span class="unit-badge">${escapeHtml(f.unit)}</span>` : ""}
        </div>
        ${meterHtml}
        <p class="field-error" id="error-${f.key}"></p>
      </div>
    `;
  }

  function bindStepInputs() {
    // Rectifier selector cards
    els.stepContainer.querySelectorAll("[data-select-rectifier]").forEach((btn) => {
      btn.addEventListener("click", () => selectEquipment(btn.dataset.selectRectifier));
    });

    // Choice cards (Turno / Alarme)
    els.stepContainer.querySelectorAll("[data-choice-field]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const field = btn.dataset.choiceField;
        const val = btn.dataset.choiceValue;
        formState[field] = val;
        els.stepContainer.querySelectorAll(`[data-choice-field="${field}"]`).forEach((b) => {
          b.classList.toggle("selected", b === btn);
        });
        clearError(field);
      });
    });

    // Data, Nome, Hora
    const inputData = els.stepContainer.querySelector("#input-data");
    if (inputData) inputData.addEventListener("input", (e) => (formState.data = e.target.value));

    const inputNome = els.stepContainer.querySelector("#input-nome");
    if (inputNome) {
      inputNome.addEventListener("input", (e) => {
        formState.nome = e.target.value;
        clearError("nome");
      });
    }

    const inputHora = els.stepContainer.querySelector("#input-hora");
    if (inputHora) {
      inputHora.addEventListener("input", (e) => {
        formState.hora = e.target.value;
        clearError("hora");
      });
    }

    // Dynamic numeric inputs
    els.stepContainer.querySelectorAll("[data-state-key]").forEach((inp) => {
      const key = inp.dataset.stateKey;
      if (inp.dataset.batteryMeter === "1") updateBatteryMeter(inp.value);
      inp.addEventListener("input", (e) => {
        formState[key] = e.target.value;
        clearError(key);
        if (inp.dataset.batteryMeter === "1") updateBatteryMeter(e.target.value);
      });
    });

    // Review jump links
    els.stepContainer.querySelectorAll("[data-jump-step]").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(Number(btn.dataset.jumpStep)));
    });
  }

  function buildReviewItemsHtml() {
    const profile = getActiveProfile();
    const items = [
      { label: "Retificador", value: activeEquipment, step: 0 },
      { label: "Data / Turno", value: `${formatDateBr(formState.data)} — Turno ${formState.turno}`, step: 0 },
    ];

    profile.steps.forEach((step, idx) => {
      if (!step.fields) return;
      step.fields.forEach((f) => {
        if (f.type === "alarm") {
          items.push({
            label: f.label,
            value: formState[f.key] || "",
            step: idx,
            extraClass: formState[f.key] === "SIM" ? "alert-yes" : "alert-no",
          });
        } else if (f.type === "triple") {
          const joined = f.items.map((it) => `${it.label}: ${formState[it.key] ?? "-"}`).join(" | ");
          items.push({ label: f.label, value: joined, step: idx });
        } else {
          items.push({
            label: f.label,
            value: `${formState[f.key] ?? ""}${f.unit ? " " + f.unit : ""}`,
            step: idx,
          });
        }
      });
    });

    return items
      .map(
        (item) => `
      <button type="button" class="review-item" data-jump-step="${item.step}">
        <span class="review-item-label">${escapeHtml(item.label)}</span>
        <span class="review-item-value ${item.extraClass || ""}">${escapeHtml(item.value)}</span>
      </button>
    `
      )
      .join("");
  }

  // ==================== VALIDATION ====================
  function validateUpTo(targetStep) {
    for (let i = 0; i <= targetStep; i++) {
      if (!validateStep(i)) {
        goToStep(i);
        return false;
      }
    }
    return true;
  }

  function validateStep(stepIdx) {
    const step = getActiveProfile().steps[stepIdx];
    if (!step) return true;

    if (step.id === "identificacao") {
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

    if (step.id === "revisao") {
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

    let ok = true;
    (step.fields || []).forEach((f) => {
      if (f.type === "triple") {
        f.items.forEach((it) => {
          if (formState[it.key] === undefined || formState[it.key] === "") {
            setError(it.key, "Obrigatório");
            ok = false;
          }
        });
      } else if (formState[f.key] === undefined || formState[f.key] === "") {
        setError(f.key, `Preencha ${f.label}.`);
        ok = false;
      }
    });
    return ok;
  }

  function setError(field, message) {
    const el = document.getElementById(`error-${field}`);
    if (el) el.textContent = message;
  }

  function clearError(field) {
    const el = document.getElementById(`error-${field}`);
    if (el) el.textContent = "";
  }

  function updateBatteryMeter(val) {
    const fill = document.getElementById("battery-meter-fill");
    if (!fill) return;
    const num = parseFloat(val);
    if (isNaN(num)) {
      fill.style.width = "0%";
      return;
    }
    const clamped = Math.max(0, Math.min(100, num));
    fill.style.width = `${clamped}%`;
    fill.style.backgroundColor = clamped < 40 ? "#c9302c" : clamped < 75 ? "#d9820b" : "#6cb43b";
  }

  // ==================== SUBMIT & GOOGLE SHEETS ====================
  async function handleSubmit() {
    const profile = getActiveProfile();
    if (!validateUpTo(profile.steps.length - 1)) return;

    const record = {
      ...formState,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      equipamento: activeEquipment,
      schemaType: profile.schemaType,
      data: formatDateBr(formState.data),
      nome: formState.nome.trim(),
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
        showToast(`Checklist (${activeEquipment}) enviado para o Google Sheets!`, "success");
      } else {
        showToast("Sem conexão com o Sheets. Salvo no histórico como Pendente.", "error");
      }
    } else {
      showToast(`Salvo no histórico local (${activeEquipment})! Configure a URL do Sheets para sincronizar.`, "success");
    }

    historyItems.unshift(record);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(historyItems));
    historyFilter = activeEquipment;
    renderHistory();

    setSubmitting(false);
    formState = createFreshFormState(activeEquipment);
    goToStep(0);
  }

  async function sendToGoogleSheets(record) {
    if (!sheetsUrl) return false;
    try {
      const res = await fetch(sheetsUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(record),
      });
      if (!res.ok) return false;
      const data = await res.json().catch(() => ({ status: "ok" }));
      return data.status === "ok";
    } catch {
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
    for (const item of [...pending].reverse()) {
      const ok = await sendToGoogleSheets(item);
      if (ok) {
        item.synced = true;
        syncedCount++;
      }
    }

    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(historyItems));
    els.btnSyncPending.disabled = false;
    renderHistory();

    if (syncedCount > 0) {
      showToast(`${syncedCount} registro(s) sincronizado(s) com o Google Sheets!`, "success");
    } else {
      showToast("Não foi possível enviar os registros pendentes.", "error");
    }
  }

  function setSubmitting(isLoading) {
    els.btnSubmit.disabled = isLoading;
    els.btnPrev.disabled = isLoading;
    els.btnSubmit.querySelector(".btn-label").textContent = isLoading ? "Enviando..." : "Enviar para Google Sheets";
    els.btnSubmit.querySelector(".spinner").hidden = !isLoading;
  }

  // ==================== HISTORY & CSV ====================
  function renderHistory() {
    els.historyCountBadge.textContent = historyItems.length;
    const pendingCount = historyItems.filter((i) => !i.synced).length;
    els.btnSyncPending.hidden = pendingCount === 0;
    if (pendingCount > 0) {
      els.btnSyncPending.textContent = `↻ Reenviar Pendentes (${pendingCount})`;
    }

    // Filter pills
    els.historyFilterBar.innerHTML = PROFILE_IDS.map((id) => {
      const count = historyItems.filter((i) => i.equipamento === id).length;
      return `
        <button type="button" class="filter-pill ${id === historyFilter ? "active" : ""}" data-filter-eq="${escapeHtml(id)}">
          <span>${escapeHtml(id)}</span>
          <span class="filter-pill-count">${count}</span>
        </button>
      `;
    }).join("");

    els.historyFilterBar.querySelectorAll("[data-filter-eq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        historyFilter = btn.dataset.filterEq;
        renderHistory();
      });
    });

    const profile = RECTIFIER_PROFILES[historyFilter] || RECTIFIER_PROFILES["CGT -1"];
    const rows = historyItems.filter((i) => i.equipamento === historyFilter);

    if (!rows.length) {
      els.historyTableContainer.hidden = true;
      els.historyEmpty.hidden = false;
      return;
    }

    els.historyTableContainer.hidden = false;
    els.historyEmpty.hidden = true;

    const groupsHtml = profile.tableHeaders.groups
      .map((g) => `<th colspan="${g.span}" class="${g.cls}">${escapeHtml(g.label)}</th>`)
      .join("");
    const colsHtml = profile.tableHeaders.cols.map((c) => `<th>${escapeHtml(c)}</th>`).join("");

    els.historyThead.innerHTML = `
      <tr class="group-header-row">
        <th rowspan="2">#</th>
        ${groupsHtml}
        <th rowspan="2">STATUS</th>
      </tr>
      <tr class="sub-header-row">${colsHtml}</tr>
    `;

    els.historyTbody.innerHTML = rows
      .map((item, idx) => {
        const vals = profile.rowMapper(item);
        const cells = vals
          .map((v, cIdx) => {
            if (cIdx === 2 && (v === "SIM" || v === "NÃO")) {
              return `<td style="color:${v === "SIM" ? "var(--danger)" : "var(--text-brand)"};font-weight:700">${escapeHtml(v)}</td>`;
            }
            return `<td>${escapeHtml(v ?? "")}</td>`;
          })
          .join("");

        return `
          <tr>
            <td><strong>${rows.length - idx}</strong></td>
            ${cells}
            <td>
              <span class="status-pill ${item.synced ? "synced" : "pending"}">
                ${item.synced ? "✓ Enviado" : "● Pendente"}
              </span>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function exportCsv() {
    const profile = RECTIFIER_PROFILES[historyFilter];
    const items = historyItems.filter((i) => i.equipamento === historyFilter);
    if (!items.length) {
      showToast(`Não há registros de ${historyFilter} para exportar.`, "error");
      return;
    }

    const rows = [...items].reverse().map((item, idx) => [
      idx + 1,
      item.equipamento,
      ...profile.rowMapper(item),
      item.synced ? "Enviado" : "Pendente",
    ]);

    const csvContent =
      "\uFEFF" +
      [profile.csvHeaders, ...rows]
        .map((row) => row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";"))
        .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `checklist-${historyFilter.toLowerCase().replace(/\s+/g, "-")}-${getTodayIso()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ==================== SETTINGS ====================
  function openSettings() {
    els.inputSheetsUrl.value = sheetsUrl;
    els.urlTestFeedback.textContent = "";
    els.urlTestFeedback.className = "status-feedback";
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
      showToast("Abra o arquivo google-apps-script/Code.gs para copiar o código.", "error");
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

  // ==================== UTILS ====================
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
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }

  function getCurrentTime() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }

  function formatDateBr(iso) {
    if (!iso) return "";
    const p = iso.split("-");
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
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
