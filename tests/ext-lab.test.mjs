import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

/** catálogo, estado e missões das extensões, sem navegador */
function fixture(saved = new Map()) {
  const handlers = new Map();
  const O = {
    events: {
      subscribe(type, fn) { if (!handlers.has(type)) handlers.set(type, new Set()); handlers.get(type).add(fn); return () => handlers.get(type).delete(fn); },
      emit(type, detail = {}, source = "test") { const event = { type, detail, source }; [...handlers.get(type) || [], ...handlers.get("oslab:event") || []].forEach((fn) => fn(event)); },
    },
    assistantRobot: { render() {}, expand() {} }, ui: { notify() {}, escapeHtml: (s) => String(s) },
    shell: { openApp() {}, closeApp() {}, refreshDesktop() {} },
  };
  const window = { OSLab: O, localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) } };
  const context = vm.createContext({ window, console, Date, URLSearchParams });
  for (const file of ["js/core/activity-coordinator.js", "js/ext/ext-data.js", "js/ext/ext-catalog.js", "js/ext/ext-state.js", "js/ext/ext-missions.js", "js/apps/ext-store.js", "js/apps/ext-sites.js"]) vm.runInContext(read(file), context);
  const emit = (type, detail) => O.events.emit(type, detail);
  return { O, emit, lab: O.extLab, S: O.extState, C: O.extCatalog, H: O.extSites.H };
}
const nav = (f, url, extra = {}) => f.emit("browser:action", { url, action: "navigate", ...extra });
const install = (f, id) => { f.emit("ext:store-view", { id, tab: "overview" }); f.S.install(id); };

/** faz a prática de cada missão com os mesmos eventos que o Chrome do OSLab emite */
function solve(f, order) {
  const { S, H, emit } = f, P = H.PORTAL;
  if (order === 1) { nav(f, "chromewebstore.google.com"); install(f, "translate"); S.setPinned("translate", true); nav(f, H.TECH); emit("ext:translated", { host: H.TECH, lang: "pt" }); }
  if (order === 2) { install(f, "darkreader"); emit("ext:popup", { id: "darkreader", host: H.TECH }); emit("ext:dr-adjust", { key: "brightness", value: 85 }); emit("ext:dr-site", { host: H.MARKET, off: true }); }
  if (order === 3) { install(f, "ubol"); nav(f, H.NEWS); emit("ext:popup", { id: "ubol", host: H.NEWS }); emit("ext:ubol-level", { host: H.AULAS, level: 0 }); emit("ext:video-play", { host: H.AULAS, blocked: false }); }
  if (order === 4) { install(f, "readaloud"); nav(f, `${P}/biblioteca`); emit("ext:ra-play", { host: P, path: "biblioteca" }); emit("ext:ra-rate", { rate: 1.5 }); emit("ext:ra-stop", { host: P }); }
  if (order === 5) { install(f, "gofullpage"); S.setPinned("gofullpage", true); nav(f, `${P}/horario`); emit("ext:gfp-captured", { host: P, path: "horario" }); emit("ext:gfp-saved", { host: P, path: "horario", kind: "png" }); }
  if (order === 6) { install(f, "languagetool"); nav(f, `${P}/mensagem`); emit("ext:lt-fix", { index: 11, left: 0 }); emit("ext:portal-message", { lt: true, left: 0 }); }
  if (order === 7) { install(f, "bitwarden"); emit("ext:bw-account", { strength: "Forte" }); emit("ext:bw-saved", { host: P }); emit("ext:portal-login", { ok: true, autofilled: true }); }
  if (order === 8) { install(f, "wappalyzer"); nav(f, H.MARKET); emit("ext:wap-open", { host: H.MARKET }); f.lab.verifyRecord({ framework: "Laravel", lang: "PHP", db: "MySQL", css: "Tailwind CSS" }); }
  if (order === 9) { install(f, "colorzilla"); nav(f, P); emit("ext:cz-pick", { hex: "#1B7F5C", host: P, logo: true }); f.lab.verifyRecord({ hex: "1b7f5c" }); }
  if (order === 10) { emit("ext:store-view", { id: "pdfconversor" }); emit("ext:store-view", { id: "acrobat" }); S.install("acrobat"); nav(f, `${P}/boletim`); emit("ext:acrobat-pdf", { host: P, path: "boletim", name: "Boletim.pdf" }); }
  if (order === 11) { emit("ext:puzzle", { host: H.MARKET }); S.setAccess("wappalyzer", "click"); S.setAccess("languagetool", "site", P); nav(f, "chrome://extensions/?id=bitwarden"); }
  if (order === 12) { nav(f, "chrome://extensions"); S.remove("honey"); S.remove("volumemaster", { via: "puzzle" }); S.setEnabled("momentum", false); S.setDevMode(false); }
  if (order === 13) { emit("ext:hijack-search", { q: "placa mãe", id: "buscaturbo" }); nav(f, "chrome://settings/search"); S.setEnabled("buscaturbo", false); S.remove("buscaturbo", { report: true }); nav(f, "search:placa", { action: "search", source: "address" }); }
  if (order === 14) { emit("ext:safety-check", {}); nav(f, "chrome://extensions"); S.remove("baixadorhd", { via: "review" }); S.remove("cupomfacil", { via: "review" }); }
  if (order === 15) { emit("ext:store-search", { q: "tradutor" }); emit("ext:store-view", { id: "tradutorpro", tab: "overview" }); emit("ext:store-view", { id: "tradutorpro", tab: "reviews" }); S.report("tradutorpro", "Golpe, phishing ou se passa por outra marca"); }
}

