(function createCadState(global) {
  "use strict";
  // Trilha Final "Cadastros na Internet": contas criadas em cada plataforma e as mensagens que chegam no
  // celular do aluno (SMS e notificações de e-mail), mostradas no app Vincular ao Celular.
  // Tudo fica só no navegador (localStorage). Os dados pessoais são fictícios (ficha do robô).
  const O = global.OSLab = global.OSLab || {};
  const KEY = "oslab.cad.state.v1";
  const listeners = new Set();
  const DEMO = {
    NOME: "Alex Silva Santos", NASC: "15/03/2009", CPF: "123.456.789-09", CEL: "(82) 99876-5432", EMAIL: "aluno.oslab@gmail.com",
    ESCOLA: "Escola Técnica OSLab", CURSO: "Técnico em Manutenção e Suporte em Informática", ANO: "2º ano", TURNO: "Manhã", CIDADE: "Maceió, Alagoas",
  };
  const PLATFORMS = ["duolingo", "canva", "github", "govbr", "enem", "ciee", "linkedin", "shopee", "bcb", "scam", "fakeshop"];
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const blank = () => ({ version: 1, accounts: {}, messages: [], serial: 0 });
  function load() { try { const v = JSON.parse(global.localStorage.getItem(KEY)); return v?.version === 1 && v.accounts ? { ...blank(), ...v } : blank(); } catch (_) { return blank(); } }
  let state = load();
  function save() { try { global.localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* sem armazenamento */ } }
  function publish(reason, detail = {}) { save(); listeners.forEach((fn) => fn(reason, detail)); }

  const account = (id) => state.accounts[id] || null;
  function update(id, patch) { state.accounts[id] = { ...(state.accounts[id] || {}), ...patch }; publish("account", { id }); return clone(state.accounts[id]); }
  function remove(id) { delete state.accounts[id]; state.messages = state.messages.filter((m) => m.platform !== id); publish("account", { id }); }

  const digits = (v) => String(v || "").replace(/\D/g, "");
  const code = (size = 6) => { let s = ""; for (let i = 0; i < size; i += 1) s += Math.floor(Math.random() * 10); return s[0] === "0" ? `7${s.slice(1)}` : s; };
  /** envia SMS ou e-mail para o celular do aluno; devolve a mensagem criada */
  function send(message) {
    state.serial += 1;
    const m = { id: `cad-msg-${state.serial}`, kind: "sms", from: "", subject: "", body: "", code: null, link: null, linkLabel: null, platform: null, at: Date.now(), read: false, spam: false, ...message };
    state.messages.push(m);
    publish("message", { id: m.id });
    O.events?.emit?.("cad:message", { id: m.id, kind: m.kind, platform: m.platform }, "cadState");
    const preview = m.kind === "sms" ? m.body : `${m.from}: ${m.subject}`;
    O.ui?.notify?.(m.kind === "sms" ? `Vincular ao Celular · ${m.from}` : "Vincular ao Celular · Gmail", preview, "info", 6500);
    return clone(m);
  }
  /** código de verificação de uma plataforma (o último enviado vale; os anteriores deixam de valer) */
  function sendCode(platform, { kind = "sms", from, subject, text, size = 6, purpose = "signup" } = {}) {
    const c = code(size);
    state.accounts[platform] = { ...(state.accounts[platform] || {}), pendingCode: c, codePurpose: purpose };
    const body = typeof text === "function" ? text(c) : `${text || "Seu código de verificação é"} ${c}`;
    send({ kind, from, subject, body, code: c, platform });
    return c;
  }
  function checkCode(platform, value, purpose) {
    const a = account(platform);
    if (!a?.pendingCode) return { ok: false, reason: "none" };
    if (purpose && a.codePurpose !== purpose) return { ok: false, reason: "purpose" };
    if (digits(value) !== a.pendingCode) return { ok: false, reason: "wrong" };
    state.accounts[platform] = { ...a, pendingCode: null, codePurpose: null };
    save();
    return { ok: true };
  }
  function sendLink(platform, { from, subject, body, link, linkLabel = "Confirmar e-mail" }) {
    return send({ kind: "email", from, subject, body, link, linkLabel, platform });
  }
  function markRead(id) { const m = state.messages.find((x) => x.id === id); if (m && !m.read) { m.read = true; publish("read", { id }); } }
  function report(id) { const m = state.messages.find((x) => x.id === id); if (!m) return null; m.spam = true; m.read = true; publish("spam", { id }); O.events?.emit?.("cad:spam-reported", { id, platform: m.platform }, "cadState"); return clone(m); }
  function clearMessages(platforms) { state.messages = state.messages.filter((m) => !platforms.includes(m.platform)); publish("messages"); }
  /** regras de senha de cada site (o aluno vê a lista na tela e cada regra fica verde quando é cumprida) */
  const RULES = {
    min8: ["Pelo menos 8 caracteres", (p) => p.length >= 8],
    min6: ["Pelo menos 6 caracteres", (p) => p.length >= 6],
    max16: ["No máximo 16 caracteres", (p) => p.length <= 16 && p.length > 0],
    upper: ["Uma letra maiúscula", (p) => /[A-Z]/.test(p)],
    lower: ["Uma letra minúscula", (p) => /[a-z]/.test(p)],
    number: ["Um número", (p) => /\d/.test(p)],
    symbol: ["Um símbolo (ex.: ! @ # $ %)", (p) => /[^A-Za-z0-9]/.test(p)],
    github: ["15 caracteres OU 8 caracteres com um número e uma letra minúscula", (p) => p.length >= 15 || (p.length >= 8 && /\d/.test(p) && /[a-z]/.test(p))],
  };
  function checkPassword(password, rules) { const p = String(password || ""); return rules.map((r) => ({ id: r, label: RULES[r][0], ok: RULES[r][1](p) })); }
  const passwordOk = (password, rules) => checkPassword(password, rules).every((r) => r.ok);
  /** senha fraca demais mesmo cumprindo as regras (dados pessoais, sequência, "senha") */
  function weakReason(password) {
    const p = String(password || "").toLowerCase();
    if (/123456|abcdef|qwerty|senha|password/.test(p)) return "Essa senha é muito comum. Golpistas testam sequências e a palavra senha primeiro.";
    if (/alex|santos|2009|1503|aluno|oslab/.test(p)) return "Evite usar seu nome, sobrenome ou data de nascimento na senha: são fáceis de adivinhar.";
    return null;
  }
  function reset() { state = blank(); publish("reset"); }
  O.cadState = {
    DEMO, PLATFORMS, RULES, account: (id) => (account(id) ? clone(account(id)) : null), update, remove, send, sendCode, checkCode, sendLink, markRead, report, clearMessages,
    messages: () => clone(state.messages), unread: () => state.messages.filter((m) => !m.read && !m.spam).length,
    checkPassword, passwordOk, weakReason, digits, reset, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
})(window);
