import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

/** estado, sites e missões da Trilha Final, sem navegador */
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
  const context = vm.createContext({ window, console, Date, URLSearchParams, Math, JSON });
  for (const file of ["js/core/activity-coordinator.js", "js/ui/learning-path.js", "js/cad/cad-state.js", "js/cad/cad-sites.js", "js/cad/cad-missions.js"]) vm.runInContext(read(file), context);
  const emit = (type, detail) => O.events.emit(type, detail);
  return { O, emit, lab: O.cadLab, S: O.cadState, H: O.cadSites.H };
}
const nav = (f, url, extra = {}) => f.emit("browser:action", { url, action: "navigate", ...extra });
const step = (f, platform, name, extra = {}) => f.emit("cad:step", { platform, step: name, ...extra });
const quiz = (f) => { const m = f.O.cadMissionCatalog.find((x) => x.id === f.lab.getProgress().active.id); return f.lab.answer(m.quiz.correct); };

/** faz a prática de cada missão com os mesmos eventos que os sites simulados emitem */
const PLAY = {
  1: (f) => { nav(f, f.H.DUO); step(f, "duolingo", "course"); step(f, "duolingo", "created"); step(f, "duolingo", "confirmed"); },
  2: (f) => { nav(f, f.H.CANVA); step(f, "canva", "google"); step(f, "canva", "account"); step(f, "canva", "consent"); step(f, "canva", "type", { value: "Estudante" }); },
  3: (f) => { nav(f, f.H.GH); step(f, "github", "form"); step(f, "github", "human"); step(f, "github", "code"); },
  4: (f) => { nav(f, f.H.GOV); step(f, "govbr", "cpf"); step(f, "govbr", "dados"); step(f, "govbr", "sms"); step(f, "govbr", "created"); },
  5: (f) => { nav(f, f.H.ENEM); step(f, "enem", "govbr"); step(f, "govbr", "login", { client: "enem" }); step(f, "govbr", "authorized", { client: "enem" }); step(f, "enem", "data-saved"); },
  6: (f) => { step(f, "govbr", "login", { client: null }); nav(f, `${f.H.GOV}/conta/seguranca`); step(f, "govbr", "2fa-on"); step(f, "govbr", "login", { client: null, twoFactor: true }); },
  7: (f) => { nav(f, f.H.CIEE); ["pessoais", "escola", "interesses", "confirmed"].forEach((s) => step(f, "ciee", s)); },
  8: (f) => { nav(f, f.H.LI); step(f, "linkedin", "account"); step(f, "linkedin", "code"); step(f, "linkedin", "photo", { kind: "formal" }); step(f, "linkedin", "headline"); step(f, "linkedin", "skills"); },
  9: (f) => { nav(f, f.H.SHOPEE); step(f, "shopee", "code"); step(f, "shopee", "created"); step(f, "shopee", "card-no"); },
  11: (f) => { nav(f, `${f.H.GACC}/signup`); ["basic", "user", "password", "verified"].forEach((st) => step(f, "google", st)); },
  12: (f) => { nav(f, f.H.MS); ["email", "password", "dados", "created"].forEach((st) => step(f, "microsoft", st)); },
  13: (f) => { nav(f, f.H.IG); ["cadastro", "code", "privacy", "saved"].forEach((st) => step(f, "instagram", st)); },
  14: (f) => { nav(f, f.H.STEAM); ["email", "verified", "conta", "guard"].forEach((st) => step(f, "steam", st)); },
  15: (f) => { nav(f, f.H.ML); ["email", "code", "dados", "created"].forEach((st) => step(f, "mercadolivre", st)); },
  16: (f) => { nav(f, f.H.CTPS); step(f, "ctps", "govbr"); step(f, "govbr", "login", { client: "ctps" }); step(f, "govbr", "authorized", { client: "ctps" }); step(f, "ctps", "carteira"); },
  10: (f) => {
    nav(f, `${f.H.SCAM}/resgate`); assert.equal(f.lab.verifyRecord({ sinal: ["senha", "taxa", "pressa"] }).ok, true);
    f.emit("browser:action", { action: "close-tab", url: "google.com", closedUrl: `${f.H.SCAM}/resgate` });
    const sms = f.S.messages().find((m) => m.platform === "scam"); f.S.report(sms.id); step(f, "bcb", "checked");
  },
};

