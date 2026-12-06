(function createW7TrailApp(global) {
  "use strict";
  // Página da trilha "Windows 7 na prática" e o robô (com o print do simulador que mostra onde clicar).
  const O = global.OSLab;
  const safe = (value) => O.ui.escapeHtml(value);
  const L = () => O.w7Lab;
  const ICON = "assets/w7lab/trail-icon.svg";
  const sections = [
    { slug: "primeiros", kicker: "Unidade 1", title: "Primeiros passos", orders: [1, 2, 3], icon: "apps" },
    { slug: "pastas", kicker: "Unidade 2", title: "Pastas e arquivos", orders: [4, 5, 6], icon: "folder_add" },
    { slug: "janelas", kicker: "Unidade 3", title: "Janelas e barra de tarefas", orders: [7, 8, 9], icon: "window" },
    { slug: "bandeja", kicker: "Unidade 4", title: "Área de notificação", orders: [10, 11, 12], icon: "wifi_1" },
    { slug: "painel", kicker: "Unidade 5", title: "Painel de Controle e desafio", orders: [13, 14, 15], icon: "settings" },
  ];
  const records = new Set();
  const isW7 = () => Boolean(O.win7?.isActive?.());
  let selectedId = null;
  function render(record) {
    records.add(record);
    const missions = L().getMissions(), progress = L().getProgress(), done = Object.keys(progress.completed).length, T = L().TOTAL;
    if (!selectedId || missions.find((m) => m.id === selectedId)?.status === "locked") selectedId = progress.active?.id || missions.find((m) => m.status === "available")?.id || missions[0].id;
    const m = missions.find((x) => x.id === selectedId), active = progress.active?.id === selectedId ? progress.active : null;
    const actions = active && !active.suspended ? active.phase === "completed" ? `<button data-wl="repeat">Refazer</button><button class="learning-primary" data-wl="next">${m.order < T ? "Próxima missão" : "Ver conclusão"}</button>` : '<button class="learning-primary" data-wl="continue">Continuar no sistema</button><button data-wl="restart">Reiniciar missão</button>' : `<button class="learning-primary" data-wl="start" ${m.status === "locked" || !isW7() ? "disabled" : ""}>${m.status === "completed" ? "Refazer missão" : active?.suspended ? "Retomar missão" : "Iniciar missão"}</button>`;
    const warn = isW7() ? "" : '<section class="learning-goal w10-trail-warn"><h3>Só no Windows 7</h3><p>Esta trilha funciona no Windows 7 do OSLab. Recarregue a página do OSLab e escolha Windows 7 na tela azul Escolher um sistema operacional.</p></section>';
    record.content.innerHTML = `<section class="learning-page drivers-trail-page progs-trail-page w7-trail-page"><header class="learning-hero"><div class="learning-hero-copy"><span class="learning-app-mark"><img src="${ICON}" alt="" /></span><div><small>OSLAB · TRILHA PRÁTICA</small><h1>Windows 7 na prática</h1><p>Use o Windows 7 no dia a dia (Menu Iniciar, pesquisa, pastas, Aero Snap, área de notificação e Painel de Controle), como em muitos computadores que ainda chegam para manutenção.</p></div></div><div class="learning-stats"><span><strong>${done}/${T}</strong><small>concluídas</small></span><span><strong>${progress.totalScore}/${T * 10}</strong><small>pontos</small></span><div class="learning-progress"><i style="width:${(done / T) * 100}%"></i></div></div></header><div class="learning-toolbar"><span>${progress.active?.suspended ? "Missão pausada. Retome para continuar." : "Seu progresso é salvo neste computador."}</span><button data-wl="reset">${O.learningPath.actionIcon("arrow_reset")}Redefinir progresso</button></div><div class="learning-layout"><main class="learning-trail-scroller" aria-label="Missões do Windows 7">${done === T ? `<section class="wifi-finale"><img src="${ICON}" alt="" /><h2>Você domina o Windows 7!</h2><p>Você usa o Menu Iniciar, a pesquisa, as pastas, o Aero Snap, a área de notificação e o Painel de Controle do Windows 7, e sabe o que mudou no Windows 10 e no 11.</p><strong>${T}/${T} missões · ${T * 10} pontos</strong></section>` : ""}${O.learningPath.renderSections(missions, sections, selectedId, "w7-mission")}</main><aside class="learning-detail-panel"><div class="learning-detail-icon is-${m.status}"><img src="${m.icon}" alt="" /></div><div class="learning-detail-heading"><small>Missão ${String(m.order).padStart(2, "0")} · ${safe(m.difficulty)}</small><h2>${safe(m.title)}</h2><span class="learning-status is-${m.status}">${O.learningPath.statusLabel(m.status, true)}</span></div>${warn}<section class="learning-goal"><h3>Aprenda fazendo</h3><p>${safe(m.goal)}</p></section><section class="learning-goal progs-prog-card"><h3>E no Windows 10 e 11?</h3><p>${safe(m.now)}</p></section><div class="learning-detail-actions">${actions}</div></aside></div></section>`;
    record.address.textContent = "Windows 7 na prática";
    if (record.wlWired) return; record.wlWired = true;
    record.content.addEventListener("click", async (event) => {
      const pick = event.target.closest("[data-w7-mission-select]")?.dataset.w7MissionSelect;
      if (pick) { selectedId = pick; render(record); return; }
      const a = event.target.closest("[data-wl]")?.dataset.wl;
      if (a === "start") { const mm = L().getMissions().find((x) => x.id === selectedId); if (mm?.status === "completed" && !await O.ui.confirm({ title: "Refazer missão?", message: "A missão começa de novo do zero e o Windows volta ao estado do começo da missão.", confirmLabel: "Refazer" })) return; if (L().start(selectedId).ok) O.windowManager.minimize(record.windowId); }
      if (a === "continue") { O.assistantRobot.expand(); O.windowManager.minimize(record.windowId); }
      if (a === "repeat") L().finish("repeat");
      if (a === "next") L().finish("next");
      if (a === "restart" && await confirmRestart()) L().restart();
      if (a === "reset" && await O.ui.confirm({ title: "Redefinir a trilha do Windows 7?", message: "As conclusões, a tentativa atual e os pontos desta trilha serão apagados.", confirmLabel: "Redefinir" })) { L().reset(); selectedId = null; render(record); }
    });
  }
  const confirmRestart = () => O.ui.confirm({ title: "Reiniciar a missão?", message: "Os passos são zerados e o Windows volta ao estado do começo desta missão (janelas, pastas, barra de tarefas e Menu Iniciar). Use quando fez fora de ordem ou apagou algo da missão.", confirmLabel: "Reiniciar missão" });

  function quiz(m, a) {
    const f = a.feedback;
    return `<section class="wifi-question" aria-label="Pergunta da missão"><h3>Antes de continuar</h3><p>${safe(m.quiz.text)}</p><div class="wifi-question-options">${m.quiz.options.map((o, i) => `<button type="button" data-w7-answer="${i}" class="${f?.index === i ? f.correct ? "is-correct" : "is-wrong" : ""}" ${a.phase === "completed" ? "disabled" : ""}>${safe(o)}</button>`).join("")}</div>${f ? `<div class="wifi-answer-feedback ${f.correct ? "is-correct" : "is-wrong"}" role="status">${safe(f.text)}</div>` : ""}</section>`;
  }
  /** print do próprio simulador com o lugar do clique marcado */
  const print = (step) => step?.print ? `<figure class="w10-print"><button type="button" data-assistant-action="w7-zoom" aria-label="Ampliar o print"><img src="${step.print}" alt="Print do simulador mostrando onde clicar" loading="lazy" /></button><figcaption>Onde clicar (toque para ampliar)</figcaption></figure>` : "";
  function assistantView() {
    const a = L()?.getProgress?.().active;
    if (!a || a.suspended) return null;
    const m = O.w7MissionCatalog.find((x) => x.id === a.id), completed = a.phase === "completed", T = L().TOTAL;
    const step = m.steps.find((x) => !a.checklist[x.objectiveId]), icon = O.learningPath.actionIcon;
    return {
      kind: "w7-lab", mascot: completed ? "celebrate" : a.notice || a.hintsUsed || a.feedback?.correct === false ? "help" : "neutral",
      eyebrow: `Windows 7 na prática · Missão ${m.order}/${T}`, title: m.title,
      message: a.phase === "practice" ? step?.text || "Tudo feito. Confira o resultado." : completed ? "Prática e pergunta concluídas. Você ganhou 10 pontos!" : "Você fez a prática. Agora confira o que aprendeu.",
      body: a.phase === "practice" ? `${a.notice ? `<div class="wifi-answer-feedback is-wrong" role="status">${safe(a.notice)}</div>` : ""}${print(step)}<div class="drv-example"><strong>Exemplo</strong>${safe(m.example)}</div>${O.learningPath.renderSteps(m, a)}${a.lastHint ? `<div class="wifi-answer-feedback">Dica ${a.hintsUsed}/3: ${safe(a.lastHint)}</div>` : ""}` : quiz(m, a),
      actions: completed ? `<button data-assistant-action="w7-open">${icon("target_arrow")}Ver trilha</button><button data-assistant-action="w7-repeat">${icon("arrow_reset")}Refazer</button><button class="is-primary" data-assistant-action="w7-next">${icon("arrow_right")}${m.order < T ? "Próxima missão" : "Ver conclusão"}</button>`
        : `<button data-assistant-action="w7-hint" ${a.phase !== "practice" ? "disabled" : ""}>${icon("lightbulb")}${a.hintsUsed >= 3 ? "Rever dica 3/3" : `Dica ${a.hintsUsed + 1}/3`}</button><button data-assistant-action="w7-restart">${icon("arrow_reset")}Reiniciar missão</button><button data-assistant-action="w7-pause">${icon("pause")}Pausar</button>`,
    };
  }
  function zoom(event) {
    const src = event?.target?.closest?.(".w10-print")?.querySelector("img")?.src;
    if (!src) return;
    const box = document.createElement("div");
    box.className = "w10-print-zoom";
    box.innerHTML = `<img src="${src}" alt="Print ampliado" /><span>Clique para fechar</span>`;
    box.addEventListener("click", () => box.remove());
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { box.remove(); document.removeEventListener("keydown", esc); } });
    document.body.append(box);
  }
  async function action(name, event) {
    if (name === "w7-open") O.shell.openApp("w7lab");
    if (name === "w7-zoom") { event?.stopPropagation(); zoom(event); }
    if (name === "w7-hint") L().useHint();
    if (name === "w7-restart" && await confirmRestart()) L().restart();
    if (name === "w7-repeat") L().finish("repeat");
    if (name === "w7-next") L().finish("next");
    if (name === "w7-pause") { L().stop(); O.shell.openApp("w7lab"); }
  }
  /** durante a missão, a janela aberta fica à esquerda do robô (o robô não cobre menus como Exibir por) */
  function fitBeside(appId) {
    const a = L().getProgress().active;
    if (!a || a.suspended || appId === "w7lab" || global.innerWidth <= 800) return;
    const el = O.windowManager?.getWindows?.().find((r) => r.appId === appId)?.element;
    const robot = document.querySelector(".learning-assistant.is-w7-lab:not(.is-hidden):not(.is-collapsed)");
    if (!el?.isConnected || !robot) return;
    el.classList.remove("is-maximized");
    Object.assign(el.style, { left: "8px", top: "8px", width: `${Math.max(560, robot.getBoundingClientRect().left - 24)}px`, height: `${Math.max(380, global.innerHeight - 48 - 16)}px` });
  }
  O.events.subscribe("app:opened", ({ detail = {} }) => global.requestAnimationFrame(() => fitBeside(detail.appId)));
  function answer(index) { return L().answer(index); }
  L().subscribe((p, reason) => { if (reason === "started") selectedId = p.active?.id || selectedId; records.forEach((r) => (r.element?.isConnected ? render(r) : records.delete(r))); });
  O.w7TrailApp = { render, assistantView, action, answer };
})(window);
