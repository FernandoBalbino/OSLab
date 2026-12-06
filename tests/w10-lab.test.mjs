import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

/** missões do Windows 10 sem navegador: o shell é falso e só registra o que o "Reiniciar missão" faz */
function fixture({ win10 = true } = {}) {
  const handlers = new Map(), saved = new Map(), calls = [];
  let trash = [{ id: "t1", name: "Trabalhos" }], desk = [{ id: "d1", name: "Trabalhos" }, { id: "d2", name: "Notas.txt" }], pinned = true, airplane = false;
  const O = {
    events: {
      subscribe(type, fn) { if (!handlers.has(type)) handlers.set(type, new Set()); handlers.get(type).add(fn); return () => handlers.get(type).delete(fn); },
      emit(type, detail = {}) { const event = { type, detail }; [...handlers.get(type) || [], ...handlers.get("oslab:event") || []].forEach((fn) => fn(event)); },
    },
    assistantRobot: { render() {}, expand() {} },
    shell: { openApp: (id) => calls.push(`open:${id}`), closeApp: (id) => calls.push(`close:${id}`), closeFlyouts() {}, refreshDesktop() {}, setVolume: (v, m) => calls.push(`volume:${v}:${m}`) },
    windowManager: { getWindows: () => [{ windowId: "w1" }], minimize: (id) => calls.push(`min:${id}`) },
    network: { setAirplaneMode: (on) => { airplane = on; }, setWifi() {}, disconnectWifi: () => calls.push("disconnect"), getSnapshot: () => ({ airplaneMode: airplane }) },
    fileSystem: { roots: { desktop: "root-desktop" }, list: () => desk, recycleItems: () => trash, permanentlyDelete: (id) => { desk = desk.filter((i) => i.id !== id); trash = trash.filter((i) => i.id !== id); } },
    win10: { isActive: () => win10, toggleTaskView() {}, resetShell: (parts) => calls.push(`reset:${parts.join("+")}`), isTaskbarPinned: () => pinned },
  };
  const window = { OSLab: O, localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) } };
  vm.runInContext(read("js/core/activity-coordinator.js"), vm.createContext({ window, console }));
  vm.runInContext(read("js/w10/w10-missions.js"), vm.createContext({ window, console, Date }));
  return { O, lab: O.w10Lab, emit: O.events.emit, calls, desk: () => desk, trash: () => trash, setPinned: (v) => { pinned = v; }, setAirplane: (v) => { airplane = v; } };
}
const D = "root-desktop";
/** a prática de cada missão com os mesmos eventos que o Windows 10 do OSLab emite */
const solutions = {
  1: [["computer:locked"], ["w10:lock-dismissed"], ["w10:signed-in"]],
  2: [["start:opened"], ["w10:start-letters"], ["w10:start-jump", { letter: "S" }], ["w10:start-folder", { key: "system", open: true }], ["app:opened", { appId: "taskmanager" }]],
  3: [["w10:search", { query: "Painel" }], ["w10:search-open", { appId: "controlpanel", via: "click" }], ["w10:search-open", { appId: "texteditor", via: "enter" }]],
  4: [["file:created", { kind: "folder", name: "Nova pasta", parentFolderId: D }], ["file:renamed", { name: "Trabalhos", parentFolderId: D }], ["file:deleted", { name: "Trabalhos" }], ["recycle:restored", { item: { name: "Trabalhos" } }]],
  5: [["wifi:connected", { ssid: "REDE_OSLAB" }], ["volume:changed", { volume: 25, muted: false }], ["volume:changed", { volume: 25, muted: true }]],
  6: [["w10:settings-page", { page: "home" }], ["w10:settings-page", { page: "w10-display" }], ["w10:settings-page", { page: "w10-about" }]],
  7: [["app:opened", { appId: "explorer" }], ["app:opened", { appId: "texteditor" }], ["w10:taskview", { windows: 2 }], ["w10:taskview-pick", { appId: "explorer" }]],
  8: [["w10:snap", { side: "left", appId: "texteditor" }], ["w10:snap", { side: "right", appId: "computer" }], ["w10:snap", { side: "top", appId: "texteditor" }]],
  9: [["app:opened", { appId: "texteditor" }], ["w10:taskbar-pin", { appId: "texteditor", pinned: true }], ["w10:taskbar-pin", { appId: "msstore", pinned: false }]],
  10: [["w10:tile-pin", { appId: "terminal" }], ["w10:tile-resize", { appId: "terminal", size: "wide" }], ["w10:tile-unpin", { appId: "msstore" }]],
  11: [["w10:search-mode", { mode: "icon" }], ["w10:taskbar-toggle", { key: "cortana", on: false }], ["w10:search-mode", { mode: "box" }]],
  12: [["w10:action-center"], ["w10:action-center-expand", { expanded: true }], ["w10:quick-action", { key: "night", on: true }], ["w10:calendar"]],
  13: [["desktop:context-action", { action: "view-small" }], ["desktop:context-action", { action: "sort-name" }], ["desktop:context-action", { action: "view-medium" }]],
  14: [["app:opened", { appId: "controlpanel" }], ["control-panel:viewby", { viewBy: "grandes" }], ["control-panel:view", { view: "features" }], ["control-panel:viewby", { viewBy: "categoria" }]],
  15: [["w10:search-open", { appId: "settings", via: "enter" }], ["w10:settings-page", { page: "w10-about" }], ["w10:snap", { side: "left", appId: "settings" }], ["w10:quick-action", { key: "airplane", on: true }], ["w10:quick-action", { key: "airplane", on: false }]],
};