test("a trilha tem 10 missões em 4 unidades, com pergunta de 3 opções e ícone de cada plataforma", () => {
  const f = fixture();
  assert.equal(f.lab.TOTAL, 16);
  f.O.cadMissionCatalog.forEach((m) => {
    assert.equal(m.quiz.options.length, 3, m.id); assert.equal(m.quiz.explanations.length, 3, m.id);
    assert.ok(m.steps.length >= 4, m.id); assert.ok(fs.existsSync(path.join(root, m.icon)), m.icon);
  });
  assert.deepEqual([...new Set(f.O.cadMissionCatalog.map((m) => m.category))], ["Primeira conta", "Cidadania digital", "Trabalho e estágio", "Compras e golpes", "Contas do dia a dia", "Redes e lazer", "Compras e trabalho"]);
  assert.equal(f.lab.getMissions()[1].status, "locked");
});

test("as 16 missões só terminam com toda a prática e a resposta certa, e liberam a próxima", () => {
  const f = fixture();
  for (let o = 1; o <= 16; o += 1) {
    assert.equal(f.lab.start(`cad-${o}`).ok, true, `start ${o}`);
    assert.equal(f.lab.answer(0).ok, false, `não responde antes da prática ${o}`);
    PLAY[o](f);
    const a = f.lab.getProgress().active;
    assert.equal(a.phase, "question", `missão ${o}: ${JSON.stringify(a.checklist)}`);
    const m = f.O.cadMissionCatalog[o - 1], wrong = [0, 1, 2].find((i) => i !== m.quiz.correct);
    assert.equal(f.lab.answer(wrong).correct, false);
    assert.equal(quiz(f).correct, true);
    f.lab.finish("return");
  }
  assert.equal(f.lab.getProgress().totalScore, 160);
});

test("Reiniciar missão apaga a conta da missão e envia de novo o SMS do golpe", () => {
  const f = fixture();
  ["cad-1"].forEach((id) => f.lab.start(id));
  f.S.update("duolingo", { created: true, verified: true });
  f.lab.restart();
  assert.equal(f.S.account("duolingo"), null);
  const saved = new Map(); const g = fixture(saved);
  for (let o = 1; o <= 9; o += 1) { g.lab.start(`cad-${o}`); PLAY[o](g); quiz(g); g.lab.finish("return"); }
  g.lab.start("cad-10");
  assert.equal(g.S.messages().filter((m) => m.platform === "scam").length, 1);
  g.lab.restart();
  assert.equal(g.S.messages().filter((m) => m.platform === "scam").length, 1, "o SMS antigo some e chega um novo");
  assert.ok(g.S.account("govbr")?.created, "a conta gov.br existe para consultar o site oficial");
});

test("entregar dados ao golpista ou ao anúncio falso trava a missão até reiniciar", () => {
  const f = fixture();
  for (let o = 1; o <= 8; o += 1) { f.lab.start(`cad-${o}`); PLAY[o](f); quiz(f); f.lab.finish("return"); }
  f.lab.start("cad-9"); f.S.update("fakeshop", { sent: true }); step(f, "fakeshop", "sent"); PLAY[9](f);
  assert.equal(f.lab.getProgress().active.phase, "practice");
  assert.match(f.lab.getProgress().active.notice, /site falso/);
  f.lab.restart(); PLAY[9](f); assert.equal(f.lab.getProgress().active.phase, "question"); quiz(f); f.lab.finish("return");
  f.lab.start("cad-10"); f.S.update("scam", { sent: true }); PLAY[10](f);
  assert.equal(f.lab.getProgress().active.phase, "practice");
});

test("sinais de golpe: precisa marcar os 3 certos, e a 2ª etapa só vale depois de abrir o link", () => {
  const f = fixture();
  for (let o = 1; o <= 9; o += 1) { f.lab.start(`cad-${o}`); PLAY[o](f); quiz(f); f.lab.finish("return"); }
  f.lab.start("cad-10");
  assert.equal(f.lab.verifyRecord({ sinal: ["senha", "taxa", "pressa"] }).ok, false, "sem abrir o link");
  nav(f, `${f.H.SCAM}/resgate`);
  assert.equal(f.lab.verifyRecord({ sinal: ["senha", "cores", "pressa"] }).ok, false);
  assert.equal(f.lab.verifyRecord({ sinal: ["senha", "taxa"] }).ok, false);
  assert.equal(f.lab.verifyRecord({ sinal: ["senha", "taxa", "pressa", "botao"] }).ok, false);
  assert.equal(f.lab.verifyRecord({ sinal: ["pressa", "senha", "taxa"] }).ok, true);
});

