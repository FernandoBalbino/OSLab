/* Modo Windows 7 do OSLab (Windows 7 Ultimate SP1, tema Aero).
   - Tela de logon azul com moldura de vidro, "Bem-vindo", desligar no canto.
   - Superbar com a orbe do Iniciar, ícones grandes, lista de atalhos, Aero Peek e Aero Snap.
   - Menu Iniciar de duas colunas (Todos os Programas, pesquisa, Desligar ▸).
   - Área de notificação: rede sem fio, volume com Mixer, Central de Ações e calendário com relógio analógico.
   Tudo aqui só liga com html[data-os="win7"]: o Windows 10 e o 11 não mudam. */
(function createWindows7(global) {
  "use strict";

  const OSLab = global.OSLab = global.OSLab || {};
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
  const fold = (text) => String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR");
  const reduced = () => global.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const make = (tag, className, html = "") => { const node = document.createElement(tag); if (className) node.className = className; node.innerHTML = html; return node; };
  const storage = {
    get(key) { try { return global.localStorage.getItem(key); } catch (_) { return null; } },
    set(key, value) { try { global.localStorage.setItem(key, value); } catch (_) { /* sem armazenamento o OSLab segue */ } },
  };
  const isWin7 = () => root.dataset.os === "win7";
  const emit = (type, detail = {}) => OSLab.events?.emit?.(type, detail, "win7");
  const ICON = (name, size = 48) => `assets/win7/icons/${name}-${size}.png`;

  // trilhas de outros sistemas e apps que não existem no Windows 7 (Configurações e Microsoft Store)
  const TRAILS = new Set(["missions", "exercises", "vpn", "vpnlab", "installlab", "digitallife", "userspermissions", "wifilab", "driverslab", "audiolab", "tasklab", "storelab", "browsertrail", "browsermuseum", "whatsapp", "printer", "aulaonline", "driverinstaller", "audioinstaller", "installer", "progslab", "extlab", "cadlab", "phonelink", "w10lab"]);
  const HIDDEN_APPS = new Set(["settings", "msstore"]);
  const APP_ICONS = { computer: "this-pc", explorer: "file-explorer", recycle: "recycle-empty", taskmanager: "task-manager", controlpanel: "control-panel", texteditor: "notepad", terminal: "cmd" };
  const TITLES = { computer: "Computador", explorer: "Windows Explorer", texteditor: "Bloco de Notas", terminal: "Prompt de Comando", controlpanel: "Painel de Controle" };
  const FOLDERS = {
    accessories: { title: "Acessórios", apps: ["texteditor", "terminal", "explorer"], sub: "system" },
    system: { title: "Ferramentas do Sistema", apps: ["computer", "controlpanel", "sysinfo", "taskmanager", "devicemanager"], child: true },
    startup: { title: "Inicializar", apps: [] },
  };
  const IN_FOLDER = new Set(Object.values(FOLDERS).flatMap((folder) => folder.apps));
  const NO_RECENT = new Set(["recycle", "computer", "controlpanel", "w7lab", ...TRAILS, ...HIDDEN_APPS]);
  const SHELL_KEY = "oslab.w7.shell.v1";
  const SHELL_DEFAULT = { pinned: [], unpinned: [], startPinned: ["google"], recent: ["sysinfo", "terminal", "taskmanager", "devicemanager"] };
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const load = () => { try { const value = JSON.parse(storage.get(SHELL_KEY)); return value && typeof value === "object" ? { ...clone(SHELL_DEFAULT), ...value } : clone(SHELL_DEFAULT); } catch (_) { return clone(SHELL_DEFAULT); } };
  let shell = load();
  const save = () => storage.set(SHELL_KEY, JSON.stringify(shell));

  let ready = false;
  const refs = {};
  function setup() {
    if (ready) return;
    ready = true;
    root.dataset.theme = "light"; // o Aero só existe no tema claro (a escolha salva do aluno não muda)
    root.dataset.shellTone = "light";
    document.title = "Entrar — OSLab";
    swapIcons();
    buildLogin();
    buildTaskbar();
    buildStart();
    buildCalendar();
    buildTray();
    buildMenus();
    buildDesktop();
    OSLab.win10?.bindSnap?.();
    bindKeys();
    bindPeek();
    routeSettings();
    applyBar();
    OSLab.events?.subscribe?.("volume:changed", () => { updateTray(); if (!refs.volume.classList.contains("is-hidden")) renderVolume(); });
    OSLab.network?.subscribe?.(() => { updateTray(); if (!refs.network.classList.contains("is-hidden")) renderNetwork(); });
    OSLab.events?.subscribe?.("app:opened", ({ detail = {} }) => remember(detail.appId));
    global.setInterval(tick, 1000);
    tick();
    updateTray();
  }

  function swapIcons() {
    const definitions = OSLab.apps?.definitions || {};
    Object.entries(APP_ICONS).forEach(([id, name]) => { if (definitions[id]) definitions[id].icon = ICON(name); });
    Object.entries(TITLES).forEach(([id, title]) => { if (definitions[id]) definitions[id].title = title; });
    OSLab.icons?.override?.({ taskmanager: ICON("task-manager"), explorer: ICON("file-explorer"), folder: ICON("folder"), txt: ICON("text"), zip: ICON("zip"), image: ICON("image-file"), file: ICON("file"), pdf: ICON("file"), docx: ICON("file") });
    OSLab.apps?.synchronizeStaticEntries?.(document);
  }
  const appInfo = (id) => OSLab.apps?.get?.(id);
  const appIcon = (id) => appInfo(id)?.icon || ICON("file");
  const appTitle = (id) => appInfo(id)?.title || id;
  function closeAll() { OSLab.shell?.closeFlyouts?.(); }
  function openApp(id) { closeAll(); OSLab.events?.emit?.("start:app-opened", { appId: id }, "startMenu"); return OSLab.shell?.openApp?.(id); }
  /** Painel de Controle já numa página (Sistema, Central de Rede e Compartilhamento, Aparência e Personalização...) */
  function openControlPanel(view = "home") {
    closeAll();
    const record = OSLab.shell?.openApp?.("controlpanel");
    if (record && view !== "home") OSLab.controlPanel?.go?.(record, view);
    return record;
  }
  /** abre um painel da área de notificação acima do ícone que o abriu */
  function openFlyout(panel, trigger, render) {
    const willOpen = panel.classList.contains("is-hidden");
    closeAll();
    if (!willOpen) return false;
    render?.();
    panel.classList.remove("is-hidden");
    trigger?.setAttribute("aria-expanded", "true");
    if (trigger) {
      const box = trigger.getBoundingClientRect();
      const width = panel.offsetWidth;
      panel.style.left = `${Math.round(Math.max(4, Math.min(box.left + box.width / 2 - width / 2, global.innerWidth - width - 4)))}px`;
    }
    return true;
  }
  /** janelinha de diálogo do Windows 7 (Data e Hora, Mixer de Volume, chave da rede) */
  function dialog(title, body, className = "") {
    $(".w7-dialog")?.remove();
    const box = make("div", `w7-dialog ${className}`, `<header class="w7-dialog-title"><span>${esc(title)}</span><button type="button" class="w7-cap-close" data-w7-dialog-close aria-label="Fechar"></button></header><div class="w7-dialog-body">${body}</div>`);
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", title);
    $("#desktop").appendChild(box);
    box.addEventListener("click", (event) => { event.stopPropagation(); if (event.target.closest("[data-w7-dialog-close]")) box.remove(); });
    return box;
  }

  /* =================== Logon =================== */
  function buildLogin() {
    const screen = $("#login-screen");
    const card = $("#login-form");
    if (!screen || !card) return;
    refs.loginExtra = make("div", "w7-login-extra", '<div class="w7-login-error" hidden><p>O nome de usuário ou a senha está incorreta.</p><button type="button" class="w7-btn" data-w7-login-ok>OK</button></div><div class="w7-login-welcome" hidden><i class="w7-spin" aria-hidden="true"></i><span>Bem-vindo</span></div><button type="button" class="w7-btn w7-switch-user" data-w7-switch>Mudar de usuário</button>');
    card.appendChild(refs.loginExtra);
    $("[data-w7-login-ok]", refs.loginExtra).addEventListener("click", hideLoginError);
    $("[data-w7-switch]", refs.loginExtra).addEventListener("click", () => screen.classList.add("w7-picking"));
    $("#login-user-list")?.addEventListener("click", (event) => { if (event.target.closest("[data-login-user]")) global.setTimeout(() => { screen.classList.remove("w7-picking"); $("#password")?.focus(); }, 0); });
    const bottom = make("div", "w7-login-bottom", '<button type="button" class="w7-ease" aria-label="Facilidade de Acesso"></button><div class="w7-brand"><img src="assets/win7/flag.png" alt="" /><span>Windows<sup>®</sup> 7 <b>Ultimate</b></span></div><div class="w7-login-power"><button type="button" class="w7-shut" data-w7-power="shutdown" aria-label="Desligar"></button><button type="button" class="w7-shut-arrow" data-w7-power-menu aria-label="Opções de desligamento"></button></div>');
    refs.loginPower = make("div", "w7-menu w7-login-menu is-hidden", '<button type="button" data-w7-power="sleep">Suspender</button><button type="button" data-w7-power="restart">Reiniciar</button><button type="button" data-w7-power="shutdown">Desligar</button>');
    screen.append(bottom, refs.loginPower);
    screen.addEventListener("click", (event) => {
      if (event.target.closest("[data-w7-power-menu]")) { refs.loginPower.classList.toggle("is-hidden"); return; }
      const kind = event.target.closest("[data-w7-power]")?.dataset.w7Power;
      refs.loginPower.classList.add("is-hidden");
      if (kind) OSLab.shell?.power?.(kind);
      if (event.target.closest(".w7-ease")) OSLab.shell?.notify?.("Facilidade de Acesso", "Lupa, Narrador e Teclado Virtual não fazem parte do simulador.", "info");
    });
    // a tela de logon volta limpa sempre que aparece (início, Bloquear, Fazer logoff, Trocar usuário)
    let wasVisible = false;
    const visible = () => !screen.classList.contains("is-hidden") && !screen.classList.contains("is-booting");
    new MutationObserver(() => { const now = visible(); if (now && !wasVisible) resetLogin(); wasVisible = now; }).observe(screen, { attributes: true, attributeFilter: ["class"] });
    wasVisible = visible();
    resetLogin();
  }
  function resetLogin() {
    hideLoginError();
    $(".w7-login-welcome", refs.loginExtra).hidden = true;
    $("#login-form")?.classList.remove("is-welcome", "is-error");
    $("#login-screen")?.classList.remove("w7-picking");
    $("#login-screen")?.classList.toggle("w7-many", (OSLab.users?.list?.() || []).length > 1);
    document.title = "Entrar — OSLab";
  }
  function loginError() {
    $("#login-form")?.classList.add("is-error");
    $(".w7-login-error", refs.loginExtra).hidden = false;
    $("[data-w7-login-ok]", refs.loginExtra).focus();
  }
  function hideLoginError() {
    const card = $("#login-form");
    if (!card || !refs.loginExtra) return;
    const wasError = card.classList.contains("is-error");
    card.classList.remove("is-error");
    $(".w7-login-error", refs.loginExtra).hidden = true;
    if (wasError) { const input = $("#password"); input.value = ""; input.focus(); }
  }
  function welcome() {
    const card = $("#login-form");
    card?.classList.add("is-welcome");
    $(".w7-login-welcome", refs.loginExtra).hidden = false;
    return new Promise((resolve) => global.setTimeout(() => {
      card?.classList.remove("is-welcome");
      $(".w7-login-welcome", refs.loginExtra).hidden = true;
      resolve();
      emit("w7:signed-in");
    }, reduced() ? 300 : 1500));
  }

  /* =================== Superbar e área de notificação =================== */
  const SPEAKER = (muted, level) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 5.5h3l4-3.2v11.4l-4-3.2h-3z" fill="#f4f7fb" stroke="#33465a" stroke-width=".7"/>${muted ? '<circle cx="12.3" cy="11" r="3.4" fill="#d9261c" stroke="#fff" stroke-width=".6"/><path d="M10.8 9.5l3 3m0-3l-3 3" stroke="#fff" stroke-width="1.2"/>' : `${level > 0 ? '<path d="M10.3 6a2.6 2.6 0 0 1 0 4" stroke="#fff" fill="none" stroke-width="1.2"/>' : ""}${level > 33 ? '<path d="M11.9 4.3a5 5 0 0 1 0 7.4" stroke="#fff" fill="none" stroke-width="1.2"/>' : ""}${level > 66 ? '<path d="M13.5 2.7a7.4 7.4 0 0 1 0 10.6" stroke="#fff" fill="none" stroke-width="1.2"/>' : ""}`}</svg>`;
  const bars = (signal, className = "") => `<i class="w7-bars ${className}" data-level="${Math.max(1, Math.min(5, Math.ceil((signal || 0) / 20)))}" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i>`;
  function buildTaskbar() {
    const taskbar = $(".taskbar");
    const right = $(".taskbar-right", taskbar);
    const start = $("#start-button");
    if (!taskbar || !right || !start) return;
    start.innerHTML = '<img class="w7-orb" src="assets/win7/orb.png" alt="" />';
    start.setAttribute("aria-label", "Iniciar");
    refs.tray = make("div", "w7-tray", `
      <button type="button" class="w7-tray-lang" aria-label="Português (Brasil)">PT</button>
      <button type="button" class="w7-tray-chevron" data-w7-tray="overflow" aria-label="Mostrar ícones ocultos" aria-expanded="false"></button>
      <button type="button" class="w7-tray-icon" data-w7-tray="action" aria-label="Central de Ações: 1 mensagem importante" aria-expanded="false"><img src="${ICON("action-center", 16)}" alt="" /></button>
      <button type="button" class="w7-tray-icon" data-w7-tray="network" aria-label="Rede" aria-expanded="false"><span data-w7-net></span></button>
      <button type="button" class="w7-tray-icon" data-w7-tray="volume" aria-label="Alto-falantes" aria-expanded="false"><span data-w7-vol></span></button>`);
    right.insertBefore(refs.tray, $("#clock-button"));
    refs.tray.addEventListener("click", (event) => {
      const button = event.target.closest("[data-w7-tray]");
      if (!button) return;
      event.stopPropagation();
      const kind = button.dataset.w7Tray;
      const render = { network: renderNetwork, volume: renderVolume }[kind];
      if (!openFlyout(refs[kind], button, render)) return;
      emit({ network: "w7:network-flyout", volume: "w7:volume-flyout", action: "w7:action-center", overflow: "w7:tray-overflow" }[kind]);
    });
    $("#clock-button")?.addEventListener("click", () => global.setTimeout(() => { if (!$("#calendar-panel").classList.contains("is-hidden")) { renderCalendar(); emit("w7:calendar"); } }, 0));
  }
  function updateTray() {
    if (!refs.tray) return;
    const audio = OSLab.shell?.getAudioState?.() || { volume: 50, muted: false };
    $("[data-w7-vol]", refs.tray).innerHTML = SPEAKER(audio.muted, audio.volume);
    $('[data-w7-tray="volume"]', refs.tray).setAttribute("aria-label", `Alto-falantes: ${audio.muted ? "sem áudio" : `${audio.volume}%`}`);
    const net = OSLab.network?.getSnapshot?.();
    if (!net) return;
    const current = net.availableNetworks?.find((network) => network.ssid === net.connectedSsid);
    const any = net.wifiEnabled && !net.airplaneMode && net.availableNetworks?.length;
    $("[data-w7-net]", refs.tray).innerHTML = bars(current ? current.signal : 100, `is-tray${current ? "" : any ? " is-available" : " is-off"}`);
    $('[data-w7-tray="network"]', refs.tray).setAttribute("aria-label", current ? `${current.ssid}: Acesso à Internet` : any ? "Não conectado: Conexões estão disponíveis" : "Não conectado: Nenhuma conexão disponível");
  }
  function buildTray() {
    const desktop = $("#desktop");
    const panel = (kind, label, html = "") => { const node = make("aside", `w7-flyout w7-tray-flyout w7-${kind} is-hidden`, html); node.setAttribute("aria-label", label); desktop.appendChild(node); node.addEventListener("click", (event) => event.stopPropagation()); return node; };
    refs.network = panel("network", "Conexões de rede");
    refs.volume = panel("volume", "Volume");
    refs.action = panel("action", "Central de Ações", `<p class="w7-ac-head"><img src="${ICON("action-center", 16)}" alt="" />Resolva problemas do computador: 1 mensagem importante</p><button type="button" class="w7-ac-msg" data-w7-ac="backup"><img src="${ICON("action-center-warn", 16)}" alt="" /><span><strong>Configurar o backup</strong><small>Seus arquivos não estão sendo copiados.</small></span></button><footer><button type="button" class="w7-link" data-w7-ac="open">Abrir a Central de Ações</button></footer>`);
    refs.overflow = panel("overflow", "Ícones ocultos", `<div class="w7-overflow-icons"><button type="button" aria-label="Remover Hardware com Segurança e Ejetar Mídia"><img src="${ICON("drive-c", 16)}" alt="" /></button><button type="button" aria-label="Windows Update"><img src="${ICON("help", 16)}" alt="" /></button></div><button type="button" class="w7-link" data-w7-ac="customize">Personalizar...</button>`);
    refs.network.addEventListener("click", onNetworkClick);
    refs.volume.addEventListener("input", (event) => { if (event.target.matches("[data-w7-volume]")) OSLab.shell?.setVolume?.(Number(event.target.value), false); });
    refs.volume.addEventListener("click", (event) => {
      if (event.target.closest("[data-w7-mute]")) { const audio = OSLab.shell.getAudioState(); OSLab.shell.setVolume(audio.volume, !audio.muted); }
      if (event.target.closest("[data-w7-mixer]")) { closeAll(); openMixer(); }
    });
    refs.action.addEventListener("click", (event) => {
      const kind = event.target.closest("[data-w7-ac]")?.dataset.w7Ac;
      if (kind === "open") { openControlPanel("sistema"); emit("w7:action-center-open"); }
      if (kind === "backup") { closeAll(); OSLab.shell?.notify?.("Backup e Restauração", "O backup não faz parte do simulador. No Windows 7 real, ele fica em Painel de Controle › Sistema e Segurança.", "info"); }
    });
    refs.overflow.addEventListener("click", (event) => { if (event.target.closest('[data-w7-ac="customize"]')) { closeAll(); OSLab.shell?.notify?.("Ícones da Área de Notificação", "No Windows 7 real, aqui você escolhe quais ícones aparecem ao lado do relógio.", "info"); } });
  }
  let expandedSsid = null;
  function renderNetwork() {
    const net = OSLab.network?.getSnapshot?.();
    if (!net) return;
    const networks = (net.wifiEnabled && !net.airplaneMode ? [...(net.availableNetworks || [])] : []).sort((a, b) => (b.ssid === net.connectedSsid) - (a.ssid === net.connectedSsid) || b.signal - a.signal);
    const current = networks.find((network) => network.ssid === net.connectedSsid);
    const row = (network) => {
      const connected = network.ssid === net.connectedSsid;
      const open = expandedSsid === network.ssid;
      return `<div class="w7-net-item${open ? " is-open" : ""}" data-w7-ssid="${esc(network.ssid)}"><button type="button" class="w7-net-row" data-w7-net-toggle><span>${esc(network.ssid)}</span>${connected ? "<small>Conectado</small>" : ""}${network.secure ? '<i class="w7-net-lock" aria-label="Rede protegida"></i>' : ""}${bars(network.signal)}</button>${open ? `<div class="w7-net-actions"><label><input type="checkbox" checked /> Conectar automaticamente</label><button type="button" class="w7-btn" ${connected ? "data-w7-net-disconnect>Desconectar" : "data-w7-net-connect>Conectar"}</button></div>` : ""}</div>`;
    };
    refs.network.innerHTML = `<section class="w7-net-current"><h3>Conectado atualmente a:</h3>${current ? `<div class="w7-net-now">${bars(current.signal, "is-big")}<span><strong>${esc(current.ssid)}</strong><small>${net.internetAvailable ? "Acesso à Internet" : "Sem acesso à Internet"}</small></span></div>` : `<div class="w7-net-now is-off"><span><strong>Não conectado</strong><small>${networks.length ? "Conexões estão disponíveis" : "Nenhuma conexão disponível"}</small></span></div>`}</section><section class="w7-net-list"><h3>Conexão de Rede sem Fio</h3>${networks.length ? networks.map(row).join("") : '<p class="w7-net-empty">Nenhuma rede sem fio encontrada.</p>'}</section><footer><button type="button" class="w7-link" data-w7-net-center>Abrir a Central de Rede e Compartilhamento</button></footer>`;
  }
  function onNetworkClick(event) {
    const net = OSLab.network;
    const ssid = event.target.closest("[data-w7-ssid]")?.dataset.w7Ssid;
    if (event.target.closest("[data-w7-net-toggle]")) { expandedSsid = expandedSsid === ssid ? null : ssid; renderNetwork(); return; }
    if (event.target.closest("[data-w7-net-connect]")) {
      const result = net.connectWifi(ssid);
      if (!result.ok && result.reason === "password-required") { closeAll(); askKey(ssid); }
      return;
    }
    if (event.target.closest("[data-w7-net-disconnect]")) { net.disconnectWifi(); return; }
    if (event.target.closest("[data-w7-net-center]")) { openControlPanel("central-rede"); emit("w7:network-center"); }
  }
  /** "Conectar-se a uma Rede": a chave de segurança da rede protegida */
  function askKey(ssid, wrong = false) {
    const box = dialog("Conectar-se a uma Rede", `<h2>Digite a chave de segurança de rede</h2><label class="w7-key-row"><span>Chave de segurança:</span><input type="password" data-w7-key autocomplete="off" /></label><label class="w7-key-hide"><input type="checkbox" checked data-w7-key-hide /> Ocultar caracteres</label>${wrong ? '<p class="w7-key-error">A chave de segurança de rede não está correta. Tente novamente.</p>' : ""}<footer><button type="button" class="w7-btn" data-w7-key-ok>OK</button><button type="button" class="w7-btn" data-w7-dialog-close>Cancelar</button></footer>`, "w7-key-dialog");
    const input = $("[data-w7-key]", box);
    input.focus();
    $("[data-w7-key-hide]", box).addEventListener("change", (event) => { input.type = event.target.checked ? "password" : "text"; });
    const submit = () => { const result = OSLab.network.connectWifi(ssid, { password: input.value }); if (result.ok) box.remove(); else askKey(ssid, true); };
    $("[data-w7-key-ok]", box).addEventListener("click", submit);
    input.addEventListener("keydown", (event) => { if (event.key === "Enter") submit(); });
  }
  function renderVolume() {
    const audio = OSLab.shell?.getAudioState?.() || { volume: 50, muted: false };
    refs.volume.innerHTML = `<p class="w7-vol-device">Alto-falantes</p><input type="range" class="w7-vslider" min="0" max="100" value="${audio.volume}" data-w7-volume aria-label="Volume dos alto-falantes" /><button type="button" class="w7-vol-mute" data-w7-mute aria-label="${audio.muted ? "Ativar som dos alto-falantes" : "Desativar som dos alto-falantes"}">${SPEAKER(audio.muted, audio.volume)}</button><button type="button" class="w7-link" data-w7-mixer>Mixer</button>`;
  }
  function openMixer() {
    const audio = OSLab.shell?.getAudioState?.() || { volume: 50, muted: false };
    const channel = (label, icon, value, attr) => `<div class="w7-mix-channel"><img src="${icon}" alt="" /><strong>${label}</strong><input type="range" class="w7-vslider" min="0" max="100" value="${value}" ${attr} aria-label="Volume de ${label}" /><span class="w7-mix-icon">${SPEAKER(false, value)}</span></div>`;
    const box = dialog("Mixer de Volume - Alto-falantes", `<div class="w7-mixer"><section><h3>Dispositivo</h3>${channel("Alto-falantes", ICON("control-panel", 16), audio.volume, "data-w7-mix-master")}</section><section><h3>Aplicativos</h3>${channel("Sons do Sistema", ICON("help", 16), 80, "")}</section></div>`, "w7-mixer-dialog");
    box.addEventListener("input", (event) => { if (event.target.matches("[data-w7-mix-master]")) OSLab.shell?.setVolume?.(Number(event.target.value), false); });
    emit("w7:mixer");
  }

  /* =================== Menu Iniciar =================== */
  const PLACE_ICONS = { documents: "documents", pictures: "pictures", music: "music", games: "games", computer: "this-pc", controlpanel: "control-panel", devices: "printer", defaults: "file", help: "help" };
  function buildStart() {
    const menu = $("#start-menu");
    if (!menu) return;
    const place = (key, label) => `<button type="button" data-w7-place="${key}">${label}</button>`;
    refs.start = make("div", "w7-start", `
      <div class="w7-start-left">
        <div class="w7-start-programs" role="list" aria-label="Programas"></div>
        <button type="button" class="w7-start-all" data-w7-all><i aria-hidden="true"></i><span>Todos os Programas</span></button>
        <label class="w7-start-search"><input type="text" placeholder="Pesquisar programas e arquivos" aria-label="Pesquisar programas e arquivos" autocomplete="off" spellcheck="false" /><i aria-hidden="true"></i></label>
      </div>
      <div class="w7-start-right">
        <div class="w7-start-pic"><img data-w7-pic alt="" /></div>
        <nav class="w7-start-places" aria-label="Locais">
          <button type="button" data-w7-place="user"><span data-w7-username></span></button>
          ${place("documents", "Documentos")}${place("pictures", "Imagens")}${place("music", "Músicas")}<i></i>
          ${place("games", "Jogos")}${place("computer", "Computador")}<i></i>
          ${place("controlpanel", "Painel de Controle")}${place("devices", "Dispositivos e Impressoras")}${place("defaults", "Programas Padrão")}${place("help", "Ajuda e Suporte")}
        </nav>
        <div class="w7-start-power"><button type="button" class="w7-shutdown" data-w7-shutdown>Desligar</button><button type="button" class="w7-shutdown-arrow" data-w7-power-arrow aria-label="Mais opções de desligamento" aria-haspopup="true"></button></div>
      </div>`);
    menu.appendChild(refs.start);
    refs.programs = $(".w7-start-programs", refs.start);
    refs.search = $(".w7-start-search input", refs.start);
    refs.pic = $("[data-w7-pic]", refs.start);
    refs.startCtx = make("div", "w7-menu w7-start-ctx is-hidden");
    refs.startCtx.setAttribute("role", "menu");
    $("#desktop").appendChild(refs.startCtx);
    new MutationObserver(() => {
      if (menu.classList.contains("is-hidden")) { refs.startCtx.classList.add("is-hidden"); $("#power-menu")?.classList.add("is-hidden"); return; }
      allPrograms = false;
      refs.search.value = "";
      renderPrograms();
      updateIdentity();
      global.setTimeout(() => refs.search.focus(), 30);
    }).observe(menu, { attributes: true, attributeFilter: ["class"] });
    refs.start.addEventListener("click", onStartClick);
    refs.start.addEventListener("contextmenu", onStartContext);
    refs.start.addEventListener("pointerover", (event) => {
      const key = event.target.closest("[data-w7-place]")?.dataset.w7Place;
      const user = OSLab.users?.getCurrent?.() || OSLab.users?.getSelected?.();
      refs.pic.src = key && PLACE_ICONS[key] ? ICON(PLACE_ICONS[key]) : user?.avatar || ICON("avatar");
    });
    refs.search.addEventListener("input", () => { renderPrograms(); emit("w7:search", { query: refs.search.value }); });
    refs.search.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { const best = refs.search.value.trim() && $("[data-w7-app]", refs.programs); if (best) { emit("w7:search-open", { appId: best.dataset.w7App, query: refs.search.value, via: "enter" }); openApp(best.dataset.w7App); } }
      if (event.key === "Escape") closeAll();
    });
    refs.startCtx.addEventListener("click", onStartCtxClick);
  }
  let allPrograms = false;
  function startApps() {
    const ids = new Set($$("#start-apps [data-app]").map((button) => button.dataset.app));
    ["texteditor", "terminal", "taskmanager", "computer", "explorer", "controlpanel", "sysinfo", "devicemanager", "google"].forEach((id) => ids.add(id));
    return [...ids].filter((id) => !TRAILS.has(id) && !HIDDEN_APPS.has(id) && id !== "recycle" && appInfo(id)).map((id) => {
      const installed = $(`#start-apps .installed-start-app[data-app="${id}"]`);
      return { id, title: installed?.textContent.trim() || appTitle(id), icon: installed?.querySelector("img")?.getAttribute("src") || appIcon(id) };
    });
  }
  const progButton = (app, className = "") => `<button type="button" class="w7-prog ${className}" data-w7-app="${esc(app.id)}"><img src="${esc(app.icon)}" alt="" /><span>${esc(app.title)}</span></button>`;
  function renderPrograms() {
    if (!refs.programs) return;
    const query = fold(refs.search.value.trim());
    const apps = startApps();
    const byId = (id) => apps.find((app) => app.id === id);
    const allButton = $("[data-w7-all]", refs.start);
    refs.start.classList.toggle("is-searching", Boolean(query));
    refs.start.classList.toggle("is-all", allPrograms && !query);
    $("span", allButton).textContent = allPrograms ? "Voltar" : "Todos os Programas";
    if (query) {
      const match = (text) => fold(text).split(/\s+/).some((word) => word.startsWith(query)) || fold(text).includes(query);
      const programs = apps.filter((app) => match(app.title));
      const hidden = new Set(["historico-arquivos", "espacos-armazenamento", "pastas-trabalho"]);
      const names = { "seguranca-manutencao": "Central de Ações" };
      const items = (OSLab.controlPanel?.ITEMS || []).filter(([id, name]) => !hidden.has(id) && match(names[id] || name)).slice(0, 4);
      const files = (OSLab.fileSystem?.search?.(refs.search.value.trim()) || []).slice(0, 4);
      const group = (title, list) => (list.length ? `<h4>${title} (${list.length})</h4>${list.join("")}` : "");
      const html = group("Programas", programs.map((app) => progButton(app, "is-result")))
        + group("Painel de Controle", items.map(([id, name]) => `<button type="button" class="w7-prog is-result" data-w7-cpl="${esc(id)}"><img src="${ICON("control-panel", 16)}" alt="" /><span>${esc(names[id] || name)}</span></button>`))
        + group("Arquivos", files.map((item) => `<button type="button" class="w7-prog is-result" data-w7-file="${esc(item.id)}"><img src="${ICON(item.kind === "folder" ? "folder" : "text", 16)}" alt="" /><span>${esc(item.name)}</span></button>`));
      refs.programs.innerHTML = html || '<p class="w7-start-empty">Nenhum item corresponde à sua pesquisa.</p>';
      refs.programs.insertAdjacentHTML("beforeend", '<button type="button" class="w7-prog w7-more" data-w7-more><img src="' + ICON("libraries", 16) + '" alt="" /><span>Ver mais resultados</span></button>');
      return;
    }
    if (!allPrograms) {
      const pinned = shell.startPinned.map(byId).filter(Boolean);
      const recent = shell.recent.filter((id) => !shell.startPinned.includes(id)).map(byId).filter(Boolean).slice(0, 8);
      refs.programs.innerHTML = `${pinned.map((app) => progButton(app, "is-pinned")).join("")}${pinned.length ? "<i></i>" : ""}${recent.map((app) => progButton(app)).join("")}`;
      return;
    }
    const open = new Set($$(".w7-folder.is-open", refs.programs).map((node) => node.dataset.w7Folder));
    const folder = (key) => {
      const info = FOLDERS[key];
      const items = info.apps.map(byId).filter(Boolean);
      const inner = `${items.map((app) => progButton(app, "is-child")).join("")}${info.sub ? folder(info.sub) : ""}${!items.length && !info.sub ? '<p class="w7-prog is-child is-empty">(Vazio)</p>' : ""}`;
      return `<div class="w7-folder${open.has(key) ? " is-open" : ""}${info.child ? " is-sub" : ""}" data-w7-folder="${key}"><button type="button" class="w7-prog" data-w7-toggle-folder aria-expanded="${open.has(key)}"><img src="${ICON("folder", 16)}" alt="" /><span>${esc(info.title)}</span></button><div class="w7-folder-items">${inner}</div></div>`;
    };
    const loose = apps.filter((app) => !IN_FOLDER.has(app.id)).sort((a, b) => fold(a.title).localeCompare(fold(b.title), "pt-BR"));
    refs.programs.innerHTML = loose.map((app) => progButton(app)).join("") + ["accessories", "startup"].map(folder).join("");
  }
  function updateIdentity() {
    const current = OSLab.users?.getCurrent?.() || OSLab.users?.getSelected?.();
    if (!current) return;
    if (refs.pic) refs.pic.src = current.avatar;
    $$("[data-w7-username]").forEach((label) => { label.textContent = current.displayName; });
  }
  function onStartClick(event) {
    event.stopPropagation();
    if (!refs.startCtx.classList.contains("is-hidden")) { refs.startCtx.classList.add("is-hidden"); return; }
    const powerMenu = $("#power-menu");
    if (!event.target.closest("[data-w7-power-arrow]")) powerMenu?.classList.add("is-hidden");
    const app = event.target.closest("[data-w7-app]")?.dataset.w7App;
    if (app) {
      if (refs.search.value.trim()) emit("w7:search-open", { appId: app, query: refs.search.value, via: "click" });
      openApp(app);
      return;
    }
    const cpl = event.target.closest("[data-w7-cpl]")?.dataset.w7Cpl;
    if (cpl) { openControlPanel({ "central-rede": "central-rede", "programas-recursos": "features", sistema: "sistema7", "dispositivos-impressoras": "hardware", "seguranca-manutencao": "sistema" }[cpl] || "home"); return; }
    const file = event.target.closest("[data-w7-file]")?.dataset.w7File;
    if (file) { const item = OSLab.fileSystem?.get?.(file); closeAll(); OSLab.shell?.openFolder?.(item?.kind === "folder" ? item.id : item?.parentId); return; }
    if (event.target.closest("[data-w7-more]")) { closeAll(); OSLab.shell?.openApp?.("explorer"); return; }
    const folderButton = event.target.closest("[data-w7-toggle-folder]");
    if (folderButton) {
      const folder = folderButton.closest(".w7-folder");
      folder.classList.toggle("is-open");
      folderButton.setAttribute("aria-expanded", String(folder.classList.contains("is-open")));
      emit("w7:start-folder", { key: folder.dataset.w7Folder, open: folder.classList.contains("is-open") });
      return;
    }
    if (event.target.closest("[data-w7-all]")) { allPrograms = !allPrograms; renderPrograms(); emit("w7:all-programs", { open: allPrograms }); return; }
    const placeKey = event.target.closest("[data-w7-place]")?.dataset.w7Place;
    if (placeKey) { openPlace(placeKey); emit("w7:start-place", { place: placeKey }); return; }
    if (event.target.closest("[data-w7-shutdown]")) { closeAll(); OSLab.shell?.power?.("shutdown"); return; }
    const arrow = event.target.closest("[data-w7-power-arrow]");
    if (arrow && powerMenu) {
      powerMenu.innerHTML = '<button type="button" data-power-action="lock">Trocar usuário</button><button type="button" data-power-action="signout">Fazer logoff</button><button type="button" data-power-action="lock">Bloquear</button><i></i><button type="button" data-power-action="restart">Reiniciar</button><button type="button" data-power-action="sleep">Suspender</button>';
      const box = arrow.getBoundingClientRect();
      Object.assign(powerMenu.style, { left: `${Math.round(Math.min(box.right - 2, global.innerWidth - 170))}px`, top: "auto", bottom: `${Math.round(global.innerHeight - box.bottom)}px` });
      powerMenu.classList.toggle("is-hidden");
      if (!powerMenu.classList.contains("is-hidden")) emit("w7:power-menu");
    }
  }
  function openPlace(key) {
    const roots = OSLab.fileSystem?.roots || {};
    if (key === "documents" || key === "pictures") { closeAll(); OSLab.shell?.openFolder?.(roots[key] || key); }
    if (key === "user" || key === "music") openApp("explorer");
    if (key === "computer" || key === "controlpanel") openApp(key);
    if (key === "devices") openControlPanel("hardware");
    if (key === "defaults") openControlPanel("programas");
    if (key === "games" || key === "help") { closeAll(); OSLab.shell?.notify?.(key === "games" ? "Jogos" : "Ajuda e Suporte do Windows", `${key === "games" ? "Os jogos do Windows 7 (Paciência, Campo Minado...)" : "A Ajuda e Suporte"} não fazem parte do simulador.`, "info"); }
  }
  function onStartContext(event) {
    const target = event.target.closest("[data-w7-app]");
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    const id = target.dataset.w7App;
    const onBar = isTaskbarPinned(id);
    const onStart = shell.startPinned.includes(id);
    refs.startCtx.dataset.app = id;
    refs.startCtx.innerHTML = `<button type="button" role="menuitem" class="is-default" data-w7-sctx="open">Abrir</button><i></i><button type="button" role="menuitem" data-w7-sctx="${onBar ? "bar-unpin" : "bar-pin"}">${onBar ? "Desafixar da Barra de Tarefas" : "Fixar na Barra de Tarefas"}</button><button type="button" role="menuitem" data-w7-sctx="${onStart ? "start-unpin" : "start-pin"}">${onStart ? "Desafixar do Menu Iniciar" : "Fixar no Menu Iniciar"}</button>`;
    refs.startCtx.classList.remove("is-hidden");
    refs.startCtx.style.left = `${Math.round(Math.min(event.clientX, global.innerWidth - refs.startCtx.offsetWidth - 4))}px`;
    refs.startCtx.style.top = `${Math.round(Math.min(event.clientY, global.innerHeight - 40 - refs.startCtx.offsetHeight))}px`;
  }
  function onStartCtxClick(event) {
    event.stopPropagation();
    const action = event.target.closest("[data-w7-sctx]")?.dataset.w7Sctx;
    const id = refs.startCtx.dataset.app;
    if (!action || !id) return;
    refs.startCtx.classList.add("is-hidden");
    if (action === "open") openApp(id);
    if (action === "bar-pin" || action === "bar-unpin") setTaskbarPin(id, action === "bar-pin");
    if (action === "start-pin" || action === "start-unpin") {
      shell.startPinned = action === "start-pin" ? [...new Set([...shell.startPinned, id])] : shell.startPinned.filter((x) => x !== id);
      save();
      renderPrograms();
      emit("w7:start-pin", { appId: id, pinned: action === "start-pin" });
    }
  }
  /** programas usados vão para o topo da lista do Iniciar */
  function remember(id) {
    if (!isWin7() || !id || NO_RECENT.has(id) || !appInfo(id)) return;
    shell.recent = [id, ...shell.recent.filter((x) => x !== id)].slice(0, 10);
    save();
  }

  /* =================== Calendário e relógio =================== */
  let calendarMonth = null;
  function buildCalendar() {
    const panel = $("#calendar-panel");
    if (!panel) return;
    refs.calendar = make("div", "w7-calendar", '<button type="button" class="w7-link w7-cal-today" data-w7-cal-today></button><div class="w7-cal-body"><div class="w7-cal-month"><header><button type="button" data-w7-cal-step="-1" aria-label="Mês anterior"></button><strong></strong><button type="button" data-w7-cal-step="1" aria-label="Próximo mês"></button></header><div class="w7-cal-week"></div><div class="w7-cal-days"></div></div><div class="w7-cal-clock"><div class="w7-clock" aria-hidden="true"><i class="is-h"></i><i class="is-m"></i><i class="is-s"></i></div><strong data-w7-cal-time></strong></div></div><footer><button type="button" class="w7-link" data-w7-datetime>Alterar configurações de data e hora...</button></footer>');
    panel.appendChild(refs.calendar);
    refs.calendar.addEventListener("click", (event) => {
      event.stopPropagation();
      const step = Number(event.target.closest("[data-w7-cal-step]")?.dataset.w7CalStep || 0);
      if (step) { calendarMonth.setMonth(calendarMonth.getMonth() + step); renderCalendar(false); emit("w7:calendar-month", { step }); }
      if (event.target.closest("[data-w7-cal-today]")) renderCalendar();
      if (event.target.closest("[data-w7-datetime]")) { closeAll(); openDateTime(); }
    });
  }
  function renderCalendar(reset = true) {
    if (!refs.calendar) return;
    const now = new Date();
    if (reset || !calendarMonth) calendarMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    $("[data-w7-cal-today]", refs.calendar).textContent = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    $(".w7-cal-month strong", refs.calendar).textContent = calendarMonth.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    $(".w7-cal-week", refs.calendar).innerHTML = ["do", "se", "te", "qu", "qu", "se", "sá"].map((day) => `<span>${day}</span>`).join("");
    const startDay = new Date(year, month, 1 - new Date(year, month, 1).getDay());
    const cells = [];
    for (let i = 0; i < 42; i += 1) {
      const day = new Date(startDay.getFullYear(), startDay.getMonth(), startDay.getDate() + i);
      cells.push(`<span class="${day.getMonth() !== month ? "is-other" : ""}${day.toDateString() === now.toDateString() ? " is-today" : ""}">${day.getDate()}</span>`);
    }
    $(".w7-cal-days", refs.calendar).innerHTML = cells.join("");
    tick();
  }
  function openDateTime() {
    const now = new Date();
    dialog("Data e Hora", `<nav class="w7-tabs"><button type="button" class="is-active">Data e Hora</button><button type="button">Relógios Adicionais</button><button type="button">Horário na Internet</button></nav><div class="w7-dt"><div class="w7-clock is-dialog" aria-hidden="true"><i class="is-h"></i><i class="is-m"></i><i class="is-s"></i></div><dl><dt>Data:</dt><dd>${esc(now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}</dd><dt>Hora:</dt><dd data-w7-dt-time>${esc(now.toLocaleTimeString("pt-BR"))}</dd></dl><button type="button" class="w7-btn" data-w7-dt-na>Alterar data e hora...</button><fieldset><legend>Fuso horário</legend><p>(UTC-03:00) Brasília</p><button type="button" class="w7-btn" data-w7-dt-na>Alterar fuso horário...</button><p>Não há horário de verão para este fuso horário.</p></fieldset></div><footer><button type="button" class="w7-btn" data-w7-dialog-close>OK</button><button type="button" class="w7-btn" data-w7-dialog-close>Cancelar</button><button type="button" class="w7-btn" disabled>Aplicar</button></footer>`, "w7-dt-dialog")
      .addEventListener("click", (event) => { if (event.target.closest("[data-w7-dt-na]")) OSLab.shell?.notify?.("Data e Hora", "No simulador a data e a hora vêm do computador da escola.", "info"); });
    tick();
    emit("w7:datetime");
  }

  /* =================== Menus de contexto =================== */
  function buildMenus() {
    // botão direito em pasta ou arquivo: menu clássico do Windows 7 (o do Windows 11 não tem Excluir e Renomear em texto)
    const itemMenu = $("#item-context-menu");
    if (itemMenu) {
      const act = (action, label) => `<button type="button" role="menuitem" data-item-action="${action}"><span>${label}</span></button>`;
      itemMenu.innerHTML = `<button type="button" role="menuitem" data-item-action="open" class="is-default"><img alt="" data-item-menu-icon hidden /><span>Abrir</span></button><i></i>${act("compress", "Enviar para")}<i></i>${act("cut", "Recortar")}${act("copy", "Copiar")}<i></i>${act("delete", "Excluir")}${act("rename", "Renomear")}<i></i>${act("properties", "Propriedades")}`;
    }
    const context = $("#context-menu");
    if (context) {
      const sub = (label, items) => `<div class="context-menu-entry has-submenu"><button type="button" role="menuitem" aria-haspopup="true"><span>${label}</span><b class="w7-sub-arrow"></b></button><div class="context-submenu" role="menu" aria-label="${label}">${items}</div></div>`;
      const item = (action, label, extra = "") => `<button type="button" role="menuitem"${action ? ` data-context-action="${action}"` : " disabled"}><span>${label}</span>${extra}</button>`;
      const w7 = (key, label, icon = "") => `<button type="button" role="menuitem" data-w7-ctx="${key}">${icon ? `<img src="${icon}" alt="" />` : ""}<span>${label}</span></button>`;
      context.innerHTML = [
        sub("Exibir", item("view-large", "Ícones grandes") + item("view-medium", "Ícones médios") + item("view-small", "Ícones pequenos") + "<i></i>" + item("", "Organizar ícones automaticamente") + item("", "Alinhar ícones à grade") + "<i></i>" + item("", "Mostrar ícones da área de trabalho") + item("", "Mostrar gadgets da área de trabalho")),
        sub("Classificar por", item("sort-name", "Nome") + item("sort-manual", "Tamanho") + item("sort-manual", "Tipo de item") + item("sort-date", "Data de modificação")),
        item("refresh", "Atualizar"),
        "<i></i>",
        item("", "Colar"), item("", "Colar atalho"), item("undo-rename", "Desfazer Renomear", "<small>Ctrl+Z</small>"),
        "<i></i>",
        sub("Novo", item("new-folder", "Pasta") + item("", "Atalho") + "<i></i>" + item("new-text", "Documento de Texto")),
        "<i></i>",
        w7("resolution", "Resolução de tela", ICON("this-pc", 16)), w7("gadgets", "Gadgets", ICON("games", 16)), w7("personalize", "Personalizar", ICON("control-panel", 16)),
      ].join("");
      context.addEventListener("click", (event) => {
        const key = event.target.closest("[data-w7-ctx]")?.dataset.w7Ctx;
        if (!key) return;
        context.classList.add("is-hidden");
        if (key === "gadgets") OSLab.shell?.notify?.("Gadgets da Área de Trabalho", "Relógio, Clima e Apresentação de Slides foram removidos pela Microsoft por segurança e não fazem parte do simulador.", "info");
        else openControlPanel("aparencia");
        emit("w7:desktop-menu", { action: key });
      });
    }
    // Computador › clique direito (Abrir, Gerenciar, Propriedades...)
    refs.computerMenu = make("div", "w7-menu w7-computer-menu is-hidden", '<button type="button" class="is-default" data-w7-pc="open">Abrir</button><button type="button" data-w7-pc="manage">Gerenciar</button><i></i><button type="button" data-w7-pc="na">Mapear unidade de rede...</button><button type="button" data-w7-pc="na">Desconectar unidade de rede...</button><i></i><button type="button" data-w7-pc="na">Criar atalho</button><button type="button" data-w7-pc="na">Excluir</button><button type="button" data-w7-pc="na">Renomear</button><i></i><button type="button" data-w7-pc="properties">Propriedades</button>');
    refs.computerMenu.setAttribute("role", "menu");
    $("#desktop").appendChild(refs.computerMenu);
    document.addEventListener("contextmenu", (event) => {
      if (!isWin7() || !event.target.closest?.('.desktop-shortcut[data-app="computer"]')) return;
      event.preventDefault();
      event.stopPropagation();
      closeAll();
      refs.computerMenu.classList.remove("is-hidden");
      refs.computerMenu.style.left = `${Math.round(Math.min(event.clientX, global.innerWidth - refs.computerMenu.offsetWidth - 4))}px`;
      refs.computerMenu.style.top = `${Math.round(Math.min(event.clientY, global.innerHeight - 40 - refs.computerMenu.offsetHeight))}px`;
      emit("w7:computer-menu");
    }, true);
    refs.computerMenu.addEventListener("click", (event) => {
      event.stopPropagation();
      const action = event.target.closest("[data-w7-pc]")?.dataset.w7Pc;
      if (!action) return;
      refs.computerMenu.classList.add("is-hidden");
      if (action === "open") openApp("computer");
      if (action === "properties") openControlPanel("sistema7");
      if (action === "manage") openApp("devicemanager");
      if (action === "na") OSLab.shell?.notify?.("Computador", `“${event.target.closest("[data-w7-pc]").textContent}” não faz parte do simulador.`, "info");
      emit("w7:computer-action", { action });
    });
    document.addEventListener("pointerdown", (event) => { if (!event.target.closest?.(".w7-computer-menu, .w7-start-ctx")) { refs.computerMenu.classList.add("is-hidden"); if (!event.target.closest?.("#start-menu")) refs.startCtx?.classList.add("is-hidden"); } }, true);
    // clique direito na superbar: lista de atalhos do programa ou o menu da barra
    OSLab.events?.subscribe?.("taskbar:context-menu", ({ detail }) => {
      const menu = $("#taskbar-context-menu");
      if (!menu || !isWin7()) return;
      const appId = detail?.appId;
      if (appId) {
        const open = (OSLab.windowManager?.getWindows?.() || []).some((record) => record.definition?.task === appId || record.appId === appId);
        const pinned = isTaskbarPinned(appId);
        menu.innerHTML = `<p class="w7-jump-title">Tarefas</p><button type="button" role="menuitem" data-taskbar-action="open-app"><img src="${esc(appIcon(appId))}" alt="" /><span>${esc(appTitle(appId))}</span></button><button type="button" role="menuitem" data-w7-bar="${pinned ? "unpin" : "pin"}"><img src="${ICON("favorites", 16)}" alt="" /><span>${pinned ? "Desafixar este programa da barra de tarefas" : "Fixar este programa na barra de tarefas"}</span></button>${open ? `<button type="button" role="menuitem" data-taskbar-action="close-app"><b class="w7-x" aria-hidden="true"></b><span>Fechar janela</span></button>` : ""}`;
        menu.classList.add("is-jumplist");
      } else {
        menu.classList.remove("is-jumplist");
        menu.innerHTML = '<button type="button" role="menuitem" disabled><span>Barras de ferramentas</span><b class="w7-sub-arrow"></b></button><i></i><button type="button" role="menuitem" disabled><span>Janelas em cascata</span></button><button type="button" role="menuitem" disabled><span>Mostrar janelas empilhadas</span></button><button type="button" role="menuitem" disabled><span>Mostrar janelas lado a lado</span></button><button type="button" role="menuitem" data-taskbar-action="show-desktop"><span>Mostrar a área de trabalho</span></button><i></i><button type="button" role="menuitem" data-taskbar-action="task-manager"><span>Iniciar Gerenciador de Tarefas</span></button><i></i><button type="button" role="menuitem" disabled><b class="w7-check" aria-hidden="true"></b><span>Bloquear a barra de tarefas</span></button><button type="button" role="menuitem" data-w7-bar="properties"><span>Propriedades</span></button>';
      }
    });
    $("#taskbar-context-menu")?.addEventListener("click", (event) => {
      if (!isWin7()) return;
      const menu = event.currentTarget;
      if (event.target.closest('[data-taskbar-action="show-desktop"]')) { $("#show-desktop-button")?.click(); return; }
      const action = event.target.closest("[data-w7-bar]")?.dataset.w7Bar;
      if (!action) return;
      event.stopImmediatePropagation();
      menu.classList.add("is-hidden");
      if (action === "pin" || action === "unpin") setTaskbarPin(menu.dataset.jump, action === "pin");
      if (action === "properties") openControlPanel("aparencia");
    }, true);
  }

  /* =================== Fixar na barra de tarefas =================== */
  const staticTask = (id) => $(`.taskbar .task-app[data-app="${id}"]:not(.taskbar-dynamic-app):not(.w7-pinned-app):not(.w7-hide)`);
  function isTaskbarPinned(id) { return shell.pinned.includes(id) || Boolean(staticTask(id) && !shell.unpinned.includes(id)); }
  function setTaskbarPin(id, on) {
    if (!id) return;
    if (staticTask(id)) shell.unpinned = on ? shell.unpinned.filter((x) => x !== id) : [...new Set([...shell.unpinned, id])];
    else shell.pinned = on ? [...new Set([...shell.pinned, id])] : shell.pinned.filter((x) => x !== id);
    save();
    applyBar();
    emit("w7:taskbar-pin", { appId: id, pinned: on });
  }
  function applyBar() {
    const taskbar = $(".taskbar");
    if (!taskbar) return;
    $$(".task-app:not(.taskbar-dynamic-app):not(.w7-pinned-app)", taskbar).forEach((button) => button.classList.toggle("w7-unpinned", shell.unpinned.includes(button.dataset.app)));
    $$(".w7-pinned-app", taskbar).forEach((button) => { if (!shell.pinned.includes(button.dataset.app)) button.remove(); });
    const runtime = $("#runtime-taskbar-apps");
    shell.pinned.filter((id) => appInfo(id) && !$(`.w7-pinned-app[data-app="${id}"]`, taskbar)).forEach((id) => {
      const button = make("button", "taskbar-button task-app w7-pinned-app", `<img src="${esc(appIcon(id))}" alt="" />`);
      button.type = "button";
      button.dataset.app = id;
      button.setAttribute("aria-label", appTitle(id));
      button.addEventListener("click", () => OSLab.shell?.activateTask?.(id, id));
      runtime?.parentElement.insertBefore(button, runtime);
    });
    OSLab.shell?.updateTaskbar?.();
  }

  /* =================== Aero Peek e Mostrar área de trabalho =================== */
  function bindPeek() {
    const button = $("#show-desktop-button");
    if (!button) return;
    let timer = 0;
    let hidden = [];
    const stop = () => { global.clearTimeout(timer); document.body.classList.remove("w7-peek"); };
    button.addEventListener("pointerenter", () => {
      if (!isWin7()) return;
      timer = global.setTimeout(() => {
        if (!(OSLab.windowManager?.getWindows?.() || []).some((record) => !record.element.classList.contains("is-minimized"))) return;
        document.body.classList.add("w7-peek");
        emit("w7:peek");
      }, 500);
    });
    button.addEventListener("pointerleave", stop);
    // em captura: o segundo clique devolve as janelas, como no Windows 7
    button.addEventListener("click", (event) => {
      if (!isWin7()) return;
      stop();
      const visible = (OSLab.windowManager?.getWindows?.() || []).filter((record) => !record.element.classList.contains("is-minimized"));
      if (!visible.length && hidden.length) {
        event.stopImmediatePropagation();
        hidden.forEach((id) => OSLab.windowManager.restore(id));
        hidden = [];
        emit("w7:show-desktop", { restored: true });
        return;
      }
      hidden = visible.map((record) => record.windowId);
      emit("w7:show-desktop", { restored: false });
    }, true);
  }

  /* =================== Configurações viram Painel de Controle =================== */
  function routeSettings() {
    const api = OSLab.shell;
    if (!api || api.w7Routed) return;
    const original = api.openSettings;
    const MAP = { home: "home", system: "sistema7", about: "sistema7", "w10-about": "sistema7", network: "central-rede", personalization: "aparencia", apps: "features" };
    api.openSettings = (page = "home") => (isWin7() && MAP[page] ? openControlPanel(MAP[page]) : original.call(api, page));
    api.w7Routed = true;
  }

  /** a trilha volta a barra e o Iniciar ao padrão (Reiniciar missão) */
  function resetShell(parts = ["taskbar", "start"]) {
    if (parts.includes("taskbar")) { shell.pinned = []; shell.unpinned = []; }
    if (parts.includes("start")) { shell.startPinned = clone(SHELL_DEFAULT.startPinned); shell.recent = clone(SHELL_DEFAULT.recent); }
    save();
    applyBar();
    $$(".app-window[data-w10-snap]").forEach((win) => { delete win.dataset.w10Snap; });
  }

  /* =================== Área de trabalho =================== */
  function buildDesktop() {
    $$(".desktop-shortcut[data-app], .task-app[data-app]").forEach((button) => { if (TRAILS.has(button.dataset.app) || HIDDEN_APPS.has(button.dataset.app)) button.classList.add("w7-hide"); });
    $$('.desktop-shortcut[data-app="computer"] span').forEach((label) => { label.textContent = "Computador"; });
    $$('.desktop-shortcut[data-app="explorer"] span').forEach((label) => { label.textContent = "Windows Explorer"; });
  }

  /* =================== Teclado e relógio =================== */
  function bindKeys() {
    document.addEventListener("keydown", (event) => {
      if (!isWin7()) return;
      if (event.key === "Escape") $(".w7-dialog")?.remove();
      // Iniciar aberto + digitar = pesquisa, como no Windows 7
      const start = $("#start-menu");
      if (start && !start.classList.contains("is-hidden") && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest?.("input, textarea")) {
        event.preventDefault();
        refs.search.value += event.key;
        refs.search.focus();
        renderPrograms();
        emit("w7:search", { query: refs.search.value });
      }
      const zone = event.metaKey && { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "top" }[event.key];
      const focused = zone && $(".app-window.is-focused:not(.is-minimized)");
      if (focused) { event.preventDefault(); OSLab.win10?.snapWindow?.(focused, zone); }
    }, true);
  }
  function tick() {
    const now = new Date();
    const hand = (node, deg) => { if (node) node.style.transform = `rotate(${deg}deg)`; };
    $$(".w7-clock").forEach((clock) => {
      hand($(".is-h", clock), (now.getHours() % 12) * 30 + now.getMinutes() / 2);
      hand($(".is-m", clock), now.getMinutes() * 6);
      hand($(".is-s", clock), now.getSeconds() * 6);
    });
    $$("[data-w7-cal-time], [data-w7-dt-time]").forEach((node) => { node.textContent = now.toLocaleTimeString("pt-BR"); });
  }

  OSLab.win7 = { setup, isActive: isWin7, loginError, welcome, resetShell, isTaskbarPinned, setTaskbarPin, openControlPanel, getState: () => clone(shell) };
})(window);
