(function createCadTrailApp(global) {
  "use strict";
  // Página da Trilha Final "Cadastros na Internet" e o robô (com a ficha de dados fictícios e o formulário dos sinais de golpe).
  const O = global.OSLab;
  const safe = (value) => O.ui.escapeHtml(value);
  const L = () => O.cadLab;
  const ICON = "assets/cad/trail-icon.svg";
  const sections = [
    { slug: "conta", kicker: "Unidade 1", title: "Primeira conta", orders: [1, 2, 3] },
    { slug: "cidadania", kicker: "Unidade 2", title: "Cidadania digital", orders: [4, 5, 6] },
    { slug: "trabalho", kicker: "Unidade 3", title: "Trabalho e estágio", orders: [7, 8] },
    { slug: "golpes", kicker: "Unidade 4", title: "Compras e golpes", orders: [9, 10] },
    { slug: "contas", kicker: "Unidade 5", title: "Contas do dia a dia", orders: [11, 12] },
    { slug: "lazer", kicker: "Unidade 6", title: "Redes e lazer", orders: [13, 14] },
    { slug: "trabalho2", kicker: "Unidade 7", title: "Mais compras e trabalho", orders: [15, 16] },
  ];
  const SITES = { 1: ["Duolingo", "duolingo.com"], 2: ["Canva", "canva.com"], 3: ["GitHub", "github.com"], 4: ["gov.br", "acesso.gov.br"], 5: ["Enem · Página do Participante", "enem.inep.gov.br"], 6: ["gov.br", "acesso.gov.br"], 7: ["CIEE", "portal.ciee.org.br"], 8: ["LinkedIn", "linkedin.com"], 9: ["Shopee", "shopee.com.br"], 10: ["Banco Central · Valores a Receber", "valoresareceber.bcb.gov.br"], 11: ["Conta Google", "accounts.google.com"], 12: ["Conta Microsoft", "account.microsoft.com"], 13: ["Instagram", "instagram.com"], 14: ["Steam", "store.steampowered.com"], 15: ["Mercado Livre", "mercadolivre.com.br"], 16: ["Carteira de Trabalho Digital", "carteiradetrabalho.gov.br"] };
  const records = new Set();
  let selectedId = null;
  function render(record) {
    records.add(record);
    const missions = L().getMissions(), progress = L().getProgress(), done = Object.keys(progress.completed).length, T = L().TOTAL;
    if (!selectedId || missions.find((m) => m.id === selectedId)?.status === "locked") selectedId = progress.active?.id || missions.find((m) => m.status === "available")?.id || missions[0].id;
    const m = missions.find((x) => x.id === selectedId), active = progress.active?.id === selectedId ? progress.active : null;
    const actions = active && !active.suspended ? active.phase === "completed" ? `<button data-cl="repeat">Refazer</button><button class="learning-primary" data-cl="next">${m.order < T ? "Próxima missão" : "Ver conclusão"}</button>` : '<button class="learning-primary" data-cl="continue">Continuar no sistema</button><button data-cl="restart">Reiniciar missão</button>' : `<button class="learning-primary" data-cl="start" ${m.status === "locked" ? "disabled" : ""}>${m.status === "completed" ? "Refazer missão" : active?.suspended ? "Retomar missão" : "Iniciar missão"}</button>`;
    const [site, host] = SITES[m.order];
    const card = `<section class="learning-goal progs-prog-card ext-card"><h3><img src="${m.icon}" alt="" />${safe(site)}</h3><p>${safe(m.description)}</p><p class="progs-site-chip">Site oficial: <code>${safe(host)}</code></p></section>`;
    record.content.innerHTML = `<section class="learning-page drivers-trail-page progs-trail-page cad-trail-page"><header class="learning-hero"><div class="learning-hero-copy"><span class="learning-app-mark"><img src="${ICON}" alt="" /></span><div><small>OSLAB · TRILHA FINAL</small><h1>Cadastros na Internet</h1><p>Crie contas de verdade nos sites que você vai usar na vida: estudo, gov.br, Enem, estágio e compras. Com senha forte, código no celular e olho nos golpes.</p></div></div><div class="learning-stats"><span><strong>${done}/${T}</strong><small>concluídas</small></span><span><strong>${progress.totalScore}/${T * 10}</strong><small>pontos</small></span><div class="learning-progress"><i style="width:${(done / T) * 100}%"></i></div></div></header><div class="learning-toolbar"><span>${progress.active?.suspended ? "Missão pausada. Retome para continuar." : "Os dados pessoais desta trilha são fictícios (ficha do robô). Nunca use seus dados reais em simulação."}</span><button data-cl="reset">${O.learningPath.actionIcon("arrow_reset")}Redefinir progresso</button></div><div class="learning-layout"><main class="learning-trail-scroller" aria-label="Missões de cadastro">${done === T ? `<section class="wifi-finale cad-finale"><img src="${ICON}" alt="" /><h2>Trilha final concluída! 🏁</h2><p>Você cria contas com senha forte, confirma e-mail e celular, entra com gov.br, liga a verificação em duas etapas e não cai em golpe de cadastro. Está pronto para a vida digital de verdade.</p><strong>${T}/${T} missões · ${T * 10} pontos</strong></section>` : ""}${O.learningPath.renderSections(missions, sections, selectedId, "cad-mission")}</main><aside class="learning-detail-panel"><div class="learning-detail-icon is-${m.status}"><img src="${m.icon}" alt="" /></div><div class="learning-detail-heading"><small>Missão ${String(m.order).padStart(2, "0")} · ${safe(m.difficulty)}</small><h2>${safe(m.title)}</h2><span class="learning-status is-${m.status}">${O.learningPath.statusLabel(m.status, true)}</span></div><section class="learning-goal"><h3>Aprenda fazendo</h3><p>${safe(m.goal)}</p></section>${card}<div class="learning-detail-actions">${actions}</div></aside></div></section>`;
    record.address.textContent = "Cadastros na Internet";
    if (record.clWired) return; record.clWired = true;
    record.content.addEventListener("click", async (event) => {
      const pick = event.target.closest("[data-cad-mission-select]")?.dataset.cadMissionSelect;
      if (pick) { selectedId = pick; render(record); return; }
      const a = event.target.closest("[data-cl]")?.dataset.cl;
      if (a === "start") { const mm = L().getMissions().find((x) => x.id === selectedId); if (mm?.status === "completed" && !await O.ui.confirm({ title: "Refazer missão?", message: "A missão começa de novo do zero: a conta criada nesta missão é apagada do site simulado.", confirmLabel: "Refazer" })) return; if (L().start(selectedId).ok) { O.windowManager.minimize(record.windowId); openTool(); } }
      if (a === "continue") { O.assistantRobot.expand(); O.windowManager.minimize(record.windowId); }
      if (a === "repeat") L().finish("repeat");
      if (a === "next") L().finish("next");
      if (a === "restart" && await confirmRestart()) L().restart();
      if (a === "reset" && await O.ui.confirm({ title: "Redefinir a Trilha Final?", message: "As conclusões, a tentativa atual e os pontos desta trilha serão apagados, junto com as contas e mensagens simuladas.", confirmLabel: "Redefinir" })) { L().reset(); O.cadState.reset(); selectedId = null; render(record); }
    });
  }
  const confirmRestart = () => O.ui.confirm({ title: "Reiniciar a missão?", message: "Tudo volta ao começo desta missão: os passos são zerados e a conta da missão é apagada do site simulado. Use quando algo deu errado.", confirmLabel: "Reiniciar missão" });

  /** ficha de dados fictícios que cada missão precisa */
  function ficha(m) {
    const D = O.cadState.DEMO, g = O.cadState.account("govbr");
    const row = (k, v) => `<span>${k} <code>${safe(v)}</code></span>`;
    const senhaGov = g?.auto ? row("Senha do gov.br", g.password) : `<span>Senha do gov.br: a que você criou na missão 4 (esqueceu? use <b>Esqueci minha senha</b>)</span>`;
    const by = {
      1: [row("E-mail", D.EMAIL), row("Idade", "17")], 2: [row("Conta do Google", D.EMAIL)], 3: [row("Email", D.EMAIL)],
      4: [row("Nome", D.NOME), row("Nascimento", D.NASC), row("CPF", D.CPF), row("Celular", D.CEL)], 5: [row("CPF", D.CPF), senhaGov], 6: [row("CPF", D.CPF), senhaGov],
      7: [row("Nome", D.NOME), row("Nascimento", D.NASC), row("CPF", D.CPF), row("E-mail", D.EMAIL), row("Celular", D.CEL), row("Escola", D.ESCOLA), row("Curso", D.CURSO), row("Ano e turno", `${D.ANO} · ${D.TURNO}`)],
      8: [row("E-mail", D.EMAIL), row("Nome", D.NOME), row("Curso", D.CURSO)], 9: [row("Celular", D.CEL)], 10: [row("CPF", D.CPF), senhaGov],
      11: [row("Nome", D.NOME), row("Nascimento", D.NASC)], 12: [row("E-mail", D.EMAIL), row("Nome", D.NOME), row("Nascimento", D.NASC)],
      13: [row("E-mail", D.EMAIL), row("Nome", D.NOME)], 14: [row("E-mail", D.EMAIL)],
      15: [row("E-mail", D.EMAIL), row("Nome", D.NOME), row("CPF", D.CPF)], 16: [row("CPF", D.CPF), senhaGov],
    }[m.order] || [];
    return `<div class="sl-cred cad-ficha"><strong>Ficha do robô · dados fictícios</strong>${by.join("")}</div>`;
  }
  function recordForm(m, a) {
    const order = ["cores", "senha", "cpf", "taxa", "botao", "pressa"], S = L().SIGNS;
    return `<form class="wifi-record-form cad-signs" data-cad-record-form><h3>Sinais de golpe (marque 3)</h3>${order.map((id) => `<label class="cad-check"><input type="checkbox" name="sinal" value="${id}" /> ${safe(S.find(([x]) => x === id)[1])}</label>`).join("")}<button type="submit">Conferir</button>${a.recordFeedback ? `<div class="wifi-answer-feedback ${a.recordFeedback.ok ? "is-correct" : "is-wrong"}" role="status">${safe(a.recordFeedback.text)}</div>` : ""}</form>`;
  }
  function quiz(m, a) {
    const f = a.feedback;
    const order = a.quizOrder && a.quizOrder.length === m.quiz.options.length ? a.quizOrder : m.quiz.options.map((_, i) => i);
    return `<section class="wifi-question" aria-label="Pergunta da missão"><h3>Antes de continuar</h3><p>${safe(m.quiz.text)}</p><div class="wifi-question-options">${order.map((oi) => `<button type="button" data-cad-answer="${oi}" class="${f?.index === oi ? f.correct ? "is-correct" : "is-wrong" : ""}" ${a.phase === "completed" ? "disabled" : ""}>${safe(m.quiz.options[oi])}</button>`).join("")}</div>${f ? `<div class="wifi-answer-feedback ${f.correct ? "is-correct" : "is-wrong"}" role="status">${safe(f.text)}</div>` : ""}</section>`;
  }
  function assistantView() {
    const a = L()?.getProgress?.().active;
    if (!a || a.suspended) return null;
    const m = O.cadMissionCatalog.find((x) => x.id === a.id), completed = a.phase === "completed", T = L().TOTAL;
    const step = m.steps.find((x) => !a.checklist[x.objectiveId]), icon = O.learningPath.actionIcon;
    const unread = O.cadState.unread();
    return {
      kind: "cad-lab", mascot: completed ? "celebrate" : a.notice || a.hintsUsed || a.feedback?.correct === false ? "help" : "neutral",
      eyebrow: `Trilha Final · Missão ${m.order}/${T}`, title: m.title,
      message: a.phase === "practice" ? step?.text || "Tudo feito. Confira o resultado." : completed ? (m.order === T ? "Você terminou a Trilha Final! 10 pontos!" : "Prática e pergunta concluídas. Você ganhou 10 pontos!") : "Você fez a prática. Agora confira o que aprendeu.",
      body: a.phase === "practice" ? `${a.notice ? `<div class="wifi-answer-feedback is-wrong" role="status">${safe(a.notice)}</div>` : ""}${ficha(m)}<div class="drv-example"><strong>Exemplo</strong>${safe(m.example)}</div>${O.learningPath.renderSteps(m, a)}${m.kind === "record" ? recordForm(m, a) : ""}${a.lastHint ? `<div class="wifi-answer-feedback">Dica ${a.hintsUsed}/3: ${safe(a.lastHint)}</div>` : ""}` : quiz(m, a),
      actions: completed ? `<button data-assistant-action="cad-open">${icon("target_arrow")}Ver trilha</button><button data-assistant-action="cad-repeat">${icon("arrow_reset")}Refazer</button><button class="is-primary" data-assistant-action="cad-next">${icon("arrow_right")}${m.order < T ? "Próxima missão" : "Ver conclusão"}</button>`
        : `<button data-assistant-action="cad-tool">${icon("globe_search")}Abrir o Chrome</button><button data-assistant-action="cad-phone"><img src="assets/cad/phonelink.svg" alt="" />Celular${unread ? ` (${unread})` : ""}</button><button data-assistant-action="cad-hint" ${a.phase !== "practice" ? "disabled" : ""}>${icon("lightbulb")}${a.hintsUsed >= 3 ? "Rever dica 3/3" : `Dica ${a.hintsUsed + 1}/3`}</button><button data-assistant-action="cad-restart">${icon("arrow_reset")}Reiniciar missão</button><button data-assistant-action="cad-pause">${icon("pause")}Pausar</button>`,
    };
  }
  /** abre o Chrome (na pesquisa do Google, se ainda não estiver num site da trilha) */
  function openTool() {
    const a = L().getProgress().active, m = a && O.cadMissionCatalog.find((x) => x.id === a.id);
    if (m?.order === 10 && !a.checklist.abrir) { openPhone(); return; }
    const rec = O.shell.openApp("google") || O.windowManager?.getWindows?.().find((r) => r.appId === "google");
    if (!m || !rec) return;
    global.setTimeout(() => { const r = O.windowManager?.getWindows?.().find((x) => x.appId === "google"); const [host] = O.cadSites.split(r?.browserState?.currentUrl || ""); if (r && !O.cadSites.isHost(host)) O.browserApp.navigate(r, "google.com"); }, 60);
  }
  function openPhone() { O.shell.openApp("phonelink"); global.requestAnimationFrame(() => fitPhone()); }
  async function action(name, event) {
    if (name === "cad-open") O.shell.openApp("cadlab");
    if (name === "cad-tool") { event?.stopPropagation(); openTool(); }
    if (name === "cad-phone") { event?.stopPropagation(); openPhone(); }
    if (name === "cad-hint") L().useHint();
    if (name === "cad-restart" && await confirmRestart()) L().restart();
    if (name === "cad-repeat") L().finish("repeat");
    if (name === "cad-next") L().finish("next");
    if (name === "cad-pause") { L().stop(); O.shell.openApp("cadlab"); }
  }
  const robotLeft = () => { const robot = document.querySelector(".learning-assistant.is-cad-lab:not(.is-hidden):not(.is-collapsed)"); return robot ? robot.getBoundingClientRect().left - 10 : global.innerWidth - 8; };
  /** durante a missão, o Chrome fica à esquerda do robô (o robô não cobre o site) */
  function fitBeside(appId) {
    const a = L().getProgress().active;
    if (!a || a.suspended || global.innerWidth <= 800) return false;
    const rec = O.windowManager?.getWindows?.().find((r) => r.appId === appId);
    if (!rec?.element?.isConnected) return false;
    const el = rec.element, bottom = global.innerHeight - 48 - 8;
    el.classList.remove("is-maximized");
    Object.assign(el.style, { left: "8px", top: "8px", width: `${Math.max(560, robotLeft() - 16)}px`, height: `${Math.max(380, bottom - 8)}px` });
    return true;
  }
  /** o Vincular ao Celular fica estreito, encostado no robô, por cima da parte direita do Chrome */
  function fitPhone() {
    if (global.innerWidth <= 800) return false;
    const rec = O.windowManager?.getWindows?.().find((r) => r.appId === "phonelink");
    if (!rec?.element?.isConnected) return false;
    const el = rec.element, w = 430, bottom = global.innerHeight - 48 - 8;
    el.classList.remove("is-maximized");
    Object.assign(el.style, { top: "8px", width: `${w}px`, height: `${Math.max(380, bottom - 8)}px` });
    const real = el.getBoundingClientRect().width || w;
    el.style.left = `${Math.max(8, robotLeft() - real - 6)}px`;
    return true;
  }
  O.events.subscribe("app:opened", ({ detail = {} }) => {
    if (detail.appId === "google") global.requestAnimationFrame(() => fitBeside("google"));
    if (detail.appId === "phonelink") global.requestAnimationFrame(() => fitPhone());
  });
  function answer(index) { return L().answer(index); }
  function submitRecord(form) { return L().verifyRecord({ sinal: new FormData(form).getAll("sinal") }); }
  L().subscribe((p, reason) => { if (reason === "started") { selectedId = p.active?.id || selectedId; global.requestAnimationFrame(() => fitBeside("google")); } records.forEach((r) => (r.element?.isConnected ? render(r) : records.delete(r))); });
  O.cadState.subscribe((reason) => { if (reason === "message" || reason === "read" || reason === "spam") O.assistantRobot?.render?.(); });
  O.cadTrailApp = { render, assistantView, action, answer, submitRecord, fitBeside, fitPhone, openTool };
})(window);