test("as alternativas da pergunta são embaralhadas por tentativa (resposta certa não cai sempre na mesma posição)", () => {
  const f = fixture();
  f.lab.start("cad-1"); PLAY[1](f);
  const a = f.lab.getProgress().active, n = f.O.cadMissionCatalog[0].quiz.options.length;
  assert.equal(a.phase, "question");
  assert.ok(Array.isArray(a.quizOrder) && a.quizOrder.length === n, "tem ordem embaralhada");
  assert.deepEqual([...a.quizOrder].sort(), [...Array(n).keys()], "a ordem é uma permutação dos índices originais");
  assert.ok(f.O.learningPath.shuffleOrder, "helper compartilhado existe");
  const seen = new Set();
  for (let i = 0; i < 200; i += 1) seen.add(f.O.learningPath.shuffleOrder(3).join(""));
  assert.ok(seen.size >= 4, "produz ordens diferentes entre tentativas");
  // responder pelo índice original continua valendo, qualquer que seja a ordem na tela
  assert.equal(f.lab.answer(f.O.cadMissionCatalog[0].quiz.correct).correct, true);
});

test("estado: códigos, senhas, CPF e dados fictícios", () => {
  const f = fixture();
  const c = f.S.sendCode("govbr", { from: "gov.br", purpose: "signup" });
  assert.equal(c.length, 6);
  assert.equal(f.S.checkCode("govbr", "000000", "signup").ok, false);
  assert.equal(f.S.checkCode("govbr", c, "login").ok, false, "código de outro propósito");
  assert.equal(f.S.checkCode("govbr", c, "signup").ok, true);
  assert.equal(f.S.checkCode("govbr", c, "signup").ok, false, "código só vale uma vez");
  assert.equal(f.S.passwordOk("Cafe#Redes2026", ["min8", "upper", "lower", "number", "symbol"]), true);
  assert.equal(f.S.passwordOk("cafe2026", ["min8", "upper", "lower", "number", "symbol"]), false);
  assert.equal(f.S.passwordOk("abcdefghijklmno", ["github"]), true);
  assert.equal(f.S.passwordOk("abcdefg1", ["github"]), true);
  assert.equal(f.S.passwordOk("ABCDEFG1", ["github"]), false);
  assert.ok(f.S.weakReason("Alex#2009x"), "nome e ano de nascimento");
  assert.ok(f.S.weakReason("Senha123!"));
  assert.equal(f.S.weakReason("Tigre#Azul77"), null);
  assert.equal(f.O.cadSites.cpfValid(f.S.DEMO.CPF), true, "o CPF fictício tem dígitos válidos");
  assert.equal(f.O.cadSites.cpfValid("111.111.111-11"), false);
});

test("Google, endereços e títulos: resultados da trilha, anúncio patrocinado e atalhos", () => {
  const f = fixture(); const X = f.O.cadSites;
  ["duolingo", "canva", "github", "gov.br", "enem participante", "ciee", "linkedin", "valores a receber"].forEach((q) => assert.ok(X.searchResults(q), q));
  const shop = X.searchResults("shopee");
  assert.ok(shop.indexOf("Patrocinado") < shop.indexOf("shopee.com.br"), "o anúncio vem antes do site oficial");
  assert.equal(X.searchResults("placa-mãe"), null);
  assert.equal(X.isKeyword("shopee"), true); assert.equal(X.isKeyword("shopee.com.br"), false);
  assert.equal(X.isHost("gov.br"), true); assert.equal(X.split("gov.br/cadastro")[0], f.H.GOV);
  assert.equal(X.title("enem.inep.gov.br/inicio"), "Página do Participante");
  assert.ok(X.TAKEN.includes("alex"));
});

test("index, registro, cache offline e robô conhecem a Trilha Final", () => {
  const html = read("index.html");
  assert.match(html, /data-app="cadlab"/); assert.match(html, /data-app="phonelink"/);
  ["js/cad/cad-state.js", "js/cad/cad-sites.js", "js/cad/cad-missions.js", "js/apps/cad-phone-app.js", "js/apps/cad-trail-app.js", "css/cad.css"].forEach((file) => assert.ok(html.includes(file), file));
  const manifest = JSON.parse(read("precache-manifest.json"));
  ["./js/cad/cad-missions.js", "./assets/cad/trail-icon.svg", "./assets/cad/phonelink.svg", "./css/cad.css"].forEach((file) => assert.ok(manifest.includes(file), file));
  manifest.filter((f) => f.includes("/cad")).forEach((f) => assert.ok(fs.existsSync(path.join(root, f)), f));
  assert.match(read("js/core/app-registry.js"), /cadlab: \{ title: "Trilha Final: Cadastros na Internet"/);
  assert.match(read("js/ui/assistant-robot.js"), /cadTrailApp\?\.assistantView\(\)/);
  assert.match(read("js/ui/learning-path.js"), /"cad-mission": "data-cad-mission-select"/);
});
