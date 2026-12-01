import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

/** catálogo + missões dos programas, com sistema de arquivos e instalação de mentira */
function fixture(saved = new Map()) {
  const handlers = new Map(), installed = new Set(), files = new Map(), log = { uninstalled: [], cleared: 0, resets: [] };
  let seq = 0;
  const O = {
    events: {
      subscribe(type, fn) { if (!handlers.has(type)) handlers.set(type, new Set()); handlers.get(type).add(fn); return () => handlers.get(type).delete(fn); },
      emit(type, detail = {}, source = "test") { const event = { type, detail, source }; [...handlers.get(type) || [], ...handlers.get("oslab:event") || []].forEach((fn) => fn(event)); },
    },
    assistantRobot: { render() {}, expand() {} }, ui: { notify() {} },
    shell: { openApp() {}, closeApp() {}, refreshDesktop() {} },
    software: { installers: {}, isInstalled: (id) => installed.has(id), uninstall(id) { installed.delete(id); log.uninstalled.push(id); }, clearDownloads() { log.cleared += 1; } },
    fileSystem: {
      roots: { downloads: "d", documents: "doc", videos: "v", desktop: "desk" },
      find: (parent, name) => [...files.values()].find((f) => f.parentId === parent && f.name === name) || null,
      create(item) { const it = { id: `f${++seq}`, ...item }; files.set(it.id, it); return it; },
      permanentlyDelete: (id) => files.delete(id), delete: (id) => { const it = files.get(id); if (it) it.recycled = true; },
      recycleItems: () => [...files.values()].filter((f) => f.recycled),
    },
    progApps: {
      ensureFile(parentId, name) { if (!O.fileSystem.find(parentId, name)) O.fileSystem.create({ parentId, name, kind: "file" }); },
      removeFile(parentId, name) { const f = O.fileSystem.find(parentId, name); if (f) files.delete(f.id); },
      reset(id) { log.resets.push(id); },
    },
  };
  const window = { OSLab: O, localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) } };
  const context = vm.createContext({ window, console, Date });
  for (const file of ["js/core/activity-coordinator.js", "js/progs/progs-catalog.js", "js/progs/progs-missions.js"]) vm.runInContext(read(file), context);
  Object.assign(O.software.installers, O.progsCatalog.installers);
  const emit = (type, detail) => O.events.emit(type, detail);
  return { O, emit, installed, files, log, lab: O.progLab, catalog: O.progsCatalog };
}

/** o caminho comum: pesquisar, site oficial, Baixar e instalar */
function getProgram(f, id) {
  const p = f.catalog.byId(id);
  f.emit("progs:search", { id });
  f.emit("browser:action", { url: `https://${p.host}/`, action: "navigate" });
  f.emit("progs:download-click", { id, offers: 0 });
  f.emit("install:download-completed", { installerId: id });
  if (p.portable) f.emit("progs:portable-run", { id });
  else { f.installed.add(id); f.emit("install:completed", { installerId: id, programIds: [id] }); }
}
function solve(f, order) {
  const { emit, lab } = f, id = f.O.progsMissionCatalog[order - 1].prog, D = f.O.progDemo || {};
  getProgram(f, id);
  const offer = () => emit("progs:offer", { id, accepted: false });
  if (id === "driverbooster") { offer(); emit("progs:db-scanned", { outdated: 7 }); emit("progs:db-updated", { restorePoint: true }); }
  if (id === "avast") { offer(); emit("progs:avast-scanned", { threats: 1 }); emit("progs:avast-resolved", { count: 1 }); }
  if (id === "winrar") { emit("progs:winrar-open", { name: "Trabalho_de_Redes.rar" }); emit("progs:winrar-extracted", { name: "Trabalho_de_Redes.rar" }); }
  if (id === "acrobat") { emit("progs:acrobat-open", { name: "Apostila_Manutencao_de_Computadores.pdf" }); emit("progs:acrobat-highlight", { key: true, on: true }); }
  if (id === "vlc") { emit("progs:vlc-open", { name: "Aula_Hardware.mp4" }); emit("progs:vlc-pause", {}); emit("progs:vlc-fullscreen", { on: true }); }
  if (id === "notepadpp") { emit("progs:npp-typed", { hasTag: true }); emit("progs:npp-saved", { name: "index.html", content: "<h1>Meu nome</h1>" }); emit("progs:npp-run", {}); }
  if (id === "cpuz") { emit("progs:cpuz-tab", { tab: "mainboard" }); emit("progs:cpuz-tab", { tab: "memory" }); assert.equal(lab.verifyRecord({ cpu: "Intel Core i5 1135G7", threads: "4 núcleos / 8 threads", ram: "8 GB DDR4" }).ok, true); }
  if (id === "crystaldiskinfo") { offer(); emit("progs:cdi-disk", { letter: "D:" }); assert.equal(lab.verifyRecord({ disk: "D: (HD SATA de 1 TB)", health: "Cuidado", attr: "Contagem de setores realocados" }).ok, true); }
  if (id === "ccleaner") { offer(); emit("progs:cc-health-done", {}); }
  if (id === "anydesk") { emit("progs:anydesk-connected", { ok: true }); emit("progs:anydesk-fixed", {}); emit("progs:anydesk-incoming", { accepted: false }); }
  if (id === "rufus") { emit("progs:rufus-iso", { name: D.ISO }); emit("progs:rufus-done", {}); }
  if (id === "revo") { emit("progs:revo-uninstalled", { id: "vertex-games", name: "Vertex Jogos Grátis" }); emit("progs:revo-leftovers", { id: "vertex-games", registry: true, files: true }); }
  if (id === "zoom") { emit("progs:zoom-join", { ok: true }); emit("progs:zoom-chat", { text: "Presente" }); emit("progs:zoom-hand", { up: true }); emit("progs:zoom-leave", {}); }
  if (id === "obs") { emit("progs:obs-source", { type: "display" }); emit("progs:obs-rec-start", {}); emit("progs:obs-rec-stop", { withScreen: true }); }
  if (id === "steam") { emit("progs:steam-login", { ok: true }); emit("progs:steam-install-start", { id: "neon" }); emit("progs:steam-play", { id: "neon" }); }
}

