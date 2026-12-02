(function createExtTrailApp(global) {
  "use strict";
  // Página da trilha "Extensões do Chrome" e o robô (com a conta do portal e os formulários de registro).
  const O = global.OSLab;
  const safe = (value) => O.ui.escapeHtml(value);
  const L = () => O.extLab;
  const ICON = "assets/ext/trail-icon.svg";
  const sections = [
    { slug: "primeiros", kicker: "Unidade 1", title: "Primeiros passos", orders: [1, 2, 3], icon: "globe_search" },
    { slug: "estudar", kicker: "Unidade 2", title: "Extensões para estudar", orders: [4, 5, 6], icon: "document" },
    { slug: "tecnico", kicker: "Unidade 3", title: "Extensões do técnico", orders: [7, 8, 9], icon: "wrench" },
    { slug: "permissoes", kicker: "Unidade 4", title: "Permissões e acesso ao site", orders: [10, 11, 12], icon: "shield_checkmark" },
    { slug: "mal", kicker: "Unidade 5", title: "Extensões do mal", orders: [13, 14, 15], icon: "warning" },
  ];
  const records = new Set();
  let selectedId = null;
  function render(record) {
    records.add(record);
    const missions = L().getMissions(), progress = L().getProgress(), done = Object.keys(progress.completed).length, T = L().TOTAL;
    if (!selectedId || missions.find((m) => m.id === selectedId)?.status === "locked") selectedId = progress.active?.id || missions.find((m) => m.status === "available")?.id || missions[0].id;
    const m = missions.find((x) => x.id === selectedId), active = progress.active?.id === selectedId ? progress.active : null;
    const e = O.extCatalog.byId(m.ext);
    const actions = active && !active.suspended ? active.phase === "completed" ? `<button data-xl="repeat">Refazer</button><button class="learning-primary" data-xl="next">${m.order < T ? "Próxima missão" : "Ver conclusão"}</button>` : '<button class="learning-primary" data-xl="continue">Continuar no sistema</button><button data-xl="restart">Reiniciar missão</button>' : `<button class="learning-primary" data-xl="start" ${m.status === "locked" ? "disabled" : ""}>${m.status === "completed" ? "Refazer missão" : active?.suspended ? "Retomar missão" : "Iniciar missão"}</button>`;
    const card = m.order <= 10 ? `<section class="learning-goal progs-prog-card ext-card"><h3><img src="${e.icon}" alt="" />${safe(e.name)}</h3><p>${safe(m.description)}</p><p class="progs-site-chip">${e.verified ? `Editor verificado: <code>${safe(e.publisher)}</code>` : `Editor: <code>${safe(e.publisher)}</code>`} · ${safe(O.extCatalog.usersLabel(e))}</p></section>` : `<section class="learning-goal progs-prog-card"><h3>${safe(m.category)}</h3><p>${safe(m.description)}</p></section>`;
    record.content.innerHTML = `<section class="learning-page drivers-trail-page progs-trail-page ext-trail-page"><header class="learning-hero"><div class="learning-hero-copy"><span class="learning-app-mark"><img src="${ICON}" alt="" /></span><div><small>OSLAB · TRILHA PRÁTICA</small><h1>Extensões do Chrome</h1><p>Instale pela Chrome Web Store e use de verdade as extensões mais úteis, controle as permissões e aprenda a se livrar das extensões do mal.</p></div></div><div class="learning-stats"><span><strong>${done}/${T}</strong><small>concluídas</small></span><span><strong>${progress.totalScore}/${T * 10}</strong><small>pontos</small></span><div class="learning-progress"><i style="width:${(done / T) * 100}%"></i></div></div></header><div class="learning-toolbar"><span>${progress.active?.suspended ? "Missão pausada. Retome para continuar." : "Seu progresso é salvo neste computador."}</span><button data-xl="reset">${O.learningPath.actionIcon("arrow_reset")}Redefinir progresso</button></div><div class="learning-layout"><main class="learning-trail-scroller" aria-label="Missões das extensões">${done === T ? `<section class="wifi-finale"><img src="${ICON}" alt="" /><h2>Especialista em extensões!</h2><p>Você instala só da loja oficial, confere editor e permissões, limita o acesso aos sites e sabe remover extensões do mal.</p><strong>${T}/${T} missões · ${T * 10} pontos</strong></section>` : ""}${O.learningPath.renderSections(missions, sections, selectedId, "ext-mission")}</main><aside class="learning-detail-panel"><div class="learning-detail-icon is-${m.status}"><img src="${m.icon}" alt="" /></div><div class="learning-detail-heading"><small>Missão ${String(m.order).padStart(2, "0")} · ${safe(m.difficulty)}</small><h2>${safe(m.title)}</h2><span class="learning-status is-${m.status}">${O.learningPath.statusLabel(m.status, true)}</span></div><section class="learning-goal"><h3>Aprenda fazendo</h3><p>${safe(m.goal)}</p></section>${card}<div class="learning-detail-actions">${actions}</div></aside></div></section>`;
    record.address.textContent = "Extensões do Chrome";
    if (record.xlWired) return; record.xlWired = true;
    record.content.addEventListener("click", async (event) => {
      const pick = event.target.closest("[data-ext-mission-select]")?.dataset.extMissionSelect;
      if (pick) { selectedId = pick; render(record); return; }
      const a = event.target.closest("[data-xl]")?.dataset.xl;
      if (a === "start") { const mm = L().getMissions().find((x) => x.id === selectedId); if (mm?.status === "completed" && !await O.ui.confirm({ title: "Refazer missão?", message: "A missão começa de novo do zero: a extensão da missão é removida do Chrome do OSLab.", confirmLabel: "Refazer" })) return; if (L().start(selectedId).ok) { O.windowManager.minimize(record.windowId); openTool(); } }
      if (a === "continue") { O.assistantRobot.expand(); O.windowManager.minimize(record.windowId); }
      if (a === "repeat") L().finish("repeat");
      if (a === "next") L().finish("next");
      if (a === "restart" && await confirmRestart()) L().restart();
      if (a === "reset" && await O.ui.confirm({ title: "Redefinir a trilha das extensões?", message: "As conclusões, a tentativa atual e os pontos desta trilha serão apagados. As extensões instaladas no Chrome continuam.", confirmLabel: "Redefinir" })) { L().reset(); selectedId = null; render(record); }
    });
  }
  const confirmRestart = () => O.ui.confirm({ title: "Reiniciar a missão?", message: "Tudo volta ao começo desta missão: os passos são zerados e a extensão da missão volta ao estado inicial. Use quando algo deu errado.", confirmLabel: "Reiniciar missão" });

  function recordForm(m, a) {
    const sel = (name, label, opts) => `<label>${label}<select name="${name}" required><option value="">Selecione</option>${opts.map((o) => `<option>${o}</option>`).join("")}</select></label>`;
    const fields = m.order === 8
      ? sel("framework", "Framework web", ["WordPress", "Laravel", "React"]) + sel("lang", "Linguagem de programação", ["Python", "Java", "PHP"]) + sel("db", "Banco de dados", ["MySQL", "MongoDB", "PostgreSQL"]) + sel("css", "Framework de UI (CSS)", ["Bootstrap", "Tailwind CSS", "Bulma"])
      : `<label>Cor do logo (HEX)<input name="hex" placeholder="#000000" maxlength="7" autocomplete="off" spellcheck="false" required /></label>`;
    return `<form class="wifi-record-form" data-ext-record-form><h3>Registre o que encontrou</h3>${fields}<button type="submit">Conferir</button>${a.recordFeedback ? `<div class="wifi-answer-feedback ${a.recordFeedback.ok ? "is-correct" : "is-wrong"}" role="status">${safe(a.recordFeedback.text)}</div>` : ""}</form>`;
  }
  function credentials(m) {
    const D = O.extSites.DEMO;
    if (m.order === 7) return `<div class="sl-cred"><strong>Conta do Portal do Aluno</strong><span>Matrícula <code>${D.MATRICULA}</code></span><span>Senha <code>${D.SENHA}</code></span></div>`;
    return "";
  }
  function quiz(m, a) {
    const f = a.feedback;
    return `<section class="wifi-question" aria-label="Pergunta da missão"><h3>Antes de continuar</h3><p>${safe(m.quiz.text)}</p><div class="wifi-question-options">${m.quiz.options.map((o, i) => `<button type="button" data-ext-answer="${i}" class="${f?.index === i ? f.correct ? "is-correct" : "is-wrong" : ""}" ${a.phase === "completed" ? "disabled" : ""}>${safe(o)}</button>`).join("")}</div>${f ? `<div class="wifi-answer-feedback ${f.correct ? "is-correct" : "is-wrong"}" role="status">${safe(f.text)}</div>` : ""}</section>`;
  }
  function assistantView() {
    const a = L()?.getProgress?.().active;
    if (!a || a.suspended) return null;
    const m = O.extMissionCatalog.find((x) => x.id === a.id), completed = a.phase === "completed", T = L().TOTAL;
    const step = m.steps.find((x) => !a.checklist[x.objectiveId]), icon = O.learningPath.actionIcon;
    return {
      kind: "ext-lab", mascot: completed ? "celebrate" : a.notice || a.hintsUsed || a.feedback?.correct === false ? "help" : "neutral",
      eyebrow: `Extensões do Chrome · Missão ${m.order}/${T}`, title: m.title,
      message: a.phase === "practice" ? step?.text || "Tudo feito. Confira o resultado." : completed ? "Prática e pergunta concluídas. Você ganhou 10 pontos!" : "Você fez a prática. Agora confira o que aprendeu.",
      body: a.phase === "practice" ? `${a.notice ? `<div class="wifi-answer-feedback is-wrong" role="status">${safe(a.notice)}</div>` : ""}${credentials(m)}<div class="drv-example"><strong>Exemplo</strong>${safe(m.example)}</div>${O.learningPath.renderSteps(m, a)}${m.kind === "record" ? recordForm(m, a) : ""}${a.lastHint ? `<div class="wifi-answer-feedback">Dica ${a.hintsUsed}/3: ${safe(a.lastHint)}</div>` : ""}` : quiz(m, a),
      actions: completed ? `<button data-assistant-action="ext-open">${icon("target_arrow")}Ver trilha</button><button data-assistant-action="ext-repeat">${icon("arrow_reset")}Refazer</button><button class="is-primary" data-assistant-action="ext-next">${icon("arrow_right")}${m.order < T ? "Próxima missão" : "Ver conclusão"}</button>`
        : `<button data-assistant-action="ext-tool">${icon("globe_search")}Abrir o Chrome</button><button data-assistant-action="ext-hint" ${a.phase !== "practice" ? "disabled" : ""}>${icon("lightbulb")}${a.hintsUsed >= 3 ? "Rever dica 3/3" : `Dica ${a.hintsUsed + 1}/3`}</button><button data-assistant-action="ext-restart">${icon("arrow_reset")}Reiniciar missão</button><button data-assistant-action="ext-pause">${icon("pause")}Pausar</button>`,
    };
  }
  /** abre o Chrome na página certa da missão */
  function openTool() {
    const a = L().getProgress().active, m = a && O.extMissionCatalog.find((x) => x.id === a.id);
    const rec = O.shell.openApp("google") || O.windowManager?.getWindows?.().find((r) => r.appId === "google");
    if (!m || !rec) return;
    const H = O.extSites.H, inst = O.extState.isInstalled(m.ext);
    const url = m.order <= 10 && !inst ? (m.order === 1 ? "google.com" : O.extStore.HOST) : ({ 1: H.TECH, 2: H.TECH, 3: H.NEWS, 4: `${H.PORTAL}/biblioteca`, 5: `${H.PORTAL}/horario`, 6: `${H.PORTAL}/mensagem`, 7: `${H.PORTAL}/login`, 8: H.MARKET, 9: H.PORTAL, 10: `${H.PORTAL}/boletim`, 11: H.MARKET, 12: "google.com", 13: "google.com", 14: "google.com", 15: O.extStore.HOST })[m.order];
    global.setTimeout(() => { const r = O.windowManager?.getWindows?.().find((x) => x.appId === "google"); if (r && r.browserState?.currentUrl !== url) O.browserApp.navigate(r, url); }, 60);
  }
  async function action(name, event) {
    if (name === "ext-open") O.shell.openApp("extlab");
    if (name === "ext-tool") { event?.stopPropagation(); openTool(); }
    if (name === "ext-hint") L().useHint();
    if (name === "ext-restart" && await confirmRestart()) L().restart();
    if (name === "ext-repeat") L().finish("repeat");
    if (name === "ext-next") L().finish("next");
    if (name === "ext-pause") { L().stop(); O.shell.openApp("extlab"); }
  }
  /** durante a missão, o Chrome fica à esquerda do robô (o robô não cobre a barra de ferramentas nem os pop-ups) */
  function fitBeside(appId) {
    const a = L().getProgress().active;
    if (!a || a.suspended || global.innerWidth <= 800) return false;
    const rec = O.windowManager?.getWindows?.().find((r) => r.appId === appId);
    if (!rec?.element?.isConnected) return false;
    const el = rec.element;
    const robot = document.querySelector(".learning-assistant.is-ext-lab:not(.is-hidden):not(.is-collapsed)");
    const limit = robot ? robot.getBoundingClientRect().left - 10 : global.innerWidth - 8;
    const bottom = global.innerHeight - 48 - 8;
    el.classList.remove("is-maximized");
    Object.assign(el.style, { left: "8px", top: "8px", width: `${Math.max(560, limit - 16)}px`, height: `${Math.max(380, bottom - 8)}px` });
    return true;
  }
  O.events.subscribe("app:opened", ({ detail = {} }) => { if (["google", "explorer"].includes(detail.appId)) global.requestAnimationFrame(() => fitBeside(detail.appId)); });
  function answer(index) { return L().answer(index); }
  function submitRecord(form) { return L().verifyRecord(Object.fromEntries(new FormData(form))); }
  L().subscribe((p, reason) => { if (reason === "started") { selectedId = p.active?.id || selectedId; global.requestAnimationFrame(() => fitBeside("google")); } records.forEach((r) => (r.element?.isConnected ? render(r) : records.delete(r))); });
  O.extTrailApp = { render, assistantView, action, answer, submitRecord, fitBeside, openTool };
})(window);
