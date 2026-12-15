/* Modo Windows 10 do OSLab (visual da versão 20H2/22H2).
   - Gerenciador de Inicialização: "Escolher um sistema operacional" (Windows 11 ou Windows 10) ao abrir o OSLab.
   - Tela de bloqueio, entrada com fundo acrílico, "Bem-vindo".
   - Barra de tarefas à esquerda com caixa de pesquisa, Visão de Tarefas, área de notificação e Central de Ações.
   - Iniciar com trilho, lista de aplicativos com letras e blocos (Live Tiles), calendário, rede e volume.
   O Windows 11 continua igual: tudo aqui só liga com html[data-os="win10"]. */
(function createWindows10(global) {
  "use strict";

  const OSLab = global.OSLab = global.OSLab || {};
  const root = document.documentElement;
  const OS_KEY = "oslab.os.v1";
  const TIMER_KEY = "oslab.bootmgr.timer.v1";
  const BOOT_KEY = "oslab.boot.v1";
  const NAMES = { win11: "Windows 11", win10: "Windows 10", win7: "Windows 7" };
  const ICON = (name, size = 48) => `assets/win10/icons/${name}-${size}.png`;
  const glyph = (name) => `<i class="w10-g" style="-webkit-mask-image:url(assets/win10/glyphs/${name}.svg);mask-image:url(assets/win10/glyphs/${name}.svg)" aria-hidden="true"></i>`;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
  const reduced = () => global.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const storage = {
    get(key) { try { return global.localStorage.getItem(key); } catch (_) { return null; } },
    set(key, value) { try { global.localStorage.setItem(key, value); } catch (_) { /* sem armazenamento o OSLab segue */ } },
  };
  const make = (tag, className, html = "") => { const node = document.createElement(tag); if (className) node.className = className; node.innerHTML = html; return node; };
  const isWin10 = () => root.dataset.os === "win10";
  const fold = (text) => String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR");

  // trilhas e programas de apoio das trilhas: no Windows 10 o simulador fica limpo (as trilhas virão depois)
  const TRAILS = new Set(["missions", "exercises", "vpn", "vpnlab", "installlab", "digitallife", "userspermissions", "wifilab", "driverslab", "audiolab", "tasklab", "storelab", "browsertrail", "browsermuseum", "whatsapp", "printer", "aulaonline", "driverinstaller", "audioinstaller", "installer", "progslab", "extlab", "cadlab", "phonelink", "w7lab"]);
  const FOLDERS = {
    accessories: { title: "Acessórios do Windows", apps: ["texteditor"] },
    admin: { title: "Ferramentas Administrativas do Windows", apps: ["sysinfo", "devicemanager"] },
    system: { title: "Sistema do Windows", apps: ["terminal", "controlpanel", "computer", "explorer", "taskmanager"] },
  };
  const IN_FOLDER = new Set(Object.values(FOLDERS).flatMap((folder) => folder.apps));
  const TILE_GROUPS = [
    { title: "Produtividade", tiles: [["google", "medium"], ["explorer", "medium"], ["texteditor", "medium"], ["settings", "medium"], ["controlpanel", "medium"], ["computer", "medium"]] },
    { title: "Explorar", tiles: [["msstore", "wide"], ["taskmanager", "medium"]] },
  ];
  // blocos do Iniciar, barra de tarefas (fixados, pesquisa, Cortana, Visão de Tarefas): o aluno muda e fica salvo
  const TILES_KEY = "oslab.w10.tiles.v1";
  const BAR_KEY = "oslab.w10.taskbar.v1";
  const TILE_SIZES = { small: "Pequeno", medium: "Médio", wide: "Largo", large: "Grande" };
  const BAR_DEFAULT = { pinned: [], unpinned: [], search: "box", cortana: true, taskview: true };
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const loadJson = (key, fallback) => { try { const value = JSON.parse(storage.get(key)); return value && typeof value === "object" ? value : clone(fallback); } catch (_) { return clone(fallback); } };
  let tiles = loadJson(TILES_KEY, TILE_GROUPS);
  let bar = { ...BAR_DEFAULT, ...loadJson(BAR_KEY, BAR_DEFAULT) };
  const emit = (type, detail = {}) => OSLab.events?.emit?.(type, detail, "win10");
  const APP_ICONS = { computer: "this-pc", explorer: "file-explorer", recycle: "recycle-empty", taskmanager: "task-manager", msstore: "store", controlpanel: "control-panel", texteditor: "notepad", terminal: "cmd" };
  const LIGHT_ICON = { settings: "assets/win10/icons/settings-light.svg" };

  /* =================== Gerenciador de Inicialização =================== */
  function savedOs() { const value = storage.get(OS_KEY); return NAMES[value] ? value : "win11"; }
  function secondsText(total) {
    if (total < 60) return `${total} ${total === 1 ? "segundo" : "segundos"}`;
    const minutes = Math.floor(total / 60); const rest = total % 60;
    return `${minutes} ${minutes === 1 ? "minuto" : "minutos"}${rest ? ` e ${rest} ${rest === 1 ? "segundo" : "segundos"}` : ""}`;
  }
  function bootManager() {
    return new Promise((resolve) => {
      const screen = make("div", "w10-bootmgr");
      screen.setAttribute("role", "dialog");
      screen.setAttribute("aria-label", "Gerenciador de Inicialização do Windows");
      document.body.appendChild(screen);
      let page = "main";
      let selected = 0;
      let remaining = Number(storage.get(TIMER_KEY)) || 30;
      let timer = null;
      const order = () => { const first = savedOs(); return [first, ...Object.keys(NAMES).filter((os) => os !== first)]; };
      const tile = (src) => `<img src="${src}" alt="" />`;
      const back = '<button type="button" class="w10-bootmgr-back" data-boot-page="main" aria-label="Voltar"><span>' + glyph("back") + "</span></button>";
      const pages = {
        main: () => `<h1>Escolher um sistema operacional</h1><p class="w10-bootmgr-timer${timer ? "" : " is-hidden"}"></p><div class="w10-bootmgr-list" role="listbox" aria-label="Sistemas operacionais">${order().map((os) => `<button type="button" role="option" class="w10-bootmgr-entry" data-boot-os="${os}">${tile(`assets/win10/bootmgr-${os}.svg`)}<span>${NAMES[os]}</span></button>`).join("")}</div><button type="button" class="w10-bootmgr-link w10-bootmgr-entry" data-boot-page="options">Alterar padrões ou escolher outras opções</button>`,
        options: () => `<header>${back.replace('data-boot-page="main"', 'data-boot-page="main"')}<h1>Opções</h1></header><div class="w10-bootmgr-list"><button type="button" class="w10-bootmgr-entry" data-boot-page="timer"><span class="w10-bootmgr-tile">${glyph("clock")}</span><span>Alterar o temporizador<small>Atual: ${secondsText(Number(storage.get(TIMER_KEY)) || 30)}</small></span></button><button type="button" class="w10-bootmgr-entry" data-boot-page="default">${tile("assets/win10/bootmgr-win10.svg")}<span>Escolher um sistema operacional padrão<small>Atual: ${NAMES[savedOs()]}</small></span></button></div>`,
        timer: () => `<header>${back.replace('data-boot-page="main"', 'data-boot-page="options"')}<h1>Alterar o temporizador</h1></header><div class="w10-bootmgr-list">${[[300, "5 minutos"], [30, "30 segundos"], [5, "5 segundos"]].map(([value, label]) => `<button type="button" class="w10-bootmgr-entry is-text" data-boot-timer="${value}"><span>${label}</span></button>`).join("")}</div>`,
        default: () => `<header>${back.replace('data-boot-page="main"', 'data-boot-page="options"')}<h1>Escolher um sistema operacional padrão</h1></header><div class="w10-bootmgr-list">${order().map((os) => `<button type="button" class="w10-bootmgr-entry" data-boot-default="${os}">${tile(`assets/win10/bootmgr-${os}.svg`)}<span>${NAMES[os]}</span></button>`).join("")}</div>`,
      };
      const entries = () => $$(".w10-bootmgr-entry", screen);
      function select(index) {
        const list = entries();
        selected = (index + list.length) % list.length;
        list.forEach((entry, i) => { entry.classList.toggle("is-selected", i === selected); entry.setAttribute("aria-selected", String(i === selected)); });
        list[selected]?.focus({ preventScroll: true });
      }
      function render(next = page) {
        page = next;
        screen.dataset.page = page;
        screen.innerHTML = pages[page]();
        updateTimer();
        select(0);
      }
      function updateTimer() {
        const label = $(".w10-bootmgr-timer", screen);
        if (label) label.textContent = `O ${NAMES[order()[0]]} será executado automaticamente em ${secondsText(remaining)}.`;
      }
      function stopTimer() { global.clearInterval(timer); timer = null; $(".w10-bootmgr-timer", screen)?.classList.add("is-hidden"); }
      function boot(os) {
        stopTimer();
        global.removeEventListener("keydown", onKey, true);
        storage.set(OS_KEY, os);
        screen.classList.add("is-leaving");
        global.setTimeout(() => { screen.remove(); resolve(os); }, reduced() ? 0 : 260);
      }
      function activate(button) {
        if (!button) return;
        if (button.dataset.bootOs) return boot(button.dataset.bootOs);
        stopTimer();
        if (button.dataset.bootPage) return render(button.dataset.bootPage);
        if (button.dataset.bootTimer) { storage.set(TIMER_KEY, button.dataset.bootTimer); return render("options"); }
        if (button.dataset.bootDefault) { storage.set(OS_KEY, button.dataset.bootDefault); return render("options"); }
      }
      function onKey(event) {
        // o campo de senha está atrás: as teclas são do menu de inicialização enquanto ele estiver aberto
        event.stopPropagation();
        if (["ArrowDown", "ArrowUp", "Enter", "Escape", "Tab", " "].includes(event.key)) event.preventDefault();
        stopTimer();
        if (event.key === "ArrowDown" || (event.key === "Tab" && !event.shiftKey)) select(selected + 1);
        if (event.key === "ArrowUp" || (event.key === "Tab" && event.shiftKey)) select(selected - 1);
        if (event.key === "Enter" || event.key === " ") activate(entries()[selected]);
        if (event.key === "Escape" && page !== "main") render(page === "options" ? "main" : "options");
      }
      screen.addEventListener("click", (event) => activate(event.target.closest("button")));
      screen.addEventListener("pointerover", (event) => { const index = entries().indexOf(event.target.closest(".w10-bootmgr-entry")); if (index >= 0 && index !== selected) select(index); });
      global.addEventListener("keydown", onKey, true);
      timer = global.setInterval(() => {
        remaining -= 1;
        updateTimer();
        if (remaining <= 0) boot(order()[0]);
      }, 1000);
      render("main");
    });
  }

  /** decide o sistema: ?os=win10 na URL, reinício (continua no mesmo) ou o menu de inicialização */
  function choose() {
    const requested = new URLSearchParams(global.location.search).get("os");
    let restarting = false;
    try { restarting = Boolean(global.sessionStorage.getItem(BOOT_KEY)); } catch (_) { restarting = false; }
    const pick = NAMES[requested] ? Promise.resolve(requested) : restarting ? Promise.resolve(savedOs()) : bootManager();
    return pick.then((os) => { apply(os); return os; });
  }

  function apply(os) {
    root.dataset.os = os;
    if (os === "win10") setup();
    if (os === "win7") OSLab.win7?.setup?.();
  }

  /* =================== Montagem do Windows 10 =================== */
  let ready = false;
  const refs = {};
  function setup() {
    if (ready) return;
    ready = true;
    document.title = "Entrar — OSLab";
    swapIcons();
    buildLogin();
    buildTaskbar();
    buildStart();
    buildSearch();
    buildCalendar();
    buildActionCenter();
    buildTrayFlyouts();
    buildMenus();
    buildDesktop();
    bindGlobalKeys();
    bindSnap();
    applyBar();
    OSLab.events?.subscribe?.("volume:changed", updateTray);
    OSLab.network?.subscribe?.(() => { updateTray(); if (!refs.network.classList.contains("is-hidden")) renderNetwork(); syncActionTiles(); });
    OSLab.events?.subscribe?.("app:registered", () => { if (!$("#start-menu").classList.contains("is-hidden")) renderStartList(); });
    global.setInterval(tick, 1000);
    tick();
    updateTray();
  }

  function swapIcons() {
    const definitions = OSLab.apps?.definitions || {};
    Object.entries(APP_ICONS).forEach(([id, name]) => { if (definitions[id]) definitions[id].icon = ICON(name); });
    if (definitions.settings) definitions.settings.icon = "assets/win10/icons/settings.svg";
    if (definitions.computer) definitions.computer.title = "Este Computador";
    if (definitions.texteditor) definitions.texteditor.title = "Bloco de Notas";
    if (definitions.terminal) definitions.terminal.title = "Prompt de Comando";
    OSLab.icons?.override?.({ taskmanager: ICON("task-manager"), explorer: ICON("file-explorer"), folder: ICON("folder"), txt: ICON("text"), zip: ICON("zip"), image: ICON("image-file"), file: ICON("file"), pdf: ICON("file"), docx: ICON("file") });
    OSLab.apps?.synchronizeStaticEntries?.(document);
    $$('.task-app[data-app="settings"] img').forEach((image) => { image.src = LIGHT_ICON.settings; });
  }
  const appInfo = (id) => OSLab.apps?.get?.(id);
  const appIcon = (id, dark = true) => (dark && LIGHT_ICON[id]) || appInfo(id)?.icon || ICON("file");
  function openApp(id) { OSLab.shell?.closeFlyouts?.(); OSLab.events?.emit?.("start:app-opened", { appId: id }, "startMenu"); OSLab.shell?.openApp?.(id); }
  function closeAll() { OSLab.shell?.closeFlyouts?.(); }
  /** abre um painel do Windows 10 fechando os outros (os do Windows 11 incluídos) */
  function openFlyout(panel, trigger) {
    const willOpen = panel.classList.contains("is-hidden");
    OSLab.shell?.closeFlyouts?.(willOpen ? panel : null);
    panel.classList.toggle("is-hidden", !willOpen);
    trigger?.setAttribute("aria-expanded", String(willOpen));
    return willOpen;
  }

  /* =================== Bloqueio e entrada =================== */
  function buildLogin() {
    const screen = $("#login-screen");
    const card = $("#login-form");
    if (!screen || !card) return;
    refs.lock = make("div", "w10-lock", '<div class="w10-lock-clock"><strong data-w10-lock-time></strong><span data-w10-lock-date></span></div><div class="w10-lock-status">' + glyph("wifi") + glyph("battery-charging") + "</div>");
    refs.lock.setAttribute("role", "button");
    refs.lock.setAttribute("aria-label", "Tela de bloqueio. Clique ou pressione uma tecla para entrar.");
    screen.appendChild(refs.lock);
    const row = $(".password-row", card);
    const input = $("#password", card);
    const reveal = make("button", "w10-reveal", glyph("reveal"));
    reveal.type = "button";
    reveal.setAttribute("aria-label", "Mostrar senha");
    row?.insertBefore(reveal, $(".login-submit", row));
    const showPassword = (on) => { if (input) input.type = on ? "text" : "password"; };
    reveal.addEventListener("pointerdown", (event) => { event.preventDefault(); showPassword(true); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((type) => reveal.addEventListener(type, () => showPassword(false)));
    input?.addEventListener("input", () => reveal.classList.toggle("is-visible", Boolean(input.value)));
    refs.loginExtra = make("div", "w10-login-extra", '<div class="w10-login-error" hidden><p>A senha está incorreta. Tente novamente.</p><button type="button" data-w10-login-ok>OK</button></div><div class="w10-login-welcome" hidden><div class="win-spinner" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><span>Bem-vindo</span></div>');
    card.appendChild(refs.loginExtra);
    $("[data-w10-login-ok]", refs.loginExtra).addEventListener("click", hideLoginError);
    const icons = $(".login-system-icons", screen);
    if (icons) {
      icons.innerHTML = `<button type="button" aria-label="Rede">${glyph("wifi")}</button><button type="button" aria-label="Facilidade de Acesso">${glyph("easeofaccess")}</button><button type="button" aria-label="Energia" data-w10-login-power>${glyph("power")}</button>`;
      refs.loginPower = make("div", "w10-menu w10-login-power is-hidden", '<button type="button" data-w10-power="sleep">Suspender</button><button type="button" data-w10-power="shutdown">Desligar</button><button type="button" data-w10-power="restart">Reiniciar</button>');
      screen.appendChild(refs.loginPower);
      $("[data-w10-login-power]", icons).addEventListener("click", (event) => { event.stopPropagation(); refs.loginPower.classList.toggle("is-hidden"); });
      refs.loginPower.addEventListener("click", (event) => { const kind = event.target.closest("[data-w10-power]")?.dataset.w10Power; refs.loginPower.classList.add("is-hidden"); if (kind) OSLab.shell?.power?.(kind); });
      screen.addEventListener("click", (event) => { if (!event.target.closest("[data-w10-login-power]")) refs.loginPower.classList.add("is-hidden"); });
    }
    refs.lock.addEventListener("click", dismissLock);
    refs.lock.addEventListener("pointerdown", startLockDrag);
    // a tela de bloqueio volta sempre que a tela de entrada aparece (início, Bloquear, Sair, trocar de usuário)
    let wasVisible = false;
    const visible = () => !screen.classList.contains("is-hidden") && !screen.classList.contains("is-booting");
    new MutationObserver(() => { const now = visible(); if (now && !wasVisible) showLock(); wasVisible = now; }).observe(screen, { attributes: true, attributeFilter: ["class"] });
    wasVisible = visible();
    if (wasVisible) showLock();
  }
  let lockShown = false;
  function showLock() {
    lockShown = true;
    hideLoginError();
    refs.loginExtra.querySelector(".w10-login-welcome").hidden = true;
    $("#login-form")?.classList.remove("is-welcome", "is-error");
    refs.lock.classList.remove("is-gone", "is-lifting");
    refs.lock.style.transform = "";
    tick();
    document.title = "OSLab";
  }
  function dismissLock() {
    if (!lockShown) return;
    lockShown = false;
    emit("w10:lock-dismissed");
    refs.lock.style.transform = "";
    refs.lock.classList.add("is-lifting");
    document.title = "Entrar — OSLab";
    global.setTimeout(() => { refs.lock.classList.add("is-gone"); refs.lock.classList.remove("is-lifting"); $("#password")?.focus(); }, reduced() ? 0 : 380);
  }
  /** arrastar a cortina para cima, como no toque do Windows 10 */
  function startLockDrag(event) {
    if (!lockShown || event.button > 0) return;
    const startY = event.clientY;
    let moved = 0;
    const move = (e) => { moved = Math.min(0, e.clientY - startY); refs.lock.style.transform = `translateY(${moved}px)`; };
    const up = () => { document.removeEventListener("pointermove", move); if (moved < -8) dismissLock(); else refs.lock.style.transform = ""; };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up, { once: true });
  }
  function loginError() {
    const card = $("#login-form");
    card?.classList.add("is-error");
    $(".w10-login-error", refs.loginExtra).hidden = false;
    $("[data-w10-login-ok]", refs.loginExtra).focus();
  }
  function hideLoginError() {
    const card = $("#login-form");
    if (!card) return;
    const wasError = card.classList.contains("is-error");
    card.classList.remove("is-error");
    $(".w10-login-error", refs.loginExtra).hidden = true;
    if (wasError) { const input = $("#password"); input.value = ""; input.dispatchEvent(new Event("input")); input.focus(); }
  }
  function welcome() {
    const card = $("#login-form");
    card?.classList.add("is-welcome");
    $(".w10-login-welcome", refs.loginExtra).hidden = false;
    return new Promise((resolve) => global.setTimeout(() => {
      card?.classList.remove("is-welcome");
      $(".w10-login-welcome", refs.loginExtra).hidden = true;
      resolve();
      emit("w10:signed-in");
    }, reduced() ? 300 : 1500));
  }

  /* =================== Barra de tarefas =================== */
  function buildTaskbar() {
    const taskbar = $(".taskbar");
    const center = $(".taskbar-center", taskbar);
    const right = $(".taskbar-right", taskbar);
    const start = $("#start-button");
    if (!taskbar || !center || !right || !start) return;
    start.innerHTML = '<i class="w10-start-logo" aria-hidden="true"></i>';
    start.setAttribute("aria-label", "Iniciar");
    const search = make("label", "w10-searchbox", `${glyph("search")}<input type="text" placeholder="Digite aqui para pesquisar" aria-label="Digite aqui para pesquisar" autocomplete="off" spellcheck="false" />`);
    const cortana = make("button", "taskbar-button w10-cortana", '<i class="w10-cortana-ring" aria-hidden="true"></i>');
    cortana.type = "button"; cortana.setAttribute("aria-label", "Converse com a Cortana");
    const taskView = make("button", "taskbar-button w10-taskview-button", glyph("taskview"));
    taskView.type = "button"; taskView.setAttribute("aria-label", "Visão de Tarefas");
    start.after(search, cortana, taskView);
    refs.searchInput = $("input", search);
    refs.searchBox = search;
    const tray = make("div", "w10-tray", `
      <button type="button" class="w10-tray-chevron" aria-label="Mostrar ícones ocultos">${glyph("chevron-up")}</button>
      <button type="button" class="w10-tray-icon" data-w10-tray="battery" aria-label="Bateria: 100% disponível (conectado)">${glyph("battery-charging")}</button>
      <button type="button" class="w10-tray-icon" data-w10-tray="network" aria-label="Rede" aria-expanded="false"><span data-w10-net-icon>${glyph("wifi")}</span></button>
      <button type="button" class="w10-tray-icon" data-w10-tray="volume" aria-label="Alto-falantes" aria-expanded="false"><span data-w10-vol-icon>${glyph("vol3")}</span></button>
      <button type="button" class="w10-tray-lang" aria-label="Português (Brasil) — Teclado ABNT2"><span>POR</span><span>PTB2</span></button>`);
    right.insertBefore(tray, $("#clock-button"));
    const actionButton = make("button", "w10-ac-button", glyph("actioncenter"));
    actionButton.type = "button"; actionButton.setAttribute("aria-label", "Central de Ações"); actionButton.setAttribute("aria-expanded", "false");
    right.insertBefore(actionButton, $("#show-desktop-button"));
    refs.tray = tray; refs.acButton = actionButton;
    refs.taskView = taskView;
    taskView.addEventListener("click", (event) => { event.stopPropagation(); toggleTaskView(); });
    cortana.addEventListener("click", (event) => { event.stopPropagation(); refs.searchInput.focus(); });
    $(".w10-tray-chevron", tray).addEventListener("click", (event) => { event.stopPropagation(); openFlyout(refs.overflow, event.currentTarget); });
    $('[data-w10-tray="network"]', tray).addEventListener("click", (event) => { event.stopPropagation(); if (openFlyout(refs.network, event.currentTarget)) renderNetwork(); });
    $('[data-w10-tray="volume"]', tray).addEventListener("click", (event) => { event.stopPropagation(); if (openFlyout(refs.volume, event.currentTarget)) renderVolume(); });
    $('[data-w10-tray="battery"]', tray).addEventListener("click", (event) => { event.stopPropagation(); openFlyout(refs.battery, event.currentTarget); });
    actionButton.addEventListener("click", (event) => { event.stopPropagation(); if (openFlyout(refs.actionCenter, actionButton)) { syncActionTiles(); emit("w10:action-center"); } });
    $("#clock-button")?.addEventListener("click", () => global.setTimeout(() => { renderCalendar(); if (!$("#calendar-panel").classList.contains("is-hidden")) emit("w10:calendar"); }, 0));
  }
  function updateTray() {
    if (!refs.tray) return;
    const audio = OSLab.shell?.getAudioState?.() || { volume: 50, muted: false };
    const volumeGlyph = audio.muted ? "mute" : audio.volume === 0 ? "vol0" : audio.volume < 34 ? "vol1" : audio.volume < 67 ? "vol2" : "vol3";
    $("[data-w10-vol-icon]", refs.tray).innerHTML = glyph(volumeGlyph);
    $('[data-w10-tray="volume"]', refs.tray).setAttribute("aria-label", `Alto-falantes: ${audio.muted ? "sem áudio" : `${audio.volume}%`}`);
    const net = OSLab.network?.getSnapshot?.();
    if (!net) return;
    const current = net.availableNetworks?.find((network) => network.ssid === net.connectedSsid);
    const netGlyph = net.airplaneMode ? "airplane" : net.connectionType === "ethernet" && net.ethernetCableConnected ? "ethernet" : current ? signalGlyph(current.signal) : "globe";
    $("[data-w10-net-icon]", refs.tray).innerHTML = glyph(netGlyph);
    $('[data-w10-tray="network"]', refs.tray).setAttribute("aria-label", net.airplaneMode ? "Modo avião" : current ? `${current.ssid}: Acesso à Internet` : "Não conectado — Nenhuma conexão disponível");
    $$(".w10-lock-status, .login-system-icons button:first-child").forEach((node) => { const first = node.querySelector(".w10-g"); if (first) first.outerHTML = glyph(netGlyph); });
  }
  const signalGlyph = (signal) => (signal >= 80 ? "wifi" : signal >= 60 ? "wifi3" : signal >= 40 ? "wifi2" : "wifi1");

  /* Visão de Tarefas: janelas abertas em miniatura e "Nova área de trabalho" */
  function toggleTaskView(force) {
    let view = $(".w10-taskview");
    const open = force ?? !view;
    if (!open) { view?.remove(); refs.taskView?.classList.remove("is-active"); return; }
    closeAll();
    const windows = OSLab.windowManager?.getWindows?.() || [];
    view = make("div", "w10-taskview", `<button type="button" class="w10-taskview-new">${glyph("add")}<span>Nova área de trabalho</span></button><div class="w10-taskview-grid">${windows.length ? windows.map((record) => `<button type="button" class="w10-taskview-card" data-w10-window="${esc(record.windowId || record.appId)}"><span class="w10-taskview-title"><img src="${esc(record.definition?.icon || appIcon(record.appId, false))}" alt="" /><span>${esc(record.element?.querySelector('[data-window-role="title"]')?.textContent || record.definition?.title || "")}</span></span><span class="w10-taskview-thumb"><img src="${esc(record.definition?.icon || appIcon(record.appId, false))}" alt="" /></span><span class="w10-taskview-close" data-w10-close aria-label="Fechar">${glyph("close")}</span></button>`).join("") : '<p class="w10-taskview-empty">Nenhum aplicativo aberto</p>'}</div>`);
    view.setAttribute("role", "dialog");
    view.setAttribute("aria-label", "Visão de Tarefas");
    $("#desktop").appendChild(view);
    refs.taskView?.classList.add("is-active");
    emit("w10:taskview", { windows: windows.length });
    view.addEventListener("click", (event) => {
      const card = event.target.closest("[data-w10-window]");
      if (card && event.target.closest("[data-w10-close]")) { OSLab.windowManager.close(card.dataset.w10Window); card.remove(); if (!$(".w10-taskview-card", view)) toggleTaskView(false); return; }
      if (card) { OSLab.windowManager.restore(card.dataset.w10Window); emit("w10:taskview-pick", { appId: windows.find((record) => (record.windowId || record.appId) === card.dataset.w10Window)?.appId }); }
      if (event.target.closest(".w10-taskview-new")) OSLab.shell?.notify?.("Áreas de trabalho virtuais", "Neste simulador há uma área de trabalho. No Windows 10 real, Win+Ctrl+D cria outra.", "info");
      toggleTaskView(false);
    });
  }

  /* =================== Iniciar =================== */
  function buildStart() {
    const menu = $("#start-menu");
    if (!menu) return;
    refs.start = make("div", "w10-start", `
      <nav class="w10-start-rail" aria-label="Iniciar">
        <button type="button" class="w10-rail-item" data-w10-rail="expand" aria-label="Expandir">${glyph("hamburger")}<span>INICIAR</span></button>
        <span class="w10-rail-spacer"></span>
        <button type="button" class="w10-rail-item w10-rail-user" data-w10-rail="user"><img alt="" data-w10-avatar /><span data-w10-username></span></button>
        <button type="button" class="w10-rail-item" data-w10-rail="documents">${glyph("document")}<span>Documentos</span></button>
        <button type="button" class="w10-rail-item" data-w10-rail="pictures">${glyph("pictures")}<span>Imagens</span></button>
        <button type="button" class="w10-rail-item" data-w10-rail="settings">${glyph("settings")}<span>Configurações</span></button>
        <button type="button" class="w10-rail-item" data-w10-rail="power">${glyph("power")}<span>Energia</span></button>
      </nav>
      <div class="w10-start-list" role="list" aria-label="Todos os aplicativos"></div>
      <div class="w10-start-tiles" aria-label="Blocos"></div>
      <div class="w10-start-letters is-hidden" aria-label="Ir para a letra"></div>`);
    menu.appendChild(refs.start);
    refs.startList = $(".w10-start-list", refs.start);
    refs.letters = $(".w10-start-letters", refs.start);
    renderTiles();
    renderStartList();
    // o Iniciar renderiza ao abrir (programas instalados mudam a lista)
    new MutationObserver(() => {
      const open = !menu.classList.contains("is-hidden");
      if (open) { renderStartList(); updateIdentity(); refs.start.classList.remove("is-expanded"); refs.letters.classList.add("is-hidden"); refs.startList.scrollTop = 0; }
    }).observe(menu, { attributes: true, attributeFilter: ["class"] });
    refs.start.addEventListener("click", onStartClick);
    refs.start.addEventListener("mouseleave", () => refs.start.classList.remove("is-expanded"));
    refs.start.addEventListener("contextmenu", onStartContext);
    refs.startCtx = make("div", "w10-menu w10-start-ctx is-hidden");
    refs.startCtx.setAttribute("role", "menu");
    $("#desktop").appendChild(refs.startCtx);
    refs.startCtx.addEventListener("click", onStartCtxClick);
    new MutationObserver(() => { if (menu.classList.contains("is-hidden")) refs.startCtx.classList.add("is-hidden"); }).observe(menu, { attributes: true, attributeFilter: ["class"] });
  }
  /* blocos: Fixar em Iniciar, Redimensionar, Desafixar (o Windows 11 trocou por uma grade de ícones sem tamanhos) */
  const tileOf = (id) => tiles.flatMap((group) => group.tiles).find(([app]) => app === id);
  function saveTiles() { storage.set(TILES_KEY, JSON.stringify(tiles)); renderTiles(); }
  function pinTile(id) { if (tileOf(id)) return; (tiles[tiles.length - 1] || (tiles[0] = { title: "", tiles: [] })).tiles.push([id, "medium"]); saveTiles(); emit("w10:tile-pin", { appId: id }); }
  function unpinTile(id) { tiles.forEach((group) => { group.tiles = group.tiles.filter(([app]) => app !== id); }); saveTiles(); emit("w10:tile-unpin", { appId: id }); }
  function resizeTile(id, size) { const tile = tileOf(id); if (!tile) return; tile[1] = size; saveTiles(); emit("w10:tile-resize", { appId: id, size }); }
  function onStartContext(event) {
    const target = event.target.closest(".w10-tile[data-w10-app], .w10-start-app[data-w10-app]");
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    const id = target.dataset.w10App;
    const isTile = target.classList.contains("w10-tile");
    const pinnedBar = isTaskbarPinned(id);
    const sub = (label, items) => `<div class="w10-ctx-sub-host"><button type="button" role="menuitem" aria-haspopup="true" data-w10-ctx-sub><span>${label}</span>${glyph("chevron-right")}</button><div class="w10-menu w10-ctx-sub" role="menu">${items}</div></div>`;
    const more = sub("Mais", `<button type="button" role="menuitem" data-w10-ctx="${pinnedBar ? "bar-unpin" : "bar-pin"}">${glyph("pin")}<span>${pinnedBar ? "Desafixar da barra de tarefas" : "Fixar na barra de tarefas"}</span></button>`);
    refs.startCtx.dataset.app = id;
    refs.startCtx.innerHTML = isTile
      ? `<button type="button" role="menuitem" data-w10-ctx="unpin">${glyph("pin")}<span>Desafixar de Iniciar</span></button>${sub("Redimensionar", Object.entries(TILE_SIZES).map(([size, label]) => `<button type="button" role="menuitemradio" aria-checked="${tileOf(id)?.[1] === size}" data-w10-ctx="size-${size}"><b class="w10-check">${tileOf(id)?.[1] === size ? glyph("checkmark") : ""}</b><span>${label}</span></button>`).join(""))}${more}`
      : `<button type="button" role="menuitem" data-w10-ctx="${tileOf(id) ? "unpin" : "pin"}">${glyph("pin")}<span>${tileOf(id) ? "Desafixar de Iniciar" : "Fixar em Iniciar"}</span></button>${more}`;
    refs.startCtx.classList.remove("is-hidden");
    refs.startCtx.style.left = `${Math.round(Math.min(event.clientX, global.innerWidth - 430))}px`;
    refs.startCtx.style.top = `${Math.round(Math.min(event.clientY, global.innerHeight - 48 - refs.startCtx.offsetHeight))}px`;
  }
  function onStartCtxClick(event) {
    event.stopPropagation();
    const subButton = event.target.closest("[data-w10-ctx-sub]");
    if (subButton) { const hostNode = subButton.parentElement; const open = !hostNode.classList.contains("is-open"); $$(".w10-ctx-sub-host", refs.startCtx).forEach((node) => node.classList.remove("is-open")); hostNode.classList.toggle("is-open", open); return; }
    const action = event.target.closest("[data-w10-ctx]")?.dataset.w10Ctx;
    const id = refs.startCtx.dataset.app;
    if (!action || !id) return;
    refs.startCtx.classList.add("is-hidden");
    if (action === "pin") pinTile(id);
    if (action === "unpin") unpinTile(id);
    if (action.startsWith("size-")) resizeTile(id, action.slice(5));
    if (action === "bar-pin" || action === "bar-unpin") setTaskbarPin(id, action === "bar-pin");
  }
  function startApps() {
    const ids = new Set($$("#start-apps [data-app]").map((button) => button.dataset.app));
    ["texteditor", "terminal", "taskmanager", "computer", "explorer", "controlpanel", "sysinfo", "devicemanager", "settings", "msstore", "google"].forEach((id) => ids.add(id));
    return [...ids].filter((id) => !TRAILS.has(id) && id !== "recycle" && appInfo(id)).map((id) => {
      const installed = $(`#start-apps .installed-start-app[data-app="${id}"]`);
      return { id, title: installed?.textContent.trim() || appInfo(id).title, icon: installed?.querySelector("img")?.getAttribute("src") || appIcon(id) };
    });
  }
  function renderStartList() {
    if (!refs.startList) return;
    const apps = startApps();
    const entries = [
      ...apps.filter((app) => !IN_FOLDER.has(app.id)).map((app) => ({ kind: "app", ...app })),
      ...Object.entries(FOLDERS).map(([key, folder]) => ({ kind: "folder", key, title: folder.title, apps: folder.apps.map((id) => apps.find((app) => app.id === id)).filter(Boolean) })).filter((folder) => folder.apps.length),
    ].sort((a, b) => fold(a.title).localeCompare(fold(b.title), "pt-BR"));
    const openFolders = new Set($$(".w10-start-folder.is-open", refs.startList).map((node) => node.dataset.w10Folder));
    let letter = "";
    const html = [];
    entries.forEach((entry) => {
      const first = fold(entry.title).charAt(0).toUpperCase();
      const head = /[A-Z]/.test(first) ? first : "#";
      if (head !== letter) { letter = head; html.push(`<button type="button" class="w10-start-letter" data-w10-letter="${head}" id="w10-letter-${head === "#" ? "num" : head}">${head}</button>`); }
      if (entry.kind === "app") html.push(`<button type="button" class="w10-start-app" data-w10-app="${esc(entry.id)}"><img src="${esc(entry.icon)}" alt="" /><span>${esc(entry.title)}</span></button>`);
      else html.push(`<div class="w10-start-folder${openFolders.has(entry.key) ? " is-open" : ""}" data-w10-folder="${entry.key}"><button type="button" class="w10-start-app" data-w10-toggle-folder aria-expanded="${openFolders.has(entry.key)}"><img src="${ICON("folder")}" alt="" /><span>${esc(entry.title)}</span>${glyph("chevron-down-small")}</button><div class="w10-start-folder-items">${entry.apps.map((app) => `<button type="button" class="w10-start-app is-child" data-w10-app="${esc(app.id)}"><img src="${esc(app.icon)}" alt="" /><span>${esc(app.title)}</span></button>`).join("")}</div></div>`);
    });
    refs.startList.innerHTML = html.join("");
    const present = new Set(entries.map((entry) => { const first = fold(entry.title).charAt(0).toUpperCase(); return /[A-Z]/.test(first) ? first : "#"; }));
    refs.letters.innerHTML = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((char) => `<button type="button" data-w10-jump="${char}"${present.has(char) ? "" : " disabled"}>${char}</button>`).join("") + `<button type="button" disabled>${glyph("globe")}</button>`;
  }
  function renderTiles() {
    const container = $(".w10-start-tiles", refs.start);
    container.innerHTML = tiles.filter((group) => group.tiles.length).map((group) => `<section class="w10-tile-group"><h3>${esc(group.title)}</h3><div class="w10-tile-grid">${group.tiles.filter(([id]) => appInfo(id)).map(([id, size]) => `<button type="button" class="w10-tile is-${size}" data-w10-app="${id}"><img src="${esc(appIcon(id))}" alt="" /><span>${esc(appInfo(id).title)}</span></button>`).join("")}</div></section>`).join("");
  }
  function updateIdentity() {
    const current = OSLab.users?.getCurrent?.() || OSLab.users?.getSelected?.();
    if (!current) return;
    $$("[data-w10-avatar]").forEach((image) => { image.src = current.avatar; });
    $$("[data-w10-username]").forEach((label) => { label.textContent = current.displayName; });
  }
  function onStartClick(event) {
    event.stopPropagation();
    if (!refs.startCtx.classList.contains("is-hidden")) { refs.startCtx.classList.add("is-hidden"); return; }
    const app = event.target.closest("[data-w10-app]")?.dataset.w10App;
    if (app) return openApp(app);
    const folderButton = event.target.closest("[data-w10-toggle-folder]");
    if (folderButton) { const folder = folderButton.closest(".w10-start-folder"); folder.classList.toggle("is-open"); folderButton.setAttribute("aria-expanded", String(folder.classList.contains("is-open"))); emit("w10:start-folder", { key: folder.dataset.w10Folder, open: folder.classList.contains("is-open") }); return; }
    if (event.target.closest("[data-w10-letter]")) { refs.letters.classList.remove("is-hidden"); emit("w10:start-letters"); return; }
    const jump = event.target.closest("[data-w10-jump]")?.dataset.w10Jump;
    if (jump) { refs.letters.classList.add("is-hidden"); $(`#w10-letter-${jump === "#" ? "num" : jump}`)?.scrollIntoView({ block: "start" }); emit("w10:start-jump", { letter: jump }); return; }
    if (event.target.closest(".w10-start-letters")) { refs.letters.classList.add("is-hidden"); return; }
    const rail = event.target.closest("[data-w10-rail]")?.dataset.w10Rail;
    if (rail === "expand") refs.start.classList.toggle("is-expanded");
    if (rail === "documents") { closeAll(); OSLab.shell?.openFolder?.(OSLab.fileSystem?.roots?.documents || "documents"); }
    if (rail === "pictures") { closeAll(); OSLab.shell?.openFolder?.(OSLab.fileSystem?.roots?.pictures || "pictures"); }
    if (rail === "settings") openApp("settings");
    if (rail === "power") showStartMenu($("#power-menu"), event.target.closest("[data-w10-rail]"));
    if (rail === "user") { renderAccountMenu(); showStartMenu($("#profile-menu"), event.target.closest("[data-w10-rail]")); }
  }
  /** os menus de Energia e da conta reaproveitam os do OSLab (as ações já funcionam), no visual do Windows 10 */
  function showStartMenu(menu, anchor) {
    if (!menu || !anchor) return;
    [$("#power-menu"), $("#profile-menu")].forEach((other) => { if (other !== menu) other?.classList.add("is-hidden"); });
    const box = anchor.getBoundingClientRect();
    menu.style.left = `${Math.max(0, Math.round(box.left))}px`; // a barra recolhida fica deslocada para a esquerda: o menu não pode sair da tela
    menu.style.top = "auto";
    menu.style.maxHeight = "";
    menu.style.bottom = `${Math.round(global.innerHeight - box.top)}px`;
    menu.classList.toggle("is-hidden");
  }
  function renderAccountMenu() {
    const menu = $("#profile-menu");
    const current = OSLab.users?.getCurrent?.() || OSLab.users?.getSelected?.();
    if (!menu || !current) return;
    const others = (OSLab.users?.list?.() || []).filter((account) => account.id !== current.id);
    menu.innerHTML = `<button type="button" data-w10-account="settings">Alterar configurações da conta</button><button type="button" data-profile-action="lock">Bloquear</button><button type="button" data-profile-action="signout">Sair</button>${others.map((account) => `<button type="button" class="w10-account-user" data-profile-user="${esc(account.id)}"><img src="${esc(account.avatar)}" alt="" /><span>${esc(account.displayName)}</span></button>`).join("")}`;
  }

  /* =================== Pesquisa =================== */
  function buildSearch() {
    const panel = $("#search-panel");
    if (!panel || !refs.searchInput) return;
    refs.search = make("div", "w10-search", '<nav class="w10-search-tabs"><button type="button" class="is-active">Todos</button><button type="button">Aplicativos</button><button type="button">Documentos</button><button type="button">Web</button><button type="button">Mais ' + glyph("chevron-down-small") + '</button><span></span><button type="button" aria-label="Opções">' + glyph("more") + '</button></nav><div class="w10-search-body"></div>');
    panel.appendChild(refs.search);
    const input = refs.searchInput;
    const openSearch = () => { if (panel.classList.contains("is-hidden")) { closeAll(); panel.classList.remove("is-hidden"); } refs.searchBox.classList.add("is-focused"); renderSearch(); };
    input.addEventListener("focus", openSearch);
    input.addEventListener("click", (event) => { event.stopPropagation(); openSearch(); });
    input.addEventListener("input", () => { renderSearch(); emit("w10:search", { query: input.value }); });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { const best = input.value.trim() && $("[data-w10-app]", refs.search); if (best) { emit("w10:search-open", { appId: best.dataset.w10App, query: input.value, via: "enter" }); openApp(best.dataset.w10App); } }
      if (event.key === "Escape") { closeAll(); input.blur(); }
    });
    refs.searchBox.addEventListener("click", (event) => event.stopPropagation());
    refs.search.addEventListener("click", (event) => {
      event.stopPropagation();
      const app = event.target.closest("[data-w10-app]")?.dataset.w10App;
      if (app) { emit("w10:search-open", { appId: app, query: input.value, via: "click" }); openApp(app); }
      if (event.target.closest("[data-w10-web]")) { openApp("google"); }
    });
    new MutationObserver(() => {
      if (panel.classList.contains("is-hidden")) { refs.searchBox.classList.remove("is-focused"); input.value = ""; input.blur(); }
    }).observe(panel, { attributes: true, attributeFilter: ["class"] });
  }
  function searchableApps() {
    return OSLab.apps.list()
      .filter((item) => !TRAILS.has(item.id) && item.id !== "recycle" && (!item.installedOnly || OSLab.software?.isInstalled?.(item.id) || OSLab.store?.isInstalled?.(item.id)))
      .map((item) => ({ id: item.id, title: item.title, icon: appIcon(item.id) }));
  }
  function renderSearch() {
    const body = $(".w10-search-body", refs.search);
    const query = fold(refs.searchInput.value.trim());
    const apps = searchableApps();
    if (!query) {
      const top = ["explorer", "settings", "google", "msstore", "texteditor", "taskmanager"].map((id) => apps.find((app) => app.id === id)).filter(Boolean);
      body.innerHTML = `<section class="w10-search-home"><h4>Principais aplicativos</h4><div class="w10-search-top">${top.map((app) => `<button type="button" data-w10-app="${app.id}"><img src="${esc(app.icon)}" alt="" /><span>${esc(app.title)}</span></button>`).join("")}</div><h4>Pesquisas rápidas</h4><div class="w10-search-quick"><button type="button" data-w10-web>${glyph("globe")}<span>Clima</span></button><button type="button" data-w10-web>${glyph("globe")}<span>Principais notícias</span></button><button type="button" data-w10-web>${glyph("globe")}<span>Hoje na história</span></button></div></section>`;
      return;
    }
    const matches = apps.filter((app) => fold(app.title).split(/\s+/).some((word) => word.startsWith(query)) || fold(app.title).includes(query));
    const best = matches[0];
    const text = esc(refs.searchInput.value.trim());
    body.innerHTML = `<div class="w10-search-results"><div class="w10-search-list">${best ? `<h4>Melhor correspondência</h4><button type="button" class="w10-search-best is-selected" data-w10-app="${best.id}"><img src="${esc(best.icon)}" alt="" /><span><strong>${esc(best.title)}</strong><small>Aplicativo</small></span></button>` : ""}${matches.length > 1 ? `<h4>Aplicativos</h4>${matches.slice(1).map((app) => `<button type="button" class="w10-search-item" data-w10-app="${app.id}"><img src="${esc(app.icon)}" alt="" /><span>${esc(app.title)}</span>${glyph("chevron-right")}</button>`).join("")}` : ""}<h4>Pesquisar na Web</h4><button type="button" class="w10-search-item" data-w10-web>${glyph("search")}<span>${text} <small>- Ver resultados da Web</small></span>${glyph("chevron-right")}</button></div>${best ? `<aside class="w10-search-preview"><img src="${esc(best.icon)}" alt="" /><strong>${esc(best.title)}</strong><small>Aplicativo</small><hr /><button type="button" data-w10-app="${best.id}">${glyph("forward")}<span>Abrir</span></button></aside>` : `<aside class="w10-search-preview is-empty"><p>Nenhum resultado para “${text}”.</p></aside>`}</div>`;
  }

  /* =================== Calendário (relógio) =================== */
  let calendarMonth = null;
  function buildCalendar() {
    const panel = $("#calendar-panel");
    if (!panel) return;
    refs.calendar = make("div", "w10-calendar", '<div class="w10-cal-clock"><strong data-w10-cal-time></strong><button type="button" class="w10-link" data-w10-cal-date></button></div><div class="w10-cal-month"><header><button type="button" class="w10-cal-title"></button><button type="button" data-w10-cal-step="-1" aria-label="Mês anterior">' + glyph("chevron-up-small") + '</button><button type="button" data-w10-cal-step="1" aria-label="Próximo mês">' + glyph("chevron-down-small") + '</button></header><div class="w10-cal-week"></div><div class="w10-cal-days"></div></div><footer><button type="button" class="w10-link">Ocultar agenda</button></footer>');
    panel.appendChild(refs.calendar);
    refs.calendar.addEventListener("click", (event) => {
      event.stopPropagation();
      const step = Number(event.target.closest("[data-w10-cal-step]")?.dataset.w10CalStep || 0);
      if (step) { calendarMonth.setMonth(calendarMonth.getMonth() + step); renderCalendar(false); }
      if (event.target.closest("[data-w10-cal-date]")) { calendarMonth = null; renderCalendar(); }
    });
  }
  function renderCalendar(reset = true) {
    if (!refs.calendar) return;
    const now = new Date();
    if (reset || !calendarMonth) calendarMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const year = calendarMonth.getFullYear(); const month = calendarMonth.getMonth();
    $(".w10-cal-title", refs.calendar).textContent = calendarMonth.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }).replace(" de ", " de ");
    $(".w10-cal-week", refs.calendar).innerHTML = ["do", "se", "te", "qu", "qu", "se", "sá"].map((day) => `<span>${day}</span>`).join("");
    const first = new Date(year, month, 1);
    const startDay = new Date(year, month, 1 - first.getDay());
    const cells = [];
    for (let i = 0; i < 42; i += 1) {
      const day = new Date(startDay.getFullYear(), startDay.getMonth(), startDay.getDate() + i);
      const today = day.toDateString() === now.toDateString();
      cells.push(`<span class="${day.getMonth() !== month ? "is-other" : ""}${today ? " is-today" : ""}">${day.getDate()}</span>`);
    }
    $(".w10-cal-days", refs.calendar).innerHTML = cells.join("");
    tick();
  }

  /* =================== Central de Ações =================== */
  const ACTIONS = [
    ["tablet", "tablet", "Modo tablet"], ["network", "wifi", "Rede"], ["settings", "settings", "Todas as configurações"], ["airplane", "airplane", "Modo avião"],
    ["location", "location", "Localização"], ["focus", "quiethours", "Assistente de foco"], ["night", "nightlight", "Luz noturna"], ["project", "project", "Projetar"],
    ["connect", "connect", "Conectar"], ["snip", "snip", "Recorte de tela"], ["vpn", "vpn", "VPN"], ["bluetooth", "bluetooth", "Bluetooth"],
    ["battery", "batterysaver", "Economia de bateria"], ["hotspot", "hotspot", "Hotspot móvel"],
  ];
  const actionState = { location: true, bluetooth: true, focus: false, night: false, tablet: false, battery: false, hotspot: false };
  function buildActionCenter() {
    refs.actionCenter = make("aside", "w10-flyout w10-action-center is-collapsed is-hidden", `
      <header><button type="button" class="w10-link" data-w10-ac="notifications">Gerenciar notificações</button></header>
      <p class="w10-ac-empty">Sem novas notificações</p>
      <div class="w10-ac-bottom">
        <button type="button" class="w10-link w10-ac-collapse" data-w10-ac="collapse">Expandir</button>
        <div class="w10-ac-tiles">${ACTIONS.map(([key, icon, label]) => `<button type="button" class="w10-ac-tile" data-w10-action="${key}" aria-pressed="false">${glyph(icon)}<span>${label}</span></button>`).join("")}</div>
        <label class="w10-ac-brightness">${glyph("brightness")}<input type="range" min="0" max="100" value="100" aria-label="Brilho" /></label>
      </div>`);
    refs.actionCenter.setAttribute("aria-label", "Central de Ações");
    $("#desktop").appendChild(refs.actionCenter);
    refs.actionCenter.addEventListener("click", (event) => {
      event.stopPropagation();
      const ac = event.target.closest("[data-w10-ac]")?.dataset.w10Ac;
      if (ac === "collapse") { setActionCollapsed(!refs.actionCenter.classList.contains("is-collapsed")); emit("w10:action-center-expand", { expanded: !refs.actionCenter.classList.contains("is-collapsed") }); }
      if (ac === "notifications") { closeAll(); OSLab.shell?.openSettings?.("system"); }
      const key = event.target.closest("[data-w10-action]")?.dataset.w10Action;
      if (!key) return;
      const net = OSLab.network;
      if (key === "settings") { closeAll(); return OSLab.shell?.openSettings?.("home"); }
      if (key === "network") { closeAll(); refs.network.classList.remove("is-hidden"); renderNetwork(); return; }
      if (key === "airplane") { net?.setAirplaneMode?.(!net.getSnapshot().airplaneMode); emit("w10:quick-action", { key, on: Boolean(net?.getSnapshot?.().airplaneMode) }); }
      else if (key === "snip") { closeAll(); return OSLab.shell?.notify?.("Recorte de tela", "No Windows 10 real, Win+Shift+S abre o recorte. Aqui é só demonstração.", "info"); }
      else if (key in actionState) { actionState[key] = !actionState[key]; emit("w10:quick-action", { key, on: actionState[key] }); }
      syncActionTiles();
    });
  }
  function setActionCollapsed(collapsed) {
    refs.actionCenter.classList.toggle("is-collapsed", collapsed);
    $(".w10-ac-collapse", refs.actionCenter).textContent = collapsed ? "Expandir" : "Recolher";
  }
  function syncActionTiles() {
    if (!refs.actionCenter) return;
    document.body.classList.toggle("w10-night-light", isWin10() && actionState.night);
    const net = OSLab.network?.getSnapshot?.() || {};
    $$("[data-w10-action]", refs.actionCenter).forEach((tile) => {
      const key = tile.dataset.w10Action;
      const on = key === "airplane" ? Boolean(net.airplaneMode) : key === "network" ? Boolean(net.wifiEnabled && net.connectedSsid) : Boolean(actionState[key]);
      tile.classList.toggle("is-on", on);
      tile.setAttribute("aria-pressed", String(on));
      if (key === "network") $("span", tile).textContent = net.airplaneMode ? "Rede" : net.connectedSsid || "Rede";
      if (key === "bluetooth") $("span", tile).textContent = actionState.bluetooth ? "Não conectado" : "Bluetooth";
      if (key === "focus") $("span", tile).textContent = actionState.focus ? "Somente prioridade" : "Assistente de foco";
    });
  }

  /* =================== Rede, volume, bateria e ícones ocultos =================== */
  function buildTrayFlyouts() {
    const desktop = $("#desktop");
    refs.network = make("aside", "w10-flyout w10-tray-flyout w10-network is-hidden");
    refs.network.setAttribute("aria-label", "Redes disponíveis");
    refs.volume = make("aside", "w10-flyout w10-tray-flyout w10-volume is-hidden");
    refs.volume.setAttribute("aria-label", "Volume");
    refs.battery = make("aside", "w10-flyout w10-tray-flyout w10-battery is-hidden", `<div class="w10-battery-head">${glyph("battery-charging")}<strong>100%</strong><span>Totalmente carregada</span></div><p>Modo de energia (conectado): Melhor desempenho</p><input type="range" min="0" max="3" value="2" aria-label="Modo de energia" /><div class="w10-battery-scale"><span>Melhor duração da bateria</span><span>Melhor desempenho</span></div><button type="button" class="w10-link" data-w10-open-settings="system">Configurações de bateria</button>`);
    refs.battery.setAttribute("aria-label", "Bateria");
    refs.overflow = make("aside", "w10-flyout w10-overflow is-hidden", `<button type="button" aria-label="Segurança do Windows" data-w10-open-settings="privacy">${glyph("shield")}</button><button type="button" aria-label="OneDrive">${glyph("cloud")}</button><button type="button" aria-label="Remover hardware com segurança">${glyph("usb")}</button>`);
    refs.overflow.setAttribute("aria-label", "Ícones ocultos");
    [refs.network, refs.volume, refs.battery, refs.overflow].forEach((panel) => {
      desktop.appendChild(panel);
      panel.addEventListener("click", (event) => { event.stopPropagation(); const page = event.target.closest("[data-w10-open-settings]")?.dataset.w10OpenSettings; if (page) { closeAll(); OSLab.shell?.openSettings?.(page); } });
    });
    refs.network.addEventListener("click", onNetworkClick);
    refs.volume.addEventListener("input", (event) => { if (event.target.matches("input[type=range]")) { OSLab.shell?.setVolume?.(Number(event.target.value), false); $(".w10-volume-value", refs.volume).textContent = event.target.value; } });
    refs.volume.addEventListener("click", (event) => { if (event.target.closest("[data-w10-mute]")) { const audio = OSLab.shell.getAudioState(); OSLab.shell.setVolume(audio.volume, !audio.muted); renderVolume(); } });
  }
  let expandedSsid = null;
  let passwordFor = null;
  function renderNetwork() {
    const net = OSLab.network?.getSnapshot?.();
    if (!net) return;
    const networks = (net.wifiEnabled && !net.airplaneMode ? [...(net.availableNetworks || [])] : []).sort((a, b) => (b.ssid === net.connectedSsid) - (a.ssid === net.connectedSsid) || b.signal - a.signal);
    const item = (network) => {
      const connected = network.ssid === net.connectedSsid;
      const open = expandedSsid === network.ssid;
      const status = connected ? (net.internetAvailable ? `Conectado${network.secure ? ", seguro" : ""}` : "Sem Internet, seguro") : network.secure ? "Seguro" : "Aberta";
      let actions = "";
      if (open && connected) actions = `<div class="w10-net-actions"><button type="button" class="w10-link" data-w10-net-props>Propriedades</button><button type="button" class="w10-btn" data-w10-net-disconnect>Desconectar</button></div>`;
      else if (open && passwordFor === network.ssid) actions = `<div class="w10-net-pass"><label>Insira a chave de segurança de rede<input type="password" data-w10-net-password autocomplete="off" /></label>${net.lastError?.ssid === network.ssid && net.lastError.reason === "authentication" ? '<p class="w10-net-error">A chave de segurança de rede não está correta. Tente novamente.</p>' : ""}<div class="w10-net-actions"><button type="button" class="w10-btn is-primary" data-w10-net-next>Avançar</button><button type="button" class="w10-btn" data-w10-net-cancel>Cancelar</button></div></div>`;
      else if (open) actions = `<label class="w10-net-auto"><input type="checkbox" checked /> Conectar automaticamente</label><div class="w10-net-actions"><button type="button" class="w10-btn is-primary" data-w10-net-connect>Conectar</button></div>`;
      return `<div class="w10-net-item${open ? " is-open" : ""}${connected ? " is-connected" : ""}" data-w10-ssid="${esc(network.ssid)}"><button type="button" class="w10-net-row" data-w10-net-toggle>${glyph(signalGlyph(network.signal))}${network.secure ? '<i class="w10-net-lock" aria-hidden="true"></i>' : ""}<span><strong>${esc(network.ssid)}</strong><small>${status}</small></span></button>${actions}</div>`;
    };
    const tile = (key, icon, label, on, disabled = false) => `<button type="button" class="w10-ac-tile${on ? " is-on" : ""}" data-w10-net-tile="${key}" aria-pressed="${on}"${disabled ? " disabled" : ""}>${glyph(icon)}<span>${label}</span></button>`;
    refs.network.innerHTML = `<div class="w10-net-list">${networks.length ? networks.map(item).join("") : `<p class="w10-net-empty">${net.airplaneMode ? "Modo avião ativado" : net.wifiEnabled ? "Nenhuma rede encontrada" : "O Wi-Fi está desativado"}</p>`}</div><footer><button type="button" class="w10-link w10-net-settings" data-w10-open-settings="network">Configurações de Rede e Internet<small>Altere as configurações, como tornar uma conexão limitada.</small></button><div class="w10-net-tiles">${tile("wifi", "wifi", "Wi-Fi", net.wifiEnabled && !net.airplaneMode)}${tile("airplane", "airplane", "Modo avião", net.airplaneMode)}${tile("hotspot", "hotspot", "Hotspot móvel", false, true)}</div></footer>`;
    $("[data-w10-net-password]", refs.network)?.focus();
  }
  function onNetworkClick(event) {
    const net = OSLab.network;
    const itemNode = event.target.closest("[data-w10-ssid]");
    const ssid = itemNode?.dataset.w10Ssid;
    if (event.target.closest("[data-w10-net-toggle]")) { expandedSsid = expandedSsid === ssid ? null : ssid; passwordFor = null; return renderNetwork(); }
    if (event.target.closest("[data-w10-net-connect]")) {
      const result = net.connectWifi(ssid);
      if (!result.ok && result.reason === "password-required") { passwordFor = ssid; renderNetwork(); }
      return;
    }
    if (event.target.closest("[data-w10-net-next]")) { const value = $("[data-w10-net-password]", itemNode)?.value || ""; const result = net.connectWifi(ssid, { password: value }); if (result.ok) passwordFor = null; renderNetwork(); return; }
    if (event.target.closest("[data-w10-net-cancel]")) { passwordFor = null; return renderNetwork(); }
    if (event.target.closest("[data-w10-net-disconnect]")) { net.disconnectWifi(); return; }
    if (event.target.closest("[data-w10-net-props]")) { closeAll(); OSLab.shell?.openWifiProperties?.(ssid); return; }
    const tile = event.target.closest("[data-w10-net-tile]")?.dataset.w10NetTile;
    if (tile === "wifi") net.setWifi(!net.getSnapshot().wifiEnabled);
    if (tile === "airplane") net.setAirplaneMode(!net.getSnapshot().airplaneMode);
  }
  function renderVolume() {
    const audio = OSLab.shell?.getAudioState?.() || { volume: 50, muted: false };
    const icon = audio.muted ? "mute" : audio.volume === 0 ? "vol0" : audio.volume < 34 ? "vol1" : audio.volume < 67 ? "vol2" : "vol3";
    refs.volume.innerHTML = `<button type="button" class="w10-volume-device"><span>Alto-falantes (Realtek(R) Audio)</span>${glyph("chevron-up-small")}</button><div class="w10-volume-row"><button type="button" data-w10-mute aria-label="${audio.muted ? "Ativar som" : "Desativar som"}">${glyph(icon)}</button><input type="range" min="0" max="100" value="${audio.volume}" aria-label="Volume dos alto-falantes" /><span class="w10-volume-value">${audio.volume}</span></div>`;
  }

  /* =================== Menus de contexto =================== */
  function buildMenus() {
    const context = $("#context-menu");
    if (context) {
      const sub = (label, items, icon = "") => `<div class="context-menu-entry has-submenu"><button type="button" role="menuitem" aria-haspopup="true">${icon}<span>${label}</span><b>${glyph("chevron-right")}</b></button><div class="context-submenu" role="menu" aria-label="${label}">${items}</div></div>`;
      const item = (action, label, extra = "", icon = "") => `<button type="button" role="menuitem"${action ? ` data-context-action="${action}"` : " disabled"}>${icon}<span>${label}</span>${extra}</button>`;
      context.innerHTML = [
        sub("Exibir", item("view-large", "Ícones grandes") + item("view-medium", "Ícones médios") + item("view-small", "Ícones pequenos") + "<i></i>" + item("", "Organizar ícones automaticamente") + item("", "Alinhar ícones à grade", "", '<b class="w10-check">' + glyph("checkmark") + "</b>") + "<i></i>" + item("", "Mostrar ícones da área de trabalho", "", '<b class="w10-check">' + glyph("checkmark") + "</b>")),
        sub("Classificar por", item("sort-name", "Nome") + item("sort-manual", "Tamanho") + item("sort-manual", "Tipo de item") + item("sort-date", "Data de modificação")),
        item("refresh", "Atualizar"),
        "<i></i>",
        item("", "Colar"), item("", "Colar atalho"), item("undo-rename", "Desfazer Renomear", "<small>Ctrl+Z</small>"),
        "<i></i>",
        sub("Novo", item("new-folder", "Pasta", "", `<img src="${ICON("folder", 16)}" alt="" />`) + item("new-shortcut", "Atalho", "", `<img src="${ICON("file", 16)}" alt="" />`) + "<i></i>" + item("new-text", "Documento de Texto", "", `<img src="${ICON("text", 16)}" alt="" />`)),
        "<i></i>",
        item("display", "Configurações de exibição", "", `<img src="assets/win10/icons/settings.svg" alt="" class="w10-menu-icon" />`),
        item("personalize", "Personalizar", "", `<img src="assets/win10/icons/settings.svg" alt="" class="w10-menu-icon" />`),
      ].join("");
    }
    const itemMenu = $("#item-context-menu");
    if (itemMenu) {
      itemMenu.innerHTML = `<button type="button" role="menuitem" data-item-action="open" class="is-default"><img alt="" data-item-menu-icon hidden /><span>Abrir</span></button><button type="button" role="menuitem" data-item-action="terminal"><span>Abrir no Terminal</span></button><i></i><button type="button" role="menuitem" data-item-action="pin-quick"><span>Fixar no Acesso rápido</span></button><button type="button" role="menuitem" data-item-action="pin-start"><span>Fixar em Iniciar</span></button><i></i><button type="button" role="menuitem" data-item-action="compress"><span>Enviar para</span><b>${glyph("chevron-right")}</b></button><i></i><button type="button" role="menuitem" data-item-action="cut"><span>Recortar</span></button><button type="button" role="menuitem" data-item-action="copy"><span>Copiar</span></button><i></i><button type="button" role="menuitem" data-item-action="copy-path"><span>Copiar como caminho</span></button><button type="button" role="menuitem" data-item-action="delete"><span>Excluir</span></button><button type="button" role="menuitem" data-item-action="rename"><span>Renomear</span></button><i></i><button type="button" role="menuitem" data-item-action="properties"><span>Propriedades</span></button>`;
    }
    const power = $("#power-menu");
    if (power) power.innerHTML = `<button type="button" data-power-action="sleep">${glyph("sleep")}<span>Suspender</span></button><button type="button" data-power-action="shutdown">${glyph("power")}<span>Desligar</span></button><button type="button" data-power-action="restart">${glyph("restart")}<span>Reiniciar</span></button>`;
    // a lista de atalhos da barra (clique direito) é montada pelo OSLab; aqui ela troca para o visual do Windows 10
    OSLab.events?.subscribe?.("taskbar:context-menu", ({ detail }) => {
      const menu = $("#taskbar-context-menu");
      const appId = detail?.appId;
      if (!menu) return;
      if (appId) {
        const app = appInfo(appId) || {};
        const open = (OSLab.windowManager?.getWindows?.() || []).some((record) => record.definition?.task === appId);
        const pinned = isTaskbarPinned(appId);
        menu.innerHTML = `<p class="w10-jump-title">${open ? "Recente" : "Tarefas"}</p><button type="button" role="menuitem" data-taskbar-action="open-app"><img src="${esc(appIcon(appId, false))}" alt="" /><span>${esc(app.title || "")}</span></button><button type="button" role="menuitem" data-w10-bar="${pinned ? "unpin" : "pin"}">${glyph("pin")}<span>${pinned ? "Desafixar da barra de tarefas" : "Fixar na barra de tarefas"}</span></button>${open ? `<button type="button" role="menuitem" data-taskbar-action="close-app">${glyph("close")}<span>Fechar janela</span></button>` : ""}`;
        menu.classList.add("is-jumplist");
      } else {
        menu.classList.remove("is-jumplist");
        const check = (on) => `<b class="w10-check">${on ? glyph("checkmark") : ""}</b>`;
        const searchItem = (mode, label) => `<button type="button" role="menuitemradio" aria-checked="${bar.search === mode}" data-w10-bar="search-${mode}">${check(bar.search === mode)}<span>${label}</span></button>`;
        menu.innerHTML = `<button type="button" role="menuitem" disabled><span>Barras de ferramentas</span><b>${glyph("chevron-right")}</b></button><div class="w10-ctx-sub-host"><button type="button" role="menuitem" aria-haspopup="true" data-w10-bar="search-menu"><span>Pesquisar</span><b>${glyph("chevron-right")}</b></button><div class="w10-menu w10-ctx-sub w10-bar-sub" role="menu">${searchItem("hidden", "Oculto")}${searchItem("icon", "Mostrar ícone de pesquisa")}${searchItem("box", "Mostrar caixa de pesquisa")}</div></div><button type="button" role="menuitemcheckbox" aria-checked="${bar.cortana}" data-w10-bar="cortana">${check(bar.cortana)}<span>Mostrar o botão Cortana</span></button><button type="button" role="menuitemcheckbox" aria-checked="${bar.taskview}" data-w10-bar="taskview">${check(bar.taskview)}<span>Mostrar o botão Visão de Tarefas</span></button><i></i><button type="button" role="menuitem" disabled><span>Sobrepor janelas em cascata</span></button><button type="button" role="menuitem" disabled><span>Mostrar janelas empilhadas</span></button><button type="button" role="menuitem" disabled><span>Mostrar janelas lado a lado</span></button><button type="button" role="menuitem" data-taskbar-action="show-desktop"><span>Mostrar a área de trabalho</span></button><i></i><button type="button" role="menuitem" data-taskbar-action="task-manager"><span>Gerenciador de Tarefas</span></button><i></i><button type="button" role="menuitem" disabled>${check(true)}<span>Bloquear todas as barras de tarefas</span></button><button type="button" role="menuitem" data-taskbar-action="taskbar-settings">${glyph("settings")}<span>Configurações da barra de tarefas</span></button>`;
      }
    });
    // em captura: as opções do Windows 10 são tratadas aqui antes do OSLab fechar o menu
    $("#taskbar-context-menu")?.addEventListener("click", (event) => {
      const menu = event.currentTarget;
      const action = event.target.closest("[data-taskbar-action]")?.dataset.taskbarAction;
      if (action === "show-desktop") { $("#show-desktop-button")?.click(); emit("w10:show-desktop"); }
      const w10 = event.target.closest("[data-w10-bar]")?.dataset.w10Bar;
      if (!w10) return;
      event.stopImmediatePropagation();
      if (w10 === "search-menu") { event.target.closest(".w10-ctx-sub-host").classList.toggle("is-open"); return; }
      menu.classList.add("is-hidden");
      if (w10 === "pin" || w10 === "unpin") setTaskbarPin(menu.dataset.jump, w10 === "pin");
      if (w10.startsWith("search-")) { bar.search = w10.slice(7); saveBar(); emit("w10:search-mode", { mode: bar.search }); }
      if (w10 === "cortana" || w10 === "taskview") { bar[w10] = !bar[w10]; saveBar(); emit("w10:taskbar-toggle", { key: w10, on: bar[w10] }); }
    }, true);
    $("#profile-menu")?.addEventListener("click", (event) => {
      if (event.target.closest('[data-w10-account="settings"]')) { closeAll(); OSLab.shell?.openSettings?.("accounts"); }
    });
  }

  /* =================== Fixar na barra de tarefas e opções da barra =================== */
  const staticTask = (id) => $(`.taskbar .task-app[data-app="${id}"]:not(.taskbar-dynamic-app):not(.w10-pinned-app):not(.w10-hide)`);
  function isTaskbarPinned(id) { return bar.pinned.includes(id) || Boolean(staticTask(id) && !bar.unpinned.includes(id)); }
  function saveBar() { storage.set(BAR_KEY, JSON.stringify(bar)); applyBar(); }
  function setTaskbarPin(id, on) {
    if (!id) return;
    if (staticTask(id)) bar.unpinned = on ? bar.unpinned.filter((x) => x !== id) : [...new Set([...bar.unpinned, id])];
    else bar.pinned = on ? [...new Set([...bar.pinned, id])] : bar.pinned.filter((x) => x !== id);
    saveBar();
    emit("w10:taskbar-pin", { appId: id, pinned: on });
  }
  /** aplica fixados e opções (caixa de pesquisa, Cortana, Visão de Tarefas) na barra */
  function applyBar() {
    const taskbar = $(".taskbar");
    if (!taskbar || !refs.searchBox) return;
    $$(".task-app:not(.taskbar-dynamic-app):not(.w10-pinned-app)", taskbar).forEach((button) => button.classList.toggle("w10-unpinned", bar.unpinned.includes(button.dataset.app)));
    $$(".w10-pinned-app", taskbar).forEach((button) => { if (!bar.pinned.includes(button.dataset.app)) button.remove(); });
    const runtime = $("#runtime-taskbar-apps");
    bar.pinned.filter((id) => appInfo(id) && !$(`.w10-pinned-app[data-app="${id}"]`, taskbar)).forEach((id) => {
      const button = make("button", "taskbar-button task-app w10-pinned-app", `<img src="${esc(appIcon(id))}" alt="" />`);
      button.type = "button";
      button.dataset.app = id;
      button.setAttribute("aria-label", appInfo(id).title);
      button.addEventListener("click", () => OSLab.shell?.activateTask?.(id, id));
      runtime?.parentElement.insertBefore(button, runtime);
    });
    refs.searchBox.classList.toggle("is-icon", bar.search === "icon");
    refs.searchBox.classList.toggle("is-off", bar.search === "hidden");
    taskbar.classList.toggle("w10-no-cortana", !bar.cortana);
    taskbar.classList.toggle("w10-no-taskview", !bar.taskview);
    OSLab.shell?.updateTaskbar?.();
  }

  /* =================== Ajustar janelas (Aero Snap): arrastar até a borda =================== */
  function bindSnap() {
    let drag = null;
    refs.snapPreview = make("div", "w10-snap-preview");
    $("#desktop")?.appendChild(refs.snapPreview);
    const zoneRect = (zone) => {
      const layer = ($("#window-layer") || document.body).getBoundingClientRect();
      const half = Math.round(layer.width / 2);
      return zone === "top" ? { left: 0, top: 0, width: layer.width, height: layer.height } : { left: zone === "left" ? 0 : layer.width - half, top: 0, width: half, height: layer.height };
    };
    const preview = (zone) => {
      refs.snapPreview.classList.toggle("is-on", Boolean(zone));
      if (!zone) return;
      const rect = zoneRect(zone);
      Object.assign(refs.snapPreview.style, { left: `${rect.left + 6}px`, top: `${rect.top + 6}px`, width: `${rect.width - 12}px`, height: `${rect.height - 12}px` });
    };
    document.addEventListener("pointerdown", (event) => {
      if (!["win10", "win7"].includes(root.dataset.os) || event.button !== 0 || event.target.closest?.(".window-controls, button")) return;
      const win = event.target.closest?.("[data-window-role='titlebar']")?.closest(".app-window");
      if (win && !win.classList.contains("is-maximized")) drag = { win, id: event.pointerId, x: event.clientX, y: event.clientY, zone: null, moved: false };
    }, true);
    document.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(event.clientX - drag.x) + Math.abs(event.clientY - drag.y) < 8) return;
      if (!drag.moved && drag.win.dataset.w10Snap) unsnap(drag.win, event.clientX);
      drag.moved = true;
      const zone = event.clientX <= 6 ? "left" : event.clientX >= global.innerWidth - 6 ? "right" : event.clientY <= 4 ? "top" : null;
      if (zone !== drag.zone) { drag.zone = zone; preview(zone); }
    }, true);
    const end = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { win, zone } = drag;
      drag = null;
      preview(null);
      if (zone) global.setTimeout(() => snapWindow(win, zone), 0);
    };
    document.addEventListener("pointerup", end, true);
    document.addEventListener("pointercancel", end, true);
    function unsnap(win, pointerX) {
      const prev = JSON.parse(win.dataset.w10Prev || "null");
      delete win.dataset.w10Snap;
      if (!prev) return;
      win.style.width = prev.width;
      win.style.height = prev.height;
      win.style.left = `${Math.max(0, pointerX - parseFloat(prev.width) / 2)}px`;
    }
    function snapWindow(win, zone) {
      const record = OSLab.windowManager?.getWindows?.().find((item) => item.element === win);
      if (!record) return;
      if (zone === "top") OSLab.windowManager.maximize(record.windowId);
      else {
        if (!win.dataset.w10Snap) win.dataset.w10Prev = JSON.stringify({ width: win.style.width || `${win.offsetWidth}px`, height: win.style.height || `${win.offsetHeight}px` });
        const rect = zoneRect(zone);
        Object.assign(win.style, { left: `${rect.left}px`, top: "0px", width: `${rect.width}px`, height: `${rect.height}px` });
        win.dataset.w10Snap = zone;
        OSLab.windowManager.restore(record.windowId);
      }
      OSLab.events?.emit?.(root.dataset.os === "win7" ? "w7:snap" : "w10:snap", { side: zone, appId: record.appId }, root.dataset.os);
    }
    OSLab.win10.snapWindow = snapWindow;
  }
  OSLab.win10 = Object.assign(OSLab.win10 || {}, { bindSnap }); // o Windows 7 usa o mesmo Aero Snap

  /* =================== Configurações do Windows 10 (página inicial, Sistema › Vídeo e Sobre) =================== */
  const SET_TILES = [
    ["system", "Sistema", "Vídeo, som, notificações, energia", "system"], ["devices", "Dispositivos", "Bluetooth, impressoras, mouse", "bluetooth"],
    ["phone", "Telefone", "Vincule seu Android, iPhone", "bluetooth"], ["globe", "Rede e Internet", "Wi-Fi, modo avião, VPN", "network"],
    ["personalize", "Personalização", "Tela de fundo, tela de bloqueio, cores", "personalization"], ["apps", "Aplicativos", "Desinstalar, padrões, recursos opcionais", "apps"],
    ["accounts", "Contas", "Suas contas, email, sincronização, trabalho, família", "accounts"], ["time", "Hora e Idioma", "Fala, região, data", "time"],
    ["game", "Jogos", "Xbox Game Bar, capturas, Modo de Jogo", "gaming"], ["easeofaccess", "Facilidade de Acesso", "Narrador, lupa, alto contraste", "accessibility"],
    ["search", "Pesquisar", "Encontre meus arquivos, permissões", "privacy"], ["privacy", "Privacidade", "Localização, câmera, microfone", "privacy"],
    ["update", "Atualização e Segurança", "Windows Update, recuperação, backup", "update"],
  ];
  const SYS_NAV = [
    ["display", "Vídeo", "w10-display"], ["sound", "Som", "sound"], ["notifications", "Notificações e ações"], ["quiethours", "Assistente de foco"],
    ["power", "Energia e suspensão"], ["battery", "Bateria"], ["storage", "Armazenamento", "storage"], ["tablet", "Modo tablet"], ["multitask", "Multitarefas"],
    ["project", "Projetando neste computador"], ["share", "Experiências compartilhadas"], ["clipboard", "Área de transferência"], ["connect", "Área de Trabalho Remota"], ["info", "Sobre", "w10-about"],
  ];
  function settingsPage(record, pageId) {
    if (!isWin10()) return false;
    const page = pageId === "system" ? "w10-display" : pageId;
    if (!["home", "w10-display", "w10-about"].includes(page)) return false;
    record.settingsView = page;
    record.element.classList.remove("is-network-page");
    record.address.textContent = "Configurações";
    const user = OSLab.users?.getCurrent?.() || {};
    const row = (label, value) => `<dt>${label}</dt><dd>${value}</dd>`;
    let main = "";
    if (page === "home") {
      record.content.innerHTML = `<section class="w10-set w10-set-home"><header class="w10-set-banner"><div class="w10-set-user"><img src="${esc(user.avatar || ICON("avatar"))}" alt="" /><span><strong>${esc(user.displayName || "Aluno")}</strong><small>Conta local</small><button type="button" class="w10-link" data-settings-page="accounts">Gerenciar</button></span></div><div class="w10-set-card">${glyph("cloud")}<span><strong>OneDrive</strong><small>Entrar</small></span></div><div class="w10-set-card">${glyph("update")}<span><strong>Windows Update</strong><small>Última verificação: hoje</small></span></div></header><label class="w10-set-search"><input type="search" placeholder="Localizar uma configuração" aria-label="Localizar uma configuração" data-w10-set-search />${glyph("search")}</label><div class="w10-set-grid">${SET_TILES.map(([icon, title, text, target]) => `<button type="button" class="w10-set-tile" data-settings-page="${target}" data-w10-set-tile="${esc(fold(`${title} ${text}`))}">${glyph(icon)}<span><strong>${title}</strong><small>${text}</small></span></button>`).join("")}</div></section>`;
    } else {
      if (page === "w10-display") {
        const night = actionState.night;
        main = `<h1>Vídeo</h1><h2>Brilho e cor</h2><p class="w10-set-label">Alterar o brilho da tela interna</p><input class="w10-set-range" type="range" min="0" max="100" value="100" aria-label="Alterar o brilho da tela interna" /><div class="w10-set-toggle-row"><span>Luz noturna</span><button type="button" class="w10-set-switch${night ? " is-on" : ""}" role="switch" aria-checked="${night}" data-w10-set-night><i></i></button><b>${night ? "Ativado" : "Desativado"}</b></div><button type="button" class="w10-link" data-w10-set-na>Configurações da Luz noturna</button><h2>Escala e layout</h2><label class="w10-set-label">Alterar o tamanho do texto, dos aplicativos e de outros itens<select><option>100% (Recomendável)</option><option>125%</option><option>150%</option></select></label><button type="button" class="w10-link" data-w10-set-na>Configurações de escala avançadas</button><label class="w10-set-label">Resolução de vídeo<select><option>1366 × 768 (Recomendável)</option><option>1280 × 720</option><option>1024 × 768</option></select></label><label class="w10-set-label">Orientação da tela<select><option>Paisagem</option><option>Retrato</option></select></label><h2>Vários vídeos</h2><button type="button" class="w10-link" data-w10-set-na>Conectar-se a um vídeo sem fio</button>`;
      } else {
        main = `<div class="w10-set-about"><div><h1>Sobre</h1><p class="w10-set-protected">${glyph("shield")}<span>Seu computador está sendo monitorado e protegido.</span></p><button type="button" class="w10-link" data-w10-set-na>Ver detalhes na Segurança do Windows</button><h2>Especificações do dispositivo</h2><dl>${row("Nome do dispositivo", "OSLAB-ALUNO")}${row("Processador", "Intel(R) Core(TM) i5-1135G7 @ 2.40GHz&nbsp;&nbsp;&nbsp;2.42 GHz")}${row("RAM instalada", "8,00 GB (utilizável: 7,79 GB)")}${row("ID do dispositivo", "7C1D4F2A-3B9E-4E21-9A6D-1F0C2B8E5D73")}${row("ID do Produto", "00330-80000-00000-AA123")}${row("Tipo de sistema", "Sistema operacional de 64 bits, processador baseado em x64")}${row("Caneta e toque", "Nenhuma entrada à caneta ou por toque disponível para este vídeo")}</dl><div class="w10-set-buttons"><button type="button" class="w10-set-btn" data-w10-set-copy>Copiar</button><button type="button" class="w10-set-btn" data-w10-set-na>Renomear este PC</button></div><h2>Especificações do Windows</h2><dl>${row("Edição", "Windows 10 Pro")}${row("Versão", "22H2")}${row("Instalado em", "02/02/2026")}${row("Compilação do SO", "19045.5131")}${row("Experiência", "Windows Feature Experience Pack 1000.19060.1000.0")}</dl><div class="w10-set-buttons"><button type="button" class="w10-set-btn" data-w10-set-copy>Copiar</button></div><button type="button" class="w10-link" data-w10-set-na>Alterar a chave do produto ou atualizar sua edição do Windows</button><button type="button" class="w10-link" data-w10-set-na>Ler o Contrato de Serviços Microsoft que se aplica aos nossos serviços</button><button type="button" class="w10-link" data-w10-set-na>Ler os Termos de Licença para Software Microsoft</button></div><aside><h3>Configurações relacionadas</h3><button type="button" class="w10-link" data-w10-set-na>Configurações do BitLocker</button><button type="button" class="w10-link" data-w10-set-app="devicemanager">Gerenciador de Dispositivos</button><button type="button" class="w10-link" data-w10-set-na>Área de Trabalho Remota</button><button type="button" class="w10-link" data-w10-set-na>Proteção do sistema</button><button type="button" class="w10-link" data-w10-set-na>Configurações avançadas do sistema</button><button type="button" class="w10-link" data-w10-set-na>Renomear este PC (avançado)</button></aside></div>`;
      }
      record.content.innerHTML = `<section class="w10-set w10-set-page"><nav class="w10-set-nav" aria-label="Sistema"><button type="button" class="w10-set-homebtn" data-settings-page="home">${glyph("home")}<span>Início</span></button><label class="w10-set-search"><input type="search" placeholder="Localizar uma configuração" aria-label="Localizar uma configuração" data-w10-set-search />${glyph("search")}</label><h2>Sistema</h2>${SYS_NAV.map(([icon, label, target]) => `<button type="button" class="w10-set-navitem${target === page ? " is-active" : ""}" ${target ? `data-settings-page="${target}"` : "data-w10-set-na"}>${glyph(icon)}<span>${label}</span></button>`).join("")}</nav><main class="w10-set-main">${main}</main></section>`;
    }
    if (!record.w10SetWired) {
      record.w10SetWired = true;
      record.content.addEventListener("click", (event) => {
        if (!record.content.querySelector(".w10-set")) return;
        if (event.target.closest("[data-w10-set-na]")) OSLab.shell?.notify?.("Configurações", `“${event.target.closest("[data-w10-set-na]").textContent.trim()}” não faz parte do simulador.`, "info");
        if (event.target.closest("[data-w10-set-copy]")) OSLab.shell?.notify?.("Copiado", "As especificações foram copiadas para a área de transferência.", "success");
        const app = event.target.closest("[data-w10-set-app]")?.dataset.w10SetApp;
        if (app) OSLab.shell?.openApp?.(app);
        if (event.target.closest("[data-w10-set-night]")) { actionState.night = !actionState.night; syncActionTiles(); emit("w10:quick-action", { key: "night", on: actionState.night }); settingsPage(record, "w10-display"); }
      });
      record.content.addEventListener("input", (event) => {
        const input = event.target.closest("[data-w10-set-search]");
        if (!input) return;
        if (!record.content.querySelector(".w10-set-home")) { settingsPage(record, "home"); const field = $("[data-w10-set-search]", record.content); field.value = input.value; field.focus(); }
        const query = fold(input.value.trim());
        $$("[data-w10-set-tile]", record.content).forEach((tile) => { tile.hidden = Boolean(query) && !tile.dataset.w10SetTile.includes(query); });
      });
    }
    emit("w10:settings-page", { page });
    return true;
  }

  /** a trilha volta a barra, o Iniciar e a Central de Ações ao padrão (Reiniciar missão) */
  function resetShell(parts = ["tiles", "taskbar", "actions"]) {
    if (parts.includes("tiles")) { tiles = clone(TILE_GROUPS); storage.set(TILES_KEY, JSON.stringify(tiles)); if (refs.start) renderTiles(); }
    if (parts.includes("taskbar")) { bar = clone(BAR_DEFAULT); saveBar(); }
    if (parts.includes("actions")) { Object.assign(actionState, { location: true, bluetooth: true, focus: false, night: false, tablet: false, battery: false, hotspot: false }); if (refs.actionCenter) { setActionCollapsed(true); syncActionTiles(); } }
    $$(".app-window[data-w10-snap]").forEach((win) => { delete win.dataset.w10Snap; });
  }

  /* =================== Área de trabalho =================== */
  function buildDesktop() {
    $$(".desktop-shortcut[data-app]").forEach((button) => { if (TRAILS.has(button.dataset.app)) button.classList.add("w10-hide"); });
    $$('.desktop-shortcut[data-app="computer"] span').forEach((label) => { label.textContent = "Este Computador"; });
    $$('.desktop-shortcut[data-app="settings"] img').forEach((image) => { image.src = "assets/win10/icons/settings.svg"; });
    $$('.task-app[data-app]').forEach((button) => { if (TRAILS.has(button.dataset.app)) button.classList.add("w10-hide"); });
  }

  /* =================== Teclado e relógio =================== */
  function bindGlobalKeys() {
    document.addEventListener("keydown", (event) => {
      if (!isWin10()) return;
      const login = $("#login-screen");
      if (lockShown && login && !login.classList.contains("is-hidden") && !login.classList.contains("is-booting")) {
        // qualquer tecla levanta a cortina (a tecla não vai para a senha)
        if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(event.key)) return;
        event.preventDefault();
        event.stopPropagation();
        dismissLock();
        return;
      }
      // Iniciar aberto + digitar = pesquisa, como no Windows 10
      const start = $("#start-menu");
      if (start && !start.classList.contains("is-hidden") && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest?.("input, textarea")) {
        event.preventDefault();
        closeAll();
        refs.searchInput.value = event.key;
        refs.searchInput.focus();
        renderSearch();
      }
      if (event.key === "Escape") toggleTaskView(false);
      const snapZone = event.metaKey && { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "top" }[event.key];
      const focused = snapZone && $(".app-window.is-focused:not(.is-minimized)");
      if (focused) { event.preventDefault(); OSLab.win10.snapWindow?.(focused, snapZone); }
      if (event.key === "Tab" && event.metaKey) { event.preventDefault(); toggleTaskView(); }
    }, true);
  }
  function tick() {
    const now = new Date();
    const time = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const lockDate = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    $$("[data-w10-lock-time]").forEach((node) => { node.textContent = time; });
    $$("[data-w10-lock-date]").forEach((node) => { node.textContent = lockDate; });
    if (refs.calendar && !$("#calendar-panel").classList.contains("is-hidden")) {
      $("[data-w10-cal-time]", refs.calendar).textContent = now.toLocaleTimeString("pt-BR");
      $("[data-w10-cal-date]", refs.calendar).textContent = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }
  }

  Object.assign(OSLab.win10 = OSLab.win10 || {}, {
    choose, isActive: isWin10, loginError, welcome, showLock, dismissLock, toggleTaskView, settingsPage, resetShell,
    isTaskbarPinned, setTaskbarPin, getTiles: () => clone(tiles), getBar: () => clone(bar), getActions: () => ({ ...actionState, collapsed: Boolean(refs.actionCenter?.classList.contains("is-collapsed")) }),
  });
})(window);
