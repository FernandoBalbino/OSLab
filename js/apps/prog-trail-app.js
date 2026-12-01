(function createProgTrailApp(global) {
  "use strict";
  // Página da trilha "Programas do PC Novo" e o robô (com IDs, senhas e formulários de registro).
  const O = global.OSLab;
  const safe = (value) => O.ui.escapeHtml(value);
  const L = () => O.progLab;
  const ICON = "assets/progs/trail-icon.svg";
  const sections = [
    { slug: "essencial", kicker: "Unidade 1", title: "O essencial do PC novo", orders: [1, 2, 3], icon: "shield_checkmark" },
    { slug: "arquivos", kicker: "Unidade 2", title: "Abrir qualquer arquivo", orders: [4, 5, 6], icon: "document" },
    { slug: "cuidar", kicker: "Unidade 3", title: "Conhecer e cuidar do PC", orders: [7, 8, 9], icon: "desktop" },
    { slug: "tecnico", kicker: "Unidade 4", title: "Ferramentas do técnico", orders: [10, 11, 12], icon: "wrench" },
    { slug: "usar", kicker: "Unidade 5", title: "Reunir, gravar e jogar", orders: [13, 14, 15], icon: "video" },
  ];
  const records = new Set();
  let selectedId = null;
  function render(record) {
    records.add(record);
    const missions = L().getMissions(), progress = L().getProgress(), done = Object.keys(progress.completed).length, T = L().TOTAL;
    if (!selectedId || missions.find((m) => m.id === selectedId)?.status === "locked") selectedId = progress.active?.id || missions.find((m) => m.status === "available")?.id || missions[0].id;
    const m = missions.find((x) => x.id === selectedId), active = progress.active?.id === selectedId ? progress.active : null;
    const p = O.progsCatalog.byId(m.prog);
    const actions = active && !active.suspended ? active.phase === "completed" ? `<button data-pl="repeat">Refazer</button><button class="learning-primary" data-pl="next">${m.order < T ? "Próxima missão" : "Ver conclusão"}</button>` : '<button class="learning-primary" data-pl="continue">Continuar no sistema</button><button data-pl="restart">Reiniciar missão</button>' : `<button class="learning-primary" data-pl="start" ${m.status === "locked" ? "disabled" : ""}>${active?.suspended ? "Retomar missão" : progress.completed[m.id] ? "Praticar novamente" : "Iniciar missão"}</button>`;
    record.content.innerHTML = `<section class="learning-page drivers-trail-page progs-trail-page"><header class="learning-hero"><div class="learning-hero-copy"><span class="learning-app-mark"><img src="${ICON}" alt="" /></span><div><small>OSLAB · TRILHA PRÁTICA</small><h1>Programas do PC Novo</h1><p>Baixe pelo navegador, no site oficial, os 15 programas que todo técnico instala num computador novo, e aprenda a usar cada um.</p></div></div><div class="learning-stats"><span><strong>${done}/${T}</strong><small>concluídas</small></span><span><strong>${progress.totalScore}/${T * 10}</strong><small>pontos</small></span><div class="learning-progress"><i style="width:${(done / T) * 100}%"></i></div></div></header><div class="learning-toolbar"><span>${progress.active?.suspended ? "Missão pausada. Retome para continuar." : "Seu progresso é salvo neste computador."}</span><button data-pl="reset">${O.learningPath.actionIcon("arrow_reset")}Redefinir progresso</button></div><div class="learning-layout"><main class="learning-trail-scroller" aria-label="Missões dos programas">${done === T ? `<section class="wifi-finale"><img src="${ICON}" alt="" /><h2>Técnico de PC novo!</h2><p>Você baixa programas só de sites oficiais, recusa ofertas extras e sabe usar o básico de cada um.</p><strong>${T}/${T} missões · ${T * 10} pontos</strong></section>` : ""}${O.learningPath.renderSections(missions, sections, selectedId, "progs-mission")}</main><aside class="learning-detail-panel"><div class="learning-detail-icon is-${m.status}"><img src="${m.icon}" alt="" /></div><div class="learning-detail-heading"><small>Missão ${String(m.order).padStart(2, "0")} · ${safe(m.difficulty)}</small><h2>${safe(m.title)}</h2><span class="learning-status is-${m.status}">${O.learningPath.statusLabel(m.status, true)}</span></div><section class="learning-goal"><h3>Aprenda fazendo</h3><p>${safe(m.goal)}</p></section><section class="learning-goal progs-prog-card"><h3>${safe(p.name)}</h3><p>${safe(m.description)}</p><p class="progs-site-chip">Site oficial: <code>${safe(p.host)}</code></p></section><div class="learning-detail-actions">${actions}</div></aside></div></section>`;
    record.address.textContent = "Programas do PC Novo";
    if (record.plWired) return; record.plWired = true;
    record.content.addEventListener("click", async (event) => {
      const pick = event.target.closest("[data-progs-mission-select]")?.dataset.progsMissionSelect;
      if (pick) { selectedId = pick; render(record); return; }
      const a = event.target.closest("[data-pl]")?.dataset.pl;
      if (a === "start") { const mm = L().getMissions().find((x) => x.id === selectedId); if (mm?.status === "completed" && !await O.ui.confirm({ title: "Refazer missão?", message: "A missão começa de novo do zero: o programa é desinstalado e o arquivo baixado é apagado.", confirmLabel: "Refazer" })) return; if (L().start(selectedId).ok) { O.windowManager.minimize(record.windowId); O.shell.openApp("google"); } }
      if (a === "continue") { O.assistantRobot.expand(); O.windowManager.minimize(record.windowId); }
      if (a === "repeat") L().finish("repeat");
      if (a === "next") L().finish("next");
      if (a === "restart" && await confirmRestart()) L().restart();
      if (a === "reset" && await O.ui.confirm({ title: "Redefinir a trilha dos programas?", message: "As conclusões, a tentativa atual e os pontos desta trilha serão apagados. Os programas instalados continuam.", confirmLabel: "Redefinir" })) { L().reset(); selectedId = null; render(record); }
    });
  }
  const confirmRestart = () => O.ui.confirm({ title: "Reiniciar a missão?", message: "Tudo volta ao começo desta missão: os passos são zerados, o programa é desinstalado e o arquivo baixado é apagado. Use quando algo deu errado (por exemplo, se aceitou uma oferta extra).", confirmLabel: "Reiniciar missão" });

  function recordForm(m, a) {
    const sel = (name, label, opts) => `<label>${label}<select name="${name}" required><option value="">Selecione</option>${opts.map((o) => `<option>${o}</option>`).join("")}</select></label>`;
    const fields = m.prog === "cpuz"
      ? sel("cpu", "Processador (Name)", ["Intel Core i3 10110U", "Intel Core i5 1135G7", "AMD Ryzen 5 5500U"]) + sel("threads", "Núcleos / threads", ["2 núcleos / 4 threads", "4 núcleos / 8 threads", "6 núcleos / 12 threads"]) + sel("ram", "Memória RAM", ["4 GB DDR3", "8 GB DDR4", "16 GB DDR5"])
      : sel("disk", "Disco com problema", ["C: (SSD NVMe de 256 GB)", "D: (HD SATA de 1 TB)"]) + sel("health", "Estado de saúde", ["Bom", "Cuidado", "Ruim"]) + sel("attr", "Atributo em amarelo", ["Temperatura", "Contagem de setores realocados", "Horas ligado"]);
    return `<form class="wifi-record-form" data-progs-record-form><h3>Registre o que encontrou</h3>${fields}<button type="submit">Conferir</button>${a.recordFeedback ? `<div class="wifi-answer-feedback ${a.recordFeedback.ok ? "is-correct" : "is-wrong"}" role="status">${safe(a.recordFeedback.text)}</div>` : ""}</form>`;
  }
  function credentials(m) {
    const D = O.progDemo || {};
    if (m.kind === "anydesk") return `<div class="sl-cred"><strong>Cliente: Seu Antônio</strong><span>Endereço AnyDesk <code>${D.CLIENT_ID}</code></span><span>Problema: “o som do meu computador sumiu”</span></div>`;
    if (m.kind === "zoom") return `<div class="sl-cred"><strong>Aula on-line</strong><span>ID da reunião <code>${D.MEETING_ID}</code></span><span>Senha <code>${D.MEETING_PASS}</code></span></div>`;
    if (m.kind === "steam") return `<div class="sl-cred"><strong>Conta de demonstração</strong><span>Nome da conta <code>${D.ACCOUNT?.user}</code></span><span>Senha <code>${D.ACCOUNT?.pass}</code></span></div>`;
    return "";
  }
  function quiz(m, a) {
    const f = a.feedback;
    return `<section class="wifi-question" aria-label="Pergunta da missão"><h3>Antes de continuar</h3><p>${safe(m.quiz.text)}</p><div class="wifi-question-options">${m.quiz.options.map((o, i) => `<button type="button" data-progs-answer="${i}" class="${f?.index === i ? f.correct ? "is-correct" : "is-wrong" : ""}" ${a.phase === "completed" ? "disabled" : ""}>${safe(o)}</button>`).join("")}</div>${f ? `<div class="wifi-answer-feedback ${f.correct ? "is-correct" : "is-wrong"}" role="status"><strong>${f.correct ? "Resposta correta!" : "Ainda não. Tente novamente."}</strong> ${safe(f.text)}</div>` : "<p>Escolha uma opção.</p>"}</section>`;
  }
  function assistantView() {
    const a = L()?.getProgress?.().active;
    if (!a || a.suspended) return null;
    const m = O.progsMissionCatalog.find((x) => x.id === a.id), completed = a.phase === "completed", T = L().TOTAL;
    const step = m.steps.find((x) => !a.checklist[x.objectiveId]), icon = O.learningPath.actionIcon;
    const p = O.progsCatalog.byId(m.prog), installed = Boolean(a.checklist.install);
    return {
      kind: "prog-lab", mascot: completed ? "celebrate" : a.notice || a.hintsUsed || a.feedback?.correct === false ? "help" : "neutral",
      eyebrow: `Programas do PC Novo · Missão ${m.order}/${T}`, title: m.title,
      message: a.phase === "practice" ? step?.text || "Tudo feito. Confira o resultado." : completed ? "Prática e pergunta concluídas. Você ganhou 10 pontos!" : "Você fez a prática. Agora confira o que aprendeu.",
      body: a.phase === "practice" ? `${a.notice ? `<div class="wifi-answer-feedback is-wrong" role="status">${safe(a.notice)}</div>` : ""}${credentials(m)}<div class="drv-example"><strong>Exemplo</strong>${safe(m.example)}</div>${O.learningPath.renderSteps(m, a)}${m.kind === "record" ? recordForm(m, a) : ""}${a.lastHint ? `<div class="wifi-answer-feedback">Dica ${a.hintsUsed}/3: ${safe(a.lastHint)}</div>` : ""}` : quiz(m, a),
      actions: completed ? `<button data-assistant-action="progs-open">${icon("target_arrow")}Ver trilha</button><button data-assistant-action="progs-repeat">${icon("arrow_reset")}Refazer</button><button class="is-primary" data-assistant-action="progs-next">${icon("arrow_right")}${m.order < T ? "Próxima missão" : "Ver conclusão"}</button>`
        : `<button data-assistant-action="progs-tool">${icon(installed ? "apps" : "globe_search")}${installed ? `Abrir ${safe(p.name)}` : "Abrir o Chrome"}</button><button data-assistant-action="progs-hint" ${a.phase !== "practice" ? "disabled" : ""}>${icon("lightbulb")}${a.hintsUsed >= 3 ? "Rever dica 3/3" : `Dica ${a.hintsUsed + 1}/3`}</button><button data-assistant-action="progs-restart">${icon("arrow_reset")}Reiniciar missão</button><button data-assistant-action="progs-pause">${icon("pause")}Pausar</button>`,
    };
  }
  async function action(name, event) {
    const a = L().getProgress().active, m = a && O.progsMissionCatalog.find((x) => x.id === a.id);
    if (name === "progs-open") O.shell.openApp("progslab");
    if (name === "progs-tool") {
      event?.stopPropagation();
      if (m && a.checklist.install) O.shell.openApp(m.prog, { portable: true });
      else O.shell.openApp("google");
    }
    if (name === "progs-hint") L().useHint();
    if (name === "progs-restart" && await confirmRestart()) L().restart();
    if (name === "progs-repeat") L().finish("repeat");
    if (name === "progs-next") L().finish("next");
    if (name === "progs-pause") { L().stop(); O.shell.openApp("progslab"); }
  }
  /** durante a missão, a janela aberta fica à esquerda do robô (o robô não cobre botões do site ou do programa) */
  function fitBeside(appId, opts = {}) {
    const a = L().getProgress().active;
    if (!a || a.suspended || global.innerWidth <= 800) return false;
    const rec = O.windowManager?.getWindows?.().find((r) => r.appId === appId);
    if (!rec?.element?.isConnected) return false;
    const el = rec.element;
    const robot = document.querySelector(".learning-assistant.is-prog-lab:not(.is-hidden):not(.is-collapsed)");
    const limit = robot ? robot.getBoundingClientRect().left - 10 : global.innerWidth - 8;
    const bottom = global.innerHeight - 48 - 8;
    if (opts.fill) {
      el.classList.remove("is-maximized");
      Object.assign(el.style, { left: "8px", top: "8px", width: `${Math.max(520, limit - 16)}px`, height: `${Math.max(360, bottom - 8)}px` });
      return true;
    }
    if (el.classList.contains("is-maximized")) return false;
    const maxW = Math.max(400, limit - 16), maxH = Math.max(300, bottom - 8);
    if (el.offsetWidth > maxW) el.style.width = `${maxW}px`;
    if (el.offsetHeight > maxH) el.style.height = `${maxH}px`;
    const left = Math.max(8, Math.min(el.offsetLeft, limit - Math.min(el.offsetWidth, maxW) - 8));
    const top = Math.max(8, Math.min(el.offsetTop, bottom - Math.min(el.offsetHeight, maxH)));
    Object.assign(el.style, { left: `${left}px`, top: `${top}px` });
    return true;
  }
  const FIT = new Set(["google", "edge", "firefox", "explorer", "proginstaller", ...O.progsCatalog.list.map((p) => p.id)]);
  O.events.subscribe("app:opened", ({ detail = {} }) => { if (FIT.has(detail.appId)) global.requestAnimationFrame(() => fitBeside(detail.appId)); });
  function answer(index) { return L().answer(index); }
  function submitRecord(form) { return L().verifyRecord(Object.fromEntries(new FormData(form))); }
  L().subscribe((p, reason) => { if (reason === "started") selectedId = p.active?.id || selectedId; records.forEach((r) => (r.element?.isConnected ? render(r) : records.delete(r))); });
  O.progTrailApp = { render, assistantView, action, answer, submitRecord, fitBeside };
})(window);
