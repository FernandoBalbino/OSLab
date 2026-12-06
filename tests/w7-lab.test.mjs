import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const D = "root-desktop", DOC = "root-documents";

/** missões do Windows 7 sem navegador: o shell é falso e só registra o que o "Reiniciar missão" faz */
function fixture({ win7 = true } = {}) {
  const handlers = new Map(), saved = new Map(), calls = [];
  let trash = [{ id: "t1", name: "Trabalhos" }, { id: "t2", name: "Provas" }], desk = [{ id: "d1", name: "Trabalhos" }, { id: "d2", name: "Notas.txt" }], docs = [{ id: "p1", name: "Provas" }, { id: "p2", name: "Lista.txt" }], pinned = true;
  const O = {
    events: {
      subscribe(type, fn) { if (!handlers.has(type)) handlers.set(type, new Set()); handlers.get(type).add(fn); return () => handlers.get(type).delete(fn); },
      emit(type, detail = {}) { const event = { type, detail }; [...handlers.get(type) || [], ...handlers.get("oslab:event") || []].forEach((fn) => fn(event)); },
    },
    assistantRobot: { render() {}, expand() {} },
    shell: { openApp: (id) => calls.push(`open:${id}`), closeApp: (id) => calls.push(`close:${id}`), closeFlyouts() {}, refreshDesktop() {}, setVolume: (v, m) => calls.push(`volume:${v}:${m}`) },
    windowManager: { getWindows: () => [{ windowId: "w1" }], minimize: (id) => calls.push(`min:${id}`) },
    network: { setAirplaneMode() {}, setWifi() {}, disconnectWifi: () => calls.push("disconnect") },
    fileSystem: { roots: { desktop: D, documents: DOC }, list: (id) => (id === D ? desk : id === DOC ? docs : []), recycleItems: () => trash, permanentlyDelete: (id) => { desk = desk.filter((i) => i.id !== id); docs = docs.filter((i) => i.id !== id); trash = trash.filter((i) => i.id !== id); } },
    win7: { isActive: () => win7, resetShell: (parts) => calls.push(`reset:${parts.join("+")}`), isTaskbarPinned: () => pinned },
  };
  const window = { OSLab: O, localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) } };
  vm.runInContext(read("js/core/activity-coordinator.js"), vm.createContext({ window, console }));
  vm.runInContext(read("js/w7/w7-missions.js"), vm.createContext({ window, console, Date }));
  return { O, lab: O.w7Lab, emit: O.events.emit, calls, desk: () => desk, docs: () => docs, trash: () => trash, setPinned: (v) => { pinned = v; } };
}
/** a prática de cada missão com os mesmos eventos que o Windows 7 do OSLab emite */
const solutions = {
  1: [["w7:power-menu"], ["computer:locked"], ["w7:signed-in"]],
  2: [["start:opened"], ["w7:all-programs", { open: true }], ["w7:start-folder", { key: "accessories", open: true }], ["app:opened", { appId: "texteditor" }]],
  3: [["w7:search", { query: "Painel" }], ["w7:search-open", { appId: "controlpanel", via: "click" }], ["w7:search-open", { appId: "terminal", via: "enter" }]],
  4: [["file:created", { kind: "folder", name: "Nova pasta", parentFolderId: D }], ["file:renamed", { name: "Trabalhos", parentFolderId: D }], ["file:deleted", { name: "Trabalhos" }], ["recycle:restored", { item: { name: "Trabalhos" } }]],
  5: [["app:opened", { appId: "explorer" }], ["file:created", { kind: "folder", name: "Nova pasta", parentFolderId: DOC }], ["file:renamed", { name: "Provas", parentFolderId: DOC }]],
  6: [["desktop:context-action", { action: "view-small" }], ["desktop:context-action", { action: "sort-name" }], ["desktop:context-action", { action: "view-medium" }]],
  7: [["app:opened", { appId: "texteditor" }], ["w7:taskbar-pin", { appId: "texteditor", pinned: true }], ["app:closed", { appId: "texteditor" }]],
  8: [["w7:snap", { side: "left", appId: "texteditor" }], ["w7:snap", { side: "right", appId: "explorer" }], ["w7:snap", { side: "top", appId: "texteditor" }]],
  9: [["app:opened", { appId: "computer" }], ["w7:peek"], ["w7:show-desktop", { restored: false }], ["w7:show-desktop", { restored: true }]],
  10: [["w7:network-flyout"], ["wifi:connected", { ssid: "REDE_OSLAB" }], ["control-panel:view", { view: "central-rede" }]],
  11: [["volume:changed", { volume: 25, muted: false }], ["volume:changed", { volume: 25, muted: true }], ["w7:mixer"]],
  12: [["w7:calendar"], ["w7:calendar-month", { step: 1 }], ["w7:datetime"]],
  13: [["app:opened", { appId: "controlpanel" }], ["control-panel:viewby", { viewBy: "grandes" }], ["control-panel:view", { view: "features" }], ["control-panel:viewby", { viewBy: "categoria" }]],
  14: [["w7:computer-menu"], ["control-panel:view", { view: "sistema7" }], ["app:opened", { appId: "devicemanager" }]],
  15: [["w7:search-open", { appId: "texteditor", via: "enter" }], ["w7:snap", { side: "left", appId: "texteditor" }], ["w7:action-center-open"], ["w7:show-desktop", { restored: false }]],
};
function upTo(f, last) {
  for (let o = 1; o <= last; o++) { f.lab.start(`w7-${o}`); solutions[o].forEach(([t, d]) => f.emit(t, d)); f.lab.answer(f.O.w7MissionCatalog[o - 1].quiz.correct); f.lab.finish("return"); }
}

