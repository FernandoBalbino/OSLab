(function createTrailHighlight(global) {
  "use strict";
  // Destaca automaticamente a trilha MAIS NOVA do OSLab para o aluno: badge "NOVO", brilho pulsante e seta
  // no atalho da área de trabalho, no menu Iniciar e na barra de tarefas. O destaque some quando o aluno
  // conclui aquela trilha. Para destacar uma trilha nova no futuro, basta acrescentar o id dela no fim de ORDER.
  const O = global.OSLab = global.OSLab || {};
  const doc = global.document;
  // da mais antiga para a MAIS RECENTE (a última registrada é a destacada)
  const ORDER = ["missions", "exercises", "vpnlab", "installlab", "digitallife", "userspermissions", "wifilab", "driverslab", "audiolab", "tasklab", "storelab", "browsertrail", "browsermuseum", "progslab", "extlab", "w10lab", "w7lab", "cadlab"];
  const SELECTORS = ['.desktop-shortcut[data-app="%"]', '.task-app[data-app="%"]', '.w10-start-app[data-w10-app="%"]', '.w10-tile[data-w10-app="%"]', '.w7-start-item[data-app="%"]', '.start-list-item[data-app="%"]'];
  // como saber se a trilha já foi concluída (aí para de destacar). Outras trilhas podem registrar a sua checagem.
  const DONE = {
    cadlab: () => { const p = O.cadLab?.getProgress?.(); return Boolean(p) && Object.keys(p.completed || {}).length >= (O.cadLab?.TOTAL || Infinity); },
  };
  const exists = (id) => Boolean((O.appRegistry && O.appRegistry[id]) || doc.querySelector(`.desktop-shortcut[data-app="${id}"]`));
  function newestId() { for (let i = ORDER.length - 1; i >= 0; i -= 1) if (exists(ORDER[i])) return ORDER[i]; return null; }
  const isDone = (id) => { try { return Boolean(DONE[id] && DONE[id]()); } catch (_) { return false; } }; // eslint-disable-line
  function activeId() { const id = newestId(); return id && !isDone(id) ? id : null; }
  function refresh() {
    const target = activeId();
    doc.querySelectorAll(".is-new-trail").forEach((el) => el.classList.remove("is-new-trail"));
    if (!target) return;
    SELECTORS.forEach((tpl) => doc.querySelectorAll(tpl.replace("%", target)).forEach((el) => el.classList.add("is-new-trail")));
  }
  const schedule = () => global.setTimeout(refresh, 40);
  function registerDone(id, fn) { DONE[id] = fn; schedule(); }
  O.trailHighlight = { refresh, newestId, activeId, registerDone, ORDER };
  function start() {
    refresh();
    O.events?.subscribe?.("app:opened", schedule);
    O.events?.subscribe?.("app:registered", schedule);
    O.events?.subscribe?.("start:app-opened", schedule);
    O.cadLab?.subscribe?.(() => refresh());
    // o menu Iniciar do Windows 10/7 é redesenhado ao abrir: reaplica o destaque quando a lista muda
    const menu = doc.getElementById("start-menu");
    if (menu && global.MutationObserver) new global.MutationObserver(schedule).observe(menu, { childList: true, subtree: true });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", () => global.setTimeout(start, 400));
  else global.setTimeout(start, 400);
})(window);