test("as 15 missões se completam com a prática e a pergunta, em ordem", () => {
  const f = fixture();
  assert.equal(f.lab.TOTAL, 15);
  for (let order = 1; order <= 15; order++) {
    assert.equal(f.lab.start(`ext-${order}`).ok, true, `iniciar ${order}`);
    solve(f, order);
    const a = f.lab.getProgress().active, m = f.O.extMissionCatalog[order - 1];
    assert.equal(a.phase, "question", `missão ${order}: ${JSON.stringify(a.checklist)} ${a.notice || ""}`);
    const wrong = (m.quiz.correct + 1) % 3;
    assert.equal(f.lab.answer(wrong).correct, false);
    assert.equal(f.lab.answer(m.quiz.correct).correct, true);
    assert.equal(f.lab.finish("return").ok, true);
  }
  assert.equal(f.lab.getProgress().totalScore, 150);
});

test("pelo menos 8 missões são de instalar e usar extensões da loja", () => {
  const f = fixture();
  const installs = f.O.extMissionCatalog.filter((m) => m.objectives.some((o) => o.id === "install"));
  assert.ok(installs.length >= 8, `${installs.length} missões de instalar`);
  installs.forEach((m) => assert.equal(f.C.byId(m.ext).installable, true, m.ext));
  const units = [...new Set(f.O.extMissionCatalog.map((m) => m.category))];
  assert.deepEqual(JSON.parse(JSON.stringify(units)), ["Primeiros passos", "Extensões para estudar", "Extensões do técnico", "Permissões e acesso ao site", "Extensões do mal"]);
  assert.equal(new Set(f.O.extMissionCatalog.map((m) => m.quiz.correct)).size > 1, true, "a resposta certa não fica sempre no mesmo lugar");
});

test("a loja tem as extensões reais com ícone, e só as das missões instalam", () => {
  const { C } = fixture();
  const real = C.list.filter((e) => !e.fake);
  assert.ok(real.length >= 45, `${real.length} extensões reais`);
  assert.equal(C.list.filter((e) => e.installable && !e.fake).length, 10);
  C.list.forEach((e) => {
    assert.ok(fs.existsSync(path.join(root, e.icon)), `ícone de ${e.id}`);
    if (e.tile) assert.ok(fs.existsSync(path.join(root, e.tile)), `imagem de ${e.id}`);
    e.shots.forEach((s) => assert.ok(fs.existsSync(path.join(root, s)), s));
    assert.match(e.cid, /^[a-z]{32}$/, `id de ${e.id}`);
  });
  assert.equal(new Set(C.list.map((e) => e.cid)).size, C.list.length);
  assert.equal(C.search("tradutor")[0].id, "translate");
  assert.ok(C.search("tradutor").some((e) => e.id === "tradutorpro"), "a cópia falsa aparece na pesquisa");
  assert.equal(C.search("dark reader")[0].id, "darkreader");
  assert.ok(!C.search("busca turbo").length, "extensões removidas da loja não aparecem");
});

