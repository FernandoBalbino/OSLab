(function createProgApps1(global) {
  "use strict";
  // Driver Booster 13, Avast One, WinRAR 7.23, Adobe Acrobat Reader e VLC media player 3.0.24.
  const O = global.OSLab;
  const P = O.progApps;
  const { ic, safe, emit } = P;
  const FS = () => O.fileSystem;
  const later = (fn, ms) => global.setTimeout(fn, ms);
  const fmtDate = (d = new Date()) => d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const user = () => O.users?.getCurrent?.()?.username || "Aluno";

  // =====================================================================================
  // Driver Booster 13 (IObit)
  // =====================================================================================
  const DB_ITEMS = [
    ["display", "Intel(R) UHD Graphics", "Adaptadores de vídeo", "2023-05-16", "2026-09-30", "desktop"],
    ["audio", "Realtek High Definition Audio", "Controladores de som, vídeo e jogos", "2022-11-03", "2026-08-21", "speaker_2"],
    ["wifi", "Intel(R) Wi-Fi 6 AX201 160MHz", "Adaptadores de rede", "2023-01-12", "2026-10-02", "wifi_1"],
    ["lan", "Realtek PCIe GbE Family Controller", "Adaptadores de rede", "2022-06-08", "2026-07-15", "plug_connected"],
    ["bt", "Intel(R) Wireless Bluetooth(R)", "Bluetooth", "2023-02-20", "2026-09-11", "bluetooth"],
    ["usb", "Controlador de Host Intel(R) USB 3.10 eXtensible", "Controladores USB", "2021-09-14", "2026-05-27", "usb_stick"],
    ["touch", "Touchpad compatível com HID", "Dispositivos de Interface Humana", "2022-03-30", "2026-06-18", "cursor"],
    ["serial", "Intel(R) Serial IO I2C Host Controller", "Dispositivos de sistema", "2021-12-01", "2026-04-09", "wrench"],
    ["vcpp", "Microsoft Visual C++ 2015-2022 Redistributable", "Componentes de jogo", "2024-02-06", "2026-10-14", "games", true],
    ["dx", "DirectX Runtime", "Componentes de jogo", "2021-04-20", "2026-06-01", "games", true],
  ].map(([id, name, cat, cur, avail, icon, game]) => ({ id, name, cat, cur, avail, icon, game: Boolean(game) }));
  const DB_TOOLS = ["Backup e Restauração", "Corrigir Sem Som", "Corrigir Erro de Dispositivo", "Limpar Dados de Dispositivo Inválidos", "Corrigir Falha de Rede", "Corrigir Resolução Ruim", "Corrigir DLLs de Jogos Ausentes", "Corrigir Drivers Incompatíveis", "Atualizador de Drivers Offline", "Informações do Sistema"];
  P.register("driverbooster", {
    initial: () => ({ lastScan: null, updated: false, restore: null }),
    render(record, d) {
      const v = record.db || (record.db = { tab: "drivers", view: d.updated ? "idle" : "idle", progress: 0, list: "outdated", status: {} });
      record.title.textContent = "Driver Booster 13";
      const outdated = d.updated ? [] : DB_ITEMS;
      const pcInfo = `<aside class="db-pc"><h3>Informações do PC</h3><dl><div><dt>${ic("window")}Sistema operacional</dt><dd>Windows 11 Pro 64 bits</dd></div><div><dt>${ic("developer_board")}Processador</dt><dd>11th Gen Intel(R) Core(TM) i5-1135G7 @ 2.40GHz</dd></div><div><dt>${ic("desktop")}Placa de vídeo</dt><dd>Intel(R) UHD Graphics</dd></div><div><dt>${ic("ram")}Memória</dt><dd>8 GB RAM</dd></div></dl><p>Última verificação: <b>${d.lastScan ? safe(d.lastScan) : "Nunca"}</b></p></aside>`;
      let main = "";
      if (v.tab === "drivers" && v.view === "idle") main = `<div class="db-center"><button type="button" class="db-scan" data-db="scan"><span>ESCANEAR</span></button><p>${d.updated ? "Seus drivers estão atualizados. Escaneie de vez em quando para manter o PC estável." : "Clique em ESCANEAR para encontrar drivers desatualizados, ausentes ou com defeito."}</p></div>${pcInfo}`;
      if (v.tab === "drivers" && v.view === "scanning") main = `<div class="db-center"><div class="db-ring" style="--p:${v.progress}"><span>${Math.round(v.progress)}%</span><small>Escaneando</small></div><p class="db-scanning">Escaneando: ${safe(DB_ITEMS[Math.min(DB_ITEMS.length - 1, Math.floor(v.progress / 10))].cat)}...</p><button type="button" class="db-stop" data-db="stop">PARAR</button></div>${pcInfo}`;
      if (v.tab === "drivers" && ["results", "updating", "done"].includes(v.view)) {
        const total = DB_ITEMS.length, done = Object.values(v.status).filter((s) => s === "ok").length;
        const head = v.view === "done"
          ? `<div class="db-res-head is-ok"><span class="db-res-ic">${ic("checkmark_circle")}</span><div><strong>Atualização concluída!</strong><small>${total} itens foram atualizados. Reinicie o PC para terminar a instalação de alguns drivers.</small></div><div class="db-res-btns"><button type="button" class="db-red" data-db="restart-now">Reiniciar Agora</button><button type="button" class="db-ghost" data-db="restart-later">Reiniciar Depois</button></div></div>`
          : v.view === "updating"
            ? `<div class="db-res-head"><span class="db-res-ic is-spin">${ic("arrow_sync")}</span><div><strong>Atualizando ${Math.min(total, done + 1)}/${total}...</strong><small>${v.restoring ? "Criando ponto de restauração do sistema..." : "Baixando e instalando drivers. Não desligue o computador."}</small><div class="db-bar"><i style="width:${(done / total) * 100}%"></i></div></div></div>`
            : `<div class="db-res-head"><span class="db-res-ic is-warn">${ic("warning")}</span><div><strong>${total} itens desatualizados</strong><small>8 drivers desatualizados e 2 componentes de jogo desatualizados foram encontrados.</small></div><button type="button" class="db-red is-big" data-db="update-all">Atualizar Agora</button></div>`;
        const row = (it) => { const s = v.status[it.id]; return `<div class="db-row${s === "ok" ? " is-ok" : ""}"><input type="checkbox" checked ${v.view !== "results" ? "disabled" : ""} aria-label="Selecionar ${safe(it.name)}" /><span class="db-dev">${ic(it.icon)}</span><span class="db-name"><strong>${safe(it.name)}</strong><small>${safe(it.cat)}</small></span><span class="db-ver"><small>Atual: ${it.cur}</small><small>Disponível: <b>${it.avail}</b></small></span><span class="db-tag ${s === "ok" ? "is-ok" : ""}">${s === "ok" ? "Atualizado" : s ? s : "Desatualizado"}</span>${v.view === "results" ? `<button type="button" class="db-ghost is-small" data-db="update-one" data-db-item="${it.id}">Atualizar</button><button type="button" class="db-dots" aria-label="Mais opções">⋯</button>` : `<span class="db-state">${s === "ok" ? ic("checkmark_circle") : ""}</span>`}</div>`; };
        main = `<div class="db-results">${head}<div class="db-tabs"><button type="button" class="is-on">Desatualizados (${v.view === "done" ? 0 : total})</button><button type="button">Atualizados (${v.view === "done" ? 38 : 28})</button></div><div class="db-list"><h4>Drivers de dispositivo</h4>${DB_ITEMS.filter((x) => !x.game).map(row).join("")}<h4>Componentes de jogo</h4>${DB_ITEMS.filter((x) => x.game).map(row).join("")}</div></div>`;
      }
      if (v.tab === "boost") main = `<div class="db-boost"><article><span>${ic("rocket")}</span><div><h3>Game Boost</h3><p>Fecha processos e serviços desnecessários para os jogos rodarem mais leves.</p></div><button type="button" class="db-red" data-db="boost">${v.boost ? "Desligar" : "Ligar"}</button></article><article><span>${ic("top_speed")}</span><div><h3>Otimização do Sistema</h3><p>Verifique o sistema com o Advanced SystemCare.</p></div><button type="button" class="db-ghost" data-db="offer">Verificar Agora</button></article></div>`;
      if (v.tab === "tools") main = `<div class="db-tools"><h3>Ferramentas</h3><div>${DB_TOOLS.map((t, i) => `<button type="button" data-db-tool="${i}">${ic(["save", "speaker_off", "warning", "broom", "wifi_warning", "resize", "games", "plug_disconnected", "arrow_download", "info"][i])}<span>${safe(t)}</span>${i === 2 ? "<em>PRO</em>" : ""}</button>`).join("")}</div></div>`;
      if (v.tab === "action") main = `<div class="db-action"><h3>Central de Ação <small>Produtos recomendados</small></h3>${[["Advanced SystemCare", "Limpa e acelera o PC"], ["IObit Uninstaller", "Remove programas e sobras"], ["IObit Malware Fighter", "Proteção contra malware"], ["Smart Defrag", "Desfragmentador de disco"]].map(([n, t]) => `<article><span>${ic("apps")}</span><div><strong>${n}</strong><small>${t}</small></div><button type="button" class="db-ghost is-small" data-db="offer">Instalar agora</button></article>`).join("")}<p class="db-small">Estes são outros produtos da IObit. Nenhum deles é necessário para atualizar os drivers.</p></div>`;
      const tab = (id, label, icon) => `<button type="button" data-db-tab="${id}" class="${v.tab === id ? "is-on" : ""}" title="${label}">${ic(icon)}<span>${label}</span></button>`;
      record.content.innerHTML = `<section class="db-app"><header class="db-top"><div class="db-logo"><img src="assets/progs/icons/driverbooster.png" alt="" /><b>Driver Booster</b><span>13</span><em>Free</em></div><div class="db-top-r"><button type="button" title="Feedback" data-db="feedback">${ic("chat")}</button><button type="button" title="Opções" data-db="menu">${ic("navigation")}</button></div></header><div class="db-body"><nav class="db-rail">${tab("drivers", "Drivers", "arrow_sync_circle")}${tab("boost", "Impulsionar", "rocket")}${tab("tools", "Ferramentas", "toolbox")}${tab("action", "Central de Ação", "grid")}</nav><main class="db-main">${main}</main></div><footer class="db-foot"><button type="button" data-db="code">${ic("key")}Inserir Código</button><span>Driver Booster 13 Free · ${safe(O.progsCatalog.byId("driverbooster").version)}</span><button type="button" class="db-pro" data-db="pro">Atualizar para PRO</button></footer></section>`;
      void outdated;
    },
    click(record, event, d) {
      const v = record.db, act = event.target.closest("[data-db]")?.dataset.db, tab = event.target.closest("[data-db-tab]")?.dataset.dbTab;
      if (tab) { v.tab = tab; P.rerender(record); return; }
      if (event.target.closest("[data-db-tool]")) { O.ui.notify("Ferramenta do Driver Booster", "Nesta trilha, use a aba Drivers para escanear e atualizar.", "info"); return; }
      if (!act) return;
      if (act === "scan") {
        v.view = "scanning"; v.progress = 0; emit("progs:db-scan-start", {});
        global.clearInterval(record.dbTimer);
        record.dbTimer = global.setInterval(() => {
          if (!record.element?.isConnected) return global.clearInterval(record.dbTimer);
          v.progress = Math.min(100, v.progress + 4);
          if (v.progress >= 100) { global.clearInterval(record.dbTimer); d.lastScan = fmtDate(); P.save(); v.view = d.updated ? "idle" : "results"; v.status = {}; emit("progs:db-scanned", { outdated: d.updated ? 0 : DB_ITEMS.length }); if (d.updated) O.ui.notify("Driver Booster", "Seus drivers estão atualizados!", "success"); }
          P.rerender(record);
        }, 120);
      }
      if (act === "stop") { global.clearInterval(record.dbTimer); v.view = "idle"; }
      if (act === "update-one") { O.ui.notify("Driver Booster", "Para atualizar todos de uma vez, use o botão Atualizar Agora.", "info"); return; }
      if (act === "update-all") {
        const layer = P.modal(record, `<section class="db-dialog"><header>Dicas</header><div><span>${ic("lightbulb")}</span><p>O Driver Booster vai baixar e instalar ${DB_ITEMS.length} atualizações. Antes de mexer em drivers, é recomendado criar um <b>ponto de restauração do sistema</b>: se algo der errado, o Windows volta ao estado de hoje.</p></div><label><input type="checkbox" checked data-db-restore />Criar um ponto de restauração do sistema antes de atualizar (recomendado)</label><footer><button type="button" class="db-red" data-db-dlg="ok">OK</button><button type="button" class="db-ghost" data-db-dlg="cancel">Cancelar</button></footer></section>`);
        layer.addEventListener("click", (e) => {
          const r = e.target.closest("[data-db-dlg]")?.dataset.dbDlg;
          if (!r) return;
          const restore = layer.querySelector("[data-db-restore]").checked;
          P.closeModal(record);
          if (r === "ok") runUpdate(record, d, restore);
        });
        return;
      }
      if (act === "restart-now") { emit("progs:db-restart", { now: true }); O.shell?.simulateRestart?.(); v.view = "idle"; }
      if (act === "restart-later") { emit("progs:db-restart", { now: false }); v.view = "idle"; O.ui.notify("Driver Booster", "Lembre-se de reiniciar o computador mais tarde.", "info"); }
      if (act === "boost") v.boost = !v.boost;
      if (act === "offer") { O.ui.notify("Oferta da IObit", "Este é outro produto da empresa. Não é necessário para os drivers.", "info"); return; }
      if (act === "pro" || act === "code") { O.ui.notify("Driver Booster PRO", "A versão PRO é paga. A versão grátis atualiza os drivers com o botão Atualizar Agora.", "info"); return; }
      if (act === "feedback" || act === "menu") { O.ui.notify("Driver Booster", "Menu de opções: Verificar atualizações, Histórico de atualização, Configurações e Tema.", "info"); return; }
      P.rerender(record);
    },
  });
  function runUpdate(record, d, restore) {
    const v = record.db;
    v.view = "updating"; v.status = {}; v.restoring = restore;
    emit("progs:db-update-start", { restorePoint: restore });
    P.rerender(record);
    let i = 0, phase = 0;
    const tick = () => {
      if (!record.element?.isConnected) return;
      if (v.restoring) { v.restoring = false; d.restore = fmtDate(); P.save(); O.ui.notify("Ponto de restauração criado", "Driver Booster: Antes de atualizar drivers.", "success", 3200); P.rerender(record); return later(tick, 700); }
      const it = DB_ITEMS[i];
      if (!it) { v.view = "done"; d.updated = true; P.save(); emit("progs:db-updated", { count: DB_ITEMS.length, restorePoint: restore }); P.rerender(record); return; }
      phase += 1;
      v.status[it.id] = phase === 1 ? "Baixando 45%" : phase === 2 ? "Baixando 100%" : phase === 3 ? "Instalando..." : "ok";
      if (phase >= 4) { phase = 0; i += 1; }
      P.rerender(record);
      later(tick, 160);
    };
    later(tick, 500);
  }

  // =====================================================================================
  // Avast One (antivírus grátis)
  // =====================================================================================
  const THREAT = "jogo_crackeado_2026.exe";
  const AV_CHECKS = ["Vírus e malware", "Software desatualizado", "Complementos do navegador", "Ameaças de rede", "Problemas de desempenho"];
  P.register("avast", {
    initial: () => ({ lastScan: null, quarantine: [], scans: 0 }),
    render(record, d) {
      const v = record.av || (record.av = { nav: "home", view: "home", progress: 0, found: [] });
      record.title.textContent = "Avast One";
      const nav = (id, label, icon) => `<button type="button" data-av-nav="${id}" class="${v.nav === id ? "is-on" : ""}">${ic(icon)}<span>${label}</span></button>`;
      let main = "";
      if (v.view === "home") {
        const warn = v.found.length && !v.resolved;
        main = `<div class="av-home"><div class="av-status ${warn ? "is-warn" : ""}"><div class="av-shield"><span>${ic(warn ? "warning" : "checkmark")}</span></div><div><h1>${warn ? "Encontramos problemas" : "Você está protegido"}</h1><p>${warn ? "Há itens que precisam da sua atenção." : "Os escudos principais estão ativos e verificando seu computador."}</p><small>Último Smart Scan: ${d.lastScan ? safe(d.lastScan) : "nunca"}</small></div><button type="button" class="av-primary" data-av="scan">Executar o Smart Scan</button></div>
          <h2 class="av-h2">Seus recursos</h2><div class="av-mods">${[["shield_checkmark", "Antivírus", "Ativo", "on"], ["globe_shield", "Proteção da Web", "Ativa", "on"], ["bot", "Avast Assistant", "Pergunte se é golpe", "on"], ["lock_shield", "VPN", "Adicionar", "add"], ["broom", "Limpeza", "Adicionar", "add"], ["person_search", "Monitor de vazamentos", "Adicionar", "add"]].map(([i, t, s, k]) => `<article class="is-${k}"><span>${ic(i)}</span><strong>${t}</strong><small>${s}</small>${k === "add" ? `<button type="button" data-av="add">+ Adicionar</button>` : ""}</article>`).join("")}</div></div>`;
      }
      if (v.view === "scan") main = `<div class="av-scan"><div class="av-ring" style="--p:${v.progress}"><b>${Math.round(v.progress)}%</b></div><h1>Executando o Smart Scan</h1><p>Isso não deve demorar.</p><ul>${AV_CHECKS.map((c, i) => { const st = v.progress >= (i + 1) * 20 ? "ok" : v.progress >= i * 20 ? "run" : ""; return `<li class="is-${st}">${st === "ok" ? ic("checkmark_circle") : st === "run" ? '<i class="av-spin"></i>' : ic("circle")}${c}</li>`; }).join("")}</ul><button type="button" class="av-ghost" data-av="stop">Parar</button></div>`;
      if (v.view === "result") {
        const t = v.found.length;
        main = `<div class="av-result"><h1>${v.resolved ? "Tudo resolvido!" : t ? `Encontramos ${t} ameaça${t > 1 ? "s" : ""}` : "Nenhuma ameaça encontrada"}</h1><p>${v.resolved ? `${t} ameaça${t > 1 ? "s foram enviadas" : " foi enviada"} para a Quarentena. Ela${t > 1 ? "s" : ""} não consegue${t > 1 ? "m" : ""} mais fazer estragos.` : t ? "Resolva para manter o computador seguro." : "Seu computador está limpo."}</p><div class="av-items">${v.found.map((f) => `<article class="is-threat ${v.resolved ? "is-done" : ""}"><span>${ic(v.resolved ? "checkmark_circle" : "bug")}</span><div><strong>${v.resolved ? "Movido para a Quarentena" : "Ameaça: Win32:Trojan-gen"}</strong><small>${safe(f.name)} · C:\\Users\\${safe(user())}\\Downloads</small></div></article>`).join("")}<article><span>${ic("checkmark_circle")}</span><div><strong>Complementos do navegador</strong><small>Nenhum complemento com avaliação ruim.</small></div></article><article><span>${ic("checkmark_circle")}</span><div><strong>Ameaças de rede</strong><small>Rede Wi-Fi REDE_OSLAB segura.</small></div></article><article class="is-premium"><span>${ic("arrow_sync")}</span><div><strong>2 aplicativos desatualizados</strong><small>Atualização automática de apps faz parte dos recursos pagos.</small></div></article></div><div class="av-actions">${t && !v.resolved ? `<button type="button" class="av-primary" data-av="resolve">Resolver tudo</button><button type="button" class="av-ghost" data-av="skip">Ignorar por enquanto</button>` : `<button type="button" class="av-primary" data-av="done">Concluído</button>`}</div></div>`;
      }
      if (v.view === "protection") main = `<div class="av-prot"><h1>Proteção</h1><div class="av-grid">${[["search", "Smart Scan", "scan"], ["document_search", "Verificação completa", "full"], ["folder_search", "Verificação direcionada", "full"], ["power", "Verificação na inicialização", "full"]].map(([i, t, a]) => `<button type="button" data-av="${a}">${ic(i)}<span>${t}</span></button>`).join("")}</div><h2 class="av-h2">Quarentena (${d.quarantine.length})</h2>${d.quarantine.length ? `<div class="av-items">${d.quarantine.map((q) => `<article><span>${ic("bug")}</span><div><strong>${safe(q.name)}</strong><small>Win32:Trojan-gen · ${safe(q.at)}</small></div></article>`).join("")}</div>` : `<p class="av-muted">A quarentena está vazia.</p>`}<h2 class="av-h2">Escudos principais</h2><div class="av-items">${["Escudo de arquivos", "Escudo de comportamento", "Escudo da Web", "Escudo de e-mail"].map((s) => `<article><span>${ic("shield_checkmark")}</span><div><strong>${s}</strong><small>Ativado</small></div></article>`).join("")}</div></div>`;
      if (["privacy", "perf", "explore"].includes(v.view)) main = `<div class="av-prot"><h1>${{ privacy: "Privacidade", perf: "Desempenho", explore: "Explorar" }[v.view]}</h1><p class="av-muted">Estes recursos podem ser adicionados ao Avast One como módulos. Nesta trilha, use o antivírus grátis.</p><div class="av-mods">${[["lock_shield", "VPN"], ["broom", "Limpeza"], ["person_search", "Monitor de vazamentos"]].map(([i, t]) => `<article class="is-add"><span>${ic(i)}</span><strong>${t}</strong><small>Módulo opcional</small><button type="button" data-av="add">+ Adicionar</button></article>`).join("")}</div></div>`;
      record.content.innerHTML = `<section class="av-app"><aside class="av-side"><div class="av-logo"><img src="assets/progs/icons/avast.png" alt="" /><b>avast</b><span>One</span></div><nav>${nav("home", "Início", "home")}${nav("protection", "Proteção", "shield")}${nav("privacy", "Privacidade", "lock_closed")}${nav("perf", "Desempenho", "top_speed")}${nav("explore", "Explorar", "apps")}</nav><div class="av-side-bottom">${nav("settings", "Configurações", "settings")}<button type="button" class="av-upgrade" data-av="add">${ic("diamond")}<span>Adicionar recursos</span></button></div></aside><main class="av-main"><header class="av-head"><span>Free</span><button type="button" data-av="assistant">${ic("bot")}Avast Assistant</button><button type="button" aria-label="Notificações">${ic("alert")}</button><button type="button" aria-label="Conta">${ic("person")}</button></header>${main}</main></section>`;
    },
    click(record, event, d) {
      const v = record.av, nav = event.target.closest("[data-av-nav]")?.dataset.avNav, act = event.target.closest("[data-av]")?.dataset.av;
      if (nav) { v.nav = nav; v.view = nav === "home" ? (v.view === "result" ? "result" : "home") : nav === "protection" ? "protection" : nav === "settings" ? "protection" : nav; if (nav === "home" && v.view === "result" && v.resolved) v.view = "home"; P.rerender(record); return; }
      if (!act) return;
      if (act === "scan") {
        v.view = "scan"; v.nav = "home"; v.progress = 0; v.resolved = false; emit("progs:avast-scan-start", {});
        global.clearInterval(record.avTimer);
        record.avTimer = global.setInterval(() => {
          if (!record.element?.isConnected) return global.clearInterval(record.avTimer);
          v.progress = Math.min(100, v.progress + 2.5);
          if (v.progress >= 100) {
            global.clearInterval(record.avTimer);
            const found = [FS().roots.downloads, FS().roots.desktop, FS().roots.documents].flatMap((root) => FS().list(root)).filter((it) => it.kind === "file" && /crack|keygen|ativador/i.test(it.name));
            v.found = found.map((f) => ({ id: f.id, name: f.name }));
            d.lastScan = fmtDate(); d.scans += 1; P.save();
            v.view = "result";
            emit("progs:avast-scanned", { threats: v.found.length });
          }
          P.rerender(record);
        }, 110);
      }
      if (act === "full") { O.ui.notify("Avast One", "Use o Smart Scan: ele verifica os lugares mais importantes em menos tempo.", "info"); return; }
      if (act === "stop") { global.clearInterval(record.avTimer); v.view = "home"; }
      if (act === "resolve") {
        v.found.forEach((f) => { FS().permanentlyDelete(f.id); d.quarantine.push({ name: f.name, at: fmtDate() }); });
        P.save(); v.resolved = true; O.shell?.refreshDesktop?.();
        emit("progs:avast-resolved", { count: v.found.length });
      }
      if (act === "skip") { v.view = "home"; O.ui.notify("Avast One", "A ameaça continua no computador. Resolva assim que puder.", "warning"); }
      if (act === "done") { v.view = "home"; v.found = v.resolved ? [] : v.found; }
      if (act === "add") { O.ui.notify("Módulo opcional", "VPN, Limpeza e outros recursos são adicionados à parte e podem ser pagos. Não são necessários.", "info"); return; }
      if (act === "assistant") { O.ui.notify("Avast Assistant", "Recebeu uma mensagem estranha? Pergunte ao assistente se é golpe antes de clicar em links.", "info", 5200); return; }
      P.rerender(record);
    },
  });

  // =====================================================================================
  // WinRAR 7.23
  // =====================================================================================
  const RAR_DEMO = "Trabalho_de_Redes.rar";
  const DEMO_ENTRIES = [
    { name: "Topologias de rede.docx", size: 2516582 }, { name: "Cabeamento estruturado.pdf", size: 5347737 }, { name: "Endereços IP.xlsx", size: 184320 },
    { name: "Fotos do laboratório", folder: true, children: [{ name: "rack.jpg", size: 3355443 }, { name: "switch.jpg", size: 3040870 }] },
  ];
  const entrySize = (e) => e.folder ? e.children.reduce((s, c) => s + entrySize(c), 0) : e.size;
  const bytes = (n) => Number(n || 0).toLocaleString("pt-BR");
  const typeOf = (name, folder) => folder ? "Pasta de arquivos" : ({ rar: "Arquivo WinRAR", zip: "Arquivo ZIP do WinRAR", pdf: "Documento PDF", docx: "Documento do Word", xlsx: "Planilha do Excel", jpg: "Arquivo JPG", png: "Arquivo PNG", exe: "Aplicativo", iso: "Arquivo de Imagem de Disco", mp4: "Arquivo MP4", txt: "Documento de Texto", html: "Documento HTML" }[P.extOf(name)] || "Arquivo");
  function archiveEntries(d, item) { if (!item) return []; if (item.name === RAR_DEMO) return DEMO_ENTRIES; return d.archives?.[item.name] || [{ name: "leia-me.txt", size: 1024 }]; }
  function wrPath(record) {
    const R = FS().roots, ROOT = { [R.desktop]: "Desktop", [R.documents]: "Documents", [R.downloads]: "Downloads", [R.pictures]: "Pictures", [R.videos]: "Videos", [R.public]: "Public" };
    const parts = []; let cur = FS().get(record.wr.folder), root = record.wr.folder;
    while (cur) { parts.unshift(cur.name); root = cur.parentId; if (ROOT[cur.parentId]) break; cur = FS().get(cur.parentId); }
    return `C:\\Users\\${user()}\\${ROOT[root] || "Downloads"}${parts.length ? `\\${parts.join("\\")}` : ""}`;
  }
  P.register("winrar", {
    initial: () => ({ archives: {} }),
    opens: ["rar", "zip", "7z"],
    openFile(record, item) { record.wr = { folder: item.parentId, archive: item.id, inner: [], sel: null }; emit("progs:winrar-open", { name: item.name }); P.rerender(record); },
    render(record, d) {
      const w = record.wr || (record.wr = { folder: FS().roots.downloads, archive: null, inner: [], sel: null });
      const arch = w.archive ? FS().get(w.archive) : null;
      if (w.archive && !arch) { w.archive = null; w.inner = []; }
      let rows = [], pathText;
      if (arch) {
        let list = archiveEntries(d, arch);
        w.inner.forEach((n) => { list = list.find((e) => e.name === n)?.children || []; });
        const total = archiveEntries(d, arch).reduce((s, e) => s + entrySize(e), 0);
        pathText = `${arch.name}\\${w.inner.join("\\")}${w.inner.length ? "" : ""} - arquivo ${P.extOf(arch.name).toUpperCase()}, tamanho descompactado ${bytes(total)} bytes`;
        rows = list.map((e, i) => ({ key: `e${i}`, name: e.name, folder: Boolean(e.folder), size: entrySize(e), packed: Math.round(entrySize(e) * 0.82), type: typeOf(e.name, e.folder), date: "18/11/2026 14:32", entry: e }));
        record.title.textContent = `${arch.name} (cópia de avaliação)`;
      } else {
        pathText = wrPath(record);
        rows = FS().list(w.folder).map((it) => ({ key: it.id, id: it.id, name: it.name, folder: it.kind === "folder", size: it.kind === "folder" ? null : it.sizeBytes, type: typeOf(it.name, it.kind === "folder"), date: fmtDate(new Date(it.createdAt || Date.now())) }));
        record.title.textContent = `${FS().labels[w.folder] || FS().get(w.folder)?.name || "Downloads"} - WinRAR (cópia de avaliação)`;
      }
      const sel = rows.find((r) => r.key === w.sel);
      const files = rows.filter((r) => !r.folder), folders = rows.filter((r) => r.folder);
      const tb = (id, label, icon) => `<button type="button" data-wr="${id}">${ic(icon, "is-big")}<span>${label}</span></button>`;
      const menus = [{ id: "file", label: "Arquivo", items: [{ id: "open", label: "Abrir arquivo...", key: "Ctrl+O" }, { sep: true }, { id: "exit", label: "Sair" }] }, { id: "cmd", label: "Comandos", items: [{ id: "add", label: "Adicionar arquivos ao arquivo", key: "Alt+A" }, { id: "extract", label: "Extrair para a pasta especificada", key: "Alt+E" }, { id: "test", label: "Testar arquivos compactados", key: "Alt+T" }, { id: "view", label: "Ver arquivo", key: "Alt+V" }, { id: "delete", label: "Excluir arquivos", key: "Del" }] }, { id: "tools", label: "Ferramentas", items: [{ id: "wizard", label: "Assistente", key: "Alt+W" }, { id: "info", label: "Mostrar informações", key: "Alt+I" }] }, { id: "fav", label: "Favoritos", items: [{ id: "x", label: "Adicionar aos favoritos...", key: "Ctrl+F" }] }, { id: "opt", label: "Opções", items: [{ id: "x", label: "Configurações...", key: "Ctrl+S" }] }, { id: "help", label: "Ajuda", items: [{ id: "about", label: "Sobre o WinRAR..." }] }];
      record.content.innerHTML = `<section class="wr-app">${P.menubar(record, menus, "is-classic")}<div class="wr-toolbar">${tb("add", "Adicionar", "box_arrow_up")}${tb("extract", "Extrair para", "folder_arrow_right")}${tb("test", "Testar", "checkmark_circle")}${tb("view", "Ver", "eye")}${tb("delete", "Excluir", "delete")}${tb("find", "Localizar", "search")}${tb("wizard", "Assistente", "wand")}${tb("info", "Informação", "info")}${tb("repair", "Reparar", "wrench")}</div><div class="wr-path"><button type="button" data-wr="up" aria-label="Acima">${ic("arrow_up")}</button><div class="wr-combo">${ic(arch ? "archive" : "folder")}<span>${safe(pathText)}</span>${ic("chevron_down")}</div></div><div class="wr-list" tabindex="0"><div class="wr-head"><span>Nome</span><span>Tamanho</span>${arch ? "<span>Compactado</span>" : ""}<span>Tipo</span><span>Modificado</span>${arch ? "<span>CRC32</span>" : ""}</div>${(arch || FS().get(w.folder)) ? `<button type="button" class="wr-row" data-wr-up>${P.fileIcon({ kind: "folder", name: ".." })}<span>..</span><span></span>${arch ? "<span></span>" : ""}<span>Pasta</span><span></span>${arch ? "<span></span>" : ""}</button>` : ""}${rows.map((r) => `<button type="button" class="wr-row${w.sel === r.key ? " is-sel" : ""}" data-wr-row="${r.key}">${P.fileIcon({ kind: r.folder ? "folder" : "file", name: r.name })}<span>${safe(r.name)}</span><span>${r.size == null ? "" : bytes(r.size)}</span>${arch ? `<span>${r.folder ? "" : bytes(r.packed)}</span>` : ""}<span>${safe(r.type)}</span><span>${safe(r.date)}</span>${arch ? `<span>${r.folder ? "" : (Math.abs(r.name.length * 2654435761 % 4294967296)).toString(16).toUpperCase().padStart(8, "0")}</span>` : ""}</button>`).join("")}</div><footer class="wr-status"><span>${ic("hard_drive")}</span><span>${sel ? `Selecionado 1 ${sel.folder ? "pasta" : "arquivo"}${sel.size != null ? `, ${bytes(sel.size)} bytes` : ""}` : `Total de ${folders.length} pasta${folders.length === 1 ? "" : "s"} e ${bytes(files.reduce((s, r) => s + (r.size || 0), 0))} bytes em ${files.length} arquivo${files.length === 1 ? "" : "s"}`}</span></footer></section>`;
    },
    click(record, event, d) {
      const m = P.menuClick(record, event);
      if (m.handled) return;
      const w = record.wr, row = event.target.closest("[data-wr-row]")?.dataset.wrRow;
      if (row) { w.sel = row; P.rerender(record); return; }
      const act = m.item || event.target.closest("[data-wr]")?.dataset.wr;
      if (event.target.closest("[data-wr-up]")) return up(record);
      if (!act) return;
      const arch = w.archive ? FS().get(w.archive) : null;
      const selItem = !arch && w.sel ? FS().get(w.sel) : null;
      if (act === "up") return up(record);
      if (act === "open") { P.fileDialog(record, { title: "Localizar arquivo", folder: FS().roots.downloads, accept: ["rar", "zip", "7z"], types: [["Todos os arquivos compactados", "*"]], onPick: (it) => { w.folder = it.parentId; w.archive = it.id; w.inner = []; w.sel = null; emit("progs:winrar-open", { name: it.name }); P.rerender(record); } }); return; }
      if (act === "exit") { O.shell.closeApp("winrar"); return; }
      if (act === "extract") {
        const target = arch || (selItem && ["rar", "zip", "7z"].includes(P.extOf(selItem.name)) ? selItem : null);
        if (!target) { O.ui.notify("WinRAR", "Selecione um arquivo compactado (.rar ou .zip) ou abra um arquivo para extrair.", "info"); return; }
        return extractDialog(record, d, target);
      }
      if (act === "add") {
        if (arch) { O.ui.notify("WinRAR", "Volte para a pasta (botão ↑) e selecione o que você quer compactar.", "info"); return; }
        if (!selItem) { O.ui.notify("WinRAR", "Selecione uma pasta ou um arquivo para compactar.", "info"); return; }
        return addDialog(record, d, selItem);
      }
      if (act === "test") { const t = arch || selItem; if (!t || !["rar", "zip", "7z"].includes(P.extOf(t.name))) { O.ui.notify("WinRAR", "Selecione um arquivo compactado para testar.", "info"); return; } progress(record, `Testando ${t.name}`, () => O.ui.notify("WinRAR", `Nenhum erro encontrado em ${t.name}.`, "success")); return; }
      if (act === "delete") { if (arch) { O.ui.notify("WinRAR", "Nesta trilha, não apague arquivos de dentro do .rar.", "info"); return; } if (selItem) { FS().delete(selItem.id); w.sel = null; O.shell?.refreshDesktop?.(); P.rerender(record); } return; }
      if (act === "about") { O.ui.notify("WinRAR 7.23 (64 bits)", "Copyright © 1993-2026 Alexander Roshal. Cópia de avaliação de 40 dias.", "info", 5200); return; }
      const tip = { view: "Ver mostra o conteúdo de um arquivo de texto.", find: "Localizar procura arquivos dentro dos compactados.", wizard: "O Assistente guia você para extrair ou criar arquivos.", info: "Informação mostra tamanho, taxa de compressão e detalhes do arquivo.", repair: "Reparar tenta consertar um arquivo danificado." }[act];
      if (tip) O.ui.notify("WinRAR", tip, "info");
    },
    dblclick(record, event, d) {
      const w = record.wr, key = event.target.closest("[data-wr-row]")?.dataset.wrRow;
      if (event.target.closest("[data-wr-up]")) return up(record);
      if (!key) return;
      if (w.archive) {
        let list = archiveEntries(d, FS().get(w.archive)); w.inner.forEach((n) => { list = list.find((e) => e.name === n)?.children || []; });
        const e = list[Number(key.slice(1))];
        if (e?.folder) { w.inner.push(e.name); w.sel = null; P.rerender(record); }
        else if (e) O.ui.notify("WinRAR", `Para abrir ${e.name}, extraia o arquivo primeiro (botão Extrair para).`, "info");
        return;
      }
      const it = FS().get(key);
      if (it?.kind === "folder") { w.folder = it.id; w.sel = null; P.rerender(record); }
      else if (it && ["rar", "zip", "7z"].includes(P.extOf(it.name))) { w.archive = it.id; w.inner = []; w.sel = null; emit("progs:winrar-open", { name: it.name }); P.rerender(record); }
      else if (it) P.openFile(it);
    },
  });
  function up(record) {
    const w = record.wr;
    if (w.archive) { if (w.inner.length) w.inner.pop(); else w.archive = null; w.sel = null; }
    else { const f = FS().get(w.folder); if (f?.parentId) w.folder = f.parentId; }
    P.rerender(record);
  }
  function progress(record, title, done, files = ["..."]) {
    const layer = P.modal(record, `<section class="wr-dlg wr-prog"><header>${safe(title)}</header><div><p data-wr-file>${safe(files[0])}</p><div class="wr-bar"><i></i></div><p class="wr-small">Tempo decorrido 00:00:01</p></div><footer><button type="button" disabled>Segundo plano</button><button type="button" disabled>Pausar</button><button type="button" disabled>Cancelar</button></footer></section>`);
    let k = 0; const bar = layer.querySelector(".wr-bar i"), lab = layer.querySelector("[data-wr-file]");
    const t = global.setInterval(() => { k += 1; bar.style.width = `${Math.min(100, k * 12)}%`; lab.textContent = files[Math.min(files.length - 1, Math.floor(k / (9 / files.length)))]; if (k >= 9) { global.clearInterval(t); P.closeModal(record); done(); } }, 140);
  }
  function extractDialog(record, d, target) {
    const base = target.name.replace(/\.(rar|zip|7z)$/i, "");
    const parent = FS().get(target.parentId)?.name || FS().labels[target.parentId] || "Downloads";
    const layer = P.modal(record, `<section class="wr-dlg wr-extract" role="dialog" aria-label="Caminho e opções de extração"><header>Caminho e opções de extração</header><nav><button type="button" class="is-on">Geral</button><button type="button">Avançado</button><button type="button">Opções</button></nav><div class="wr-ex-grid"><div><label>Caminho de destino (será criado se não existir)<input name="dest" value="C:\\Users\\${safe(user())}\\${safe(parent === "Downloads" ? "Downloads" : parent)}\\${safe(base)}" /></label><fieldset><legend>Modo de atualização</legend><label><input type="radio" name="up" checked />Extrair e substituir arquivos</label><label><input type="radio" name="up" />Extrair e atualizar arquivos</label><label><input type="radio" name="up" />Atualizar somente arquivos existentes</label></fieldset><fieldset><legend>Modo de substituição</legend><label><input type="radio" name="ov" checked />Perguntar antes de substituir</label><label><input type="radio" name="ov" />Substituir sem perguntar</label><label><input type="radio" name="ov" />Ignorar arquivos existentes</label></fieldset><fieldset><legend>Diversos</legend><label><input type="checkbox" />Extrair arquivos para subpastas</label><label><input type="checkbox" />Manter arquivos danificados</label><label><input type="checkbox" />Mostrar arquivos no Explorador</label></fieldset></div><div class="wr-tree"><button type="button" disabled>Mostrar</button><button type="button" disabled>Nova pasta</button><ul><li>🖥 Área de Trabalho</li><li class="is-sub">📁 ${safe(user())}</li><li class="is-sub2">📁 Documentos</li><li class="is-sub2 is-on">📁 Downloads</li><li class="is-sub2">📁 Imagens</li><li class="is-sub2">📁 Vídeos</li><li>💻 Este Computador</li></ul></div></div><footer><button type="button" class="is-primary" data-wr-x="ok">OK</button><button type="button" data-wr-x="cancel">Cancelar</button><button type="button" disabled>Ajuda</button></footer></section>`);
    layer.addEventListener("click", (e) => {
      const r = e.target.closest("[data-wr-x]")?.dataset.wrX;
      if (!r) return;
      const dest = layer.querySelector("[name=dest]").value.split("\\").filter(Boolean).pop() || base;
      P.closeModal(record);
      if (r !== "ok") return;
      const entries = archiveEntries(d, target);
      progress(record, `Extraindo de ${target.name}`, () => {
        const folder = FS().find(target.parentId, dest, "folder") || FS().create({ parentId: target.parentId, kind: "folder", name: dest });
        const put = (list, parentId) => list.forEach((e2) => { if (e2.folder) { const sub = FS().find(parentId, e2.name, "folder") || FS().create({ parentId, kind: "folder", name: e2.name }); put(e2.children, sub.id); } else if (!FS().find(parentId, e2.name, "file")) FS().create({ parentId, kind: "file", name: e2.name, sizeBytes: e2.size }); });
        put(entries, folder.id);
        O.shell?.refreshDesktop?.();
        emit("progs:winrar-extracted", { name: target.name, folder: folder.name, files: entries.length });
        O.ui.notify("Extração concluída", `Os arquivos foram para a pasta ${folder.name}.`, "success");
        P.rerender(record);
      }, entries.flatMap((e2) => e2.folder ? e2.children.map((c) => `${e2.name}\\${c.name}`) : [e2.name]));
    });
  }
  function addDialog(record, d, item) {
    const base = item.name.replace(/\.[^.]+$/, "");
    const layer = P.modal(record, `<section class="wr-dlg wr-add" role="dialog" aria-label="Nome e parâmetros do arquivo"><header>Nome e parâmetros do arquivo</header><nav><button type="button" class="is-on">Geral</button><button type="button">Avançado</button><button type="button">Opções</button><button type="button">Arquivos</button><button type="button">Backup</button><button type="button">Hora</button><button type="button">Comentário</button></nav><div class="wr-add-grid"><label class="is-wide">Nome do arquivo<div><input name="name" value="${safe(base)}.rar" /><button type="button" disabled>Procurar...</button></div></label><div><fieldset><legend>Formato do arquivo</legend><label><input type="radio" name="fmt" value="rar" checked />RAR</label><label><input type="radio" name="fmt" value="rar4" />RAR4</label><label><input type="radio" name="fmt" value="zip" />ZIP</label></fieldset><label>Método de compressão<select name="method"><option>Armazenar</option><option>Mais rápido</option><option>Rápido</option><option selected>Normal</option><option>Bom</option><option>Melhor</option></select></label><label>Tamanho do dicionário<select><option>32 MB</option></select></label><label>Dividir em volumes, tamanho<select><option></option><option>700 MB (CD)</option><option>4095 MB (FAT32)</option></select></label></div><fieldset><legend>Opções de compactação</legend><label><input type="checkbox" />Excluir arquivos após a compactação</label><label><input type="checkbox" />Criar arquivo SFX</label><label><input type="checkbox" />Criar arquivo sólido</label><label><input type="checkbox" />Adicionar registro de recuperação</label><label><input type="checkbox" />Testar arquivos compactados</label><label><input type="checkbox" />Bloquear arquivo</label><button type="button" data-wr-x="pass">Definir senha...</button></fieldset></div><footer><button type="button" class="is-primary" data-wr-x="ok">OK</button><button type="button" data-wr-x="cancel">Cancelar</button><button type="button" disabled>Ajuda</button></footer></section>`);
    const nameInput = layer.querySelector("[name=name]");
    layer.addEventListener("change", (e) => { if (e.target.name === "fmt") nameInput.value = nameInput.value.replace(/\.(rar|zip)$/i, "") + (e.target.value === "zip" ? ".zip" : ".rar"); });
    layer.addEventListener("click", (e) => {
      const r = e.target.closest("[data-wr-x]")?.dataset.wrX;
      if (r === "pass") { O.ui.notify("Senha", "Com senha, só quem souber a senha consegue extrair. Não esqueça dela!", "info"); return; }
      if (!r) return;
      const name = nameInput.value.trim() || `${base}.rar`;
      const fmt = layer.querySelector("[name=fmt]:checked").value;
      P.closeModal(record);
      if (r !== "ok") return;
      const snapshot = (it) => it.kind === "folder" ? { name: it.name, folder: true, children: FS().list(it.id).map(snapshot) } : { name: it.name, size: it.sizeBytes || 1024 };
      const entries = [snapshot(item)];
      const size = Math.max(1024, Math.round(entries.reduce((s, e2) => s + entrySize(e2), 0) * 0.71));
      progress(record, `Criando o arquivo ${name}`, () => {
        d.archives[name] = entries; P.save();
        if (!FS().find(item.parentId, name, "file")) FS().create({ parentId: item.parentId, kind: "file", name, sizeBytes: size, mime: fmt === "zip" ? "application/zip" : "application/vnd.rar" });
        O.shell?.refreshDesktop?.();
        emit("progs:winrar-compressed", { name, format: fmt, source: item.name });
        O.ui.notify("Arquivo criado", `${name} foi criado na mesma pasta.`, "success");
        P.rerender(record);
      }, [`Adicionando ${item.name}`]);
    });
  }

  // =====================================================================================
  // Adobe Acrobat Reader
  // =====================================================================================
  const PDF_DEMO = "Apostila_Manutencao_de_Computadores.pdf";
  const KEY_SENTENCE = "Antes de abrir o gabinete, desligue o computador e tire o cabo da tomada.";
  const PDF_PAGES = [
    { h: "Apostila de Manutenção de Computadores", kicker: "2º ano · Técnico em Manutenção e Suporte de Informática", p: ["Sumário", "1. Hardware e software ............................ 2", "2. Cuidados antes de abrir o computador ...... 3", "3. Ferramentas do técnico ...................... 4"], cover: true },
    { h: "1. Hardware e software", p: ["Hardware é a parte física do computador: tudo o que dá para tocar, como o processador, a memória RAM, o SSD e a placa-mãe.", "Software são os programas: o sistema operacional (Windows), os aplicativos e também os drivers, que ensinam o Windows a usar cada peça.", "Quando um driver fica desatualizado, a peça pode funcionar mal: som que falha, Wi-Fi que cai ou tela com resolução errada."] },
    { h: "2. Cuidados antes de abrir o computador", p: [KEY_SENTENCE, "Toque numa parte de metal do gabinete para descarregar a eletricidade estática do corpo. Uma pulseira antiestática é ainda melhor.", "Trabalhe numa mesa limpa e organize os parafusos num potinho. Fotografe as conexões antes de soltar os cabos.", "Nunca abra a fonte de alimentação: ela guarda energia mesmo desligada."] },
    { h: "3. Ferramentas do técnico", p: ["Chave Phillips e chave de fenda de tamanhos variados.", "Pulseira antiestática, pincel, ar comprimido e álcool isopropílico.", "Pendrive com o instalador do Windows (Rufus) e programas de diagnóstico como CPU-Z e CrystalDiskInfo."] },
  ];
  const pagesFor = (name) => name === PDF_DEMO ? PDF_PAGES : [{ h: name.replace(/\.pdf$/i, "").replace(/_/g, " "), p: ["Documento PDF.", "Este arquivo foi aberto no Adobe Acrobat Reader do OSLab."] }, { h: "Página 2", p: ["Fim do documento."] }];
  P.register("acrobat", {
    initial: () => ({ defaultAsked: false, recent: [], marks: {} }),
    opens: ["pdf"],
    openFile(record, item, d) { openPdf(record, d, item); },
    render(record, d) {
      const v = record.ar || (record.ar = { tab: "home", fileId: null, page: 1, zoom: 100, tool: "select", panel: null });
      const file = v.fileId ? FS().get(v.fileId) : null;
      if (v.tab === "doc" && !file) v.tab = "home";
      record.title.textContent = v.tab === "doc" ? `${file.name} - Adobe Acrobat Reader (64-bit)` : "Adobe Acrobat Reader (64-bit)";
      const top = `<header class="ar-top"><button type="button" class="ar-menu" data-ar="menu">${ic("navigation")}Menu</button><div class="ar-tabs"><button type="button" class="ar-tab ${v.tab === "home" ? "is-on" : ""}" data-ar-tab="home">${ic("home")}Início</button>${file ? `<div class="ar-tab ${v.tab === "doc" ? "is-on" : ""}"><button type="button" data-ar-tab="doc">${safe(file.name.length > 28 ? `${file.name.slice(0, 26)}…` : file.name)}</button><button type="button" class="ar-x" data-ar="close" aria-label="Fechar">✕</button></div>` : ""}</div><div class="ar-top-r"><button type="button" aria-label="Pesquisar">${ic("search")}</button><button type="button" aria-label="Ajuda">${ic("question_circle")}</button><button type="button" aria-label="Notificações">${ic("alert")}</button><button type="button" class="ar-signin" data-ar="signin">Entrar</button></div></header>`;
      let body;
      if (v.tab === "home") {
        const recent = d.recent.map((id) => FS().get(id)).filter(Boolean);
        body = `<div class="ar-home"><nav><button type="button" class="is-on">${ic("home")}Início</button><button type="button">${ic("star")}Com estrela</button><small>Arquivos</small><button type="button" data-ar="open">${ic("desktop")}Neste computador</button><button type="button">${ic("cloud")}Armazenamento do Adobe</button><small>Acordos</small><button type="button">${ic("signature")}Acordos</button></nav><main><section class="ar-welcome"><div><h1>Bem-vindo ao Acrobat Reader, ${safe(user())}!</h1><p>Leia, comente, preencha e assine PDFs gratuitamente.</p></div><button type="button" class="ar-blue" data-ar="open">Abrir arquivo</button></section><h2>Ferramentas recomendadas para você</h2><div class="ar-tools">${[["comment", "Adicionar comentários", "Destaque e comente textos.", false], ["signature", "Preencher e assinar", "Preencha formulários e assine.", false], ["edit", "Editar PDF", "Edite textos e imagens.", true], ["arrow_export", "Exportar um PDF", "Converta em Word ou Excel.", true]].map(([i, t, s, paid]) => `<button type="button" data-ar="tool-card" data-paid="${paid ? 1 : 0}"><span>${ic(i)}</span><strong>${t}</strong><small>${s}</small>${paid ? "<em>Pago</em>" : ""}</button>`).join("")}</div><h2>Recentes</h2><div class="ar-recent"><div class="ar-rhead"><span>Nome</span><span>Aberto</span><span>Tamanho</span></div>${recent.length ? recent.map((f) => `<button type="button" data-ar-recent="${f.id}"><span><img src="assets/progs/files/pdf.svg" alt="" />${safe(f.name)}</span><span>Hoje</span><span>${P.sizeLabel(f.sizeBytes || 0)}</span></button>`).join("") : `<p class="ar-empty">Nenhum arquivo recente. Clique em Abrir arquivo para começar.</p>`}</div></main></div>`;
      } else {
        const pages = pagesFor(file.name), marks = d.marks[file.name] || {};
        const tool = (id, icon, label) => `<button type="button" data-ar-tool="${id}" class="${v.tool === id ? "is-on" : ""}" title="${label}">${ic(icon)}</button>`;
        body = `<div class="ar-doc"><div class="ar-bar"><div class="ar-bar-l"><button type="button" class="is-on">Todas as ferramentas</button><button type="button" data-ar="paid">Editar</button><button type="button" data-ar="paid">Converter</button><button type="button">Assinatura eletrônica</button></div><div class="ar-bar-r"><span>${v.page} / ${pages.length}</span><button type="button" data-ar="print" aria-label="Imprimir">${ic("print")}</button><button type="button" aria-label="Pesquisar texto">${ic("search")}</button></div></div><div class="ar-work"><aside class="ar-quick">${tool("select", "cursor", "Selecionar texto e imagens")}${tool("comment", "comment_add", "Adicionar um comentário")}${tool("highlight", "highlight", "Destacar texto")}${tool("draw", "inking_tool", "Desenhar à mão livre")}${tool("text", "text_t", "Adicionar texto")}${tool("sign", "signature", "Preencher e assinar")}</aside><div class="ar-pages" data-ar-scroll style="--zoom:${v.zoom / 100}">${pages.map((pg, i) => `<article class="ar-page ${pg.cover ? "is-cover" : ""}" data-ar-page="${i + 1}"><div class="ar-sheet">${pg.kicker ? `<small>${safe(pg.kicker)}</small>` : ""}<h2>${safe(pg.h)}</h2>${pg.p.map((t, j) => `<p class="ar-p ${marks[`${i}-${j}`] === "hl" ? "is-hl" : ""}" data-ar-p="${i}-${j}">${safe(t)}${marks[`${i}-${j}c`] ? `<span class="ar-note" title="${safe(marks[`${i}-${j}c`])}">${ic("comment")}</span>` : ""}</p>`).join("")}<footer>${i + 1}</footer></div></article>`).join("")}</div><aside class="ar-rail"><button type="button" data-ar-panel="thumbs" class="${v.panel === "thumbs" ? "is-on" : ""}" title="Miniaturas de página">${ic("document_copy")}</button><button type="button" data-ar-panel="bookmarks" title="Marcadores">${ic("bookmark")}</button><button type="button" data-ar-panel="comments" class="${v.panel === "comments" ? "is-on" : ""}" title="Comentários">${ic("comment_multiple")}</button></aside>${v.panel ? `<aside class="ar-panel"><header>${v.panel === "thumbs" ? "Miniaturas de página" : v.panel === "comments" ? "Comentários" : "Marcadores"}<button type="button" data-ar-panel="${v.panel}" aria-label="Fechar">✕</button></header>${v.panel === "thumbs" ? pages.map((pg, i) => `<button type="button" class="ar-thumb ${v.page === i + 1 ? "is-on" : ""}" data-ar-go="${i + 1}"><span><b>${safe(pg.h.slice(0, 18))}</b><i></i><i></i><i></i></span>${i + 1}</button>`).join("") : v.panel === "comments" ? (Object.entries(marks).filter(([k]) => k.endsWith("c")).map(([k, t]) => `<p class="ar-cm"><strong>${safe(user())}</strong><small>Página ${Number(k.split("-")[0]) + 1}</small>${safe(t)}</p>`).join("") || "<p class='ar-empty'>Nenhum comentário ainda.</p>") : "<p class='ar-empty'>Este documento não tem marcadores.</p>"}</aside>` : ""}<div class="ar-float"><button type="button" data-ar="prev" aria-label="Página anterior">${ic("chevron_up")}</button><span>${v.page}</span><button type="button" data-ar="next" aria-label="Próxima página">${ic("chevron_down")}</button><i></i><button type="button" data-ar="zoom-out" aria-label="Diminuir zoom">${ic("subtract")}</button><span>${v.zoom}%</span><button type="button" data-ar="zoom-in" aria-label="Aumentar zoom">${ic("add")}</button></div></div>${v.tool !== "select" ? `<div class="ar-toolhint">${{ highlight: "Destacar texto: clique em uma frase para destacar em amarelo.", comment: "Adicionar um comentário: clique em uma frase para escrever uma nota.", draw: "Desenhar: arraste sobre a página.", text: "Adicionar texto: clique onde quer escrever.", sign: "Preencher e assinar: adicione sua assinatura." }[v.tool]}<button type="button" data-ar-tool="select">Fechar</button></div>` : ""}</div>`;
      }
      record.content.innerHTML = `<section class="ar-app">${top}${body}</section>`;
      const scroller = record.content.querySelector("[data-ar-scroll]");
      if (scroller) {
        const target = scroller.querySelector(`[data-ar-page="${v.page}"]`);
        if (target && v.jump) { scroller.scrollTop = target.offsetTop - 12; v.jump = false; } else scroller.scrollTop = v.scroll || 0;
        scroller.addEventListener("scroll", () => {
          v.scroll = scroller.scrollTop;
          const pages = [...scroller.querySelectorAll("[data-ar-page]")];
          const cur = pages.filter((el) => el.offsetTop - scroller.scrollTop < scroller.clientHeight * 0.45).pop();
          const n = Number(cur?.dataset.arPage || 1);
          if (n !== v.page) { v.page = n; emit("progs:acrobat-page", { page: n, name: FS().get(v.fileId)?.name }); record.content.querySelectorAll(".ar-bar-r span, .ar-float span:first-of-type").forEach((el, i) => { el.textContent = i === 0 ? `${n} / ${pages.length}` : `${n}`; }); }
        }, { passive: true });
      }
      if (!d.defaultAsked && !record.arAsked) {
        record.arAsked = true;
        later(() => {
          if (!record.element?.isConnected) return;
          const layer = P.modal(record, `<section class="ar-dialog"><img src="assets/progs/icons/acrobat.png" alt="" /><h2>Tornar o Acrobat Reader o aplicativo padrão para PDF?</h2><p>Abra todos os PDFs direto no Acrobat Reader e use as ferramentas de comentário, preenchimento e assinatura.</p><footer><button type="button" data-ar-def="no">Agora não</button><button type="button" class="ar-blue" data-ar-def="yes">Definir como padrão</button></footer></section>`);
          layer.addEventListener("click", (e) => { const a = e.target.closest("[data-ar-def]")?.dataset.arDef; if (!a) return; d.defaultAsked = true; P.save(); P.closeModal(record); emit("progs:acrobat-default", { yes: a === "yes" }); if (a === "yes") O.ui.notify("Aplicativo padrão", "Os PDFs agora abrem no Acrobat Reader.", "success"); });
        }, 500);
      }
    },
    click(record, event, d) {
      const v = record.ar;
      const tab = event.target.closest("[data-ar-tab]")?.dataset.arTab;
      if (tab) { v.tab = tab; P.rerender(record); return; }
      const rec = event.target.closest("[data-ar-recent]")?.dataset.arRecent;
      if (rec) { const f = FS().get(rec); if (f) openPdf(record, d, f); return; }
      const t = event.target.closest("[data-ar-tool]")?.dataset.arTool;
      if (t) { v.tool = v.tool === t && t !== "select" ? "select" : t; emit("progs:acrobat-tool", { tool: v.tool }); P.rerender(record); return; }
      const panel = event.target.closest("[data-ar-panel]")?.dataset.arPanel;
      if (panel) { v.panel = v.panel === panel ? null : panel; P.rerender(record); return; }
      const go = event.target.closest("[data-ar-go]")?.dataset.arGo;
      if (go) { setPage(record, Number(go)); return; }
      const para = event.target.closest("[data-ar-p]")?.dataset.arP;
      if (para && ["highlight", "comment"].includes(v.tool)) {
        const f = FS().get(v.fileId), marks = d.marks[f.name] || (d.marks[f.name] = {});
        const [pi, pj] = para.split("-").map(Number), text = pagesFor(f.name)[pi].p[pj];
        if (v.tool === "highlight") { marks[para] = marks[para] === "hl" ? null : "hl"; P.save(); emit("progs:acrobat-highlight", { page: pi + 1, text, on: marks[para] === "hl", key: text === KEY_SENTENCE }); P.rerender(record); return; }
        const layer = P.modal(record, `<form class="ar-comment" data-ar-comment><header><strong>${safe(user())}</strong><small>Agora</small></header><textarea name="t" placeholder="Adicionar um comentário" required></textarea><footer><button type="button" data-ar-c="cancel">Cancelar</button><button type="submit" class="ar-blue">Publicar</button></footer></form>`);
        layer.querySelector("textarea").focus();
        layer.addEventListener("click", (e) => { if (e.target.closest("[data-ar-c=cancel]")) P.closeModal(record); });
        layer.addEventListener("submit", (e) => { e.preventDefault(); e.stopPropagation(); const txt = new FormData(e.target).get("t").trim(); if (!txt) return; marks[`${para}c`] = txt; P.save(); P.closeModal(record); v.panel = "comments"; emit("progs:acrobat-comment", { page: pi + 1, text: txt }); P.rerender(record); });
        return;
      }
      const act = event.target.closest("[data-ar]")?.dataset.ar;
      if (!act) return;
      if (act === "open") { P.fileDialog(record, { title: "Abrir", folder: FS().roots.documents, accept: ["pdf"], types: [["Arquivos Adobe PDF (*.pdf)", "pdf"]], onPick: (it) => openPdf(record, d, it) }); return; }
      if (act === "close") { v.fileId = null; v.tab = "home"; }
      if (act === "next" || act === "prev") { const n = pagesFor(FS().get(v.fileId).name).length; setPage(record, Math.max(1, Math.min(n, v.page + (act === "next" ? 1 : -1)))); return; }
      if (act === "zoom-in" || act === "zoom-out") { const steps = [50, 75, 100, 125, 150, 200]; const i = steps.indexOf(v.zoom); v.zoom = steps[Math.max(0, Math.min(steps.length - 1, i + (act === "zoom-in" ? 1 : -1)))]; emit("progs:acrobat-zoom", { zoom: v.zoom }); }
      if (act === "paid" || (act === "tool-card" && event.target.closest("[data-paid='1']"))) { O.ui.notify("Recurso pago", "Editar e converter PDF fazem parte do Acrobat Pro (pago). O Reader é grátis para ler, comentar e assinar.", "info", 5200); return; }
      if (act === "tool-card") { O.ui.notify("Acrobat Reader", "Abra um PDF e use a barra de ferramentas da esquerda (comentário e destaque).", "info"); return; }
      if (act === "print") { O.ui.notify("Imprimir", "Simulação: o documento iria para a impressora padrão.", "info"); return; }
      if (act === "signin") { O.ui.notify("Entrar", "Não é preciso conta Adobe para ler PDFs.", "info"); return; }
      if (act === "menu") { O.ui.notify("Menu", "Abrir, Salvar como, Imprimir, Propriedades do documento, Preferências e Sair.", "info"); return; }
      P.rerender(record);
    },
  });
  function setPage(record, n) { const v = record.ar; v.page = n; v.jump = true; emit("progs:acrobat-page", { page: n, name: FS().get(v.fileId)?.name }); P.rerender(record); }
  function openPdf(record, d, item) {
    const v = record.ar || (record.ar = { tab: "home", page: 1, zoom: 100, tool: "select", panel: null });
    v.fileId = item.id; v.tab = "doc"; v.page = 1; v.scroll = 0; v.panel = "thumbs";
    d.recent = [item.id, ...d.recent.filter((x) => x !== item.id)].slice(0, 6); P.save();
    emit("progs:acrobat-open", { name: item.name });
    P.rerender(record);
  }

  // =====================================================================================
  // VLC media player 3.0.24
  // =====================================================================================
  const VIDEO_DEMO = "Aula_Hardware.mp4";
  const SCENES = [["Aula: Hardware do computador", "2º ano · Manutenção e Suporte"], ["Placa-mãe", "Liga todas as peças do computador"], ["Processador (CPU)", "Faz os cálculos: o cérebro do PC"], ["Memória RAM", "Guarda o que está em uso agora"], ["SSD", "Guarda arquivos e programas, mesmo desligado"], ["Fonte", "Transforma a energia da tomada para as peças"], ["Placa de vídeo", "Desenha a imagem na tela"], ["Fim da aula", "Agora faça o exercício no OSLab!"]];
  const VI = (n) => `<img class="vlc-i" src="assets/progs/vlc/${n}.svg" alt="" />`;
  const t2 = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  P.register("vlc", {
    initial: () => ({ privacyAsked: false, dark: false, volume: 100 }),
    opens: ["mp4", "mkv", "avi"],
    openFile(record, item, d) { play(record, d, item); },
    render(record, d) {
      const v = record.vlc || (record.vlc = { fileId: null, playing: false, t: 0, dur: 135, speed: 1, vol: d.volume, muted: false, fs: false });
      const file = v.fileId ? FS().get(v.fileId) : null;
      record.title.textContent = file ? `${file.name} - VLC media player` : "VLC media player";
      const menus = [
        { id: "media", label: "<u>M</u>ídia", items: [{ id: "open", label: "Abrir arquivo...", key: "Ctrl+O" }, { id: "x", label: "Abrir múltiplos arquivos...", key: "Ctrl+Shift+O" }, { id: "x", label: "Abrir pasta...", key: "Ctrl+F" }, { id: "x", label: "Abrir disco...", key: "Ctrl+D" }, { id: "x", label: "Abrir fluxo de rede...", key: "Ctrl+N" }, { id: "x", label: "Abrir dispositivo de captura...", key: "Ctrl+C" }, { sep: true }, { id: "x", label: "Converter / Salvar...", key: "Ctrl+R" }, { id: "x", label: "Transmitir...", key: "Ctrl+S" }, { sep: true }, { id: "quit", label: "Sair", key: "Ctrl+Q" }] },
        { id: "play", label: "<u>R</u>eprodução", items: [{ id: "faster", label: "Velocidade: Mais rápido", key: "]" }, { id: "normal", label: "Velocidade: Normal", key: "=" , check: v.speed === 1 }, { id: "slower", label: "Velocidade: Mais lento", key: "[" }, { sep: true }, { id: "fwd", label: "Pular para frente", key: "Shift+→" }, { id: "back", label: "Pular para trás", key: "Shift+←" }, { sep: true }, { id: "toggle", label: v.playing ? "Pausar" : "Reproduzir", key: "Espaço" }, { id: "stop", label: "Parar", key: "S" }] },
        { id: "audio", label: "Á<u>u</u>dio", items: [{ id: "vol-up", label: "Aumentar volume", key: "Ctrl+↑" }, { id: "vol-down", label: "Diminuir volume", key: "Ctrl+↓" }, { id: "mute", label: "Mudo", key: "M", check: v.muted }] },
        { id: "video", label: "<u>V</u>ídeo", items: [{ id: "fs", label: "Tela cheia", key: "F", check: v.fs }, { id: "x", label: "Sempre visível" }, { id: "snap", label: "Capturar imagem", key: "Shift+S" }] },
        { id: "sub", label: "Lege<u>n</u>da", items: [{ id: "subfile", label: "Adicionar arquivo de legenda..." }, { id: "x", label: "Sub-faixa", disabled: true }] },
        { id: "tools", label: "Ferramen<u>t</u>as", items: [{ id: "x", label: "Efeitos e filtros", key: "Ctrl+E" }, { id: "x", label: "Informações da mídia", key: "Ctrl+I" }, { id: "x", label: "Mensagens", key: "Ctrl+M" }, { sep: true }, { id: "prefs", label: "Preferências", key: "Ctrl+P" }] },
        { id: "view", label: "<u>E</u>xibir", items: [{ id: "x", label: "Lista de reprodução", key: "Ctrl+L" }, { id: "x", label: "Interface mínima", key: "Ctrl+H" }, { id: "fs", label: "Interface em tela cheia", key: "F11" }] },
        { id: "help", label: "<u>A</u>juda", items: [{ id: "x", label: "Ajuda", key: "F1" }, { id: "x", label: "Verificar atualizações..." }, { sep: true }, { id: "about", label: "Sobre", key: "Shift+F1" }] },
      ];
      const sc = Math.min(SCENES.length - 1, Math.floor(v.t / (v.dur / SCENES.length)));
      const volPct = v.muted ? 0 : v.vol;
      const video = file ? `<div class="vlc-scene is-s${sc}"><div class="vlc-shape"></div><h2>${safe(SCENES[sc][0])}</h2><p>${safe(SCENES[sc][1])}</p>${v.playing ? "" : `<span class="vlc-paused">${VI("pause")}</span>`}${v.speed !== 1 ? `<span class="vlc-osd">Velocidade: ${v.speed.toFixed(2).replace(".", ",")}x</span>` : v.osd ? `<span class="vlc-osd">${safe(v.osd)}</span>` : ""}</div>` : `<div class="vlc-idle"><img src="assets/progs/icons/vlc.png" alt="" /></div>`;
      const btn = (act, icon, label, cls = "") => `<button type="button" class="vlc-b ${cls}" data-vlc="${act}" title="${label}" aria-label="${label}">${VI(icon)}</button>`;
      record.content.innerHTML = `<section class="vlc-app ${d.dark ? "is-dark" : ""} ${v.fs ? "is-fs" : ""}">${v.fs ? "" : P.menubar(record, menus, "is-classic")}<div class="vlc-video" data-vlc-video>${video}</div><div class="vlc-controls"><div class="vlc-seek"><span>${file ? t2(v.t) : "--:--"}</span><input type="range" min="0" max="${v.dur}" value="${Math.floor(v.t)}" data-vlc-seek aria-label="Posição" ${file ? "" : "disabled"} /><span>${file ? t2(v.dur) : "--:--"}</span></div><div class="vlc-row">${btn("toggle", v.playing ? "pause" : "play", v.playing ? "Pausar" : "Reproduzir", "is-play")}<i class="vlc-gap"></i>${btn("prev", "previous", "Anterior")}${btn("stop", "stop", "Parar")}${btn("next", "next", "Próximo")}<i class="vlc-gap"></i>${btn("fs", "fullscreen", "Alternar o modo de tela cheia")}${btn("ext", "extended_16px", "Mostrar configurações estendidas")}${btn("playlist", "playlist", "Alternar lista de reprodução")}<i class="vlc-gap"></i>${btn("loop", "repeat", "Clique para alternar entre repetir tudo, repetir um e sem repetição")}${btn("random", "shuffle", "Reprodução aleatória")}<span class="vlc-spacer"></span><button type="button" class="vlc-b" data-vlc="mute" aria-label="Mudo">${VI(volPct === 0 ? "volume-muted" : volPct < 40 ? "volume-low" : volPct < 80 ? "volume-medium" : "volume-high")}</button><label class="vlc-vol"><input type="range" min="0" max="125" value="${volPct}" data-vlc-vol aria-label="Volume" /><span>${volPct}%</span></label></div></div></section>`;
      if (!d.privacyAsked && !record.vlcAsked) {
        record.vlcAsked = true;
        const layer = P.modal(record, `<section class="vlc-dlg"><header>Privacidade e Política de Acesso à Rede</header><div><img src="assets/progs/icons/vlc.png" alt="" /><div><h2>Bem-vindo ao VLC media player</h2><p>O VLC media player NÃO envia nem coleta nenhuma informação, nem mesmo de forma anônima, sobre o seu uso.</p><p>No entanto, ele pode se conectar à Internet para mostrar a capa dos álbuns e outras informações das mídias.</p></div></div><fieldset><legend>Políticas de acesso à rede</legend><label><input type="checkbox" checked />Permitir acesso à rede para metadados</label><label><input type="checkbox" checked />Verificar regularmente se há atualizações do VLC</label></fieldset><footer><button type="button" class="is-primary" data-vlc-ok>Continuar</button></footer></section>`);
        layer.addEventListener("click", (e) => { if (!e.target.closest("[data-vlc-ok]")) return; d.privacyAsked = true; P.save(); P.closeModal(record); emit("progs:vlc-privacy", {}); });
      }
    },
    click(record, event, d) {
      const m = P.menuClick(record, event);
      if (m.handled) return;
      const v = record.vlc, act = m.item || event.target.closest("[data-vlc]")?.dataset.vlc;
      if (!act) return;
      const file = v.fileId ? FS().get(v.fileId) : null;
      if (act === "open") { P.fileDialog(record, { title: "Selecione um ou mais arquivos para abrir", folder: FS().roots.videos, accept: ["mp4", "mkv", "avi"], types: [["Arquivos de mídia (*.mp4 *.mkv *.avi ...)", "*"]], onPick: (it) => play(record, d, it) }); return; }
      if (act === "toggle") { if (!file) { P.fileDialog(record, { title: "Selecione um ou mais arquivos para abrir", folder: FS().roots.videos, accept: ["mp4", "mkv", "avi"], onPick: (it) => play(record, d, it) }); return; } setPlaying(record, !v.playing); return; }
      if (act === "stop") { setPlaying(record, false); v.t = 0; v.fileId = null; emit("progs:vlc-stop", {}); }
      if (act === "fs") { v.fs = !v.fs; if (v.fs) { record.element.classList.add("is-maximized"); } emit("progs:vlc-fullscreen", { on: v.fs }); }
      if (act === "mute") { v.muted = !v.muted; emit("progs:vlc-volume", { vol: v.muted ? 0 : v.vol, muted: v.muted }); }
      if (act === "vol-up" || act === "vol-down") { v.vol = Math.max(0, Math.min(125, v.vol + (act === "vol-up" ? 5 : -5))); v.muted = false; d.volume = v.vol; P.save(); emit("progs:vlc-volume", { vol: v.vol }); }
      if (["faster", "slower", "normal"].includes(act)) { v.speed = act === "normal" ? 1 : Math.max(0.25, Math.min(4, v.speed * (act === "faster" ? 1.5 : 1 / 1.5))); v.speed = Math.round(v.speed * 100) / 100; emit("progs:vlc-speed", { rate: v.speed }); }
      if (act === "fwd" || act === "back" || act === "next" || act === "prev") { if (file) { v.t = Math.max(0, Math.min(v.dur, v.t + (act === "fwd" || act === "next" ? 10 : -10))); } }
      if (act === "snap") { if (file) { const n = `vlcsnap-${new Date().toISOString().slice(0, 10)}.png`; FS().create({ parentId: FS().roots.pictures, kind: "file", name: n, sizeBytes: 420000, mime: "image/png" }); O.ui.notify("VLC", `Imagem salva em Imagens: ${n}`, "success"); } return; }
      if (act === "prefs") { prefs(record, d); return; }
      if (act === "subfile") { O.ui.notify("Legenda", "Escolha um arquivo .srt com o mesmo nome do vídeo.", "info"); return; }
      if (act === "quit") { O.shell.closeApp("vlc"); return; }
      if (act === "about") { O.ui.notify("VLC media player 3.0.24 Vetinari", "VideoLAN · Software livre sob a licença GNU GPL.", "info", 5200); return; }
      if (["ext", "playlist", "loop", "random", "x"].includes(act)) { O.ui.notify("VLC", "Recurso do VLC. Nesta trilha: abrir, pausar, volume e tela cheia.", "info"); return; }
      P.rerender(record);
    },
    dblclick(record, event) { if (event.target.closest("[data-vlc-video]") && record.vlc.fileId) { record.vlc.fs = !record.vlc.fs; if (record.vlc.fs) record.element.classList.add("is-maximized"); emit("progs:vlc-fullscreen", { on: record.vlc.fs }); P.rerender(record); } },
    input(record, event, d) {
      const v = record.vlc;
      if (event.target.matches("[data-vlc-vol]")) { v.vol = Number(event.target.value); v.muted = false; d.volume = v.vol; P.save(); event.target.nextElementSibling.textContent = `${v.vol}%`; emit("progs:vlc-volume", { vol: v.vol }); }
      if (event.target.matches("[data-vlc-seek]")) { v.t = Number(event.target.value); }
    },
    change(record, event) { if (event.target.matches("[data-vlc-vol], [data-vlc-seek]")) P.rerender(record); },
    keydown(record, event) {
      const v = record.vlc;
      if (event.key === " " && v.fileId && !event.target.matches("input")) { event.preventDefault(); setPlaying(record, !v.playing); }
      if (event.key === "Escape" && v.fs) { v.fs = false; emit("progs:vlc-fullscreen", { on: false }); P.rerender(record); }
      if ((event.key === "f" || event.key === "F") && v.fileId) { v.fs = !v.fs; if (v.fs) record.element.classList.add("is-maximized"); emit("progs:vlc-fullscreen", { on: v.fs }); P.rerender(record); }
    },
  });
  function play(record, d, item) {
    const v = record.vlc || (record.vlc = { playing: false, t: 0, dur: 135, speed: 1, vol: d.volume, muted: false, fs: false });
    v.fileId = item.id; v.t = 0; v.dur = item.name === VIDEO_DEMO ? 135 : 64;
    emit("progs:vlc-open", { name: item.name });
    setPlaying(record, true);
  }
  function setPlaying(record, on) {
    const v = record.vlc;
    v.playing = on;
    global.clearInterval(record.vlcTimer);
    emit(on ? "progs:vlc-play" : "progs:vlc-pause", { t: Math.floor(v.t) });
    if (on) record.vlcTimer = global.setInterval(() => {
      if (!record.element?.isConnected) return global.clearInterval(record.vlcTimer);
      if (record.content.querySelector(".pg-modal-file, .pg-menu.is-open")) return;
      v.t += 0.5 * v.speed;
      if (v.t >= v.dur) { v.t = v.dur; v.playing = false; global.clearInterval(record.vlcTimer); emit("progs:vlc-ended", {}); }
      P.rerender(record);
    }, 500);
    P.rerender(record);
  }
  function prefs(record, d) {
    const layer = P.modal(record, `<section class="vlc-dlg vlc-prefs"><header>Preferências simples</header><nav><button type="button" class="is-on">Interface</button><button type="button">Áudio</button><button type="button">Vídeo</button><button type="button">Legendas / OSD</button><button type="button">Entrada / Codecs</button><button type="button">Teclas de atalho</button></nav><fieldset><legend>Configurações da interface</legend><label>Idioma<select><option>Português (Brasil)</option></select></label><label><input type="checkbox" data-vlc-dark ${d.dark ? "checked" : ""} />Usar paleta escura</label><label><input type="checkbox" checked />Redimensionar a interface ao tamanho do vídeo</label><label><input type="checkbox" checked />Mostrar controles em tela cheia</label></fieldset><footer><button type="button" data-vlc-p="cancel">Cancelar</button><button type="button" class="is-primary" data-vlc-p="save">Salvar</button></footer></section>`);
    layer.addEventListener("click", (e) => { const a = e.target.closest("[data-vlc-p]")?.dataset.vlcP; if (!a) return; if (a === "save") { d.dark = layer.querySelector("[data-vlc-dark]").checked; P.save(); emit("progs:vlc-dark", { on: d.dark }); } P.closeModal(record); P.rerender(record); });
  }

  O.progDemo = { THREAT, RAR_DEMO, PDF_DEMO, VIDEO_DEMO, KEY_SENTENCE };
})(window);
