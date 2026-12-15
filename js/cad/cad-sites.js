(function createCadSites(global) {
  "use strict";
  // Sites da Trilha Final "Cadastros na Internet" dentro do Chrome do OSLab: Duolingo, Canva (com a tela
  // "Continuar com o Google"), GitHub, gov.br (criar conta, entrar, autorizar, duas etapas, esqueci a senha),
  // Página do Participante do Enem, CIEE, LinkedIn, Shopee (e o anúncio falso), o golpe dos "valores a
  // receber" e o Sistema Valores a Receber do Banco Central. Tudo simulado: nenhum dado sai do navegador.
  const O = global.OSLab = global.OSLab || {};
  const S = () => O.cadState, D = () => O.cadState.DEMO;
  const safe = (v) => O.ui.escapeHtml(String(v ?? ""));
  const H = {
    DUO: "duolingo.com", CANVA: "canva.com", GACC: "accounts.google.com", GH: "github.com", GOV: "acesso.gov.br", ENEM: "enem.inep.gov.br",
    CIEE: "portal.ciee.org.br", LI: "linkedin.com", SHOPEE: "shopee.com.br", FAKESHOP: "shopee-ofertas.shop", SCAM: "valores-govbr.online", BCB: "valoresareceber.bcb.gov.br",
    MS: "account.microsoft.com", IG: "instagram.com", STEAM: "store.steampowered.com", ML: "mercadolivre.com.br", CTPS: "carteiradetrabalho.gov.br",
  };
  const ALIAS = { "www.duolingo.com": H.DUO, "www.canva.com": H.CANVA, "www.github.com": H.GH, "gov.br": H.GOV, "www.gov.br": H.GOV, "sso.acesso.gov.br": H.GOV, "enem.inep.gov.br/participante": H.ENEM, "ciee.org.br": H.CIEE, "www.ciee.org.br": H.CIEE, "www.linkedin.com": H.LI, "br.linkedin.com": H.LI, "www.shopee.com.br": H.SHOPEE, "signup.live.com": H.MS, "login.live.com": H.MS, "outlook.live.com": H.MS, "www.instagram.com": H.IG, "steamcommunity.com": H.STEAM, "www.mercadolivre.com.br": H.ML, "cadastro.mercadolivre.com.br": H.ML };
  const HOSTS = new Set([...Object.values(H), ...Object.keys(ALIAS)]);
  const isHost = (h) => HOSTS.has(String(h || "").toLowerCase());
  function split(url) {
    const clean = String(url || "").replace(/^https?:\/\//, "");
    const i = clean.indexOf("/"), host = (i < 0 ? clean : clean.slice(0, i)).toLowerCase(), rest = i < 0 ? "" : clean.slice(i + 1).replace(/^\/+/, "");
    const [path, query = ""] = rest.split("?");
    return [ALIAS[host] || host, path.replace(/\/$/, ""), new URLSearchParams(query)];
  }
  const where = (record) => split(record.browserState?.currentUrl || record.browserHost);
  const ui = (record) => (record.cad = record.cad || { vals: {}, err: {}, note: {} });
  const digits = (v) => String(v || "").replace(/\D/g, "");
  const plain = (v) => String(v || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const go = (record, url) => O.browserApp.navigate(record, url);
  const redraw = (record) => O.browserApp.render(record);
  const step = (platform, name, extra = {}) => O.events.emit("cad:step", { platform, step: name, ...extra }, "cadSites");
  function cpfValid(v) {
    const d = digits(v);
    if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
    const calc = (n) => { let s = 0; for (let i = 0; i < n; i += 1) s += Number(d[i]) * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
    return calc(9) === Number(d[9]) && calc(10) === Number(d[10]);
  }
  const cpfMask = (v) => digits(v).slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  const phoneMask = (v) => { const d = digits(v).slice(0, 11); return d.length <= 2 ? d : d.length <= 7 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; };
  const dateMask = (v) => digits(v).slice(0, 8).replace(/(\d{2})(\d)/, "$1/$2").replace(/(\d{2})(\d)/, "$1/$2");
  const token = () => Math.random().toString(36).slice(2, 10);

  // ---------------- peças de formulário ----------------
  const SIM = `<div class="cad-sim" role="note">Simulação do OSLab · use só os dados fictícios da ficha do robô</div>`;
  function inp(vals, name, label, { type = "text", ph = "", hint = "", mask = "", value, req = true, attrs = "" } = {}) {
    const v = value ?? vals?.[name] ?? "";
    return `<label class="cad-field"><span>${label}</span><input name="${name}" type="${type}" value="${safe(v)}" placeholder="${safe(ph)}" autocomplete="off" spellcheck="false" ${mask ? `data-cad-mask="${mask}"` : ""} ${req ? "required" : ""} ${attrs} />${hint ? `<small>${hint}</small>` : ""}</label>`;
  }
  function sel(vals, name, label, options, { ph = "Selecione" } = {}) {
    const v = vals?.[name] ?? "";
    return `<label class="cad-field"><span>${label}</span><select name="${name}" required><option value="">${ph}</option>${options.map((o) => `<option ${o === v ? "selected" : ""}>${safe(o)}</option>`).join("")}</select></label>`;
  }
  function rulesList(name, rules, value = "") { return `<ul class="cad-rules" data-cad-rules-for="${name}">${S().checkPassword(value, rules).map((r) => `<li class="${r.ok ? "is-ok" : ""}" data-rule="${r.id}">${safe(r.label)}</li>`).join("")}</ul>`; }
  function pw(vals, name, label, rules, { confirm = false } = {}) {
    const v = vals?.[name] ?? "";
    return `<label class="cad-field"><span>${label}</span><span class="cad-pw"><input name="${name}" type="password" value="${safe(v)}" autocomplete="new-password" data-cad-pw="${rules.join(",")}" required /><button type="button" data-cad-eye aria-label="Mostrar senha" title="Mostrar senha">👁</button></span></label>${rulesList(name, rules, v)}${confirm ? `<label class="cad-field"><span>Confirme a senha</span><span class="cad-pw"><input name="${name}2" type="password" value="${safe(vals?.[`${name}2`] ?? "")}" autocomplete="new-password" required /><button type="button" data-cad-eye aria-label="Mostrar senha">👁</button></span></label>` : ""}`;
  }
  const errBox = (record, key) => (ui(record).err[key] ? `<div class="cad-error" role="alert">${safe(ui(record).err[key])}</div>` : "");
  const noteBox = (record, key) => (ui(record).note[key] ? `<div class="cad-note" role="status">${safe(ui(record).note[key])}</div>` : "");
  function fail(record, key, text, vals) { const c = ui(record); c.err[key] = text; if (vals) c.vals[key] = vals; redraw(record); return true; }
  function ok(record, key) { const c = ui(record); delete c.err[key]; delete c.vals[key]; }
  /** confere a senha nova: regras do site, senhas iguais e senha fácil de adivinhar */
  function pwProblem(vals, name, rules, { confirm = false } = {}) {
    const p = String(vals[name] || "");
    if (!S().passwordOk(p, rules)) return "A senha não cumpre todas as regras. Confira a lista embaixo do campo.";
    if (confirm && p !== String(vals[`${name}2`] || "")) return "As duas senhas não são iguais.";
    return S().weakReason(p);
  }
  const emailProblem = (v) => (plain(v) === D().EMAIL ? null : `Use o e-mail da ficha do robô: ${D().EMAIL}. É nele que chegam os códigos e os links de confirmação.`);
  const codeInput = (name = "code", size = 6, label = "Código") => `<label class="cad-field cad-code"><span>${label}</span><input name="${name}" inputmode="numeric" maxlength="${size}" placeholder="${"0".repeat(size)}" autocomplete="one-time-code" required /></label>`;
  const phoneTail = () => `(82) 9****-${D().CEL.slice(-4)}`;

  // ================= Duolingo =================
  const LANGS = [["Inglês", "🇺🇸"], ["Espanhol", "🇪🇸"], ["Francês", "🇫🇷"], ["Italiano", "🇮🇹"], ["Alemão", "🇩🇪"], ["Japonês", "🇯🇵"]];
  const GOALS = [["5 min/dia", "Casual"], ["10 min/dia", "Regular"], ["15 min/dia", "Puxado"], ["20 min/dia", "Intenso"]];
  function duo(record, path, q) {
    const a = S().account("duolingo"), c = ui(record), d = (c.duo = c.duo || {});
    const head = `<header class="duo-head"><button type="button" class="duo-word" data-browser-go="${H.DUO}">duolingo</button><span>IDIOMA DO SITE: PORTUGUÊS</span></header>`;
    let main;
    if (path === "cadastro") {
      if (!d.lang) main = `<section class="duo-step"><h1>Quero aprender...</h1><div class="duo-grid">${LANGS.map(([n, f]) => `<button type="button" data-cad="duo-lang" data-v="${n}"><b>${f}</b>${n}</button>`).join("")}</div></section>`;
      else if (!d.goal) main = `<section class="duo-step"><h1>Qual é sua meta diária de ${safe(d.lang)}?</h1><div class="duo-goals">${GOALS.map(([t, n]) => `<button type="button" data-cad="duo-goal" data-v="${t}"><span>${n}</span><b>${t}</b></button>`).join("")}</div><button type="button" class="duo-link" data-cad="duo-back">Voltar</button></section>`;
      else { const v = c.vals.duo || {}; main = `<section class="duo-step duo-form"><h1>Crie seu perfil</h1><p>${safe(d.lang)} · meta de ${safe(d.goal)}</p><form data-cad-form="duo">${inp(v, "idade", "Idade", { type: "number", ph: "Idade", attrs: 'min="1" max="120"' })}${inp(v, "nome", "Nome (opcional)", { ph: "Nome", req: false })}${inp(v, "email", "E-mail", { type: "email", ph: "E-mail" })}${pw(v, "senha", "Senha", ["min8"])}${errBox(record, "duo")}<button type="submit" class="duo-btn">CRIAR CONTA</button></form><p class="duo-legal">Ao se cadastrar no Duolingo, você concorda com os nossos Termos e a Política de Privacidade.</p></section>`; }
    } else if (path === "confirme") {
      main = `<section class="duo-step"><h1>Confirme seu e-mail</h1><p>Enviamos um link para <b>${safe(a?.email || D().EMAIL)}</b>.<br>Abra o e-mail no celular e toque em <b>Confirmar e-mail</b>.</p>${noteBox(record, "duo")}<button type="button" class="duo-btn is-ghost" data-cad="duo-resend">REENVIAR E-MAIL</button></section>`;
    } else if (path === "confirmar") {
      main = a?.verified ? `<section class="duo-step"><div class="cad-big-ok">✓</div><h1>E-mail confirmado!</h1><p>Sua conta está protegida e você já pode recuperar a senha pelo e-mail se esquecer.</p><button type="button" class="duo-btn" data-browser-go="${H.DUO}/aprender">COMEÇAR A PRIMEIRA LIÇÃO</button></section>`
        : `<section class="duo-step"><h1>Link inválido ou expirado</h1><p>Use o link do e-mail mais recente.</p></section>`;
    } else if (path === "aprender" && a?.created) {
      main = `<section class="duo-learn"><aside><b>${safe(a.lang || "Inglês")}</b><span>🔥 0 dias</span><span>💎 500</span></aside><div><div class="duo-unit"><small>SEÇÃO 1, UNIDADE 1</small><strong>Peça comida e bebida</strong></div>${[0, 1, 2, 3, 4].map((i) => `<span class="duo-node ${i === 0 ? "is-on" : ""}" style="margin-left:${[0, 60, 90, 60, 0][i]}px">${i === 0 ? "★" : "🔒"}</span>`).join("")}</div><aside class="duo-side"><strong>Olá${a.name ? `, ${safe(a.name.split(" ")[0])}` : ""}!</strong><p>${a.verified ? "E-mail confirmado ✓" : "Confirme seu e-mail para proteger sua conta."}</p></aside></section>`;
    } else {
      main = `<section class="duo-hero"><div class="duo-hero-art" aria-hidden="true"><span>🇺🇸</span><span>🇪🇸</span><span>🇫🇷</span><span>🇯🇵</span></div><div><h1>O jeito grátis, divertido e eficaz de aprender um idioma!</h1><button type="button" class="duo-btn" data-browser-go="${H.DUO}/cadastro">COMECE AGORA</button><button type="button" class="duo-btn is-ghost" data-cad="duo-login">JÁ TENHO UMA CONTA</button>${noteBox(record, "duo-home")}</div></section>`;
    }
    return `<section class="cad-site duo-site">${SIM}${head}<main>${main}</main></section>`;
  }

  // ================= Canva + "Continuar com o Google" =================
  function canva(record, path) {
    const a = S().account("canva"), c = ui(record);
    const first = (a?.name || D().NOME).split(" ")[0];
    const head = `<header class="cv-head"><button type="button" class="cv-word" data-browser-go="${H.CANVA}">Canva</button><nav><span>Design</span><span>Produto</span><span>Planos</span><span>Educação</span></nav>${a?.created ? `<span class="cv-avatar" title="${safe(D().EMAIL)}">${safe(first[0])}</span>` : `<button type="button" class="cv-ghost" data-cad="cv-open">Entrar</button><button type="button" class="cv-btn" data-cad="cv-open">Cadastre-se</button>`}</header>`;
    let main;
    if (path === "bem-vindo" && a?.created) {
      main = `<section class="cv-welcome"><h1>Para que você vai usar o Canva?</h1><p>Assim mostramos modelos que combinam com você.</p><div class="cv-types">${[["Estudante", "🎓"], ["Professor", "🍎"], ["Pequena empresa", "🏪"], ["Uso pessoal", "🏠"]].map(([t, e]) => `<button type="button" data-cad="cv-type" data-v="${t}"><b>${e}</b>${t}</button>`).join("")}</div></section>`;
    } else if (a?.created) {
      main = `<section class="cv-home"><h1>O que vamos criar hoje, ${safe(first)}?</h1>${a.type ? `<p class="cv-chip">Conta de ${safe(a.type)} · entrou com o Google <button type="button" data-browser-go="${H.CANVA}/bem-vindo">Trocar</button></p>` : `<p class="cv-chip">Entrou com o Google · <button type="button" data-browser-go="${H.CANVA}/bem-vindo">Escolher o tipo de conta</button></p>`}<div class="cv-tiles">${[["Apresentação", "#7d2ae8"], ["Post para Instagram", "#e8437e"], ["Currículo", "#00c4cc"], ["Cartaz", "#ff9f1c"], ["Trabalho escolar", "#2ecc71"]].map(([t, col]) => `<button type="button" style="--c:${col}"><i></i>${t}</button>`).join("")}</div></section>`;
    } else {
      main = `<section class="cv-hero"><h1>O que vamos criar hoje?</h1><p>Com o Canva, é fácil criar, compartilhar e imprimir designs profissionais.</p><button type="button" class="cv-btn is-big" data-cad="cv-open">Cadastre-se gratuitamente</button></section>`;
    }
    const modal = c.cvModal && !a?.created ? `<div class="cad-modal"><div class="cv-modal" role="dialog" aria-label="Entre ou cadastre-se"><button type="button" class="cad-x" data-cad="cv-close" aria-label="Fechar">×</button><h2>Entre ou cadastre-se em segundos</h2><p>Use seu e-mail ou outro serviço para continuar com o Canva (é gratuito)!</p><button type="button" class="cv-opt" data-cad="cv-google"><img src="assets/digital/brands/google.png" alt="" />Continuar com o Google</button><button type="button" class="cv-opt" data-cad="cv-facebook"><b class="cv-fb">f</b>Continuar com o Facebook</button><button type="button" class="cv-opt" data-cad="cv-email"><b>✉</b>Continuar com e-mail</button>${noteBox(record, "cv")}<small>Ao continuar, você concorda com os Termos de Uso do Canva. Leia nossa Política de Privacidade.</small></div></div>` : "";
    return `<section class="cad-site cv-site">${SIM}${head}<main>${main}</main>${modal}</section>`;
  }
  function google(record, path, q) {
    const app = q.get("app") || "canva", appName = { canva: "Canva" }[app] || app;
    const head = `<div class="ga-logo"><img src="assets/digital/brands/google.png" alt="" /><span>Fazer login com o Google</span></div>`;
    if (path === "consent") {
      return `<section class="cad-site ga-site">${SIM}<div class="ga-card is-wide">${head}<div class="ga-app"><b class="cv-word is-small">Canva</b></div><h1>O ${safe(appName)} quer acessar sua Conta do Google</h1><p class="ga-acc">${safe(D().EMAIL)}</p><p>Isso vai permitir que o ${safe(appName)} faça o seguinte:</p><ul class="ga-scopes"><li><b>👤</b>Ver suas informações pessoais, como nome e foto do perfil</li><li><b>✉</b>Ver o endereço de e-mail principal da sua Conta do Google</li></ul><p class="ga-small">Confira as Políticas de Privacidade e os Termos de Serviço do ${safe(appName)} antes de continuar. Você pode remover esse acesso quando quiser na página <b>Sua Conta do Google › Segurança › Apps e serviços de terceiros</b>.</p><footer><button type="button" class="ga-ghost" data-cad="ga-cancel">Cancelar</button><button type="button" class="ga-btn" data-cad="ga-continue">Continuar</button></footer></div></section>`;
    }
    return `<section class="cad-site ga-site">${SIM}<div class="ga-card">${head}<h1>Escolha uma conta</h1><p>para prosseguir para o <b>${safe(appName)}</b></p><button type="button" class="ga-account" data-cad="ga-pick"><span class="ga-avatar">A</span><span><strong>${safe(D().NOME)}</strong><small>${safe(D().EMAIL)}</small></span></button><button type="button" class="ga-account" data-cad="ga-other"><span class="ga-avatar is-other">👤</span><span><strong>Usar outra conta</strong></span></button>${noteBox(record, "ga")}<p class="ga-small">Para continuar, o Google compartilhará seu nome, endereço de e-mail e foto do perfil com o ${safe(appName)}.</p></div></section>`;
  }

  // ================= GitHub =================
  const TAKEN = ["alex", "alexsantos", "alex-santos", "alexsilva", "alex-silva", "aluno", "aluno-oslab", "oslab", "admin", "github", "santos"];
  const userProblem = (u) => { const v = String(u || ""); if (!v) return "Username can't be blank"; if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(v)) return "Username may only contain alphanumeric characters or single hyphens, and cannot begin or end with a hyphen."; if (TAKEN.includes(v.toLowerCase())) return `Username ${v} is not available.`; return null; };
  const ICON = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="48" height="32" rx="4" fill="#58a6ff"/><rect x="13" y="15" width="38" height="22" rx="2" fill="#0d1117"/><path d="M26 42h12l3 9H23z" fill="#8b949e"/><rect x="18" y="51" width="28" height="4" rx="2" fill="#8b949e"/><circle cx="32" cy="26" r="6" fill="#3fb950"/></svg>`;
  function github(record, path, q) {
    const a = S().account("github"), c = ui(record), g = (c.gh = c.gh || {});
    const head = `<header class="gh-head"><button type="button" class="gh-mark" data-browser-go="${H.GH}">GitHub</button>${a?.created ? `<span class="gh-user">@${safe(a.username)}</span>` : `<span>Already have an account? <button type="button" data-cad="gh-signin">Sign in →</button></span>`}</header>`;
    let main;
    if (path === "signup") {
      const v = c.vals.gh || { email: q.get("email") || "" };
      main = `<section class="gh-card"><h1>Sign up for GitHub</h1><p class="gh-tr">Cadastre-se no GitHub (o site é em inglês, como no dia a dia do técnico)</p><form data-cad-form="gh">${inp(v, "email", "Email*", { type: "email", ph: "Email" })}${pw(v, "senha", "Password*", ["github"])}${inp(v, "user", "Username*", { ph: "Username", hint: "Username may only contain alphanumeric characters or single hyphens, and cannot begin or end with a hyphen.", attrs: "data-cad-username" })}<p class="gh-avail" data-cad-avail></p>${sel({ pais: v.pais || "Brazil" }, "pais", "Your Country/Region*", ["Brazil", "Portugal", "United States", "Argentina"])}<label class="cad-check"><input type="checkbox" name="news" /> Receive occasional product updates and announcements</label>${errBox(record, "gh")}<button type="submit" class="gh-btn">Continue ›</button></form><p class="gh-legal">By creating an account, you agree to the Terms of Service.</p></section>`;
    } else if (path === "signup/verify" && a) {
      const rots = g.rots || (g.rots = [0, 90, 180, 270, 135, 225].sort(() => Math.random() - 0.5));
      main = `<section class="gh-card"><h1>Verify your account</h1><p class="gh-tr">Verifique que você é humano</p><div class="gh-puzzle"><p><b>Pick the image that is the correct way up</b> <span>(${(g.round || 0) + 1} of 2)</span></p><div class="gh-tiles">${rots.map((r) => `<button type="button" data-cad="gh-tile" data-v="${r}" aria-label="Imagem girada ${r} graus"><span style="transform:rotate(${r}deg)">${ICON}</span></button>`).join("")}</div>${errBox(record, "gh-puzzle")}</div></section>`;
    } else if (path === "signup/code" && a) {
      main = `<section class="gh-card"><h1>You're almost done!</h1><p>We sent a launch code to <b>${safe(D().EMAIL)}</b></p><p class="gh-tr">Enviamos um código de 8 números para o seu e-mail.</p><form data-cad-form="gh-code">${codeInput("code", 8, "Enter code*")}${errBox(record, "gh-code")}${noteBox(record, "gh-code")}<button type="submit" class="gh-btn">Continue ›</button></form><p>Didn't get your email? <button type="button" class="gh-link" data-cad="gh-resend">Resend the code</button></p></section>`;
    } else if (path === "dashboard" && a?.created) {
      main = `<section class="gh-dash"><aside><strong>Top repositories</strong><button type="button" class="gh-btn is-small">New</button><p>Create your first repository to start a project.</p></aside><div><h1>Welcome to GitHub, @${safe(a.username)}!</h1><p class="gh-tr">Bem-vindo! Sua conta de desenvolvedor está pronta.</p><div class="gh-boxes"><article><b>📁 Start a new repository</b><p>A repository contains all of your project's files.</p></article><article><b>📄 Introduce yourself with a profile README</b><p>Share information about yourself.</p></article></div></div></section>`;
    } else {
      main = `<section class="gh-hero"><h1>Build and ship software on a single, collaborative platform</h1><p>Join the world's most widely adopted developer platform. <span class="gh-tr">(Junte-se à maior plataforma de desenvolvedores do mundo.)</span></p><form data-cad-form="gh-hero"><input name="email" type="email" placeholder="Enter your email" autocomplete="off" /><button type="submit" class="gh-btn">Sign up for GitHub</button></form></section>`;
    }
    return `<section class="cad-site gh-site">${SIM}${head}<main>${main}</main></section>`;
  }

  // ================= gov.br =================
  const govHead = (record, right = "") => `<header class="gov-head"><span class="gov-word"><b>gov</b><i>.br</i></span><span class="gov-sep"></span><span>Acesso gov.br</span>${right}</header>`;
  const CLIENTS = { enem: { name: "Página do Participante do Enem", org: "Inep", back: `${H.ENEM}/inicio`, data: ["Nome", "CPF", "E-mail", "Telefone celular", "Data de nascimento"] }, bcb: { name: "Sistema Valores a Receber", org: "Banco Central do Brasil", back: `${H.BCB}/consulta`, data: ["Nome", "CPF"] }, ctps: { name: "Carteira de Trabalho Digital", org: "Ministério do Trabalho e Emprego", back: `${H.CTPS}/inicio`, data: ["Nome", "CPF", "Data de nascimento", "Número do PIS/NIS"] } };
  function govLogin(record, q) {
    const c = ui(record), L = (c.gl = c.gl || { stage: "cpf" }), cliente = q.get("cliente") || L.client || null;
    if (q.get("cliente")) L.client = q.get("cliente");
    const v = c.vals.gl || {};
    let box;
    if (L.stage === "senha") box = `<form data-cad-form="gov-senha"><p class="gov-who">CPF <b>${safe(cpfMask(L.cpf))}</b> <button type="button" class="gov-link" data-cad="gov-change">Alterar</button></p>${pw({}, "senha", "Digite sua senha", []).replace('<ul class="cad-rules" data-cad-rules-for="senha"></ul>', "")}${errBox(record, "gl")}<div class="gov-actions"><button type="button" class="gov-link" data-browser-go="${H.GOV}/recuperar">Esqueci minha senha</button><button type="submit" class="gov-btn">Entrar</button></div></form>`;
    else if (L.stage === "2fa") box = `<form data-cad-form="gov-2fa"><h2>Verificação em duas etapas</h2><p>Enviamos um código por SMS para <b>${phoneTail()}</b>. Abra o Vincular ao Celular.</p>${codeInput("code", 6, "Código de acesso")}${errBox(record, "gl")}<div class="gov-actions"><button type="button" class="gov-link" data-cad="gov-2fa-resend">Reenviar código</button><button type="submit" class="gov-btn">Validar</button></div></form>`;
    else box = `<form data-cad-form="gov-cpf"><h2>Identifique-se no gov.br com:</h2><p class="gov-opt"><b>🪪</b> Número do CPF</p><p class="gov-small">Digite seu CPF para <b>criar</b> ou <b>acessar</b> sua conta gov.br</p>${inp(v, "cpf", "CPF", { ph: "Digite seu CPF", mask: "cpf" })}${errBox(record, "gl")}<button type="submit" class="gov-btn is-wide">Continuar</button></form><h3 class="gov-other">Outras opções de identificação:</h3><button type="button" class="gov-alt" data-cad="gov-alt">🏦 Login com seu banco <span>SUA CONTA SERÁ PRATA</span></button><button type="button" class="gov-alt" data-cad="gov-alt">📱 Login com QR code</button><button type="button" class="gov-alt" data-cad="gov-alt">🔐 Seu certificado digital</button>${noteBox(record, "gl")}<p class="gov-new">Não tem conta? <button type="button" class="gov-link" data-browser-go="${H.GOV}/cadastro">Crie sua conta gov.br</button></p>`;
    return `<section class="cad-site gov-site">${SIM}${govHead(record)}<main class="gov-main">${cliente && CLIENTS[cliente] ? `<p class="gov-client">Você está acessando o serviço <b>${safe(CLIENTS[cliente].name)}</b> (${safe(CLIENTS[cliente].org)})</p>` : ""}<div class="gov-card">${box}</div></main></section>`;
  }
  function govSignup(record) {
    const c = ui(record), s = (c.gs = c.gs || { stage: "cpf" }), v = c.vals.gs || {};
    const steps = ["CPF", "Seus dados", "Celular", "Senha"], idx = { cpf: 0, dados: 1, celular: 2, senha: 3 }[s.stage];
    let box;
    if (s.stage === "dados") box = `<form data-cad-form="gs-dados"><h2>Confirme seus dados</h2><p class="gov-small">Os dados precisam ser iguais aos do cadastro do CPF na Receita Federal.</p>${inp(v, "nome", "Nome completo", { ph: "Nome completo" })}${inp(v, "nasc", "Data de nascimento", { ph: "dd/mm/aaaa", mask: "date" })}${errBox(record, "gs")}<button type="submit" class="gov-btn is-wide">Continuar</button></form>`;
    else if (s.stage === "celular") box = s.sent ? `<form data-cad-form="gs-code"><h2>Valide seu celular</h2><p>Enviamos um código por SMS para <b>${safe(phoneMask(s.cel))}</b>. Abra o <b>Vincular ao Celular</b> para ver a mensagem.</p>${codeInput()}${errBox(record, "gs")}<div class="gov-actions"><button type="button" class="gov-link" data-cad="gs-resend">Reenviar SMS</button><button type="submit" class="gov-btn">Validar</button></div></form>`
      : `<form data-cad-form="gs-cel"><h2>Habilitar cadastro</h2><p class="gov-small">Vamos enviar um código de validação por SMS.</p>${inp(v, "cel", "Celular", { ph: "(00) 00000-0000", mask: "phone" })}${errBox(record, "gs")}<button type="submit" class="gov-btn is-wide">Enviar código</button></form>`;
    else if (s.stage === "senha") box = `<form data-cad-form="gs-senha"><h2>Crie sua senha</h2>${pw(v, "senha", "Senha", ["min8", "upper", "lower", "number", "symbol"], { confirm: true })}${errBox(record, "gs")}<button type="submit" class="gov-btn is-wide">Criar conta</button></form>`;
    else box = `<form data-cad-form="gs-cpf"><h2>Criar conta gov.br</h2>${inp(v, "cpf", "CPF", { ph: "Digite seu CPF", mask: "cpf" })}<label class="cad-check"><input type="checkbox" name="termo" ${v.termo ? "checked" : ""} /> Li e estou de acordo com o <b>Termo de Uso</b> e <b>Política de Privacidade</b></label><label class="cad-captcha"><input type="checkbox" name="robo" ${v.robo ? "checked" : ""} /><span>Não sou um robô</span><i>🛡 hCaptcha</i></label>${errBox(record, "gs")}<button type="submit" class="gov-btn is-wide">Continuar</button></form>`;
    return `<section class="cad-site gov-site">${SIM}${govHead(record)}<main class="gov-main"><ol class="gov-steps">${steps.map((t, i) => `<li class="${i < idx ? "is-done" : i === idx ? "is-on" : ""}"><b>${i < idx ? "✓" : i + 1}</b>${t}</li>`).join("")}</ol><div class="gov-card">${box}</div></main></section>`;
  }
  function govRecover(record) {
    const c = ui(record), r = (c.gr = c.gr || { stage: "cpf" }), v = c.vals.gr || {};
    let box;
    if (r.stage === "code") box = `<form data-cad-form="gr-code"><h2>Recuperar senha</h2><p>Enviamos um código por SMS para <b>${phoneTail()}</b>.</p>${codeInput()}${errBox(record, "gr")}<button type="submit" class="gov-btn is-wide">Validar</button></form>`;
    else if (r.stage === "senha") box = `<form data-cad-form="gr-senha"><h2>Cadastre a nova senha</h2>${pw(v, "senha", "Nova senha", ["min8", "upper", "lower", "number", "symbol"], { confirm: true })}${errBox(record, "gr")}<button type="submit" class="gov-btn is-wide">Salvar nova senha</button></form>`;
    else box = `<form data-cad-form="gr-cpf"><h2>Esqueci minha senha</h2><p class="gov-small">Vamos enviar um código para o celular cadastrado na conta.</p>${inp(v, "cpf", "CPF", { ph: "Digite seu CPF", mask: "cpf" })}${errBox(record, "gr")}<button type="submit" class="gov-btn is-wide">Enviar código</button></form>`;
    return `<section class="cad-site gov-site">${SIM}${govHead(record)}<main class="gov-main"><div class="gov-card">${box}</div></main></section>`;
  }
  function govAccount(record, path) {
    const a = S().account("govbr"), c = ui(record);
    if (!a?.session) return govLogin(record, new URLSearchParams());
    const tab = path === "conta/seguranca" ? "seg" : "inicio";
    const menu = `<nav class="gov-menu"><button type="button" class="${tab === "inicio" ? "is-on" : ""}" data-browser-go="${H.GOV}/conta">Início</button><button type="button">Dados pessoais</button><button type="button" class="${tab === "seg" ? "is-on" : ""}" data-browser-go="${H.GOV}/conta/seguranca">Segurança da conta</button><button type="button">Privacidade</button><button type="button" data-cad="gov-logout">Sair da conta</button></nav>`;
    let main;
    if (tab === "seg") {
      const t = (c.g2 = c.g2 || {});
      const body = a.twoFactor ? `<p class="gov-on">✓ Ativada · código por SMS para ${phoneTail()}</p><p class="gov-small">Sempre que entrar num computador ou navegador novo, o gov.br vai pedir o código do celular.</p>`
        : t.sent ? `<form data-cad-form="g2-code"><p>Enviamos um código por SMS para <b>${phoneTail()}</b>.</p>${codeInput()}${errBox(record, "g2")}<button type="submit" class="gov-btn">Ativar</button></form>`
          : `<p class="gov-off">Desativada</p><p class="gov-small">Além da senha, o gov.br vai pedir um código enviado para o seu celular. Mesmo que alguém descubra sua senha, não consegue entrar.</p><button type="button" class="gov-btn" data-cad="g2-start">Ativar</button>`;
      main = `<h1>Segurança da conta</h1><article class="gov-box"><h2>🔐 Verificação em duas etapas</h2>${body}</article><article class="gov-box"><h2>🔑 Alterar senha</h2><p class="gov-small">Última alteração: hoje</p></article><article class="gov-box"><h2>💻 Dispositivos conectados</h2><p class="gov-small">Chrome · Windows 11 · OSLab (este computador)</p></article>`;
    } else {
      main = `<h1>Olá, ${safe(D().NOME.split(" ")[0])}!</h1>${c.govNew ? `<div class="gov-ok">✓ Conta gov.br criada com sucesso!</div>` : ""}<article class="gov-box gov-level"><h2>Nível da conta</h2><div class="gov-medals"><span class="is-on">🥉 Bronze</span><span>🥈 Prata</span><span>🥇 Ouro</span></div><p class="gov-small">Com o nível bronze você já acessa vários serviços. Para aumentar, valide com o seu banco ou com reconhecimento facial no app gov.br.</p></article><article class="gov-box"><h2>Verificação em duas etapas</h2><p class="${a.twoFactor ? "gov-on" : "gov-off"}">${a.twoFactor ? "✓ Ativada" : "Desativada"}</p><button type="button" class="gov-link" data-browser-go="${H.GOV}/conta/seguranca">Ir para Segurança da conta ›</button></article>`;
    }
    return `<section class="cad-site gov-site">${SIM}${govHead(record, `<span class="gov-me">👤 ${safe(D().NOME.split(" ")[0])}</span>`)}<div class="gov-area">${menu}<main>${main}</main></div></section>`;
  }
  function govAuthorize(record, q) {
    const cl = CLIENTS[q.get("cliente")] ? q.get("cliente") : "enem", info = CLIENTS[cl];
    return `<section class="cad-site gov-site">${SIM}${govHead(record)}<main class="gov-main"><div class="gov-card is-wide"><h2>Autorização de uso de dados pessoais</h2><p>O serviço <b>${safe(info.name)}</b> (${safe(info.org)}) está solicitando acesso a:</p><ul class="gov-data">${info.data.map((d) => `<li>✓ ${safe(d)}</li>`).join("")}</ul><p class="gov-small">Os dados serão usados apenas por este serviço, de acordo com a Lei Geral de Proteção de Dados (LGPD). Você pode revogar a autorização em Privacidade.</p><div class="gov-actions"><button type="button" class="gov-ghost" data-cad="gov-deny" data-v="${cl}">Negar</button><button type="button" class="gov-btn" data-cad="gov-allow" data-v="${cl}">Autorizar</button></div></div></main></section>`;
  }
  function gov(record, path, q) {
    if (path === "cadastro") return govSignup(record);
    if (path === "recuperar") return govRecover(record);
    if (path.startsWith("conta")) return govAccount(record, path);
    if (path === "autorizar") return govAuthorize(record, q);
    return govLogin(record, q);
  }
  /** depois da senha (e do código, se houver duas etapas): volta ao serviço que pediu o login ou abre a conta */
  function govDone(record, twoFactor) {
    const c = ui(record), L = c.gl || {}, a = S().account("govbr");
    S().update("govbr", { session: true });
    step("govbr", "login", { client: L.client || null, twoFactor: Boolean(twoFactor) });
    const cl = L.client; c.gl = { stage: "cpf" };
    if (cl && CLIENTS[cl]) go(record, a?.authorized?.[cl] ? CLIENTS[cl].back : `${H.GOV}/autorizar?cliente=${cl}`);
    else go(record, `${H.GOV}/conta`);
  }

  // ================= Enem · Página do Participante =================
  function enem(record, path) {
    const a = S().account("enem"), c = ui(record);
    const head = `<header class="enem-head"><span class="gov-word is-small"><b>gov</b><i>.br</i></span><span class="enem-inep">Inep</span><strong>Página do Participante</strong><span class="enem-year">ENEM 2026</span>${a?.logged ? `<button type="button" class="enem-out" data-cad="enem-logout">Sair</button>` : ""}</header>`;
    let main;
    if (a?.logged && path === "dados") {
      const v = c.vals.enem || { email: D().EMAIL, cel: D().CEL };
      main = `<section class="enem-card"><h1>Meus dados de contato</h1><p class="gov-small">O Inep usa estes contatos para mandar avisos importantes (local de prova, resultado). Confira se estão certos.</p><form data-cad-form="enem-dados">${inp(v, "email", "E-mail")}${inp(v, "cel", "Celular", { mask: "phone" })}<label class="cad-check"><input type="checkbox" name="avisos" checked /> Quero receber avisos do Enem por e-mail e SMS</label>${errBox(record, "enem")}<button type="submit" class="gov-btn">Salvar</button></form>${a.saved ? `<div class="gov-ok">✓ Dados salvos!</div>` : ""}</section>`;
    } else if (a?.logged) {
      main = `<section class="enem-dash"><h1>Olá, ${safe(D().NOME.toUpperCase())}</h1><p class="gov-small">CPF ${safe(D().CPF.replace(/^\d{3}/, "***").replace(/\d{2}$/, "**"))}</p><div class="enem-tiles"><button type="button"><b>📝</b>Inscrição<small>Encerrada</small></button><button type="button"><b>📊</b>Resultados<small>Disponível em janeiro</small></button><button type="button" data-browser-go="${H.ENEM}/dados"><b>📇</b>Meus dados<small>E-mail e celular</small></button><button type="button"><b>🪪</b>Cartão de confirmação<small>Local de prova</small></button></div></section>`;
    } else {
      main = `<section class="enem-card is-center"><h1>Acesse a Página do Participante</h1><p>Inscrição, cartão de confirmação, resultados e atualização de dados do Enem.</p><button type="button" class="enem-gov" data-cad="enem-govbr">Entrar com <b>gov</b><i>.br</i></button><p class="gov-small">O Inep não pede sua senha. O login é feito no site oficial acesso.gov.br.</p></section>`;
    }
    return `<section class="cad-site enem-site">${SIM}${head}<main>${main}</main></section>`;
  }

  // ================= CIEE =================
  const CURSOS = ["Técnico em Administração", "Técnico em Enfermagem", "Técnico em Informática para Internet", "Técnico em Manutenção e Suporte em Informática", "Técnico em Redes de Computadores"];
  const AREAS = ["Informática / TI", "Administração", "Comércio / Vendas", "Saúde", "Educação"];
  function ciee(record, path, q) {
    const a = S().account("ciee"), c = ui(record), s = (c.ci = c.ci || { stage: 1 }), v = c.vals.ci || {};
    const head = `<header class="ci-head"><button type="button" class="ci-word" data-browser-go="${H.CIEE}">CIEE</button><span>Centro de Integração Empresa-Escola</span><nav><span>Estágio</span><span>Aprendiz</span><span>Vagas</span></nav></header>`;
    let main;
    if (path === "estudante/cadastro") {
      const names = ["Dados pessoais", "Escolaridade", "Interesses", "Senha"];
      const bar = `<ol class="ci-steps">${names.map((t, i) => `<li class="${i + 1 < s.stage ? "is-done" : i + 1 === s.stage ? "is-on" : ""}"><b>${i + 1 < s.stage ? "✓" : i + 1}</b>${t}</li>`).join("")}</ol>`;
      let form;
      if (s.stage === 1) form = `<form data-cad-form="ci-1">${inp(v, "nome", "Nome completo")}${inp(v, "cpf", "CPF", { mask: "cpf", ph: "000.000.000-00" })}${inp(v, "nasc", "Data de nascimento", { mask: "date", ph: "dd/mm/aaaa" })}${inp(v, "email", "E-mail", { type: "email" })}${inp(v, "cel", "Celular", { mask: "phone", ph: "(00) 00000-0000" })}${errBox(record, "ci")}<button type="submit" class="ci-btn">Próximo</button></form>`;
      else if (s.stage === 2) form = `<form data-cad-form="ci-2">${sel(v, "nivel", "Nível de ensino", ["Ensino Fundamental", "Ensino Médio", "Ensino Técnico", "Ensino Superior"])}${sel(v, "curso", "Curso", CURSOS)}${inp(v, "inst", "Instituição de ensino", { ph: "Nome da escola" })}${sel(v, "ano", "Ano / série", ["1º ano", "2º ano", "3º ano"])}${sel(v, "turno", "Turno das aulas", ["Manhã", "Tarde", "Noite", "Integral"])}${errBox(record, "ci")}<div class="ci-actions"><button type="button" class="ci-ghost" data-cad="ci-back">Voltar</button><button type="submit" class="ci-btn">Próximo</button></div></form>`;
      else if (s.stage === 3) form = `<form data-cad-form="ci-3"><fieldset class="cad-set"><legend>Áreas de interesse</legend>${AREAS.map((t) => `<label class="cad-check"><input type="checkbox" name="area" value="${t}" ${(v.area || []).includes(t) ? "checked" : ""} /> ${t}</label>`).join("")}</fieldset><fieldset class="cad-set"><legend>Disponibilidade para estagiar</legend>${["Manhã", "Tarde", "Noite"].map((t) => `<label class="cad-check"><input type="radio" name="disp" value="${t}" ${v.disp === t ? "checked" : ""} /> ${t}</label>`).join("")}</fieldset>${errBox(record, "ci")}<div class="ci-actions"><button type="button" class="ci-ghost" data-cad="ci-back">Voltar</button><button type="submit" class="ci-btn">Próximo</button></div></form>`;
      else form = `<form data-cad-form="ci-4">${pw(v, "senha", "Crie uma senha", ["min8", "upper", "lower", "number"], { confirm: true })}<label class="cad-check"><input type="checkbox" name="lgpd" /> Li e aceito os Termos de Uso e a Política de Privacidade (LGPD)</label>${errBox(record, "ci")}<div class="ci-actions"><button type="button" class="ci-ghost" data-cad="ci-back">Voltar</button><button type="submit" class="ci-btn">Concluir cadastro</button></div></form>`;
      main = `<section class="ci-card"><h1>Cadastro de estudante</h1>${bar}${form}</section>`;
    } else if (path === "estudante/confirme") {
      main = `<section class="ci-card is-center"><h1>Falta pouco!</h1><p>Enviamos um link de confirmação para <b>${safe(D().EMAIL)}</b>. Abra o e-mail no celular para ativar o cadastro.</p>${noteBox(record, "ci")}<button type="button" class="ci-ghost" data-cad="ci-resend">Reenviar e-mail</button></section>`;
    } else if (path === "estudante/confirmar" && a?.verified) {
      main = `<section class="ci-card"><div class="cad-big-ok">✓</div><h1>Cadastro ativo!</h1><p>Agora as empresas podem encontrar seu perfil. Vagas que combinam com você:</p><ul class="ci-vagas"><li><b>Estágio · Suporte de TI</b><span>Maceió · Tarde · Bolsa R$ 700 + vale-transporte</span></li><li><b>Jovem Aprendiz · Help desk</b><span>Maceió · Tarde · 4 h por dia</span></li><li><b>Estágio · Manutenção de computadores</b><span>Maceió · Tarde · Bolsa R$ 650</span></li></ul></section>`;
    } else if (path === "estudante/confirmar") {
      main = `<section class="ci-card is-center"><h1>Link inválido</h1><p>Use o link do e-mail mais recente.</p></section>`;
    } else {
      main = `<section class="ci-hero"><div><h1>Estágio e Aprendiz: o primeiro passo da sua carreira</h1><p>Cadastre-se grátis e receba vagas de estágio e aprendiz perto de você.</p><button type="button" class="ci-btn is-big" data-browser-go="${H.CIEE}/estudante/cadastro">Sou estudante · Cadastre-se</button><button type="button" class="ci-ghost" data-cad="ci-empresa">Sou empresa</button>${noteBox(record, "ci-home")}</div><aside><b>+ de 400 mil</b><span>estudantes encaminhados por ano</span></aside></section>`;
    }
    return `<section class="cad-site ci-site">${SIM}${head}<main>${main}</main></section>`;
  }

  // ================= LinkedIn =================
  const PHOTOS = [["formal", "Foto de rosto, roupa arrumada e fundo liso"], ["praia", "Selfie na praia de óculos escuros"], ["meme", "Meme de gato"]];
  const SKILLS = ["Manutenção de computadores", "Redes de computadores", "Atendimento ao cliente", "Windows", "Montagem de PCs", "Jogar Free Fire", "Dormir até tarde", "Fazer fofoca"];
  const BAD_SKILLS = ["Jogar Free Fire", "Dormir até tarde", "Fazer fofoca"];
  function linkedin(record, path) {
    const a = S().account("linkedin"), c = ui(record), s = (c.li = c.li || { stage: 1 }), v = c.vals.li || {};
    const head = `<header class="li-head"><button type="button" class="li-word" data-browser-go="${H.LI}">Linked<b>in</b></button>${a?.verified ? `<span class="li-me">${a.photo ? `<img src="assets/cad/photos/${a.photo}.svg" alt="" />` : "👤"} Eu</span>` : `<button type="button" class="li-ghost" data-browser-go="${H.LI}/signup">Cadastre-se agora</button>`}</header>`;
    let main;
    if (path === "signup" && !a?.verified) {
      let form;
      if (s.stage === 2) form = `<form data-cad-form="li-2"><h1>Agora, seu nome</h1>${inp(v, "nome", "Nome")}${inp(v, "sobrenome", "Sobrenome")}${errBox(record, "li")}<button type="submit" class="li-btn">Continuar</button></form>`;
      else if (s.stage === 3) form = `<form data-cad-form="li-3"><h1>Confirme seu e-mail</h1><p>Insira o código de verificação enviado para <b>${safe(D().EMAIL)}</b></p>${codeInput()}${errBox(record, "li")}${noteBox(record, "li")}<button type="submit" class="li-btn">Concordar e confirmar</button><button type="button" class="li-link" data-cad="li-resend">Reenviar código</button></form>`;
      else form = `<form data-cad-form="li-1"><h1>Aproveite ao máximo sua vida profissional</h1>${inp(v, "email", "E-mail", { type: "email" })}${pw(v, "senha", "Senha (6 ou mais caracteres)", ["min6"])}${errBox(record, "li")}<p class="li-legal">Ao clicar em Aceite e cadastre-se, você aceita o Contrato do Usuário e a Política de Privacidade do LinkedIn.</p><button type="submit" class="li-btn">Aceite e cadastre-se</button></form>`;
      main = `<section class="li-card">${form}</section>`;
    } else if (path === "perfil" && a?.verified) {
      const sk = a.skills || [];
      main = `<section class="li-edit"><h1>Monte seu perfil profissional</h1><p class="li-sub">Recrutadores olham a foto, o título e as competências antes de chamar para uma entrevista.</p><article class="li-box"><h2>1. Foto do perfil</h2><div class="li-photos">${PHOTOS.map(([id, t]) => `<button type="button" class="${a.photo === id ? "is-on" : ""}" data-cad="li-photo" data-v="${id}"><img src="assets/cad/photos/${id}.svg" alt="" /><span>${t}</span></button>`).join("")}</div>${errBox(record, "li-photo")}</article><article class="li-box"><h2>2. Título (aparece embaixo do seu nome)</h2><form data-cad-form="li-title" class="li-inline">${inp({ titulo: a.headline || c.vals["li-title"]?.titulo || "" }, "titulo", "Título", { ph: "Ex.: Estudante de Técnico em ... | Suporte de TI" })}<button type="submit" class="li-btn">Salvar título</button></form>${errBox(record, "li-title")}${a.headline ? `<p class="li-saved">✓ ${safe(a.headline)}</p>` : ""}</article><article class="li-box"><h2>3. Competências (escolha 3 ou mais)</h2><form data-cad-form="li-skills"><div class="li-chips">${SKILLS.map((t) => `<label><input type="checkbox" name="sk" value="${t}" ${sk.includes(t) ? "checked" : ""} /><span>${t}</span></label>`).join("")}</div><button type="submit" class="li-btn">Salvar competências</button></form>${errBox(record, "li-skills")}${a.skillsOk ? `<p class="li-saved">✓ Competências salvas</p>` : ""}</article><button type="button" class="li-ghost" data-browser-go="${H.LI}/in/${safe(a.slug)}">Ver como fica o perfil ›</button></section>`;
    } else if (path.startsWith("in/") && a?.verified) {
      main = `<section class="li-profile"><div class="li-cover"></div><img class="li-pic" src="${a.photo ? `assets/cad/photos/${a.photo}.svg` : "assets/cad/photos/vazio.svg"}" alt="" /><h1>${safe(a.name)}</h1><p>${safe(a.headline || "Adicione um título")}</p><p class="li-sub">${safe(D().CIDADE)} · ${safe(D().ESCOLA)}</p><h2>Competências</h2><div class="li-chips is-view">${(a.skills || []).map((t) => `<span>${safe(t)}</span>`).join("") || "<em>Nenhuma ainda</em>"}</div><button type="button" class="li-ghost" data-browser-go="${H.LI}/perfil">Editar perfil</button></section>`;
    } else if (a?.verified) {
      main = `<section class="li-card"><h1>Boas-vindas, ${safe(a.name.split(" ")[0])}!</h1><p>Seu e-mail foi confirmado. Agora monte seu perfil.</p><button type="button" class="li-btn" data-browser-go="${H.LI}/perfil">Montar meu perfil</button></section>`;
    } else {
      main = `<section class="li-hero"><div><h1>Boas-vindas à sua comunidade profissional</h1><button type="button" class="li-btn is-big" data-browser-go="${H.LI}/signup">Cadastre-se com e-mail</button><p class="li-sub">Primeiro emprego, estágio ou jovem aprendiz: as empresas procuram candidatos aqui.</p></div><div class="li-art" aria-hidden="true"><span>💼</span><span>🤝</span><span>📈</span></div></section>`;
    }
    return `<section class="cad-site li-site">${SIM}${head}<main>${main}</main></section>`;
  }

  // ================= Shopee e o anúncio falso =================
  const PRODUCTS = [["⌨️", "Teclado mecânico RGB", "R$ 129,90"], ["🖱️", "Mouse sem fio", "R$ 39,90"], ["🎧", "Fone com microfone", "R$ 59,90"], ["💾", "Pendrive 64 GB", "R$ 32,90"], ["🔌", "Cabo HDMI 2 m", "R$ 19,90"], ["🧰", "Kit chaves de precisão", "R$ 44,90"]];
  function shopee(record, path, q) {
    const a = S().account("shopee"), c = ui(record), s = (c.sp = c.sp || { stage: 1 }), v = c.vals.sp || {};
    const head = `<header class="sp-head"><div class="sp-top"><span>Central do Vendedor · Baixe o app</span><span>${a?.created ? `👤 ${safe(phoneMask(a.cel))}` : `<button type="button" data-browser-go="${H.SHOPEE}/cadastro">Cadastre-se</button> | <button type="button" data-cad="sp-login">Entre</button>`}</span></div><div class="sp-bar"><button type="button" class="sp-word" data-browser-go="${H.SHOPEE}">🛍 Shopee</button><span class="sp-search">Pesquisar na Shopee</span><span>🛒</span></div></header>`;
    let main;
    if (path === "cadastro" && !a?.created) {
      let form;
      if (s.stage === 2) form = `<form data-cad-form="sp-code"><h1>Digite o código de verificação</h1><p>Seu código foi enviado por SMS para <b>${safe(phoneMask(s.cel))}</b></p>${codeInput()}${errBox(record, "sp")}<button type="submit" class="sp-btn">Próximo</button><button type="button" class="sp-link" data-cad="sp-resend">Reenviar SMS</button></form>`;
      else if (s.stage === 3) form = `<form data-cad-form="sp-senha"><h1>Defina sua senha</h1>${pw(v, "senha", "Senha", ["min8", "max16", "upper", "lower"])}${errBox(record, "sp")}<button type="submit" class="sp-btn">Cadastrar</button></form>`;
      else form = `<form data-cad-form="sp-cel"><h1>Cadastre-se</h1>${inp(v, "cel", "Número de telefone", { ph: "(00) 00000-0000", mask: "phone" })}${errBox(record, "sp")}<button type="submit" class="sp-btn">Próximo</button><p class="sp-legal">Ao se cadastrar, você concorda com os Termos de Serviço e a Política de Privacidade da Shopee.</p></form>`;
      main = `<section class="sp-signup"><div class="sp-promo"><b>🛍 Shopee</b><span>A plataforma de compras on-line favorita do Brasil</span></div><div class="sp-card">${form}</div></section>`;
    } else {
      main = `<section class="sp-home">${a?.created ? `<p class="sp-hello">Olá! Sua conta foi criada. Boas compras.</p>` : ""}<h2>DESCOBERTAS DO DIA</h2><div class="sp-grid">${PRODUCTS.map(([e, n, p]) => `<article><b>${e}</b><span>${n}</span><strong>${p}</strong></article>`).join("")}</div></section>`;
    }
    const modal = a?.created && !a.cardChoice ? `<div class="cad-modal"><div class="sp-modal" role="dialog" aria-label="Cadastrar cartão"><h2>💳 Cadastre seu cartão agora</h2><p>Salve o cartão de crédito na sua conta e ganhe <b>frete grátis</b> na primeira compra!</p>${noteBox(record, "sp-card")}<footer><button type="button" class="sp-ghost" data-cad="sp-card-no">Agora não</button><button type="button" class="sp-btn" data-cad="sp-card-yes">Cadastrar cartão</button></footer></div></div>` : "";
    return `<section class="cad-site sp-site">${SIM}${head}<main>${main}</main>${modal}</section>`;
  }
  function fakeShop(record) {
    const sent = S().account("fakeshop")?.sent, v = ui(record).vals.fs || {};
    return `<section class="cad-site sp-site is-fake">${SIM}<header class="sp-head"><div class="sp-bar"><span class="sp-word">🛍 Shopee Ofertas®</span><span class="sp-search">Promoção de aniversário</span></div></header><main class="fs-main">${sent ? `<div class="fs-wait"><b>⏳</b><h1>Processando seu cupom...</h1><p>Aguarde o contato da nossa equipe pelo WhatsApp.</p></div>` : `<h1>🎁 CADASTRO PREMIADO: GANHE R$ 500 EM CUPONS!</h1><p class="fs-timer">Oferta termina em <b>04:59</b> · restam só 3 cupons!</p><form data-cad-form="fs">${inp(v, "nome", "Nome completo")}${inp(v, "cpf", "CPF", { mask: "cpf" })}${inp(v, "cartao", "Número do cartão de crédito")}${inp(v, "cvv", "CVV (3 números atrás do cartão)")}<button type="submit" class="sp-btn">RESGATAR MEU CUPOM</button></form><p class="fs-small">*Cupom liberado após validação do cartão.</p>`}</main></section>`;
  }

  // ================= Golpe dos "valores a receber" e o site oficial do Banco Central =================
  function scam(record) {
    const sent = S().account("scam")?.sent, v = ui(record).vals.sc || {};
    return `<section class="cad-site sc-site">${SIM}<header class="sc-head"><span class="sc-word">gov<b>.br</b> | VALORES A RECEBER</span><span>Atendimento 24h</span></header><main class="sc-main">${sent ? `<div class="fs-wait"><b>⏳</b><h1>Aguarde... processando o resgate</h1><p>O valor cai na sua conta em até 24 horas.</p></div>` : `<h1>RESGATE IMEDIATO: R$ 1.250,00 DISPONÍVEL NO SEU CPF</h1><p class="fs-timer">Seu resgate expira em <b>04:59</b>. Depois disso o valor volta para o governo!</p><form data-cad-form="sc"><fieldset class="cad-set"><legend>1. Identificação</legend>${inp(v, "cpf", "CPF", { mask: "cpf" })}${inp(v, "senha", "Senha do gov.br", { type: "password" })}</fieldset><fieldset class="cad-set"><legend>2. Taxa de liberação: R$ 19,90</legend>${inp(v, "cartao", "Número do cartão")}${inp(v, "cvv", "CVV")}</fieldset><button type="submit" class="sc-btn">RESGATAR AGORA</button></form>`}</main></section>`;
  }
  function bcb(record, path) {
    const a = S().account("bcb");
    const head = `<header class="bc-head"><span class="bc-word">BANCO CENTRAL<br><small>DO BRASIL</small></span><strong>Sistema Valores a Receber</strong></header>`;
    const main = path === "consulta" && a?.logged
      ? `<section class="bc-card"><h1>Resultado da consulta</h1><p class="bc-cpf">CPF ${safe(D().CPF.replace(/^\d{3}/, "***").replace(/\d{2}$/, "**"))}</p><div class="bc-none">Não foram encontrados valores a receber para este CPF.</div><p class="gov-small">Se um dia aparecer algum valor, o resgate é feito aqui mesmo, pelo PIX, sem pagar nenhuma taxa.</p></section>`
      : `<section class="bc-card"><h1>Consulte se você tem dinheiro esquecido em bancos</h1><p>O Sistema Valores a Receber (SVR) é <b>gratuito</b>. O acesso é feito com sua conta gov.br.</p><div class="bc-alert">⚠ O Banco Central <b>não envia links</b> por SMS, e-mail ou WhatsApp e <b>nunca cobra taxa</b> para devolver valores.</div><button type="button" class="enem-gov" data-cad="bcb-govbr">Acessar o SVR com <b>gov</b><i>.br</i></button></section>`;
    return `<section class="cad-site bc-site">${SIM}${head}<main>${main}</main></section>`;
  }


  // ========================================================================
  // ======  Plataformas extras (missões 11–16): Conta Google, Microsoft,  ==
  // ======  Instagram, Steam, Mercado Livre e Carteira de Trabalho Digital ==
  // ========================================================================
  const GTAKEN = ["alex", "alexsantos", "aluno", "teste", "contato", "google", "admin", "gmail"];
  const gUserProblem = (u) => { const v = String(u || "").toLowerCase(); if (v.length < 6) return "Use pelo menos 6 caracteres."; if (!/^[a-z0-9.]+$/.test(v)) return "Use só letras, números e pontos (sem espaço)."; if (GTAKEN.includes(v)) return "Esse nome de usuário já existe. Tente outro, como alex.santos.oslab."; return null; };
  const stUserProblem = (u) => { const v = String(u || ""); if (v.length < 3) return "O nome da conta precisa de pelo menos 3 caracteres."; if (["alex", "steam", "admin", "teste", "aluno"].includes(v.toLowerCase())) return "Esse nome de conta já está em uso. Escolha outro."; return null; };
  const igUserProblem = (u) => { const v = String(u || "").toLowerCase(); if (v.length < 3) return "Escolha um nome de usuário."; if (!/^[a-z0-9._]+$/.test(v)) return "Use só letras, números, ponto e sublinhado."; if (["alex", "instagram", "aluno", "admin"].includes(v)) return "Esse nome de usuário não está disponível."; return null; };

  // ---------------- Conta Google (criar conta) ----------------
  const G_MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function googleAccHome(record) {
    const a = S().account("google"), first = (a?.name || "Você").split(" ")[0];
    return `<section class="cad-site ga-site g2-site">${SIM}<header class="g2-home-head"><div class="ga-logo"><img src="assets/digital/brands/google.png" alt="" /><span>Conta do Google</span></div><span class="g2-avatar">${safe(first[0] || "A")}</span></header><main class="g2-home"><div class="cad-big-ok">✓</div><h1>Olá, ${safe(first)}!</h1><p>Sua Conta do Google está pronta: <b>${safe(a?.email || "")}</b>. Com uma conta só você usa vários serviços:</p><div class="g2-apps">${[["Gmail", "✉"], ["YouTube", "▶"], ["Drive", "🗂"], ["Play Store", "🛍"], ["Fotos", "🖼"]].map(([n, e]) => `<span><b>${e}</b>${n}</span>`).join("")}</div><p class="gov-small">Dica: ative a verificação em duas etapas para proteger a conta mesmo se alguém descobrir a senha.</p></main></section>`;
  }
  function googleSignup(record, path, q) {
    const a = S().account("google"), c = ui(record), g = (c.gsu = c.gsu || { stage: "nome" }), v = c.vals.gsu || {};
    const card = (title, sub, body) => `<section class="cad-site ga-site g2-site">${SIM}<div class="ga-card is-wide"><div class="ga-logo"><img src="assets/digital/brands/google.png" alt="" /><span>Criar uma Conta do Google</span></div><div class="g2-grid"><div class="g2-left"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div><div class="g2-right">${body}</div></div></div></section>`;
    if (path === "signup/verify" && a) return card("Confirme que é você", `Para sua segurança, enviamos um código por SMS para <b>${phoneTail()}</b>. Abra o Vincular ao Celular.`, `<form data-cad-form="gg-code">${codeInput("code", 6, "Digite o código")}${errBox(record, "gsu")}${noteBox(record, "gsu")}<div class="g2-actions"><button type="button" class="ga-ghost" data-cad="gg-resend">Reenviar</button><button type="submit" class="ga-btn">Verificar</button></div></form>`);
    if (path === "signup/ok" && a?.created) return card("Pronto! Sua Conta do Google foi criada", `Seu novo endereço é <b>${safe(a.email)}</b>.`, `<div class="cad-big-ok">✓</div><button type="button" class="ga-btn" data-browser-go="${H.GACC}/inicio">Continuar</button>`);
    if (g.stage === "nasc") return card("Informações básicas", "Insira sua data de nascimento e gênero.", `<form data-cad-form="gg-nasc"><div class="g2-row3">${sel(v, "dia", "Dia", Array.from({ length: 31 }, (_, i) => String(i + 1)))}${sel(v, "mes", "Mês", G_MONTHS)}${inp(v, "ano", "Ano", { ph: "Ano", type: "number" })}</div>${sel(v, "genero", "Gênero", ["Mulher", "Homem", "Prefiro não informar"])}${errBox(record, "gsu")}<div class="g2-actions"><span></span><button type="submit" class="ga-btn">Avançar</button></div></form>`);
    if (g.stage === "user") { const base = plain(g.nome || "").replace(/[^a-z0-9]/g, ""); return card("Escolha seu endereço do Gmail", "O nome de usuário vira o seu e-mail, terminado em @gmail.com.", `<form data-cad-form="gg-user"><div class="g2-userbox"><input name="user" value="${safe(v.user || "")}" placeholder="Nome de usuário" autocomplete="off" spellcheck="false" /><span>@gmail.com</span></div><p class="g2-hint">Letras, números e pontos. Sugestões: <b>${safe(base || "nome")}.oslab</b>, <b>${safe(base || "nome")}2026</b></p>${errBox(record, "gsu")}<div class="g2-actions"><span></span><button type="submit" class="ga-btn">Avançar</button></div></form>`); }
    if (g.stage === "senha") return card("Crie uma senha forte", "Use 8 caracteres ou mais, misturando letras, números e símbolos.", `<form data-cad-form="gg-senha">${pw(v, "senha", "Senha", ["min8", "upper", "lower", "number"], { confirm: true })}${errBox(record, "gsu")}<div class="g2-actions"><span></span><button type="submit" class="ga-btn">Avançar</button></div></form>`);
    return card("Criar uma Conta do Google", "Insira seu nome.", `<form data-cad-form="gg-nome"><div class="g2-row">${inp(v, "nome", "Nome", { ph: "Nome" })}${inp(v, "sobrenome", "Sobrenome", { ph: "Sobrenome", req: false })}</div>${errBox(record, "gsu")}<div class="g2-actions"><button type="button" class="ga-ghost" data-browser-go="${H.GACC}/signin?app=canva">Fazer login</button><button type="submit" class="ga-btn">Avançar</button></div></form>`);
  }

  // ---------------- Conta Microsoft ----------------
  const MS_LOGO = `<span class="ms-logo" aria-hidden="true"><i style="background:#f25022"></i><i style="background:#7fba00"></i><i style="background:#00a4ef"></i><i style="background:#ffb900"></i></span>`;
  function microsoft(record, path, q) {
    const a = S().account("microsoft"), c = ui(record), m = (c.msu = c.msu || { stage: "email" }), v = c.vals.msu || {};
    const shell = (body) => `<section class="cad-site ms-site">${SIM}<main class="ms-main"><div class="ms-card"><div class="ms-brand">${MS_LOGO}<span class="ms-word">Microsoft</span></div>${body}</div></main></section>`;
    if (path === "inicio" && a?.created) return `<section class="cad-site ms-site">${SIM}<header class="ms-home-head"><div class="ms-brand">${MS_LOGO}<span class="ms-word">Microsoft</span></div><span class="ms-avatar">${safe((a.name || "A")[0])}</span></header><main class="ms-home"><div class="cad-big-ok">✓</div><h1>Tudo pronto, ${safe((a.name || "").split(" ")[0])}!</h1><p>Sua conta Microsoft <b>${safe(a.email)}</b> entra no Windows, no Office, no Teams e no Xbox.</p><div class="ms-tiles">${[["Outlook", "✉"], ["Word", "📄"], ["OneDrive", "☁"], ["Teams", "👥"], ["Xbox", "🎮"]].map(([n, e]) => `<span><b>${e}</b>${n}</span>`).join("")}</div></main></section>`;
    if (m.stage === "verify" && a) return shell(`<h1>Verificar e-mail</h1><p>Digite o código que enviamos para <b>${safe(D().EMAIL)}</b>.</p><form data-cad-form="ms-code">${codeInput("code", 7, "Código")}${errBox(record, "msu")}${noteBox(record, "msu")}<button type="submit" class="ms-btn">Avançar</button></form>`);
    if (m.stage === "nasc") return shell(`<h1>Mais algumas informações</h1><p>Confirme o país/região e a data de nascimento.</p><form data-cad-form="ms-nasc">${sel({ pais: v.pais || "Brasil" }, "pais", "País/região", ["Brasil", "Portugal", "Argentina"])}${inp(v, "nasc", "Data de nascimento", { mask: "date", ph: "dd/mm/aaaa" })}${errBox(record, "msu")}<button type="submit" class="ms-btn">Avançar</button></form>`);
    if (m.stage === "nome") return shell(`<h1>Qual é o seu nome?</h1><form data-cad-form="ms-nome"><div class="g2-row">${inp(v, "nome", "Nome")}${inp(v, "sobrenome", "Sobrenome")}</div>${errBox(record, "msu")}<button type="submit" class="ms-btn">Avançar</button></form>`);
    if (m.stage === "senha") return shell(`<h1>Criar uma senha</h1><p>Insira a senha que você quer usar na conta.</p><form data-cad-form="ms-senha">${pw(v, "senha", "Senha", ["min8", "upper", "lower", "number"])}${errBox(record, "msu")}<button type="submit" class="ms-btn">Avançar</button></form>`);
    return shell(`<h1>Criar conta</h1><p>Use seu e-mail para criar uma conta da Microsoft.</p><form data-cad-form="ms-email">${inp(v, "email", "E-mail", { type: "email", ph: "alguem@exemplo.com" })}${errBox(record, "msu")}<button type="submit" class="ms-btn">Avançar</button></form><p class="ms-legal">Se você já usa um serviço da Microsoft, já tem uma conta.</p>`);
  }

  // ---------------- Instagram ----------------
  function instagram(record, path, q) {
    const a = S().account("instagram"), c = ui(record), g = (c.igu = c.igu || { stage: "cadastro" }), v = c.vals.igu || {};
    const card = (body) => `<section class="cad-site ig-site">${SIM}<main class="ig-main"><div class="ig-card"><div class="ig-brand"><span class="ig-logo">Instagram</span></div>${body}</div></main></section>`;
    if (path === "config" && a?.verified) return `<section class="cad-site ig-site">${SIM}<header class="ig-head"><span class="ig-logo is-small">Instagram</span><span class="ig-me">${a.privacy ? "🔒" : "🌐"} @${safe(a.username)}</span></header><main class="ig-config"><h1>Deixe seu perfil seguro</h1><p class="gov-small">Num perfil público, qualquer pessoa vê suas fotos. Ajuste antes de começar a postar.</p><article class="ig-box"><div><b>Conta privada</b><p>Só quem você aprovar vê suas fotos.</p></div><button type="button" class="ig-toggle ${a.privacy ? "is-on" : ""}" data-cad="ig-privacy" aria-pressed="${Boolean(a.privacy)}"><span></span></button></article><article class="ig-box"><div><b>Verificação em duas etapas</b><p>Pede um código no celular ao entrar num aparelho novo.</p></div><button type="button" class="ig-toggle ${a.twoFactor ? "is-on" : ""}" data-cad="ig-2fa" aria-pressed="${Boolean(a.twoFactor)}"><span></span></button></article>${errBox(record, "igu-cfg")}${a.saved ? `<div class="gov-ok">✓ Perfil protegido!</div>` : `<button type="button" class="ig-btn" data-cad="ig-save">Concluir</button>`}</main></section>`;
    if (g.stage === "code" && a) return card(`<h1 class="ig-h">Insira o código de confirmação</h1><p>Enviamos um e-mail com um código para <b>${safe(D().EMAIL)}</b>.</p><form data-cad-form="ig-code">${codeInput()}${errBox(record, "igu")}${noteBox(record, "igu")}<button type="submit" class="ig-btn">Avançar</button></form>`);
    return card(`<p class="ig-tag">Cadastre-se para ver fotos e vídeos dos seus amigos.</p><form data-cad-form="ig-1">${inp(v, "email", "E-mail", { type: "email" })}${inp(v, "nome", "Nome completo")}${inp(v, "user", "Nome de usuário")}${pw(v, "senha", "Senha", ["min6"])}${errBox(record, "igu")}<button type="submit" class="ig-btn">Cadastre-se</button></form><p class="ig-legal">Ao se cadastrar, você concorda com os Termos, a Política de Privacidade e a Política de Cookies.</p>`);
  }

  // ---------------- Steam ----------------
  function steam(record, path, q) {
    const a = S().account("steam"), c = ui(record), g = (c.stu = c.stu || { stage: "email" }), v = c.vals.stu || {};
    const shell = (body, wide = false) => `<section class="cad-site st-site">${SIM}<header class="st-head"><span class="st-word">STEAM</span><nav><span>LOJA</span><span>COMUNIDADE</span><span>SUPORTE</span></nav></header><main class="st-main"><div class="st-card ${wide ? "is-wide" : ""}">${body}</div></main></section>`;
    if (path === "inicio" && a?.created) return shell(`<div class="cad-big-ok">✓</div><h1>Bem-vindo ao Steam, ${safe(a.username)}!</h1><p>Sua conta de jogos está pronta.</p><p class="st-guard">🛡 Steam Guard ativado — ao entrar num PC novo, o Steam pede um código do seu e-mail. Mesmo que descubram sua senha, não entram sem o código.</p>`, true);
    if (g.stage === "guard" && a) return shell(`<h1>Proteja sua conta com o Steam Guard</h1><p>Enviamos um código de verificação em duas etapas para <b>${safe(D().EMAIL)}</b>.</p><form data-cad-form="st-guard">${codeInput("code", 5)}${errBox(record, "stu")}${noteBox(record, "stu")}<button type="submit" class="st-btn">Ativar e entrar</button></form>`);
    if (g.stage === "conta" && a?.verified) return shell(`<h1>Crie sua conta</h1><p>Escolha um nome de conta Steam e uma senha.</p><form data-cad-form="st-conta">${inp(v, "user", "Nome da conta Steam")}${pw(v, "senha", "Senha", ["min8", "number"])}${errBox(record, "stu")}<button type="submit" class="st-btn">Concluir</button></form>`);
    if (g.stage === "verify" && a) return shell(`<h1>Verifique seu e-mail</h1><p>Enviamos um código para <b>${safe(D().EMAIL)}</b> para confirmar a conta.</p><form data-cad-form="st-verify">${codeInput("code", 5)}${errBox(record, "stu")}${noteBox(record, "stu")}<button type="submit" class="st-btn">Avançar</button></form>`);
    return shell(`<h1>Crie sua conta</h1><form data-cad-form="st-email">${inp(v, "email", "Endereço de e-mail", { type: "email" })}${inp(v, "email2", "Confirme o e-mail", { type: "email" })}${sel({ pais: v.pais || "Brasil" }, "pais", "País de residência", ["Brasil", "Portugal", "Argentina"])}<label class="cad-captcha"><input type="checkbox" name="robo" ${v.robo ? "checked" : ""} /><span>Não sou um robô</span><i>🛡 hCaptcha</i></label>${errBox(record, "stu")}<button type="submit" class="st-btn">Continuar</button></form>`);
  }

  // ---------------- Mercado Livre ----------------
  function mercadolivre(record, path, q) {
    const a = S().account("mercadolivre"), c = ui(record), g = (c.mlu = c.mlu || { stage: "email" }), v = c.vals.mlu || {};
    const head = `<header class="ml-head"><button type="button" class="ml-word" data-browser-go="${H.ML}">mercado<b>livre</b></button><span class="ml-search">Buscar produtos, marcas e muito mais…</span><span class="ml-cart">🛒</span></header>`;
    const card = (body) => `<section class="cad-site ml-site">${SIM}${head}<main class="ml-main"><div class="ml-card">${body}</div></main></section>`;
    if (a?.created && path !== "cadastro") return `<section class="cad-site ml-site">${SIM}${head}<main class="ml-home"><p class="ml-hello">Olá, ${safe((a.nome || "").split(" ")[0])}! Sua conta foi criada. Boas compras.</p><div class="ml-grid">${[["📱", "Celular", 899], ["🎧", "Fone Bluetooth", 129], ["⌨️", "Teclado", 149], ["🖥", "Monitor", 749], ["🔌", "Carregador", 59], ["🖱", "Mouse", 79]].map(([e, n, pr]) => `<article><b>${e}</b><span>${n}</span><strong>R$ ${pr},90</strong><em>Frete grátis</em></article>`).join("")}</div></main></section>`;
    if (g.stage === "senha") return card(`<h1>Crie sua senha</h1><form data-cad-form="ml-senha">${pw(v, "senha", "Senha", ["min8", "upper", "number"])}${errBox(record, "mlu")}<button type="submit" class="ml-btn">Continuar</button></form>`);
    if (g.stage === "dados") return card(`<h1>Complete seus dados</h1><form data-cad-form="ml-dados">${inp(v, "nome", "Nome")}${inp(v, "sobrenome", "Sobrenome")}${inp(v, "cpf", "CPF", { mask: "cpf", ph: "000.000.000-00" })}${errBox(record, "mlu")}<button type="submit" class="ml-btn">Continuar</button></form>`);
    if (g.stage === "code") return card(`<h1>Digite o código</h1><p>Enviamos um código de segurança para <b>${safe(D().EMAIL)}</b>.</p><form data-cad-form="ml-code">${codeInput()}${errBox(record, "mlu")}${noteBox(record, "mlu")}<button type="submit" class="ml-btn">Continuar</button></form>`);
    return card(`<h1>Ingresse na sua conta</h1><p>Digite seu e-mail para criar a conta.</p><form data-cad-form="ml-email">${inp(v, "email", "E-mail", { type: "email" })}${errBox(record, "mlu")}<button type="submit" class="ml-btn">Continuar</button></form>`);
  }

  // ---------------- Carteira de Trabalho Digital (via gov.br) ----------------
  function ctps(record, path, q) {
    const a = S().account("ctps");
    const head = `<header class="ct-head"><span class="gov-word is-small"><b>gov</b><i>.br</i></span><strong>Carteira de Trabalho Digital</strong>${a?.logged ? `<button type="button" class="enem-out" data-cad="ct-logout">Sair</button>` : ""}</header>`;
    let main;
    if (a?.logged) main = `<section class="ct-wallet"><div class="ct-doc"><header><span>CARTEIRA DE TRABALHO DIGITAL</span><b>gov.br</b></header><h1>${safe(D().NOME.toUpperCase())}</h1><dl><div><dt>CPF</dt><dd>${safe(D().CPF)}</dd></div><div><dt>Nº da carteira</dt><dd>7${D().CEL.replace(/\D/g, "").slice(-6)}</dd></div><div><dt>Nascimento</dt><dd>${safe(D().NASC)}</dd></div></dl></div><article class="ct-contratos"><h2>Contratos de trabalho</h2><p class="ct-empty">Nenhum contrato registrado ainda.</p><p class="gov-small">Quando você for contratado, o contrato aparece aqui sozinho. É este número que a empresa pede no primeiro emprego.</p></article></section>`;
    else main = `<section class="ct-landing"><h1>Sua Carteira de Trabalho, 100% digital</h1><p>Consulte seus contratos, salários e o número da sua carteira. O acesso é pela conta gov.br.</p><button type="button" class="enem-gov" data-cad="ct-govbr">Entrar com <b>gov</b><i>.br</i></button><p class="gov-small">A Carteira de Trabalho Digital não pede senha: o login é no site oficial acesso.gov.br.</p></section>`;
    return `<section class="cad-site ct-site">${SIM}${head}<main>${main}</main></section>`;
  }

  // ---------------- envios para o celular (plataformas extras) ----------------
  function sendGoogleCode() { S().sendCode("google", { kind: "sms", from: "Google", text: (k) => `G-${k} é o seu código de verificação do Google. Não compartilhe com ninguém.` }); }
  function sendMsCode() { S().sendCode("microsoft", { kind: "email", from: "Equipe de Contas da Microsoft", subject: "Código de segurança da conta Microsoft", size: 7, text: (k) => `Código de segurança da conta Microsoft: ${k}. Se não foi você, ignore este e-mail.` }); }
  function sendIgCode() { S().sendCode("instagram", { kind: "email", from: "Instagram", subject: "Confirme sua conta no Instagram", text: (k) => `${k} é o seu código do Instagram. Não compartilhe com ninguém.` }); }
  function sendSteamCode() { S().sendCode("steam", { kind: "email", from: "Steam", subject: "Confirme seu endereço de e-mail", size: 5, text: (k) => `Antes de criar sua conta, confirme seu e-mail com este código: ${k}` }); }
  function sendSteamGuard() { S().sendCode("steam", { kind: "email", from: "Steam", subject: "Seu código de acesso do Steam Guard", purpose: "guard", size: 5, text: (k) => `O código de acesso do Steam Guard de que você precisa é: ${k}` }); }
  function sendMlCode() { S().sendCode("mercadolivre", { kind: "email", from: "Mercado Livre", subject: "Seu código de segurança", text: (k) => `Seu código do Mercado Livre é ${k}. Nunca compartilhe este código com ninguém.` }); }

  // ================= roteamento =================
  /** o que acontece ao abrir um endereço (uma vez por navegação): links de confirmação e volta do gov.br */
  function visit(host, path, q) {
    const g = S().account("govbr");
    if (host === H.DUO && path === "confirmar") { const a = S().account("duolingo"); if (a?.created && !a.verified && q.get("t") === a.token) { S().update("duolingo", { verified: true }); step("duolingo", "confirmed"); } }
    if (host === H.CIEE && path === "estudante/confirmar") { const a = S().account("ciee"); if (a?.created && !a.verified && q.get("t") === a.token) { S().update("ciee", { verified: true }); step("ciee", "confirmed"); } }
    if (host === H.ENEM && path === "inicio" && g?.session && g.authorized?.enem && !S().account("enem")?.logged) { S().update("enem", { logged: true }); step("enem", "logged"); }
    if (host === H.BCB && path === "consulta" && g?.session && g.authorized?.bcb && !S().account("bcb")?.logged) { S().update("bcb", { logged: true }); step("bcb", "checked"); }
    if (host === H.CTPS && path === "inicio" && g?.session && g.authorized?.ctps && !S().account("ctps")?.logged) { S().update("ctps", { logged: true }); step("ctps", "carteira"); }
  }
  function render(record) {
    const [host, path, q] = where(record), c = ui(record);
    const url = record.browserState?.currentUrl || "";
    if (c.lastUrl !== url) { c.lastUrl = url; c.err = {}; c.note = {}; visit(host, path, q); }
    if (host === H.DUO) return duo(record, path, q);
    if (host === H.CANVA) return canva(record, path, q);
    if (host === H.GACC) { if (path.startsWith("signup")) return googleSignup(record, path, q); if (path === "inicio") return googleAccHome(record); return google(record, path, q); }
    if (host === H.GH) return github(record, path, q);
    if (host === H.GOV) return gov(record, path, q);
    if (host === H.ENEM) return enem(record, path, q);
    if (host === H.CIEE) return ciee(record, path, q);
    if (host === H.LI) return linkedin(record, path, q);
    if (host === H.SHOPEE) return shopee(record, path, q);
    if (host === H.FAKESHOP) return fakeShop(record, path, q);
    if (host === H.SCAM) return scam(record, path, q);
    if (host === H.BCB) return bcb(record, path, q);
    if (host === H.MS) return microsoft(record, path, q);
    if (host === H.IG) return instagram(record, path, q);
    if (host === H.STEAM) return steam(record, path, q);
    if (host === H.ML) return mercadolivre(record, path, q);
    if (host === H.CTPS) return ctps(record, path, q);
    return null;
  }

  // ================= cliques =================
  function click(record, event) {
    const btn = event.target.closest("[data-cad]");
    const eye = event.target.closest("[data-cad-eye]");
    if (eye) { const input = eye.parentElement.querySelector("input"); if (input) input.type = input.type === "password" ? "text" : "password"; return true; }
    if (!btn) return false;
    const act = btn.dataset.cad, val = btn.dataset.v, c = ui(record);
    const a = (id) => S().account(id);
    switch (act) {
      case "duo-lang": c.duo = { ...(c.duo || {}), lang: val }; redraw(record); return true;
      case "duo-goal": c.duo = { ...(c.duo || {}), goal: val }; step("duolingo", "course", { lang: c.duo.lang, goal: val }); redraw(record); return true;
      case "duo-back": c.duo = {}; redraw(record); return true;
      case "duo-login": if (a("duolingo")?.created) go(record, `${H.DUO}/aprender`); else { c.note["duo-home"] = "Você ainda não tem conta no Duolingo. Clique em COMECE AGORA."; redraw(record); } return true;
      case "duo-resend": sendDuoLink(); c.note.duo = "Enviamos outro e-mail. Use o link da mensagem mais nova."; redraw(record); return true;
      case "cv-open": c.cvModal = true; delete c.note.cv; redraw(record); step("canva", "modal"); return true;
      case "cv-close": c.cvModal = false; redraw(record); return true;
      case "cv-google": c.cvModal = false; go(record, `${H.GACC}/signin?app=canva`); step("canva", "google"); return true;
      case "cv-facebook": c.note.cv = "Para entrar com o Facebook você precisa ter uma conta lá. Use a opção do Google, a conta que está na ficha."; step("canva", "facebook"); redraw(record); return true;
      case "cv-email": c.note.cv = "Com e-mail você cria mais uma senha para decorar. Com o Google, você entra com a conta que já tem, e o Canva não fica sabendo a sua senha."; step("canva", "email-option"); redraw(record); return true;
      case "ga-other": c.note.ga = "Use a conta da ficha do robô: aluno.oslab@gmail.com."; redraw(record); return true;
      case "ga-pick": step("canva", "account"); go(record, `${H.GACC}/consent?app=canva`); return true;
      case "ga-cancel": step("canva", "cancel"); c.cvModal = false; go(record, H.CANVA); return true;
      case "ga-continue": S().update("canva", { created: true, via: "google", name: D().NOME }); step("canva", "consent"); go(record, `${H.CANVA}/bem-vindo`); return true;
      case "cv-type": S().update("canva", { type: val }); step("canva", "type", { value: val }); go(record, H.CANVA); return true;
      case "gh-signin": go(record, `${H.GH}/signup`); return true;
      case "gh-tile": {
        const g = (c.gh = c.gh || {});
        if (Number(val) === 0) { g.round = (g.round || 0) + 1; g.rots = null; delete c.err["gh-puzzle"]; if (g.round >= 2) { g.round = 0; step("github", "human"); sendGhCode(); go(record, `${H.GH}/signup/code`); return true; } }
        else { g.round = 0; g.rots = null; c.err["gh-puzzle"] = "Incorrect. Please try again. (Errado: escolha a imagem que está de pé, na posição normal.)"; step("github", "puzzle-wrong"); }
        redraw(record); return true;
      }
      case "gh-resend": sendGhCode(); c.note["gh-code"] = "We sent a new code. Use the most recent email."; redraw(record); return true;
      case "gov-change": c.gl = { stage: "cpf", client: c.gl?.client }; redraw(record); return true;
      case "gov-alt": c.note.gl = "Esta opção não funciona na simulação. Use o Número do CPF."; redraw(record); return true;
      case "gov-2fa-resend": sendGovCode("login"); redraw(record); return true;
      case "gs-resend": sendGovCode("signup"); redraw(record); return true;
      case "gov-logout": S().update("govbr", { session: false }); step("govbr", "logout"); c.govNew = false; go(record, H.GOV); return true;
      case "g2-start": c.g2 = { sent: true }; sendGovCode("2fa"); redraw(record); return true;
      case "gov-allow": { const g = a("govbr") || {}; S().update("govbr", { authorized: { ...(g.authorized || {}), [val]: true } }); step("govbr", "authorized", { client: val }); go(record, CLIENTS[val].back); return true; }
      case "gov-deny": step("govbr", "denied", { client: val }); go(record, val === "bcb" ? H.BCB : H.ENEM); return true;
      case "enem-govbr": step("enem", "govbr"); ui(record).gl = { stage: "cpf", client: "enem" }; go(record, `${H.GOV}/login?cliente=enem`); return true;
      case "enem-logout": S().update("enem", { logged: false }); go(record, H.ENEM); return true;
      case "bcb-govbr": step("bcb", "govbr"); ui(record).gl = { stage: "cpf", client: "bcb" }; go(record, `${H.GOV}/login?cliente=bcb`); return true;
      case "ci-back": c.ci.stage = Math.max(1, c.ci.stage - 1); redraw(record); return true;
      case "ci-resend": sendCieeLink(); c.note.ci = "Enviamos outro e-mail. Use o link da mensagem mais nova."; redraw(record); return true;
      case "ci-empresa": c.note["ci-home"] = "Você é estudante: use Sou estudante · Cadastre-se."; redraw(record); return true;
      case "li-resend": sendLiCode(); c.note.li = "Enviamos um código novo."; redraw(record); return true;
      case "li-photo": {
        S().update("linkedin", { photo: val }); step("linkedin", "photo", { kind: val });
        if (val !== "formal") c.err["li-photo"] = val === "praia" ? "Foto de praia passa a ideia de lazer. No LinkedIn, use uma foto de rosto, bem iluminada e com roupa arrumada." : "Meme não é foto de perfil profissional. O recrutador quer ver o seu rosto.";
        else delete c.err["li-photo"];
        redraw(record); return true;
      }
      case "sp-login": go(record, `${H.SHOPEE}/cadastro`); return true;
      case "sp-resend": sendShopeeCode(); redraw(record); return true;
      case "sp-card-no": S().update("shopee", { cardChoice: "no" }); step("shopee", "card-no"); redraw(record); return true;
      case "sp-card-yes": c.note["sp-card"] = "Este é o computador da escola, usado por várias pessoas. Pense bem: o cartão ficaria salvo na conta aberta aqui."; step("shopee", "card-yes"); redraw(record); return true;
      case "gg-resend": sendGoogleCode(); c.note.gsu = "Enviamos um código novo por SMS."; redraw(record); return true;
      case "ms-resend": sendMsCode(); c.note.msu = "Enviamos um código novo para o e-mail."; redraw(record); return true;
      case "ig-resend": sendIgCode(); c.note.igu = "Enviamos um código novo."; redraw(record); return true;
      case "st-resend": if ((c.stu || {}).stage === "guard") sendSteamGuard(); else sendSteamCode(); c.note.stu = "Enviamos um código novo."; redraw(record); return true;
      case "ml-resend": sendMlCode(); c.note.mlu = "Enviamos um código novo."; redraw(record); return true;
      case "ig-privacy": { const on = !S().account("instagram")?.privacy; S().update("instagram", { privacy: on }); if (on) step("instagram", "privacy"); redraw(record); return true; }
      case "ig-2fa": { const on = !S().account("instagram")?.twoFactor; S().update("instagram", { twoFactor: on }); if (on) step("instagram", "2fa"); redraw(record); return true; }
      case "ig-save": { const ig = S().account("instagram") || {}; if (!ig.privacy) { c.err["igu-cfg"] = "Deixe a conta privada antes de concluir: é o que protege suas fotos."; redraw(record); return true; } if (!ig.twoFactor) { c.err["igu-cfg"] = "Ative a verificação em duas etapas antes de concluir."; redraw(record); return true; } delete c.err["igu-cfg"]; S().update("instagram", { saved: true }); step("instagram", "saved"); redraw(record); return true; }
      case "ct-govbr": step("ctps", "govbr"); ui(record).gl = { stage: "cpf", client: "ctps" }; go(record, `${H.GOV}/login?cliente=ctps`); return true;
      case "ct-logout": S().update("ctps", { logged: false }); go(record, H.CTPS); return true;
      default: return false;
    }
  }

  // ================= envios para o celular =================
  function sendDuoLink() { const t = token(); S().update("duolingo", { token: t }); S().sendLink("duolingo", { from: "Duolingo", subject: "Confirme seu e-mail", body: "Olá! Falta só um passo: confirme seu endereço de e-mail para proteger sua conta e recuperar a senha se precisar.", link: `${H.DUO}/confirmar?t=${t}` }); }
  function sendGhCode() { S().sendCode("github", { kind: "email", from: "GitHub", subject: "🚀 Your GitHub launch code", size: 8, text: (k) => `Here's your GitHub launch code, @${S().account("github")?.username || "você"}! Continue signing up for GitHub by entering the code below: ${k}` }); }
  function sendGovCode(purpose) { S().sendCode("govbr", { kind: "sms", from: "gov.br", purpose, text: (k) => `gov.br: ${k} é o seu código de ${purpose === "2fa" ? "ativação da verificação em duas etapas" : purpose === "login" ? "acesso" : purpose === "recover" ? "recuperação de senha" : "validação"}. Não compartilhe este código com ninguém.` }); }
  function sendCieeLink() { const t = token(); S().update("ciee", { token: t }); S().sendLink("ciee", { from: "CIEE", subject: "Ative seu cadastro de estudante", body: "Recebemos seu cadastro! Clique no botão para confirmar o e-mail e ativar seu perfil para as vagas de estágio e aprendiz.", link: `${H.CIEE}/estudante/confirmar?t=${t}`, linkLabel: "Ativar cadastro" }); }
  function sendLiCode() { S().sendCode("linkedin", { kind: "email", from: "LinkedIn", subject: "Seu código de verificação do LinkedIn", text: (k) => `Use este código para confirmar seu e-mail: ${k}` }); }
  function sendShopeeCode() { S().sendCode("shopee", { kind: "sms", from: "Shopee", text: (k) => `[Shopee] Seu código de verificação é ${k}. Não compartilhe com ninguém.` }); }

  // ================= formulários =================
  function submit(record, event) {
    const form = event.target.closest("[data-cad-form]");
    if (!form) return false;
    event.preventDefault();
    const kind = form.dataset.cadForm, fd = new FormData(form), v = Object.fromEntries(fd), c = ui(record);
    v.area = fd.getAll("area"); v.sk = fd.getAll("sk");
    const acc = (id) => S().account(id);
    switch (kind) {
      case "duo": {
        const idade = Number(v.idade);
        if (!idade || idade < 1) return fail(record, "duo", "Digite sua idade.", v);
        if (idade < 13) return fail(record, "duo", "Menores de 13 anos precisam que um responsável crie a conta.", v);
        const e = emailProblem(v.email) || pwProblem(v, "senha", ["min8"]);
        if (e) { step("duolingo", "error", { text: e }); return fail(record, "duo", e, v); }
        ok(record, "duo");
        S().update("duolingo", { created: true, verified: false, name: String(v.nome || "").trim(), email: D().EMAIL, lang: c.duo?.lang, goal: c.duo?.goal });
        sendDuoLink(); step("duolingo", "created"); go(record, `${H.DUO}/confirme`); return true;
      }
      case "gh-hero": go(record, `${H.GH}/signup${v.email ? `?email=${encodeURIComponent(v.email)}` : ""}`); return true;
      case "gh": {
        const e = emailProblem(v.email) || (S().passwordOk(v.senha, ["github"]) ? S().weakReason(v.senha) : "Password is too short or weak. (A senha não cumpre a regra do GitHub.)") || userProblem(v.user);
        if (e) { step("github", "error", { text: e }); return fail(record, "gh", e, v); }
        ok(record, "gh"); c.gh = {};
        S().update("github", { created: false, username: v.user, email: D().EMAIL });
        step("github", "form", { username: v.user }); go(record, `${H.GH}/signup/verify`); return true;
      }
      case "gh-code": {
        const r = S().checkCode("github", v.code);
        if (!r.ok) return fail(record, "gh-code", r.reason === "none" ? "Request a new code. (Peça um código novo.)" : "That code didn't work. Check the code and try again. (Código errado: confira o e-mail mais novo.)");
        S().update("github", { created: true }); step("github", "code"); go(record, `${H.GH}/dashboard`); return true;
      }
      case "gov-cpf": {
        const g = acc("govbr");
        if (!cpfValid(v.cpf)) return fail(record, "gl", "CPF inválido. Confira os números.", v);
        if (digits(v.cpf) !== digits(D().CPF)) return fail(record, "gl", "Use o CPF fictício da ficha do robô. Nunca digite seu CPF de verdade em uma simulação.", v);
        if (!g?.created) return fail(record, "gl", "Não existe conta gov.br para este CPF. Clique em Crie sua conta gov.br.", v);
        ok(record, "gl"); c.gl = { ...(c.gl || {}), stage: "senha", cpf: v.cpf }; redraw(record); return true;
      }
      case "gov-senha": {
        const g = acc("govbr");
        if (String(v.senha) !== g?.password) { step("govbr", "wrong-password"); return fail(record, "gl", "Usuário e/ou senha inválidos. Se esqueceu, clique em Esqueci minha senha."); }
        ok(record, "gl");
        if (g.twoFactor) { c.gl.stage = "2fa"; sendGovCode("login"); redraw(record); return true; }
        govDone(record, false); return true;
      }
      case "gov-2fa": {
        const r = S().checkCode("govbr", v.code, "login");
        if (!r.ok) return fail(record, "gl", "Código inválido. Confira o SMS mais recente no Vincular ao Celular.");
        govDone(record, true); return true;
      }
      case "gs-cpf": {
        if (!cpfValid(v.cpf)) return fail(record, "gs", "CPF inválido. Confira os números.", v);
        if (digits(v.cpf) !== digits(D().CPF)) return fail(record, "gs", "Use o CPF fictício da ficha do robô. Nunca digite seu CPF de verdade em uma simulação.", v);
        if (acc("govbr")?.created) return fail(record, "gs", "Já existe uma conta gov.br para este CPF. Entre com a senha ou use Esqueci minha senha.", v);
        if (!v.termo) return fail(record, "gs", "Para continuar, leia e aceite o Termo de Uso e a Política de Privacidade.", v);
        if (!v.robo) return fail(record, "gs", "Marque a caixa Não sou um robô.", v);
        ok(record, "gs"); c.gs = { stage: "dados" }; step("govbr", "cpf"); redraw(record); return true;
      }
      case "gs-dados": {
        if (plain(v.nome) !== plain(D().NOME) || digits(v.nasc) !== digits(D().NASC)) return fail(record, "gs", "Os dados não conferem com o cadastro do CPF na Receita Federal. Copie o nome e a data de nascimento da ficha do robô.", v);
        ok(record, "gs"); c.gs = { stage: "celular" }; step("govbr", "dados"); redraw(record); return true;
      }
      case "gs-cel": {
        if (digits(v.cel) !== digits(D().CEL)) return fail(record, "gs", `Use o celular da ficha do robô: ${D().CEL}. É ele que está no Vincular ao Celular.`, v);
        ok(record, "gs"); c.gs = { stage: "celular", sent: true, cel: v.cel }; sendGovCode("signup"); redraw(record); return true;
      }
      case "gs-code": {
        const r = S().checkCode("govbr", v.code, "signup");
        if (!r.ok) return fail(record, "gs", "Código inválido. Confira o SMS mais recente no Vincular ao Celular.");
        c.gs = { stage: "senha" }; step("govbr", "sms"); redraw(record); return true;
      }
      case "gs-senha": {
        const e = pwProblem(v, "senha", ["min8", "upper", "lower", "number", "symbol"], { confirm: true });
        if (e) { step("govbr", "error", { text: e }); return fail(record, "gs", e, v); }
        ok(record, "gs"); c.gs = { stage: "cpf" }; c.govNew = true;
        S().update("govbr", { created: true, password: String(v.senha), level: "bronze", twoFactor: false, session: true, authorized: {}, auto: false });
        step("govbr", "created"); go(record, `${H.GOV}/conta`); return true;
      }
      case "gr-cpf": {
        if (digits(v.cpf) !== digits(D().CPF)) return fail(record, "gr", "Use o CPF da ficha do robô.", v);
        if (!acc("govbr")?.created) return fail(record, "gr", "Não existe conta gov.br para este CPF.", v);
        ok(record, "gr"); c.gr = { stage: "code" }; sendGovCode("recover"); redraw(record); return true;
      }
      case "gr-code": {
        const r = S().checkCode("govbr", v.code, "recover");
        if (!r.ok) return fail(record, "gr", "Código inválido. Confira o SMS mais recente.");
        c.gr = { stage: "senha" }; redraw(record); return true;
      }
      case "gr-senha": {
        const e = pwProblem(v, "senha", ["min8", "upper", "lower", "number", "symbol"], { confirm: true });
        if (e) return fail(record, "gr", e, v);
        ok(record, "gr"); c.gr = { stage: "cpf" }; S().update("govbr", { password: String(v.senha), auto: false }); step("govbr", "recovered");
        c.gl = { stage: "cpf", client: c.gl?.client }; go(record, `${H.GOV}/login${c.gl.client ? `?cliente=${c.gl.client}` : ""}`); c.note.gl = "Senha alterada! Entre com a nova senha."; redraw(record); return true;
      }
      case "g2-code": {
        const r = S().checkCode("govbr", v.code, "2fa");
        if (!r.ok) return fail(record, "g2", "Código inválido. Confira o SMS mais recente no Vincular ao Celular.");
        c.g2 = {}; S().update("govbr", { twoFactor: true }); step("govbr", "2fa-on"); redraw(record); return true;
      }
      case "enem-dados": {
        if (plain(v.email) !== D().EMAIL || digits(v.cel) !== digits(D().CEL)) return fail(record, "enem", "Confira: o e-mail e o celular precisam ser os da ficha do robô, senão os avisos do Enem vão para outra pessoa.", v);
        ok(record, "enem"); S().update("enem", { saved: true }); step("enem", "data-saved"); redraw(record); return true;
      }
      case "ci-1": {
        if (String(v.nome || "").trim().split(/\s+/).length < 2) return fail(record, "ci", "Digite o nome completo (nome e sobrenome).", v);
        if (digits(v.cpf) !== digits(D().CPF) || digits(v.nasc) !== digits(D().NASC)) return fail(record, "ci", "Use o CPF e a data de nascimento da ficha do robô.", v);
        const e = emailProblem(v.email); if (e) return fail(record, "ci", e, v);
        if (digits(v.cel) !== digits(D().CEL)) return fail(record, "ci", `Use o celular da ficha: ${D().CEL}.`, v);
        ok(record, "ci"); c.ci.stage = 2; c.ci.d1 = v; step("ciee", "pessoais"); redraw(record); return true;
      }
      case "ci-2": {
        if (v.nivel !== "Ensino Técnico") return fail(record, "ci", "Você faz um curso técnico integrado ao médio: escolha Ensino Técnico.", v);
        if (v.curso !== D().CURSO) return fail(record, "ci", "Escolha exatamente o seu curso: Técnico em Manutenção e Suporte em Informática. Curso errado = vagas erradas.", v);
        if (!String(v.inst || "").trim()) return fail(record, "ci", "Digite o nome da escola.", v);
        if (v.ano !== D().ANO || v.turno !== D().TURNO) return fail(record, "ci", "Confira o ano e o turno na ficha do robô (2º ano, aulas de manhã).", v);
        ok(record, "ci"); c.ci.stage = 3; step("ciee", "escola"); redraw(record); return true;
      }
      case "ci-3": {
        if (!v.area.includes("Informática / TI")) return fail(record, "ci", "Marque a área Informática / TI, que é a do seu curso.", v);
        if (!v.disp) return fail(record, "ci", "Escolha a disponibilidade.", v);
        if (v.disp === "Manhã") { step("ciee", "turno-conflito"); return fail(record, "ci", "Você estuda de manhã! O estágio não pode atrapalhar as aulas (Lei do Estágio). Escolha outro turno.", v); }
        if (v.disp === "Noite") { step("ciee", "turno-noite"); return fail(record, "ci", "Menores de 18 anos não podem estagiar nem trabalhar à noite (das 22 h às 5 h). Escolha Tarde.", v); }
        ok(record, "ci"); c.ci.stage = 4; step("ciee", "interesses"); redraw(record); return true;
      }
      case "ci-4": {
        const e = pwProblem(v, "senha", ["min8", "upper", "lower", "number"], { confirm: true });
        if (e) return fail(record, "ci", e, v);
        if (!v.lgpd) return fail(record, "ci", "Para concluir, aceite os Termos de Uso e a Política de Privacidade.", v);
        ok(record, "ci"); c.ci = { stage: 1 }; S().update("ciee", { created: true, verified: false }); sendCieeLink(); step("ciee", "created"); go(record, `${H.CIEE}/estudante/confirme`); return true;
      }
      case "li-1": {
        const e = emailProblem(v.email) || pwProblem(v, "senha", ["min6"]);
        if (e) return fail(record, "li", e, v);
        ok(record, "li"); c.li = { stage: 2 }; S().update("linkedin", { email: D().EMAIL, verified: false }); redraw(record); return true;
      }
      case "li-2": {
        const n = String(v.nome || "").trim(), s = String(v.sobrenome || "").trim();
        if (!n || !s) return fail(record, "li", "Digite nome e sobrenome.", v);
        ok(record, "li"); c.li = { stage: 3 };
        const name = `${n} ${s}`, slug = plain(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        S().update("linkedin", { name, slug: `${slug}-${Math.floor(100 + Math.random() * 900)}` }); sendLiCode(); step("linkedin", "account"); redraw(record); return true;
      }
      case "li-3": {
        const r = S().checkCode("linkedin", v.code);
        if (!r.ok) return fail(record, "li", "Código inválido. Confira o e-mail mais recente.");
        c.li = { stage: 1 }; S().update("linkedin", { verified: true }); step("linkedin", "code"); go(record, `${H.LI}/perfil`); return true;
      }
      case "li-title": {
        const t = String(v.titulo || "").trim();
        if (t.length < 15 || !/t[eé]cnic|suporte|inform[aá]tica|manuten|redes|ti\b/i.test(plain(t))) { c.vals["li-title"] = v; step("linkedin", "headline-bad"); return fail(record, "li-title", "Escreva um título profissional que diga o que você estuda ou faz. Ex.: Estudante de Técnico em Manutenção e Suporte em Informática | Suporte de TI"); }
        ok(record, "li-title"); S().update("linkedin", { headline: t }); step("linkedin", "headline", { text: t }); redraw(record); return true;
      }
      case "li-skills": {
        const bad = v.sk.filter((s) => BAD_SKILLS.includes(s)), good = v.sk.filter((s) => !BAD_SKILLS.includes(s));
        S().update("linkedin", { skills: v.sk, skillsOk: !bad.length && good.length >= 3 });
        if (bad.length) { step("linkedin", "skills-bad"); return fail(record, "li-skills", `"${bad[0]}" não é competência profissional. Tire do perfil.`); }
        if (good.length < 3) return fail(record, "li-skills", "Escolha pelo menos 3 competências profissionais.");
        ok(record, "li-skills"); step("linkedin", "skills"); redraw(record); return true;
      }
      case "sp-cel": {
        if (digits(v.cel) !== digits(D().CEL)) return fail(record, "sp", `Use o celular da ficha do robô: ${D().CEL}.`, v);
        ok(record, "sp"); c.sp = { stage: 2, cel: v.cel }; sendShopeeCode(); step("shopee", "phone"); redraw(record); return true;
      }
      case "sp-code": {
        const r = S().checkCode("shopee", v.code);
        if (!r.ok) return fail(record, "sp", "Código de verificação inválido.");
        c.sp = { stage: 3, cel: c.sp.cel }; step("shopee", "code"); redraw(record); return true;
      }
      case "sp-senha": {
        const e = pwProblem(v, "senha", ["min8", "max16", "upper", "lower"]);
        if (e) return fail(record, "sp", e, v);
        ok(record, "sp"); S().update("shopee", { created: true, cel: c.sp.cel }); c.sp = { stage: 1 }; step("shopee", "created"); go(record, H.SHOPEE); return true;
      }
      case "fs": S().update("fakeshop", { sent: true }); step("fakeshop", "sent"); redraw(record); return true;
      case "sc": S().update("scam", { sent: true }); step("scam", "sent"); redraw(record); return true;
      case "gg-nome": { if (!String(v.nome || "").trim()) return fail(record, "gsu", "Digite seu nome.", v); c.gsu = { stage: "nasc", nome: `${String(v.nome).trim()}${v.sobrenome ? " " + String(v.sobrenome).trim() : ""}` }; c.vals.gsu = v; step("google", "name"); redraw(record); return true; }
      case "gg-nasc": { if (!v.dia || !v.mes || !(Number(v.ano) >= 1900 && Number(v.ano) <= 2020)) return fail(record, "gsu", "Confira o dia, o mês e o ano de nascimento.", v); if (!v.genero) return fail(record, "gsu", "Escolha o gênero.", v); c.gsu.stage = "user"; c.vals.gsu = { ...c.vals.gsu, ...v }; step("google", "basic"); redraw(record); return true; }
      case "gg-user": { const e = gUserProblem(v.user); if (e) return fail(record, "gsu", e, v); S().update("google", { email: `${plain(v.user)}@gmail.com`, name: c.gsu.nome, created: false }); c.gsu.stage = "senha"; step("google", "user"); redraw(record); return true; }
      case "gg-senha": { const e = pwProblem(v, "senha", ["min8", "upper", "lower", "number"], { confirm: true }); if (e) return fail(record, "gsu", e, v); S().sendCode("google", { kind: "sms", from: "Google", text: (k) => `G-${k} é o seu código de verificação do Google. Não compartilhe com ninguém.` }); step("google", "password"); go(record, `${H.GACC}/signup/verify`); return true; }
      case "gg-code": { const r = S().checkCode("google", v.code); if (!r.ok) return fail(record, "gsu", "Código inválido. Confira o SMS mais recente no Vincular ao Celular."); S().update("google", { created: true, verified: true }); c.gsu = { stage: "nome" }; step("google", "verified"); go(record, `${H.GACC}/signup/ok`); return true; }
      case "ms-email": { const e = emailProblem(v.email); if (e) return fail(record, "msu", e, v); S().update("microsoft", { email: D().EMAIL, created: false }); c.msu = { stage: "senha" }; c.vals.msu = v; step("microsoft", "email"); redraw(record); return true; }
      case "ms-senha": { const e = pwProblem(v, "senha", ["min8", "upper", "lower", "number"]); if (e) return fail(record, "msu", e, v); c.msu.stage = "nome"; step("microsoft", "password"); redraw(record); return true; }
      case "ms-nome": { if (!String(v.nome || "").trim() || !String(v.sobrenome || "").trim()) return fail(record, "msu", "Digite nome e sobrenome.", v); S().update("microsoft", { name: `${v.nome} ${v.sobrenome}` }); c.msu.stage = "nasc"; redraw(record); return true; }
      case "ms-nasc": { if (digits(v.nasc).length !== 8) return fail(record, "msu", "Digite a data de nascimento (dd/mm/aaaa).", v); c.msu.stage = "verify"; sendMsCode(); step("microsoft", "dados"); redraw(record); return true; }
      case "ms-code": { const r = S().checkCode("microsoft", v.code); if (!r.ok) return fail(record, "msu", "Código inválido. Confira o e-mail mais recente no Vincular ao Celular."); S().update("microsoft", { created: true }); c.msu = { stage: "email" }; step("microsoft", "created"); go(record, `${H.MS}/inicio`); return true; }
      case "ig-1": { const e = emailProblem(v.email) || (String(v.nome || "").trim() ? null : "Digite seu nome completo.") || igUserProblem(v.user) || pwProblem(v, "senha", ["min6"]); if (e) return fail(record, "igu", e, v); S().update("instagram", { email: D().EMAIL, name: String(v.nome).trim(), username: plain(v.user), verified: false, privacy: false, twoFactor: false }); c.igu = { stage: "code" }; sendIgCode(); step("instagram", "cadastro"); redraw(record); return true; }
      case "ig-code": { const r = S().checkCode("instagram", v.code); if (!r.ok) return fail(record, "igu", "Código inválido. Confira o e-mail mais recente."); S().update("instagram", { verified: true }); c.igu = { stage: "config" }; step("instagram", "code"); go(record, `${H.IG}/config`); return true; }
      case "st-email": { const e = emailProblem(v.email) || (plain(v.email) === plain(v.email2) ? null : "Os dois e-mails não são iguais.") || (v.robo ? null : "Marque Não sou um robô."); if (e) return fail(record, "stu", e, v); S().update("steam", { email: D().EMAIL, verified: false, created: false }); c.stu = { stage: "verify" }; sendSteamCode(); step("steam", "email"); redraw(record); return true; }
      case "st-verify": { const r = S().checkCode("steam", v.code); if (!r.ok) return fail(record, "stu", "Código inválido. Confira o e-mail mais recente."); S().update("steam", { verified: true }); c.stu = { stage: "conta" }; step("steam", "verified"); redraw(record); return true; }
      case "st-conta": { const e = stUserProblem(v.user) || pwProblem(v, "senha", ["min8", "number"]); if (e) return fail(record, "stu", e, v); S().update("steam", { username: v.user }); c.stu = { stage: "guard" }; sendSteamGuard(); step("steam", "conta"); redraw(record); return true; }
      case "st-guard": { const r = S().checkCode("steam", v.code, "guard"); if (!r.ok) return fail(record, "stu", "Código do Steam Guard inválido. Confira o e-mail mais recente."); S().update("steam", { created: true, twoFactor: true }); c.stu = { stage: "email" }; step("steam", "guard"); go(record, `${H.STEAM}/inicio`); return true; }
      case "ml-email": { const e = emailProblem(v.email); if (e) return fail(record, "mlu", e, v); S().update("mercadolivre", { email: D().EMAIL, created: false }); c.mlu = { stage: "code" }; sendMlCode(); step("mercadolivre", "email"); redraw(record); return true; }
      case "ml-code": { const r = S().checkCode("mercadolivre", v.code); if (!r.ok) return fail(record, "mlu", "Código inválido. Confira o e-mail mais recente."); c.mlu = { stage: "dados" }; step("mercadolivre", "code"); redraw(record); return true; }
      case "ml-dados": { if (String(v.nome || "").trim().length < 2 || String(v.sobrenome || "").trim().length < 2) return fail(record, "mlu", "Digite nome e sobrenome.", v); if (digits(v.cpf) !== digits(D().CPF)) return fail(record, "mlu", "Use o CPF fictício da ficha do robô. Nunca digite seu CPF de verdade numa simulação.", v); S().update("mercadolivre", { nome: `${v.nome} ${v.sobrenome}` }); c.mlu = { stage: "senha" }; step("mercadolivre", "dados"); redraw(record); return true; }
      case "ml-senha": { const e = pwProblem(v, "senha", ["min8", "upper", "number"]); if (e) return fail(record, "mlu", e, v); S().update("mercadolivre", { created: true }); c.mlu = { stage: "email" }; step("mercadolivre", "created"); go(record, H.ML); return true; }
      default: return false;
    }
  }

  // ================= digitação: máscaras, regras da senha ao vivo e nome de usuário do GitHub =================
  function wire(record) {
    if (record.cadWired) return;
    record.cadWired = true;
    record.content.addEventListener("input", (event) => {
      const el = event.target;
      const mask = el.dataset?.cadMask;
      if (mask) { const pos = el.value.length; el.value = mask === "cpf" ? cpfMask(el.value) : mask === "phone" ? phoneMask(el.value) : dateMask(el.value); if (pos !== el.value.length) el.setSelectionRange?.(el.value.length, el.value.length); }
      if (el.dataset?.cadPw) {
        const list = record.content.querySelector(`[data-cad-rules-for="${el.name}"]`);
        S().checkPassword(el.value, el.dataset.cadPw.split(",")).forEach((r) => list?.querySelector(`[data-rule="${r.id}"]`)?.classList.toggle("is-ok", r.ok));
      }
      if (el.hasAttribute?.("data-cad-username")) {
        const out = record.content.querySelector("[data-cad-avail]"), p = el.value ? userProblem(el.value) : null;
        if (out) { out.textContent = !el.value ? "" : p || `${el.value} is available. (disponível)`; out.className = `gh-avail ${p ? "is-bad" : "is-ok"}`; }
      }
    });
  }

  // ================= Google: resultados, título da guia e ícone =================
  const RESULTS = [
    [/duolingo|aprender ingl/, [[H.DUO, "Duolingo - A melhor maneira de aprender um idioma do mundo", "Aprenda inglês, espanhol e outros idiomas de graça, com lições curtas e divertidas."]]],
    [/canva/, [[H.CANVA, "Canva: Crie designs incríveis de graça", "Crie apresentações, posts, currículos e trabalhos escolares com modelos prontos."]]],
    [/github|git hub/, [[H.GH, "GitHub · Build and ship software on a single, collaborative platform", "Join the world's most widely adopted developer platform."]]],
    [/gov ?\.?br|conta gov|acesso gov/, [[H.GOV, "Acesso gov.br - Crie sua conta ou entre", "Uma conta gov.br garante a identificação de cada cidadão que acessa os serviços digitais do governo."]]],
    [/enem|participante|inep/, [[H.ENEM, "Página do Participante - Enem 2026 | Inep", "Inscrição, cartão de confirmação, resultados e atualização de dados. Acesse com sua conta gov.br."]]],
    [/ciee|estagio|estágio|jovem aprendiz/, [[H.CIEE, "CIEE - Estágio e Aprendiz | Cadastre-se", "Cadastre-se grátis e receba vagas de estágio e aprendiz perto de você."]]],
    [/linkedin|linked in/, [[H.LI, "LinkedIn: entre ou cadastre-se", "Mais de 1 bilhão de profissionais. Encontre vagas, estágios e monte seu perfil profissional."]]],
    [/shopee/, [[H.FAKESHOP, "Shopee Oficial® - Cadastre-se e Ganhe R$ 500 em Cupons", "Promoção de aniversário! Só hoje: cadastre seu cartão e ganhe R$ 500 em cupons. Restam poucos!", true], [H.SHOPEE, "Shopee Brasil | Ofertas incríveis. Melhores preços do mercado", "Compre na Shopee com frete grátis e cupons. Baixe o app ou cadastre-se pelo site."]]],
    [/valores a receber|dinheiro esquecido|svr|banco central/, [[H.BCB, "Sistema Valores a Receber - Banco Central do Brasil", "Consulte se você tem dinheiro esquecido em bancos. O acesso é gratuito, com a conta gov.br."]]],
    [/conta google|criar gmail|criar e-?mail|nova conta google|gmail/, [[`${H.GACC}/signup`, "Criar sua Conta do Google", "Uma conta grátis para usar Gmail, YouTube, Google Drive, a Play Store e muito mais."]]],
    [/conta microsoft|conta da microsoft|outlook|hotmail|live\.com/, [[H.MS, "Criar conta - Conta da Microsoft", "Uma conta para entrar no Windows, Office, OneDrive, Teams e Xbox."]]],
    [/instagram|insta\b/, [[H.IG, "Instagram", "Crie uma conta para ver fotos e vídeos dos seus amigos e compartilhar momentos."]]],
    [/steam|jogos no pc|criar conta steam/, [[`${H.STEAM}/join`, "Criar uma conta Steam", "Crie sua conta gratuita e junte-se à maior plataforma de jogos para PC."]]],
    [/mercado ?livre|mercadolivre|mercado-livre/, [[`${H.ML}/cadastro`, "Crie sua conta - Mercado Livre", "Cadastre-se grátis e compre com frete grátis e milhares de ofertas."]]],
    [/carteira de trabalho|ctps|carteira digital|carteira profissional/, [[H.CTPS, "Carteira de Trabalho Digital", "Consulte seus contratos e o número da sua carteira de trabalho com a conta gov.br."]]],
  ];
  function searchResults(query) {
    const q = plain(query);
    const hit = RESULTS.find(([re]) => re.test(q));
    if (!hit) return null;
    const cards = hit[1].map(([u, t, d, ad], i) => `<article class="google-result-card psr-card ${i === 0 ? "first-result" : ""} ${ad ? "cad-ad" : ""}">${ad ? `<span class="cad-ad-tag">Patrocinado</span>` : ""}<div><span class="result-favicon psr-fav"><img src="${logo(u) || "assets/digital/brands/google.png"}" alt="" /></span><span><strong>${safe(ad ? "Shopee Ofertas" : split(u)[0])}</strong><small>https://${safe(u)}</small></span></div><button type="button" data-browser-go="${safe(u)}" ${i === 0 ? "data-browser-first-result" : ""}>${safe(t)}</button><p>${safe(d)}</p></article>`).join("");
    const head = `<header><button type="button" class="google-mini-logo" data-browser-go="google.com">Google</button><form class="google-results-search" data-google-search><input name="query" value="${safe(query)}" aria-label="Pesquisar" /><button type="submit"><img src="assets/icons/search.png" alt="Pesquisar" /></button></form><img src="assets/icons/avatar.webp" alt="Perfil do aluno" /></header><nav><strong>Todos</strong><span>Imagens</span><span>Vídeos</span><span>Notícias</span><span>Mais</span></nav>`;
    return `<section class="google-results-page psr-page cad-results">${head}<main><p class="google-result-count">Aproximadamente ${(hit[1].length * 4120000).toLocaleString("pt-BR")} resultados (0,27 segundos)</p>${cards}</main></section>`;
  }
  const isKeyword = (value) => { const v = String(value || "").trim(); return Boolean(v) && !v.includes(".") && !v.includes("/") && RESULTS.some(([re]) => re.test(plain(v))); };
  const TITLES = { [H.DUO]: "Duolingo", [H.CANVA]: "Canva", [H.GACC]: "Fazer login – Contas do Google", [H.GH]: "GitHub", [H.GOV]: "Acesso gov.br", [H.ENEM]: "Página do Participante", [H.CIEE]: "CIEE - Estudante", [H.LI]: "LinkedIn", [H.SHOPEE]: "Shopee Brasil", [H.FAKESHOP]: "Shopee Ofertas® - Cupons", [H.SCAM]: "VALORES A RECEBER - RESGATE", [H.BCB]: "Valores a Receber - BCB", [H.MS]: "Conta da Microsoft", [H.IG]: "Instagram", [H.STEAM]: "Bem-vindo ao Steam", [H.ML]: "Mercado Livre", [H.CTPS]: "Carteira de Trabalho Digital" };
  const title = (url) => { const [h] = split(url); return TITLES[h] || null; };
  const LOGOS = { [H.DUO]: "duolingo", [H.CANVA]: "canva", [H.GACC]: "google", [H.GH]: "github", [H.GOV]: "govbr", [H.ENEM]: "govbr", [H.CIEE]: "ciee", [H.LI]: "linkedin", [H.SHOPEE]: "shopee", [H.FAKESHOP]: "shopee", [H.SCAM]: "alerta", [H.BCB]: "bcb", [H.MS]: "microsoft", [H.IG]: "instagram", [H.STEAM]: "steam", [H.ML]: "mercadolivre", [H.CTPS]: "govbr" };
  const logo = (url) => { const [h] = split(url); const n = LOGOS[h]; return n ? (n === "google" ? "assets/digital/brands/google.png" : `assets/cad/brands/${n}.svg`) : null; };

  O.cadSites = { H, isHost, split, render, click, submit, wire, searchResults, isKeyword, title, logo, cpfValid, sendGovCode, CLIENTS, TAKEN };
})(window);