test("as 15 missões dos programas abrem em ordem, exigem prática e resposta e somam 150 pontos", () => {
  const f = fixture(), lab = f.lab;
  assert.equal(lab.TOTAL, 15);
  assert.equal(lab.getMissions()[1].status, "locked");
  for (let order = 1; order <= 15; order++) {
    assert.equal(lab.start(`progs-${order}`).ok, true, `missão ${order}`);
    const m = f.O.progsMissionCatalog[order - 1];
    assert.equal(m.steps.slice(0, 2).map((s) => s.objectiveId).join(","), "search,site", `missão ${order} começa no Google e no site oficial`);
    assert.equal(lab.answer(m.quiz.correct).ok, false, "não responde antes da prática");
    solve(f, order);
    assert.equal(lab.getProgress().active.phase, "question", `prática da missão ${order}: ${JSON.stringify(lab.getProgress().active.checklist)}`);
    assert.equal(lab.answer((m.quiz.correct + 1) % 3).correct, false);
    assert.equal(lab.answer(m.quiz.correct).correct, true);
    lab.finish("return");
  }
  assert.equal(lab.getProgress().totalScore, 150);
  assert.equal(new Set(f.O.progsMissionCatalog.map((m) => m.category)).size, 5);
});

test("aceitar a oferta do instalador ou entrar no site crackeado avisa e não conta o passo", () => {
  const f = fixture(), lab = f.lab;
  lab.start("progs-1");
  f.emit("browser:action", { url: `https://${f.O.progSites?.BAD || "baixe-programas-gratis.net"}/driver-booster` });
  getProgram(f, "driverbooster");
  f.emit("progs:offer", { id: "driverbooster", accepted: true });
  const a = lab.getProgress().active;
  assert.equal(a.checklist.offer, undefined);
  assert.match(a.notice, /oferta extra/);
  f.emit("progs:db-updated", { restorePoint: false });
  assert.equal(lab.getProgress().active.checklist.update, undefined);
});

test("Reiniciar missão desinstala o programa, apaga o arquivo baixado e prepara os arquivos de novo", () => {
  const f = fixture(), lab = f.lab;
  lab.start("progs-1"); solve(f, 1); lab.answer(f.O.progsMissionCatalog[0].quiz.correct); lab.finish("return");
  lab.start("progs-2");
  getProgram(f, "avast");
  const thr = [...f.files.values()].find((x) => x.name === "jogo_crackeado_2026.exe");
  assert.ok(thr, "o arquivo suspeito fica em Downloads");
  f.O.fileSystem.create({ parentId: "d", name: f.catalog.byId("avast").file, kind: "file" });
  lab.restart();
  const a = lab.getProgress().active;
  assert.equal(a.id, "progs-2");
  assert.equal(JSON.stringify(a.checklist), "{}");
  assert.ok(f.log.uninstalled.includes("avast"));
  assert.equal(f.O.fileSystem.find("d", f.catalog.byId("avast").file), null);
  assert.ok(f.log.resets.includes("avast"));
});

test("a pesquisa acha o programa certo e não rouba a trilha de drivers", () => {
  const { catalog } = fixture();
  assert.equal(catalog.list.length, 15);
  assert.equal(new Set(catalog.list.map((p) => p.host)).size, 15);
  assert.equal(new Set(catalog.list.map((p) => p.file)).size, 15);
  assert.equal(catalog.matchQuery("baixar driver booster")?.id, "driverbooster");
  assert.equal(catalog.matchQuery("driver da impressora"), null);
  assert.equal(catalog.matchQuery("notepad++")?.id, "notepadpp");
  assert.equal(catalog.matchQuery("CPU-Z")?.id, "cpuz");
  assert.equal(catalog.matchQuery("zoom")?.id, "zoom");
  catalog.list.forEach((p) => {
    assert.ok(fs.existsSync(path.join(root, p.icon)), `ícone de ${p.id}`);
    assert.doesNotMatch(p.site.cta, /download/i, `botão do site de ${p.name}`);
  });
});

test("botões dos sites, instaladores e programas dizem Baixar, não Download", () => {
  const code = ["js/apps/prog-sites.js", "js/apps/prog-installer.js", "js/apps/prog-apps-1.js", "js/apps/prog-apps-2.js", "js/apps/prog-apps-3.js"].map(read).join("\n");
  const buttons = [...code.matchAll(/<button[^>]*>([^<]*)</g)].map((m) => m[1].replace(/\$\{[^}]*\}/g, ""));
  assert.ok(buttons.length > 100);
  assert.deepEqual(buttons.filter((t) => /download/i.test(t)), []);
  assert.match(read("index.html"), /data-app="progslab"/);
  assert.match(read("slideprogramas/index.html"), /Programas do PC Novo/);
});