test("as 15 missões se completam com a prática e a pergunta, em ordem", () => {
  const f = fixture();
  assert.equal(f.lab.TOTAL, 15);
  for (let order = 1; order <= 15; order++) {
    assert.equal(f.lab.start(`w7-${order}`).ok, true, `iniciar ${order}`);
    solutions[order].forEach(([type, detail]) => f.emit(type, detail));
    const a = f.lab.getProgress().active, m = f.O.w7MissionCatalog[order - 1];
    assert.equal(a.phase, "question", `missão ${order}: ${JSON.stringify(a.checklist)} ${a.notice || ""}`);
    assert.equal(f.lab.answer((m.quiz.correct + 1) % 3).correct, false);
    assert.equal(f.lab.answer(m.quiz.correct).correct, true);
    f.lab.finish("return");
  }
  assert.equal(f.lab.getProgress().totalScore, 150);
});

test("a ordem dos passos importa e o aviso aparece quando o aluno faz parecido", () => {
  const f = fixture();
  f.lab.start("w7-1");
  f.emit("w7:signed-in");
  assert.equal(Object.keys(f.lab.getProgress().active.checklist).length, 0, "entrar sem bloquear não conta");
  assert.equal(f.lab.getMissions()[1].status, "locked");
  const g = fixture();
  upTo(g, 7);
  g.lab.start("w7-8");
  g.emit("w7:snap", { side: "left", appId: "explorer" });
  assert.match(g.lab.getProgress().active.notice, /Bloco de Notas na metade esquerda/);
  assert.equal(g.lab.getProgress().active.checklist.left, undefined);
});

test("Reiniciar missão volta ao estado do começo (pastas Trabalhos e Provas, barra de tarefas)", () => {
  const f = fixture();
  upTo(f, 3);
  f.lab.start("w7-4");
  assert.deepEqual(f.desk().map((i) => i.name), ["Notas.txt"], "a pasta Trabalhos antiga sai da Área de Trabalho");
  f.emit("file:created", { kind: "folder", name: "Nova pasta", parentFolderId: D });
  assert.equal(f.lab.getProgress().active.checklist.create, true);
  f.lab.restart();
  assert.equal(Object.keys(f.lab.getProgress().active.checklist).length, 0, "os passos zeram");
  assert.ok(f.calls.includes("min:w1"), "as janelas são minimizadas");
  solutions[4].forEach(([t, d]) => f.emit(t, d)); f.lab.answer(f.O.w7MissionCatalog[3].quiz.correct); f.lab.finish("return");
  f.lab.start("w7-5");
  assert.deepEqual(f.docs().map((i) => i.name), ["Lista.txt"], "a pasta Provas antiga sai de Documentos");
  assert.equal(f.trash().length, 0, "e da Lixeira");
  // missão 7: desafixar o Bloco de Notas depois de fixar trava o fim
  const g = fixture();
  upTo(g, 6);
  g.lab.start("w7-7");
  assert.ok(g.calls.includes("reset:taskbar"));
  g.setPinned(false);
  solutions[7].forEach(([t, d]) => g.emit(t, d));
  assert.equal(g.lab.getProgress().active.phase, "practice");
  assert.match(g.lab.getProgress().active.notice, /fixe/);
});

test("a trilha só começa no Windows 7", () => {
  const f = fixture({ win7: false });
  assert.deepEqual({ ...f.lab.start("w7-1") }, { ok: false, reason: "os" });
});

test("prints, nomes inteiros e integração no OSLab", () => {
  const f = fixture();
  const prints = f.O.w7MissionCatalog.flatMap((m) => m.steps.map((s) => s.print).filter(Boolean));
  assert.ok(prints.length >= 40, `${prints.length} prints`);
  prints.forEach((p) => assert.ok(fs.existsSync(path.join(root, p)), `falta ${p}`));
  const text = JSON.stringify(f.O.w7MissionCatalog);
  assert.doesNotMatch(text, /Central(?! de (Ações|Rede e Compartilhamento))/, "Central sempre com o nome inteiro");
  (text.match(/[^."]*Windows \+ (L|Tab)/g) || []).forEach((s) => assert.match(s, /No Windows de verdade/, `atalho fora do aviso: ${s}`));
  const html = read("index.html"), sw = read("service-worker.js"), pre = read("precache-manifest.json");
  for (const file of ["js/w7/w7-missions.js", "js/apps/w7-trail-app.js", "js/ui/win7.js", "css/win7.css"]) assert.ok(html.includes(file), `index.html carrega ${file}`);
  assert.match(read("js/core/app-registry.js"), /w7lab:/);
  assert.match(read("js/ui/assistant-robot.js"), /w7TrailApp/);
  assert.match(read("js/ui/learning-path.js"), /"w7-mission"/);
  assert.ok(pre.includes("assets/w7lab/prints/m1-lock.jpg"), "prints no cache offline");
});