test("extensão falsa instalada impede concluir, e o sequestro some ao remover", () => {
  const f = fixture();
  for (let i = 1; i < 10; i++) { f.lab.start(`ext-${i}`); solve(f, i); f.lab.answer(f.O.extMissionCatalog[i - 1].quiz.correct); f.lab.finish("return"); }
  f.lab.start("ext-10");
  f.S.install("pdfconversor");
  solve(f, 10);
  assert.equal(f.lab.getProgress().active.phase, "practice");
  assert.match(f.lab.getProgress().active.notice, /falsa/);
  f.S.remove("pdfconversor");
  assert.equal(f.lab.getProgress().active.phase, "question");
  f.lab.answer(f.O.extMissionCatalog[9].quiz.correct); f.lab.finish("return");
  f.lab.start("ext-11"); solve(f, 11); f.lab.answer(f.O.extMissionCatalog[10].quiz.correct); f.lab.finish("return");
  f.lab.start("ext-12"); solve(f, 12); f.lab.answer(f.O.extMissionCatalog[11].quiz.correct); f.lab.finish("return");
  f.lab.start("ext-13");
  assert.equal(f.S.hijacker("search"), "buscaturbo");
  assert.equal(f.S.isInstalled("buscaturbo"), true);
  f.S.remove("buscaturbo");
  assert.equal(f.S.hijacker("search"), null);
});

test("acesso ao site: ao clicar, em um site ou em todos", () => {
  const { S, H } = fixture();
  S.install("wappalyzer");
  assert.equal(S.canRun("wappalyzer", H.MARKET), true);
  assert.equal(S.canRun("wappalyzer", "chromewebstore.google.com"), false, "a loja é protegida");
  S.setAccess("wappalyzer", "click");
  assert.equal(S.canRun("wappalyzer", H.MARKET), false);
  S.grant("wappalyzer", H.MARKET);
  assert.equal(S.canRun("wappalyzer", H.MARKET), true);
  S.setAccess("wappalyzer", "site", H.PORTAL);
  assert.equal(S.canRun("wappalyzer", H.PORTAL), true);
  assert.equal(S.canRun("wappalyzer", H.MARKET), false);
  S.install("gofullpage");
  assert.equal(S.entry("gofullpage").access, "none", "GoFullPage não pede acesso aos sites");
  S.setEnabled("wappalyzer", false);
  assert.equal(S.canRun("wappalyzer", H.PORTAL), false);
});

test("botões das extensões dizem Baixar, não Download, e a trilha está no menu", () => {
  const code = ["js/apps/ext-store.js", "js/apps/ext-sites.js", "js/apps/ext-browser.js", "js/apps/ext-trail-app.js"].map(read).join("\n");
  const buttons = [...code.matchAll(/<button[^>]*>([^<]*)</g)].map((m) => m[1].replace(/\$\{[^}]*\}/g, ""));
  assert.ok(buttons.length > 80);
  assert.deepEqual(buttons.filter((t) => /download/i.test(t)), []);
  const html = read("index.html");
  assert.match(html, /data-app="extlab"/);
  ["js/ext/ext-data.js", "js/ext/ext-catalog.js", "js/ext/ext-state.js", "js/ext/ext-missions.js", "js/apps/ext-store.js", "js/apps/ext-sites.js", "js/apps/ext-browser.js", "js/apps/ext-trail-app.js", "css/ext.css"].forEach((f) => assert.ok(html.includes(f), f));
});
