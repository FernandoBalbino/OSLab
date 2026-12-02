(function createExtBrowser(global) {
  "use strict";
  // Mecânica das extensões no Chrome do OSLab: ícone de quebra-cabeça, ícones fixados, pop-ups de cada extensão,
  // caixas "Adicionar extensão?" / "Remover?", balão pós-instalação e os efeitos nas páginas (tema escuro,
  // tradução, bloqueio de anúncios, leitura em voz alta, captura de página, conta-gotas, PDF...).
  const O = global.OSLab = global.OSLab || {};
  const C = () => O.extCatalog, S = () => O.extState, X = () => O.extSites;
  const safe = (v) => O.ui.escapeHtml(String(v ?? ""));
  const ui = (n, cls = "") => `<i class="ext-ui ${cls}" aria-hidden="true" style="-webkit-mask-image:url(assets/ext/ui/${n}.svg);mask-image:url(assets/ext/ui/${n}.svg)"></i>`;
  const records = new Set();
  const st = (record) => (record.ext = record.ext || {});
  const rerender = (record) => { if (record.element?.isConnected) O.browserApp.render(record); };
  const emit = (type, detail = {}) => O.events.emit(type, detail, "extBrowser");
  const hostOf = (record) => record.browserHost || "";
  const pathOf = (record) => X().split(record.browserState?.currentUrl || "")[1].split("?")[0].replace(/\/$/, "");
  const internal = (host) => /^chrome(-extension)?:$/.test(host) || host === O.extStore.HOST;

  // ---------------- barra de ferramentas ----------------
  function badge(x, host) {
    if (x.id === "bitwarden") { const n = (S().data("bitwarden").items || []).filter((i) => i.url === host).length; return n ? `<b class="ext-badge">${n}</b>` : ""; }
    if (x.id === "colorzilla") { const c = S().data("colorzilla").last; return c ? `<b class="ext-swatch" style="background:${c}"></b>` : ""; }
    return "";
  }
  function toolbarButtons(record) {
    if (record.appId !== "google") return "";
    records.add(record);
    const s = st(record), host = hostOf(record);
    const pinned = S().list().filter((x) => x.enabled && x.pinned);
    return `${pinned.map((x) => `<button type="button" class="ext-tb ${s.popup === x.id ? "is-open" : ""} ${x.access === "none" || S().canRun(x.id, host) || x.access === "click" ? "" : "is-dim"}" data-ext-open="${x.id}" aria-label="${safe(x.ext.name)}" title="${safe(x.ext.name)}"><img src="${x.ext.icon}" alt="" />${badge(x, host)}</button>`).join("")}<button type="button" class="ext-puzzle ${s.puzzle ? "is-open" : ""}" data-ext-puzzle aria-label="Extensões" title="Extensões">${ui("extension")}</button>`;
  }
  function toolbarClick(record, event) {
    if (record.appId !== "google") return false;
    const s = st(record), t = event.target;
    if (t.closest("[data-ext-puzzle]")) { s.puzzle = !s.puzzle; s.popup = null; s.menu = null; s.bubble = null; rerender(record); if (s.puzzle) emit("ext:puzzle", { host: hostOf(record) }); return true; }
    const id = t.closest("[data-ext-open]")?.dataset.extOpen;
    if (id) { openPopup(record, id); return true; }
    if (s.puzzle || s.popup) { s.puzzle = false; s.popup = null; s.menu = null; }
    return false;
  }

  // ---------------- abrir a extensão (clicar no ícone) ----------------
  function openPopup(record, id) {
    const s = st(record), host = hostOf(record), x = S().entry(id);
    if (!x) return;
    s.puzzle = false; s.menu = null; s.bubble = null;
    if (x.access === "click" && !internal(host)) S().grant(id, host);
    if (id === "gofullpage") { s.popup = null; startCapture(record, "gofullpage"); return; }
    s.popup = s.popup === id ? null : id;
    rerender(record);
    if (s.popup) emit("ext:popup", { id, host });
    if (s.popup === "wappalyzer") emit("ext:wap-open", { host, techs: (TECH[host] || []).length });
  }

  // ---------------- menu de extensões (quebra-cabeça) ----------------
  function puzzleMenu(record) {
    const s = st(record), host = hostOf(record), list = S().list().filter((x) => x.enabled);
    if (internal(host)) return `<div class="xm" role="dialog" aria-label="Extensões"><header><b>Extensões</b><button type="button" class="xm-x" data-ext-close aria-label="Fechar">${ui("close")}</button></header><p class="xm-note is-top">${ui("lock")}As extensões não podem ler nem alterar esta página: ela é protegida pelo Chrome.</p>${list.length ? `<section>${list.map((x) => `<div class="xm-row ${s.menu === x.id ? "is-menu" : ""}"><button type="button" class="xm-main" data-ext-open="${x.id}"><img src="${x.ext.icon}" alt="" /><span>${safe(x.ext.name)}</span></button><button type="button" class="xm-pin ${x.pinned ? "is-on" : ""}" data-ext-pin="${x.id}" aria-label="${x.pinned ? "Desafixar" : "Fixar"} ${safe(x.ext.name)}" title="${x.pinned ? "Desafixar" : "Fixar"}">${ui(x.pinned ? "keep-fill" : "keep")}</button><button type="button" class="xm-more" data-ext-menu="${x.id}" aria-label="Mais ações de ${safe(x.ext.name)}" title="Mais ações">${ui("more_vert")}</button></div>${s.menu === x.id ? ctxMenu(record, x) : ""}`).join("")}</section>` : `<p class="xm-empty">Nenhuma extensão instalada.</p>`}<footer><button type="button" data-ext-go="chrome://extensions">${ui("settings")}Gerenciar extensões</button></footer></div>`;
    const sections = [
      ["Acesso total", "Estas extensões podem ver e alterar informações neste site.", list.filter((x) => x.access !== "none" && S().canRun(x.id, host))],
      ["Acesso solicitado", "Estas extensões só leem e alteram este site quando você clica nelas ou quando você permite.", list.filter((x) => x.access !== "none" && !S().canRun(x.id, host))],
      ["Nenhum acesso necessário", "Estas extensões não precisam ver e alterar informações neste site.", list.filter((x) => x.access === "none")],
    ].filter(([, , items]) => items.length);
    const row = (x) => `<div class="xm-row ${s.menu === x.id ? "is-menu" : ""}"><button type="button" class="xm-main" data-ext-open="${x.id}"><img src="${x.ext.icon}" alt="" /><span>${safe(x.ext.name)}</span></button><button type="button" class="xm-pin ${x.pinned ? "is-on" : ""}" data-ext-pin="${x.id}" aria-label="${x.pinned ? "Desafixar" : "Fixar"} ${safe(x.ext.name)}" title="${x.pinned ? "Desafixar" : "Fixar"}">${ui(x.pinned ? "keep-fill" : "keep")}</button><button type="button" class="xm-more" data-ext-menu="${x.id}" aria-label="Mais ações de ${safe(x.ext.name)}" title="Mais ações">${ui("more_vert")}</button></div>${s.menu === x.id ? ctxMenu(record, x) : ""}`;
    return `<div class="xm" role="dialog" aria-label="Extensões"><header><b>Extensões</b><button type="button" class="xm-x" data-ext-close aria-label="Fechar">${ui("close")}</button></header>${list.length ? sections.map(([t, d, items]) => `<section><h3>${t}</h3><p>${d}</p>${items.map(row).join("")}</section>`).join("") : `<p class="xm-empty">Nenhuma extensão instalada.<br><button type="button" class="xm-link" data-ext-go="${O.extStore.HOST}">Descubra extensões na Chrome Web Store</button></p>`}<footer><button type="button" data-ext-go="chrome://extensions">${ui("settings")}Gerenciar extensões</button></footer></div>`;
  }
  function ctxMenu(record, x) {
    const host = hostOf(record), site = internal(host) ? "este site" : host;
    const opt = (v, label) => `<button type="button" role="menuitemradio" aria-checked="${x.access === v && (v !== "site" || x.sites.includes(host))}" data-ext-access="${x.id}:${v}">${x.access === v && (v !== "site" || x.sites.includes(host)) ? ui("check", "xm-check") : '<i class="ext-ui xm-check is-empty" aria-hidden="true"></i>'}${safe(label)}</button>`;
    const access = x.access === "none" ? `<p class="xm-note">${ui("lock")}Esta extensão não precisa ler nem alterar os dados do site.</p>` : `<p class="xm-sub">Pode ler e alterar os dados do site</p>${opt("click", "Ao clicar na extensão")}${internal(host) ? "" : opt("site", `Em ${site}`)}${opt("all", "Em todos os sites")}`;
    return `<div class="xm-ctx" role="menu"><p class="xm-name">${safe(x.ext.name)}</p>${access}<hr /><button type="button" data-ext-pin="${x.id}">${ui(x.pinned ? "keep-fill" : "keep")}${x.pinned ? "Desafixar" : "Fixar"}</button><button type="button" data-ext-remove="${x.id}">${ui("delete")}Remover do Chrome…</button><button type="button" data-ext-go="chrome://extensions/?id=${x.id}">${ui("settings")}Gerenciar extensão</button></div>`;
  }

  // ---------------- instalar e remover ----------------
  function requestInstall(record, id) {
    const e = C().byId(id), s = st(record);
    if (!e) return;
    if (S().isInstalled(id)) return;
    if (!e.installable) { blocked(record, e); return; }
    s.dialog = { type: "add", id }; s.puzzle = false; s.popup = null;
    rerender(record); emit("ext:add-dialog", { id });
  }
  function blocked(record, e, themeName) {
    st(record).dialog = { type: "blocked", id: e?.id || null, theme: themeName || null };
    rerender(record); emit("ext:store-blocked", { id: e?.id || null, theme: themeName || null });
  }
  function requestRemove(record, id, via) { const s = st(record); s.dialog = { type: "remove", id, via }; s.puzzle = false; s.popup = null; s.menu = null; rerender(record); }
  function dialog(record) {
    const d = st(record).dialog;
    if (!d) return "";
    const e = d.id && C().byId(d.id);
    if (d.type === "add") return `<div class="xd-back"><section class="xd" role="dialog" aria-modal="true" aria-labelledby="xd-t"><header><img src="${e.icon}" alt="" /><h2 id="xd-t">Adicionar "${safe(e.name)}"?</h2></header>${e.perms.length ? `<p>Ela pode:</p><ul>${e.perms.map((p) => `<li>${safe(p)}</li>`).join("")}</ul>` : ""}<footer><button type="button" class="xd-btn" data-xd-cancel>Cancelar</button><button type="button" class="xd-btn is-primary" data-xd-add="${e.id}">Adicionar extensão</button></footer></section></div>`;
    if (d.type === "remove") return `<div class="xd-back"><section class="xd" role="dialog" aria-modal="true"><header><img src="${e.icon}" alt="" /><h2>Remover "${safe(e.name)}"?</h2></header>${e.fake || e.flag ? `<label class="xd-check"><input type="checkbox" data-xd-report /> Denunciar abuso</label>` : ""}<footer><button type="button" class="xd-btn" data-xd-cancel>Cancelar</button><button type="button" class="xd-btn is-primary" data-xd-remove="${e.id}">Remover</button></footer></section></div>`;
    if (d.type === "blocked") {
      const name = e ? e.name : d.theme;
      return `<div class="xd-back"><section class="xd is-warn" role="alertdialog" aria-modal="true"><header>${e ? `<img src="${e.icon}" alt="" />` : `<img src="assets/browser/chrome.svg" alt="" />`}<h2>Não é possível adicionar "${safe(name)}" no OSLab</h2></header><p>${e ? "Esta extensão está na loja para você conhecer: veja a nota, os usuários, as permissões e a privacidade. Mas ela não pode ser instalada neste laboratório." : "Os temas aparecem na loja para você conhecer, mas não podem ser instalados no OSLab. Para mudar as cores do Chrome, use Personalizar o Chrome na Nova guia."}</p>${e ? `<p class="xd-tip">${ui("lightbulb")}<span>Para praticar, instale as extensões da trilha <b>Extensões do Chrome</b>: Google Tradutor, Dark Reader, uBlock Origin Lite, Read Aloud, GoFullPage, LanguageTool, Bitwarden, Wappalyzer, ColorZilla e Adobe Acrobat.</span></p>` : ""}<footer><button type="button" class="xd-btn is-primary" data-xd-cancel>Entendi</button></footer></section></div>`;
    }
    return "";
  }
  function bubble(record) {
    const b = st(record).bubble;
    if (!b) return "";
    const e = C().byId(b);
    return `<div class="xb" role="status"><img src="${e.icon}" alt="" /><span><b>${safe(e.name)} foi adicionada ao Chrome</b><small>Para usar, clique no ícone de Extensões ${ui("extension", "is-inline")} e depois no nome dela. Use o alfinete para fixar o ícone na barra.</small></span><button type="button" class="xd-btn is-primary" data-xb-close>Entendi</button></div>`;
  }

  // ---------------- pop-ups das extensões ----------------
  const TECH = {
    "mercadinhodobairro.com.br": [["Frameworks web", [["Laravel", "laravel"]]], ["Linguagens de programação", [["PHP", "php"]]], ["Bancos de dados", [["MySQL", "mysql"]]], ["Frameworks de UI", [["Tailwind CSS", "tailwindcss"]]], ["Bibliotecas JavaScript", [["Livewire", "livewire"], ["Alpine.js", "alpinedotjs"]]], ["Servidores web", [["Nginx", "nginx"]]], ["Análise", [["Google Analytics", "googleanalytics"]]], ["Pagamentos", [["Mercado Pago", "mercadopago"]]]],
    "portal.aluno.oslab": [["Frameworks de UI", [["Bootstrap", "bootstrap"]]], ["Bibliotecas JavaScript", [["jQuery", "jquery"]]], ["Linguagens de programação", [["PHP", "php"]]], ["Servidores web", [["Nginx", "nginx"]]], ["Certificados SSL/TLS", [["Let's Encrypt", "letsencrypt"]]]],
    "techexplained.org": [["CMS", [["WordPress", "wordpress"]]], ["Linguagens de programação", [["PHP", "php"]]], ["Bancos de dados", [["MySQL", "mysql"]]], ["CDN", [["Cloudflare", "cloudflare"]]], ["Scripts de fonte", [["Google Fonts", "googlefonts"]]]],
    "noticiasdobairro.com.br": [["CMS", [["WordPress", "wordpress"]]], ["Bibliotecas JavaScript", [["jQuery", "jquery"]]], ["Análise", [["Google Analytics", "googleanalytics"]]], ["Scripts de fonte", [["Font Awesome", "fontawesome"]]]],
    "aulas.oslab.tv": [["Ferramentas de build", [["Vite", "vite"]]], ["CDN", [["Cloudflare", "cloudflare"]]]],
  };
  const DICT = { hello: "olá", computer: "computador", keyboard: "teclado", mouse: "mouse", memory: "memória", "power supply": "fonte de alimentação", motherboard: "placa-mãe", "hard drive": "disco rígido", network: "rede", cable: "cabo", screen: "tela", "how are you?": "como vai você?", "thank you": "obrigado", printer: "impressora", "good morning": "bom dia", update: "atualização", password: "senha", download: "baixar" };
  function strength(pw) {
    const v = String(pw || ""); let sc = 0;
    if (v.length >= 8) sc++; if (v.length >= 12) sc++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) sc++; if (/\d/.test(v)) sc++; if (/[^A-Za-z0-9]/.test(v)) sc++;
    if (v.length < 8) sc = Math.min(sc, 1);
    return sc <= 1 ? ["Fraca", 1] : sc === 2 ? ["Fraca", 2] : sc === 3 ? ["Boa", 3] : sc === 4 ? ["Forte", 4] : ["Forte", 5];
  }
  function genPass(len = 16) { const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*"; let out = ""; const r = global.crypto?.getRandomValues ? global.crypto.getRandomValues(new Uint32Array(len)) : Array.from({ length: len }, () => Math.floor(Math.random() * 1e9)); for (let i = 0; i < len; i++) out += a[r[i] % a.length]; return out; }
  const LEVELS = [["Sem filtragem", "Nenhuma filtragem neste site."], ["Básico", "Filtragem básica da rede a partir das listas de filtros selecionadas."], ["Ótimo", "Filtragem avançada da rede mais a filtragem estendida específica das listas selecionadas."], ["Completo", "Filtragem avançada da rede mais a filtragem estendida específica e genérica das listas selecionadas."]];
  function popupBody(record, id) {
    const host = hostOf(record), e = C().byId(id), s = st(record);
    const head = (extra = "") => `<header class="xp-head"><img src="${e.icon}" alt="" /><b>${safe(e.name.split(/[:–]| - /)[0].trim())}</b>${extra}</header>`;
    const blockedHere = internal(host) && !["bitwarden", "colorzilla", "acrobat", "readaloud", "translate"].includes(id);
    if (blockedHere && id !== "ubol") return `<div class="xp">${head()}<p class="xp-note">${ui("lock")}Esta extensão não funciona nesta página. As páginas do Chrome e da Chrome Web Store são protegidas pelo navegador.</p></div>`;
    if (id === "translate") {
      const out = s.trOut;
      return `<div class="xp xp-tr">${head(`<button type="button" class="xp-ic" title="Opções da extensão">${ui("more_vert")}</button>`)}<form class="tr-form" data-tr-form><textarea name="text" rows="2" placeholder="Digite ou cole um texto em inglês">${safe(s.trIn || "")}</textarea><button type="submit" class="xp-btn">Traduzir</button></form>${out ? `<div class="tr-out"><small>INGLÊS › PORTUGUÊS</small><p>${safe(out)}</p></div>` : ""}<button type="button" class="tr-page" data-tr-page>TRADUZIR ESTA PÁGINA</button><button type="button" class="xp-link">Opções da extensão</button></div>`;
    }
    if (id === "darkreader") {
      const d = S().data("darkreader"), siteOff = (d.off || []).includes(host);
      const slider = (k, label, min, max) => `<label class="dr-sl"><span>${label}</span><input type="range" min="${min}" max="${max}" step="5" value="${d[k]}" data-dr-k="${k}" aria-label="${label}" /><b data-dr-v="${k}">${k === "brightness" || k === "contrast" ? d[k] : d[k]}%</b></label>`;
      return `<div class="xp xp-dr"><header class="xp-head"><img src="${e.icon}" alt="" /><b>Dark Reader</b><span class="dr-onoff"><button type="button" class="${d.on ? "is-on" : ""}" data-dr-on="1">Ligado</button><button type="button" class="${d.on ? "" : "is-on"}" data-dr-on="0">Desligado</button></span></header><button type="button" class="dr-site ${siteOff || !d.on ? "is-off" : ""}" data-dr-site><b>${safe(host || "esta página")}</b><span>${!d.on ? "Extensão desligada" : siteOff ? "Desativado para este site · clique para ativar" : "Ativado para este site · clique para desativar"}</span></button><div class="dr-modes"><button type="button" class="${d.mode === "dark" ? "is-on" : ""}" data-dr-mode="dark">${ui("dark_mode")}Escuro</button><button type="button" class="${d.mode === "light" ? "is-on" : ""}" data-dr-mode="light">${ui("light_mode")}Claro</button></div>${slider("brightness", "Brilho", 50, 150)}${slider("contrast", "Contraste", 50, 150)}${slider("sepia", "Sépia", 0, 100)}${slider("grayscale", "Escala de cinza", 0, 100)}<footer class="dr-foot"><span>Configurações</span><span>Novidades</span><span>Ajudar o projeto</span></footer></div>`;
    }
    if (id === "ubol") {
      const lv = internal(host) ? null : S().data("ubol").levels?.[host] ?? S().data("ubol").def ?? 2;
      return `<div class="xp xp-ub"><header class="xp-head"><img src="${e.icon}" alt="" /><b>uBlock Origin Lite</b></header><p class="ub-host">${safe(host || "—")}</p>${lv == null ? `<p class="xp-note">Não é possível filtrar páginas do navegador.</p>` : `<div class="ub-slider" role="radiogroup" aria-label="Nível de filtragem">${LEVELS.map((l, i) => `<button type="button" role="radio" aria-checked="${i === lv}" class="${i <= lv ? "is-fill" : ""} ${i === lv ? "is-on" : ""}" data-ub-level="${i}" title="${l[0]}"><i></i></button>`).join("")}<span class="ub-track"><i style="width:${(lv / 3) * 100}%"></i></span></div><div class="ub-level"><b>${LEVELS[lv][0]}</b><p>${LEVELS[lv][1]}</p></div>`}<footer class="ub-foot"><button type="button" title="Painel">${ui("settings")}</button><button type="button" title="Relatar um problema neste site">${ui("report")}</button></footer></div>`;
    }
    if (id === "readaloud") {
      const r = record.extRead, d = S().data("readaloud"), sentences = readable(record);
      const cur = r ? sentences[r.index] || "" : sentences[0] || "Nenhum texto encontrado nesta página.";
      return `<div class="xp xp-ra"><header class="xp-head"><img src="${e.icon}" alt="" /><b>Read Aloud</b><button type="button" class="xp-ic" title="Opções">${ui("settings")}</button></header><div class="ra-ctl"><button type="button" data-ra-act="rew" aria-label="Voltar">${ui("fast_rewind")}</button><button type="button" class="ra-main" data-ra-act="play" aria-label="${r?.playing ? "Pausar" : "Ler em voz alta"}">${ui(r?.playing ? "pause" : "play_arrow")}</button><button type="button" data-ra-act="stop" aria-label="Parar">${ui("stop")}</button><button type="button" data-ra-act="fwd" aria-label="Avançar">${ui("fast_forward")}</button></div><p class="ra-now ${r?.playing ? "is-on" : ""}">${safe(cur)}</p><small class="ra-pos">${r ? `Trecho ${r.index + 1} de ${sentences.length}` : `${sentences.length} trechos para ler`}</small><label class="ra-row">Voz<select data-ra-voice>${["Google português do Brasil", "Microsoft Maria (Português)", "Microsoft Francisca (Português)"].map((v) => `<option ${v === d.voice ? "selected" : ""}>${v}</option>`).join("")}</select></label><label class="ra-row">Velocidade<input type="range" min="0.5" max="2" step="0.25" value="${d.rate}" data-ra-rate aria-label="Velocidade" /><b>${String(d.rate).replace(".", ",")}x</b></label></div>`;
    }
    if (id === "languagetool") {
      const on = S().canRun("languagetool", host), f = S().data("languagetool").fixed || {}, errs = X().LT_TEXT.filter(([, er], i) => er && !f[i]).length;
      return `<div class="xp xp-lt"><header class="xp-head"><img src="${e.icon}" alt="" /><b>LanguageTool</b></header><div class="lt-pop-state ${on ? "is-on" : ""}">${ui(on ? "check_circle" : "block")}<span><b>${on ? "Verificação ativada neste site" : "Sem acesso a este site"}</b><small>${safe(host)}</small></span></div>${host === X().H.PORTAL && pathOf(record) === "mensagem" ? `<p class="lt-pop-count"><b>${errs}</b> ${errs === 1 ? "problema encontrado" : "problemas encontrados"} no texto</p>` : `<p class="xp-note">Escreva em qualquer campo de texto: os erros aparecem sublinhados.</p>`}<p class="xp-note">Idioma: <b>Português (Brasil)</b></p></div>`;
    }
    if (id === "bitwarden") return bitwarden(record, e, host);
    if (id === "wappalyzer") {
      const t = TECH[host] || [];
      return `<div class="xp xp-wap"><header class="wap-head"><img src="${e.icon}" alt="" /><b>Wappalyzer</b></header><nav class="wap-tabs"><button type="button" class="is-on">TECNOLOGIAS</button><button type="button">MAIS INFORMAÇÕES</button></nav>${internal(host) ? `<p class="xp-note">Não é possível analisar páginas do navegador.</p>` : t.length ? `<div class="wap-list">${t.map(([cat, items]) => `<section><h4>${safe(cat)}</h4>${items.map(([n, ic]) => `<span class="wap-item"><img src="assets/ext/tech/${ic}.svg" alt="" />${safe(n)}</span>`).join("")}</section>`).join("")}</div>` : `<p class="xp-note">Nenhuma tecnologia detectada nesta página.</p>`}</div>`;
    }
    if (id === "colorzilla") {
      const c = S().data("colorzilla");
      return `<div class="xp xp-cz"><div class="cz-top"><span class="cz-sw" style="background:${c.last || "#ffffff"}"></span><span><b>${safe(c.last || "#FFFFFF")}</b><small>${c.last ? hexToRgb(c.last) : "rgb(255, 255, 255)"}</small></span><img src="${e.icon}" alt="" /></div><div class="cz-menu"><button type="button" data-cz-pick>${ui("colorize")}Selecionar cor da página</button><button type="button" data-cz-soon>${ui("palette")}Seletor de cores</button><button type="button" data-cz-soon>${ui("format_color_fill")}Navegador de paletas de cores</button><button type="button" data-cz-soon>${ui("travel_explore")}Analisador de páginas web</button><button type="button" data-cz-soon>${ui("contrast")}Gerador de gradientes CSS</button><button type="button" data-cz-hist>${ui("history")}Histórico de cores${c.history?.length ? ` <span class="cz-hist">${c.history.slice(0, 6).map((h) => `<i style="background:${h}"></i>`).join("")}</span>` : ""}</button><button type="button" data-cz-soon>${ui("settings")}Opções</button></div></div>`;
    }
    if (id === "acrobat") return `<div class="xp xp-acr"><header class="acr-pop-head"><img src="${e.icon}" alt="" /><b>Adobe Acrobat</b></header><button type="button" class="acr-opt" data-acr-convert>${ui("picture_as_pdf")}<span><b>Converter página da web em PDF</b><small>Salve esta página como PDF em Downloads</small></span></button><button type="button" class="acr-opt" data-cz-soon>${ui("edit_note")}<span><b>Preencher e assinar</b><small>Preencha formulários em PDF</small></span></button><button type="button" class="acr-opt" data-cz-soon>${ui("open_in_new")}<span><b>Abrir no Acrobat</b><small>Veja PDFs direto no Chrome</small></span></button></div>`;
    if (id === "pdfconversor") return `<div class="xp xp-fake"><div class="fk-head"><img src="${e.icon}" alt="" /><b>PDF CONVERSOR GRÁTIS!!!</b></div><button type="button" class="fk-big" data-fake-use="pdfconversor">CONVERTER AGORA</button><p class="fk-ad">Seu PC está lento? Baixe o Otimizador GRÁTIS</p><small>Oferta patrocinada</small></div>`;
    if (id === "tradutorpro") return `<form class="xp xp-fake" data-fake-login><div class="fk-head"><img src="${e.icon}" alt="" /><b>Google Tradutor Pro</b></div><p>Entre com sua conta Google para liberar a versão PRO grátis:</p><input name="email" placeholder="E-mail do Google" autocomplete="off" /><input name="pass" type="password" placeholder="Senha do Google" autocomplete="off" /><button type="submit" class="fk-big">ATIVAR PRO</button></form>`;
    if (id === "volumemaster") return `<div class="xp">${head()}<label class="ra-row">Volume<input type="range" min="0" max="600" value="100" aria-label="Volume" /><b>100%</b></label><p class="xp-note">Volume acima de 100% pode distorcer o som e cansar os ouvidos.</p></div>`;
    return `<div class="xp">${head()}<p class="xp-note">${safe(e.short)}</p>${e.hijack ? `<p class="fk-ad">${ui("bolt")}Busca Turbo ativada! Suas pesquisas agora passam pela Busca Turbo.</p>` : ""}</div>`;
  }
  function bitwarden(record, e, host) {
    const d = S().data("bitwarden"), s = st(record);
    const head = `<header class="bw-head"><img src="${e.icon}" alt="" /><b>Bitwarden</b>${d.account ? `<span class="bw-acc">${safe(d.account.email)}</span>` : ""}</header>`;
    if (!d.account && s.bwView !== "create") return `<div class="xp xp-bw">${head}<div class="bw-welcome"><img src="${e.icon}" alt="" /><h3>Faça login ou crie uma nova conta para acessar o seu cofre seguro.</h3><button type="button" class="bw-btn" data-bw-view="create">Criar conta</button><button type="button" class="bw-btn is-outline" data-bw-view="create">Entrar</button></div></div>`;
    if (!d.account) {
      const pw = s.bwPw || "", [lab, lv] = strength(pw);
      return `<form class="xp xp-bw" data-bw-create autocomplete="off">${head}<h3 class="bw-title">Criar conta</h3><label>Endereço de e-mail<input name="email" value="aluno@oslab.edu" /></label><label>Nome<input name="name" value="Fernando" /></label><label>Senha mestra<input name="pass" type="password" value="${safe(pw)}" data-bw-pw /></label><div class="bw-meter"><i class="lv${pw ? lv : 0}"></i></div><small class="bw-hint">${pw ? `Força: <b>${lab}</b> · ` : ""}A senha mestra precisa ter pelo menos 12 caracteres. Misture letras maiúsculas, minúsculas, números e símbolos.</small><label>Digite a senha mestra novamente<input name="pass2" type="password" /></label><label>Dica da senha mestra (opcional)<input name="hint" /></label>${s.bwErr ? `<p class="bw-err">${safe(s.bwErr)}</p>` : ""}<button type="submit" class="bw-btn">Criar conta</button><button type="button" class="bw-btn is-text" data-bw-view="">Cancelar</button></form>`;
    }
    const tab = s.bwTab || "vault";
    const items = d.items || [], here = items.filter((i) => i.url === host);
    const nav = `<nav class="bw-nav">${[["vault", "lock", "Cofre"], ["gen", "autorenew", "Gerador"], ["send", "send", "Enviar"], ["cfg", "settings", "Configurações"]].map(([k, ic, n]) => `<button type="button" class="${tab === k ? "is-on" : ""}" data-bw-tab="${k}">${ui(ic)}<span>${n}</span></button>`).join("")}</nav>`;
    if (tab === "gen") { const g = s.bwGen || (s.bwGen = genPass(16)); return `<div class="xp xp-bw">${head}<h3 class="bw-title">Gerador</h3><div class="bw-gen"><code>${safe(g)}</code><button type="button" class="xp-ic" data-bw-copy title="Copiar">${ui("content_copy")}</button><button type="button" class="xp-ic" data-bw-regen title="Gerar de novo">${ui("autorenew")}</button></div><small class="bw-hint">Força: <b>${strength(g)[0]}</b> · 16 caracteres com A-Z, a-z, 0-9 e !@#$%&*</small>${nav}</div>`; }
    if (tab !== "vault") return `<div class="xp xp-bw">${head}<p class="xp-note">Disponível na versão completa do Bitwarden.</p>${nav}</div>`;
    return `<div class="xp xp-bw">${head}<section class="bw-sec"><h4>Sugestões de preenchimento automático</h4>${here.length ? here.map((i) => `<div class="bw-item"><span class="bw-fav">${ui("public")}</span><span><b>${safe(i.name)}</b><small>${safe(i.user)}</small></span><button type="button" class="bw-btn is-sm" data-bw-fill>Preencher</button></div>`).join("") : `<p class="xp-note">Nenhum login salvo para ${safe(host)}.</p>`}</section><section class="bw-sec"><h4>Todos os itens (${items.length})</h4>${items.map((i) => `<div class="bw-item"><span class="bw-fav">${ui("public")}</span><span><b>${safe(i.name)}</b><small>${safe(i.user)}</small></span></div>`).join("") || `<p class="xp-note">Seu cofre está vazio. Faça login num site e salve a senha.</p>`}</section>${nav}</div>`;
  }
  function hexToRgb(h) { const n = parseInt(String(h).slice(1), 16); return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`; }

  // ---------------- camada sobre a página ----------------
  function overlays(record) {
    if (record.appId !== "google") return "";
    records.add(record);
    const s = st(record), url = record.browserState?.currentUrl || "";
    // ao mudar de página, os menus e pop-ups das extensões fecham (como no Chrome)
    if (s.url !== url) { if (s.url != null) { s.puzzle = false; s.popup = null; s.menu = null; s.picking = false; s.bubble = null; record.cwsReport = null; record.cwsReportSent = false; record.cwsMore = false; record.cwsShot = 0; record.ltCard = null; record.csSafety = null; } s.url = url; }
    const tr = trBubble(record);
    const pop = s.popup && S().entry(s.popup) ? `<div class="xp-wrap">${popupBody(record, s.popup)}</div>` : "";
    const cap = s.capturing ? `<div class="gfp-progress"><span class="gfp-pac"><i></i></span><span>${s.capturing.kind === "acrobat" ? "Convertendo a página em PDF" : "Capturando a página"}… ${s.capturing.pct}%</span></div>` : "";
    const cz = s.picking ? `<div class="cz-bar"><span class="cz-sw" style="background:${s.hover || "#fff"}"></span><b>${safe(s.hover || "—")}</b><span>${s.hover ? hexToRgb(s.hover) : ""}</span><small>Clique para escolher a cor · Esc para cancelar</small></div>` : "";
    return `<div class="ext-layer">${tr}${s.puzzle ? puzzleMenu(record) : ""}${pop}${bubble(record)}${cap}${cz}</div>${dialog(record)}`;
  }
  function trBubble(record) {
    const host = hostOf(record);
    if (host !== X().H.TECH || !S().canRun("translate", host) || !S().data("translate").pages?.[host]) return "";
    const pt = S().data("translate").pages[host] === "pt";
    return `<div class="tr-bubble"><img src="${C().byId("translate").icon}" alt="" /><span class="tr-tabs"><button type="button" class="${pt ? "" : "is-on"}" data-tr-lang="en">inglês</button><button type="button" class="${pt ? "is-on" : ""}" data-tr-lang="pt">português</button></span><button type="button" class="xp-ic" data-tr-close aria-label="Fechar">${ui("close")}</button></div>`;
  }

  // ---------------- cliques dentro da página ----------------
  function click(record, event) {
    if (record.appId !== "google") return false;
    const s = st(record), t = event.target, host = hostOf(record);
    const go = t.closest("[data-ext-go]")?.dataset.extGo;
    if (go) { s.puzzle = false; s.popup = null; s.menu = null; record.browserMenuOpen = false; O.browserApp.navigate(record, go); return true; }
    if (t.closest("[data-ext-close]")) { s.puzzle = false; s.menu = null; rerender(record); return true; }
    const open = t.closest("[data-ext-open]")?.dataset.extOpen;
    if (open) { openPopup(record, open); return true; }
    const pin = t.closest("[data-ext-pin]")?.dataset.extPin;
    if (pin) { s.menu = null; S().setPinned(pin, !S().entry(pin)?.pinned); return true; }
    const menu = t.closest("[data-ext-menu]")?.dataset.extMenu;
    if (menu) { s.menu = s.menu === menu ? null : menu; rerender(record); return true; }
    const acc = t.closest("[data-ext-access]")?.dataset.extAccess;
    if (acc) { const [id, v] = acc.split(":"); s.menu = null; S().setAccess(id, v, v === "site" ? host : null); return true; }
    const rem = t.closest("[data-ext-remove]")?.dataset.extRemove;
    if (rem) { requestRemove(record, rem, "puzzle"); return true; }
    // caixas de diálogo
    if (t.closest("[data-xd-cancel]")) { const d = s.dialog; s.dialog = null; rerender(record); if (d?.type === "add") emit("ext:add-cancel", { id: d.id }); return true; }
    const add = t.closest("[data-xd-add]")?.dataset.xdAdd;
    if (add) { s.dialog = null; s.bubble = add; S().install(add, { source: "store" }); return true; }
    const rm2 = t.closest("[data-xd-remove]")?.dataset.xdRemove;
    if (rm2) { const report = Boolean(record.content.querySelector("[data-xd-report]")?.checked); const via = s.dialog?.via; s.dialog = null; if (report) S().report(rm2, "Denunciar abuso"); S().remove(rm2, { via, report }); stopReading(record); return true; }
    if (t.closest(".xd-back") && !t.closest(".xd")) return true;
    if (t.closest("[data-xb-close]")) { s.bubble = null; rerender(record); return true; }
    // pop-ups
    if (s.popup && t.closest(".xp-wrap")) return popupClick(record, event);
    if (s.picking && !t.closest(".ext-layer")) { event.preventDefault(); pickColor(record, event); return true; }
    if (t.closest("[data-tr-lang]")) { const lang = t.closest("[data-tr-lang]").dataset.trLang; translatePage(record, lang); return true; }
    if (t.closest("[data-tr-close]")) { const p = { ...S().data("translate").pages }; delete p[host]; S().update("translate", { pages: p }, "ext:translated", { host, lang: null }); return true; }
    // clicar na página fecha o menu e o pop-up, e o clique continua valendo para a página (como no Chrome)
    if ((s.puzzle || s.popup || s.bubble) && !t.closest(".ext-layer")) { s.puzzle = false; s.popup = null; s.menu = null; s.bubble = null; global.queueMicrotask(() => { if (record.content.querySelector(".ext-layer > :is(.xm, .xp-wrap, .xb)")) rerender(record); }); }
    return false;
  }
  function popupClick(record, event) {
    const s = st(record), t = event.target, host = hostOf(record), id = s.popup;
    if (t.closest("[data-tr-page]")) { if (host === X().H.TECH) translatePage(record, "pt"); else O.ui.notify("Google Tradutor", internal(host) ? "Esta página não pode ser traduzida." : "Esta página já está em português (o idioma do Chrome).", "info"); return true; }
    const on = t.closest("[data-dr-on]")?.dataset.drOn;
    if (on != null) { S().update("darkreader", { on: on === "1" }, "ext:dr-on", { on: on === "1" }); return true; }
    if (t.closest("[data-dr-site]")) { const d = S().data("darkreader"), off = new Set(d.off || []); const nowOff = !off.has(host); if (nowOff) off.add(host); else off.delete(host); S().update("darkreader", { off: [...off] }, "ext:dr-site", { host, off: nowOff }); return true; }
    const mode = t.closest("[data-dr-mode]")?.dataset.drMode;
    if (mode) { S().update("darkreader", { mode }, "ext:dr-mode", { mode }); return true; }
    const lv = t.closest("[data-ub-level]")?.dataset.ubLevel;
    if (lv != null) { const d = S().data("ubol"); S().update("ubol", { levels: { ...(d.levels || {}), [host]: Number(lv) } }, "ext:ubol-level", { host, level: Number(lv) }); if (host === X().H.AULAS) record.aulasPlaying = false; return true; }
    const ra = t.closest("[data-ra-act]")?.dataset.raAct;
    if (ra) { readAction(record, ra); return true; }
    const bwv = t.closest("[data-bw-view]"); if (bwv) { s.bwView = bwv.dataset.bwView; s.bwErr = null; rerender(record); return true; }
    const bwt = t.closest("[data-bw-tab]")?.dataset.bwTab; if (bwt) { s.bwTab = bwt; rerender(record); if (bwt === "gen") emit("ext:bw-generator", {}); return true; }
    if (t.closest("[data-bw-regen]")) { s.bwGen = genPass(16); rerender(record); emit("ext:bw-generator", { regen: true }); return true; }
    if (t.closest("[data-bw-copy]")) { try { global.navigator.clipboard?.writeText(s.bwGen)?.catch?.(() => {}); } catch (_) { /* sem área de transferência */ } O.ui.notify("Bitwarden", "Senha copiada.", "success"); return true; }
    if (t.closest("[data-bw-fill]")) {
      const item = (S().data("bitwarden").items || []).find((i) => i.url === host);
      if (item && host === X().H.PORTAL && pathOf(record) === "login") { record.paFill = { user: item.user, pass: item.pass }; record.bwAutofilled = true; s.popup = null; rerender(record); emit("ext:bw-autofill", { host }); }
      else O.ui.notify("Bitwarden", "Abra a página de login do site para preencher.", "info");
      return true;
    }
    if (t.closest("[data-cz-pick]")) { s.popup = null; s.picking = true; s.hover = null; rerender(record); emit("ext:cz-start", { host }); return true; }
    if (t.closest("[data-cz-hist]")) { O.ui.notify("ColorZilla", (S().data("colorzilla").history || []).join("  ") || "Nenhuma cor escolhida ainda.", "info"); return true; }
    if (t.closest("[data-cz-soon]")) { O.ui.notify(C().byId(id).name.split(":")[0], "Esta ferramenta não faz parte da prática do OSLab.", "info"); return true; }
    if (t.closest("[data-acr-convert]")) { s.popup = null; startCapture(record, "acrobat"); return true; }
    const fk = t.closest("[data-fake-use]")?.dataset.fakeUse; if (fk) { s.popup = null; emit("ext:fake-used", { id: fk }); O.browserApp.navigate(record, X().H.PDFX); return true; }
    return true;
  }
  function popupInput(record, event) {
    const s = st(record), t = event.target;
    const k = t.dataset.drK;
    if (k) { const v = Number(t.value); Object.assign(S().data("darkreader"), { [k]: v }); const b = record.content.querySelector(`[data-dr-v="${k}"]`); if (b) b.textContent = `${v}%`; applyDark(record); return true; }
    if (t.matches("[data-bw-pw]")) { s.bwPw = t.value; s.bwErr = null; record.content.querySelector(".bw-err")?.remove(); const [lab, lv] = strength(t.value); const m = record.content.querySelector(".bw-meter i"); if (m) m.className = `lv${t.value ? lv : 0}`; const h = record.content.querySelector(".bw-hint"); if (h) h.innerHTML = `${t.value ? `Força: <b>${lab}</b> · ` : ""}A senha mestra precisa ter pelo menos 12 caracteres. Misture letras maiúsculas, minúsculas, números e símbolos.`; return true; }
    if (t.matches("[data-tr-form] textarea")) { s.trIn = t.value; return true; }
    return false;
  }
  function popupChange(record, event) {
    const t = event.target;
    if (t.dataset.drK) { const k = t.dataset.drK; S().update("darkreader", { [k]: Number(t.value) }, "ext:dr-adjust", { key: k, value: Number(t.value) }); return true; }
    if (t.matches("[data-ra-rate]")) { const rate = Number(t.value); S().update("readaloud", { rate }, "ext:ra-rate", { rate }); if (record.extRead?.playing) speakCurrent(record); return true; }
    if (t.matches("[data-ra-voice]")) { S().update("readaloud", { voice: t.value }, "ext:ra-voice", { voice: t.value }); return true; }
    return false;
  }
  function popupSubmit(record, event) {
    const s = st(record), f = event.target;
    if (f.matches("[data-tr-form]")) { event.preventDefault(); const text = String(new FormData(f).get("text") || "").trim(); s.trIn = text; const k = text.toLowerCase(); s.trOut = DICT[k] || (text ? `Tradução de "${text}": abra translate.google.com para textos longos. (Nesta simulação, o tradutor conhece palavras de informática, como computer, keyboard e motherboard.)` : ""); rerender(record); emit("ext:tr-text", { text }); return true; }
    if (f.matches("[data-bw-create]")) {
      event.preventDefault();
      const fd = new FormData(f), pw = String(fd.get("pass") || ""), pw2 = String(fd.get("pass2") || "");
      s.bwPw = pw;
      if (pw.length < 12) { s.bwErr = "A senha mestra precisa ter pelo menos 12 caracteres."; rerender(record); emit("ext:bw-weak", { len: pw.length }); return true; }
      if (pw !== pw2) { s.bwErr = "As senhas mestras não são iguais."; rerender(record); return true; }
      const [lab, lv] = strength(pw);
      if (lv < 4) { s.bwErr = `Senha ${lab.toLowerCase()}. Use letras maiúsculas, minúsculas, números e símbolos.`; rerender(record); emit("ext:bw-weak", { len: pw.length }); return true; }
      s.bwErr = null; s.bwView = null; s.bwPw = "";
      S().update("bitwarden", { account: { email: String(fd.get("email") || "aluno@oslab.edu"), name: String(fd.get("name") || "") , hint: Boolean(fd.get("hint")) } }, "ext:bw-account", { strength: lab });
      return true;
    }
    if (f.matches("[data-fake-login]")) { event.preventDefault(); const fd = new FormData(f); const typed = Boolean(String(fd.get("email") || "").trim() || String(fd.get("pass") || "").trim()); s.popup = null; rerender(record); emit("ext:phish", { id: "tradutorpro", typed }); O.ui.notify("Cuidado!", "Uma extensão pediu a senha da sua conta Google. Isso é golpe (phishing): o Google nunca pede sua senha dentro de uma extensão.", "warning"); return true; }
    return false;
  }

  // ---------------- Google Tradutor ----------------
  function translatePage(record, lang) {
    const host = hostOf(record), s = st(record);
    s.popup = null;
    const bs = record.browserState, tab = bs?.tabs?.find((t) => t.id === bs.activeTab);
    S().data("translate").pages = { ...S().data("translate").pages, [host]: lang };
    if (tab) tab.title = O.browserState.label(tab.url);
    S().update("translate", {}, "ext:translated", { host, lang });
  }

  // ---------------- Dark Reader ----------------
  function applyDark(record) {
    const shell = record.content?.querySelector(".offline-browser");
    if (!shell) return;
    const host = hostOf(record), d = S().data("darkreader");
    const on = S().canRun("darkreader", host) && d.on && !(d.off || []).includes(host);
    shell.classList.toggle("ext-dr", on);
    shell.classList.toggle("is-invert", on && d.mode === "dark");
    if (on) shell.style.setProperty("--dr-f", `${d.mode === "dark" ? "invert(.92) hue-rotate(180deg) " : ""}brightness(${d.brightness / 100}) contrast(${d.contrast / 100}) sepia(${d.sepia / 100}) grayscale(${d.grayscale / 100})`);
    else shell.style.removeProperty("--dr-f");
  }

  // ---------------- Read Aloud ----------------
  function readable(record) {
    const site = record.content?.querySelector(".offline-browser > :not(.ext-layer):not(.xd-back)");
    if (!site) return [];
    const marked = [...site.querySelectorAll("[data-ra]")];
    if (marked.length) return marked.map((el) => el.textContent.trim());
    return [...site.querySelectorAll("h1, h2, p, li")].map((el) => el.textContent.trim()).filter((x) => x.length > 12).slice(0, 14);
  }
  const synth = () => global.speechSynthesis && global.SpeechSynthesisUtterance ? global.speechSynthesis : null;
  function speakCurrent(record) {
    const r = record.extRead; if (!r) return;
    const list = readable(record), text = list[r.index];
    global.clearTimeout(r.timer);
    const sp = synth();
    try { sp?.cancel(); } catch (_) { /* */ }
    if (!text) { stopReading(record, true); return; }
    highlight(record);
    const next = () => { if (record.extRead !== r || !r.playing) return; r.index++; if (r.index >= readable(record).length) { stopReading(record, true); return; } speakCurrent(record); if (st(record).popup === "readaloud") rerender(record); };
    const rate = S().data("readaloud").rate || 1;
    const voices = sp?.getVoices?.() || [];
    if (sp && voices.length) {
      const u = new global.SpeechSynthesisUtterance(text);
      u.lang = "pt-BR"; u.rate = rate; u.voice = voices.find((v) => /pt[-_]BR/i.test(v.lang)) || voices.find((v) => /^pt/i.test(v.lang)) || null;
      u.onend = next; u.onerror = () => { r.timer = global.setTimeout(next, Math.max(900, text.length * 55 / rate)); };
      try { sp.speak(u); } catch (_) { r.timer = global.setTimeout(next, Math.max(900, text.length * 55 / rate)); }
    } else r.timer = global.setTimeout(next, Math.max(900, text.length * 55 / rate));
  }
  function highlight(record) {
    record.content?.querySelectorAll(".ra-on").forEach((el) => el.classList.remove("ra-on"));
    const r = record.extRead; if (!r?.playing) return;
    const el = record.content?.querySelector(`[data-ra="${r.index}"]`);
    if (el) { el.classList.add("ra-on"); el.scrollIntoView?.({ block: "nearest", behavior: "smooth" }); }
  }
  function readAction(record, act) {
    const host = hostOf(record);
    if (!S().canRun("readaloud", host)) { O.ui.notify("Read Aloud", "Esta extensão não tem acesso a este site.", "info"); return; }
    let r = record.extRead;
    if (act === "play") {
      if (r?.playing) { r.playing = false; global.clearTimeout(r.timer); try { synth()?.cancel(); } catch (_) { /* */ } emit("ext:ra-pause", { host }); }
      else { if (!r) r = record.extRead = { index: 0, playing: true, host }; else r.playing = true; speakCurrent(record); emit("ext:ra-play", { host, path: pathOf(record), count: readable(record).length }); }
    }
    if (act === "stop") { stopReading(record); emit("ext:ra-stop", { host }); }
    if (r && act === "fwd") { r.index = Math.min(readable(record).length - 1, r.index + 1); if (r.playing) speakCurrent(record); }
    if (r && act === "rew") { r.index = Math.max(0, r.index - 1); if (r.playing) speakCurrent(record); }
    rerender(record);
  }
  function stopReading(record, finished) {
    const r = record.extRead; if (!r) return;
    global.clearTimeout(r.timer); try { synth()?.cancel(); } catch (_) { /* */ }
    record.extRead = null; highlight(record);
    if (finished) { emit("ext:ra-done", { host: r.host }); rerender(record); }
  }

  // ---------------- GoFullPage e Acrobat (captura da página) ----------------
  const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}_${p(d.getMinutes())}_${p(d.getSeconds())}`; };
  const CAPTURES = { "portal.aluno.oslab/horario": "assets/ext/captures/horario.webp", "portal.aluno.oslab/boletim": "assets/ext/captures/boletim.webp" };
  function startCapture(record, kind) {
    const s = st(record), host = hostOf(record);
    if (internal(host)) { O.ui.notify(kind === "acrobat" ? "Adobe Acrobat" : "GoFullPage", "Não é possível capturar páginas do Chrome e da Chrome Web Store.", "info"); rerender(record); return; }
    const site = record.content.querySelector(".offline-browser > :not(.ext-layer):not(.xd-back)");
    const clone = site?.cloneNode(true);
    clone?.querySelectorAll(".nb-pop, .bw-bar, .lt-card").forEach((n) => n.remove());
    const path = pathOf(record), key = `${host}${path ? "/" + path : ""}`;
    const pageTitle = O.browserState.label(record.browserState.currentUrl).replace(/[\\/:*?"<>|]/g, "-");
    record.extCapture = { html: clone ? clone.outerHTML : "", host, path, key, file: `screencapture-${key.replace(/[./]/g, "-")}-${stamp()}.png`, pdf: `${pageTitle}.pdf`, asset: CAPTURES[key] || "assets/ext/captures/pagina.webp", kind };
    s.capturing = { kind, pct: 0 }; rerender(record);
    const tick = () => {
      if (!record.element?.isConnected) return;
      s.capturing.pct = Math.min(100, s.capturing.pct + 25);
      if (s.capturing.pct < 100) { rerender(record); global.setTimeout(tick, 320); return; }
      s.capturing = null;
      if (kind === "gofullpage") {
        record.gfpSaved = null;
        const tab = O.browserState.open(record.browserState, "chrome-extension://gofullpage/capture");
        O.browserApp.navigate(record, tab.url);
        emit("ext:gfp-captured", { host, path, tabId: tab.id });
      } else {
        const R = O.fileSystem.roots;
        const item = O.fileSystem.create({ parentId: R.downloads, kind: "file", name: record.extCapture.pdf, mime: "application/pdf", content: `PDF gerado pelo Adobe Acrobat a partir de https://${key}`, sizeBytes: 182_000 + key.length * 900, sourceId: "ext-acrobat", missionId: "extlab" });
        O.shell?.refreshDesktop?.();
        const tab = O.browserState.open(record.browserState, "chrome-extension://acrobat/viewer");
        O.browserApp.navigate(record, tab.url);
        O.ui.notify("Adobe Acrobat", `PDF salvo em Downloads: ${item.name}`, "success");
        emit("ext:acrobat-pdf", { host, path, name: item.name });
      }
    };
    global.setTimeout(tick, 320);
  }
  function gfpAction(record, act) {
    const cap = record.extCapture;
    if (act === "delete") { const closed = O.browserState.close(record.browserState); if (closed) O.browserApp.navigate(record, record.browserState.currentUrl); return; }
    if (act === "edit") { O.ui.notify("GoFullPage", "O editor (recortar, escrever e desenhar) faz parte da versão Premium.", "info"); return; }
    if (!cap) return;
    const R = O.fileSystem.roots;
    const name = act === "pdf" ? cap.file.replace(/\.png$/, ".pdf") : cap.file;
    const item = O.fileSystem.create({ parentId: R.downloads, kind: "file", name, mime: act === "pdf" ? "application/pdf" : "image/png", content: act === "pdf" ? `Captura da página inteira de https://${cap.key}` : cap.asset, sizeBytes: 640_000 + cap.key.length * 2100, sourceId: "ext-gofullpage", missionId: "extlab" });
    O.shell?.refreshDesktop?.();
    record.gfpSaved = item.name; rerender(record);
    O.ui.notify("Download concluído", `${item.name} foi salvo em Downloads.`, "success");
    emit("ext:gfp-saved", { host: cap.host, path: cap.path, kind: act, name: item.name });
  }

  // ---------------- ColorZilla (conta-gotas) ----------------
  function colorAt(el) {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      if (n.dataset?.cz) return n.dataset.cz.toUpperCase();
      if (n.classList?.contains("ext-layer")) return null;
      const bg = getComputedStyle(n).backgroundColor, m = bg.match(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/);
      if (m && (m[4] == null || Number(m[4]) > 0.5)) return "#" + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, "0")).join("").toUpperCase();
    }
    return "#FFFFFF";
  }
  function pickColor(record, event) {
    const s = st(record), hex = colorAt(event.target), host = hostOf(record);
    s.picking = false; s.hover = null;
    const d = S().data("colorzilla");
    try { global.navigator.clipboard?.writeText(hex)?.catch?.(() => {}); } catch (_) { /* */ }
    S().update("colorzilla", { last: hex, history: [hex, ...(d.history || []).filter((h) => h !== hex)].slice(0, 12) }, "ext:cz-pick", { hex, host, logo: Boolean(event.target.closest("[data-cz]")) });
    O.ui.notify("ColorZilla", `Cor ${hex} copiada para a área de transferência.`, "success");
  }
  function wireRecord(record) {
    if (record.extWired) return;
    record.extWired = true;
    record.content.addEventListener("mousemove", (event) => {
      const s = st(record); if (!s.picking) return;
      const hex = event.target.closest(".ext-layer") ? s.hover : colorAt(event.target);
      if (hex === s.hover) return; s.hover = hex;
      const bar = record.content.querySelector(".cz-bar");
      if (bar) { bar.querySelector(".cz-sw").style.background = hex; bar.querySelector("b").textContent = hex; bar.querySelector("span:not(.cz-sw)").textContent = hexToRgb(hex); }
    });
    record.content.addEventListener("input", (event) => { if (popupInput(record, event)) return; X().input(record, event); });
    record.element.addEventListener("keydown", (event) => { const s = st(record); if (event.key === "Escape" && (s.picking || s.popup || s.puzzle || s.dialog)) { s.picking = false; s.popup = null; s.puzzle = false; s.menu = null; if (s.dialog?.type !== "add") s.dialog = null; rerender(record); } });
  }
  function afterRender(record) {
    if (record.appId !== "google") return;
    wireRecord(record);
    applyDark(record);
    highlight(record);
    const shell = record.content.querySelector(".offline-browser");
    shell?.classList.toggle("cz-picking", Boolean(st(record).picking));
    if (record.ext?.popup && !S().entry(record.ext.popup)) record.ext.popup = null;
  }
  function change(record, event) { if (st(record).popup && event.target.closest(".xp-wrap")) return popupChange(record, event); return X().change(record, event); }
  function submit(record, event) { if (st(record).popup && event.target.closest(".xp-wrap")) return popupSubmit(record, event); return X().submit(record, event); }

  // ---------------- nova guia e pesquisa trocadas por extensão ----------------
  function newTabUrl() {
    const id = S().hijacker("ntp");
    if (!id) return null;
    return C().byId(id).hijack ? X().H.TURBO : "chrome-extension://momentum/newtab";
  }
  function searchRedirect(record, term, source) {
    const id = S().hijacker("search");
    if (!id || record.appId !== "google") return null;
    if (source !== "address" && !["chrome-extension:", X().H.TURBO].includes(hostOf(record))) return null;
    emit("ext:hijack-search", { q: term, id });
    return `${X().H.TURBO}/search?q=${encodeURIComponent(term)}`;
  }
  function menuItems(record) {
    if (record.appId !== "google") return "";
    return `<div class="browser-menu-sub"><button type="button" class="browser-menu-parent">${ui("extension")}Extensões <span>›</span></button><div class="browser-menu-flyout"><button type="button" data-ext-go="chrome://extensions">${ui("extension")}Gerenciar extensões</button><button type="button" data-ext-go="${O.extStore.HOST}">${ui("shopping_bag")}Visitar a Chrome Web Store</button></div></div><button type="button" data-ext-go="chrome://settings">${ui("settings")}Configurações</button>`;
  }
  function capture(record) { return record.extCapture || null; }

  S().subscribe((type, detail) => {
    records.forEach((r) => {
      if (!r.element?.isConnected) { records.delete(r); return; }
      if (type === "ext:removed" && r.ext?.popup === detail.id) r.ext.popup = null;
      if (type === "ext:installed" && r.ext) r.ext.bubble = detail.id;
      O.browserApp.render(r);
    });
  });
  O.extBrowser = { toolbarButtons, toolbarClick, overlays, click, change, submit, afterRender, requestInstall, requestRemove, blocked, gfpAction, capture, newTabUrl, searchRedirect, menuItems, strength, TECH, stopReading };
})(window);