test("as 15 missões se completam com a prática e a pergunta, em ordem", () => {
  const f = fixture();
  assert.equal(f.lab.TOTAL, 15);
  for (let order = 1; order <= 15; order++) {
    assert.equal(f.lab.start(`w10-${order}`).ok, true, `iniciar ${order}`);
    if (order === 15) f.setAirplane(false);
    solutions[order].forEach(([type, detail]) => f.emit(type, detail));
    const a = f.lab.getProgress().active, m = f.O.w10MissionCatalog[order - 1];
    assert.equal(a.phase, "question", `missão ${order}: ${JSON.stringify(a.checklist)} ${a.notice || ""}`);
    assert.equal(f.lab.answer((m.quiz.correct + 1) % 3).correct, false);
    assert.equal(f.lab.answer(m.quiz.correct).correct, true);
    f.lab.finish("return");
  }
  assert.equal(f.lab.getProgress().totalScore, 150);
});

test("a ordem dos passos importa e o aviso aparece quando o aluno faz parecido", () => {
  const f = fixture();
  f.lab.start("w10-1");
  f.emit("w10:lock-dismissed"); f.emit("w10:signed-in");
  assert.equal(Object.keys(f.lab.getProgress().active.checklist).length, 0, "entrar sem bloquear não conta");
  const p = JSON.parse(JSON.stringify(f.lab.getProgress()));
  assert.equal(f.lab.getMissions()[1].status, "locked");
  f.lab.finish("return");
  // libera a 10 para testar o aviso do tamanho errado
  const g = fixture();
  for (let o = 1; o <= 9; o++) { g.lab.start(`w10-${o}`); solutions[o].forEach(([t, d]) => g.emit(t, d)); g.lab.answer(g.O.w10MissionCatalog[o - 1].quiz.correct); g.lab.finish("return"); }
  g.lab.start("w10-10");
  g.emit("w10:tile-pin", { appId: "terminal" }); g.emit("w10:tile-resize", { appId: "terminal", size: "large" });
  assert.match(g.lab.getProgress().active.notice, /Largo/);
  assert.equal(p.active.phase, "practice");
});

test("Reiniciar missão volta ao estado do começo (pasta Trabalhos, barra de tarefas, Modo avião)", () => {
  const f = fixture();
  for (let o = 1; o <= 3; o++) { f.lab.start(`w10-${o}`); solutions[o].forEach(([t, d]) => f.emit(t, d)); f.lab.answer(f.O.w10MissionCatalog[o - 1].quiz.correct); f.lab.finish("return"); }
  f.lab.start("w10-4");
  assert.deepEqual(f.desk().map((i) => i.name), ["Notas.txt"], "a pasta Trabalhos antiga sai da Área de Trabalho");
  assert.equal(f.trash().length, 0, "e da Lixeira");
  f.emit("file:created", { kind: "folder", name: "Nova pasta", parentFolderId: D });
  assert.equal(f.lab.getProgress().active.checklist.create, true);
  f.lab.restart();
  assert.equal(Object.keys(f.lab.getProgress().active.checklist).length, 0, "os passos zeram");
  assert.ok(f.calls.includes("min:w1"), "as janelas são minimizadas");
  // missão 9: desafixar o Bloco de Notas depois de fixar trava o fim
  const g = fixture();
  for (let o = 1; o <= 8; o++) { g.lab.start(`w10-${o}`); solutions[o].forEach(([t, d]) => g.emit(t, d)); g.lab.answer(g.O.w10MissionCatalog[o - 1].quiz.correct); g.lab.finish("return"); }
  g.lab.start("w10-9");
  assert.ok(g.calls.includes("reset:taskbar"));
  g.setPinned(false);
  solutions[9].forEach(([t, d]) => g.emit(t, d));
  assert.equal(g.lab.getProgress().active.phase, "practice");
  assert.match(g.lab.getProgress().active.notice, /Fixe de novo/);
});

test("a trilha só começa no Windows 10", () => {
  const f = fixture({ win10: false });
  assert.deepEqual({ ...f.lab.start("w10-1") }, { ok: false, reason: "win11" });
});

test("prints, nomes inteiros e integração no OSLab", () => {
  const f = fixture();
  const prints = f.O.w10MissionCatalog.flatMap((m) => m.steps.map((s) => s.print).filter(Boolean));
  assert.ok(prints.length >= 40, `${prints.length} prints`);
  prints.forEach((p) => assert.ok(fs.existsSync(path.join(root, p)), `falta ${p}`));
  const text = JSON.stringify(f.O.w10MissionCatalog);
  assert.doesNotMatch(text, /Central(?! de Ações)/, "Central sempre com o nome inteiro");
  (text.match(/[^."]*Windows \+ (L|Tab)/g) || []).forEach((s) => assert.match(s, /No Windows de verdade/, `atalho fora do aviso: ${s}`));
  const html = read("index.html"), sw = read("service-worker.js"), pre = read("precache-manifest.json");
  for (const file of ["js/w10/w10-missions.js", "js/apps/w10-trail-app.js", "css/control-panel.css", "js/apps/control-panel.js"]) assert.ok(html.includes(file), `index.html carrega ${file}`);
  assert.match(read("js/core/app-registry.js"), /w10lab:/);
  assert.match(read("js/ui/assistant-robot.js"), /w10TrailApp/);
  assert.match(read("js/ui/learning-path.js"), /"w10-mission"/);
  assert.ok(pre.includes("assets/w10lab/prints/m1-lock.jpg") || sw.includes("w10lab"), "prints no cache offline");
});
