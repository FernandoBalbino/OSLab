(function createExtStore(global) {
  "use strict";
  // Réplica da Chrome Web Store (chromewebstore.google.com) dentro do Chrome do OSLab: Discover, Extensões
  // (com as categorias), Temas, pesquisa com filtros, página do item, avaliações e "Sinalizar problema".
  const O = global.OSLab = global.OSLab || {};
  const HOST = "chromewebstore.google.com";
  const C = () => O.extCatalog, S = () => O.extState;
  const safe = (v) => O.ui.escapeHtml(String(v ?? ""));
  const ui = (n, cls = "") => `<i class="ext-ui ${cls}" aria-hidden="true" style="-webkit-mask-image:url(assets/ext/ui/${n}.svg);mask-image:url(assets/ext/ui/${n}.svg)"></i>`;
  const LOGO = "assets/ext/cws-logo.svg";

  function route(url) {
    const path = String(url || "").replace(/^https?:\/\//, "").split("?")[0].split("#")[0].replace(/^[^/]+\/?/, "");
    const parts = path.split("/").filter(Boolean).map((p) => decodeURIComponent(p));
    if (parts[0] === "detail") return { page: "detail", ext: C().byCid(parts[2]) || C().byCid(parts[1]), tab: parts[3] || "" };
    if (parts[0] === "search") return { page: "search", q: parts[1] || "" };
    if (parts[0] === "category" && parts[1] === "themes") return { page: "themes" };
    if (parts[0] === "category") return { page: "extensions", cat: parts.slice(2).join("/") || "" };
    return { page: "home" };
  }
  const go = (path) => `data-browser-go="${HOST}${path ? "/" + path : ""}"`;
  const itemGo = (e) => `data-browser-go="${C().url(e)}"`;
  const starRow = (e, n = true) => `<span class="cws-rate">${safe(e.rating)} ${ui("star-fill", "cws-star")}${n && e.notas ? ` <span class="cws-notas">(${safe(e.notas)})</span>` : ""}</span>`;
  const verified = (e) => e.verified ? `${ui("verified-fill", "cws-verified")}` : "";
  const featured = (e) => e.featured ? `<span class="cws-feat">${ui("workspace_premium")}Em destaque</span>` : "";
  function tile(e, cls = "") {
    if (e.tile) return `<img class="cws-tile-img ${cls}" src="${e.tile}" alt="" loading="lazy" />`;
    return `<span class="cws-tile-gen ${cls}" style="--c:${e.color}"><img src="${e.icon}" alt="" /><b>${safe(e.name.split(" - ")[0])}</b></span>`;
  }

  function header(record, r) {
    const q = r.page === "search" ? r.q : "";
    const tab = r.page === "home" ? "home" : r.page === "themes" ? "themes" : r.page === "detail" ? "extensions" : r.page === "extensions" ? "extensions" : "";
    return `<header class="cws-head"><button type="button" class="cws-brand" ${go("")}><img src="${LOGO}" alt="" /><span>Chrome Web Store</span></button>
      <form class="cws-search" data-cws-search role="search">${ui("search")}<input name="q" value="${safe(q)}" placeholder="Pesquisar extensões e temas" aria-label="Pesquisar extensões e temas" autocomplete="off" spellcheck="false" />${q ? `<button type="button" class="cws-clear" data-cws-clear aria-label="Limpar pesquisa">${ui("close")}</button>` : ""}</form>
      <span class="cws-head-tools"><button type="button" class="cws-ic" data-cws-more aria-label="Mais opções">${ui("more_vert")}</button><button type="button" class="cws-ic" aria-label="Apps do Google">${ui("apps")}</button><img class="cws-avatar" src="assets/icons/avatar.webp" alt="Conta do aluno" title="Fernando (aluno@oslab.edu)" /></span></header>
      <nav class="cws-tabs" aria-label="Seções da loja"><button type="button" class="${tab === "home" ? "is-on" : ""}" ${go("")}>Discover</button><button type="button" class="${tab === "extensions" ? "is-on" : ""}" ${go("category/extensions")}>Extensões</button><button type="button" class="${tab === "themes" ? "is-on" : ""}" ${go("category/themes")}>Temas</button></nav>${record.cwsMore ? moreMenu() : ""}`;
  }
  const moreMenu = () => `<div class="cws-more-menu" role="menu"><button type="button" data-browser-go="chrome://extensions">${ui("extension")}Meus temas e extensões</button><button type="button">${ui("contrast")}Aparência: tema do dispositivo</button><button type="button">${ui("code")}Painel de Controle do desenvolvedor</button><button type="button">${ui("chat")}Enviar feedback</button></div>`;
  const footer = () => `<footer class="cws-foot"><span>Sobre a Chrome Web Store</span><span>Painel de Controle do desenvolvedor</span><span>Política de Privacidade</span><span>Termos de Serviço</span><span>Ajuda</span></footer>`;

  // ---------------- Discover ----------------
  const SLIDES = [
    { title: "Esta é a Chrome Web Store", text: "Turbine seu navegador com extensões e temas para o Chrome", ids: ["translate", "ubol", "canva", "todoist", "screencastify", "pinterest"], cls: "is-sky", go: "category/extensions" },
    { title: "Favoritos de 2025", text: "Nossa equipe escolheu as extensões que fizeram o ano de quem estuda, trabalha e cria", ids: ["gofullpage", "darkreader", "languagetool", "readaloud", "bitwarden", "sider"], cls: "is-night", go: "category/extensions" },
    { title: "Volta às aulas", text: "Leia, escreva e estude melhor com as extensões certas", ids: ["readaloud", "languagetool", "translate", "keep", "gofullpage", "quillbot"], cls: "is-lemon", go: "category/extensions/productivity/education" },
    { title: "Navegue com segurança", text: "Bloqueie anúncios e rastreadores e guarde suas senhas num cofre", ids: ["ubol", "bitwarden", "privacybadger", "duckduckgo", "adguard", "onepassword"], cls: "is-mint", go: "category/extensions/make_chrome_yours/privacy" },
    { title: "Para quem cria e programa", text: "Cores, tecnologias dos sites e ferramentas de desenvolvedor", ids: ["colorzilla", "wappalyzer", "reactdevtools", "jsonviewer", "vuedevtools", "canva"], cls: "is-lilac", go: "category/extensions/productivity/developer" },
  ];
  const TOP_CATS = [["Compras", "shopping_bag", "lifestyle/shopping", "is-blue"], ["Entretenimento", "movie", "lifestyle/entertainment", "is-grey"], ["Ferramentas", "construction", "productivity/tools", "is-sky"], ["Arte e design", "brush", "lifestyle/art", "is-green"], ["Acessibilidade", "accessibility_new", "make_chrome_yours/accessibility", "is-rose"]];
  function card(e) {
    return `<button type="button" class="cws-card" ${itemGo(e)}><span class="cws-card-tile">${tile(e)}</span><span class="cws-card-meta"><img src="${e.icon}" alt="" /><span><strong>${safe(e.name)}</strong>${starRow(e)}</span></span><p>${safe(e.short)}</p></button>`;
  }
  function row(record, key, title, ids, sub = "") {
    const items = ids.map((id) => C().byId(id)).filter(Boolean);
    const page = record.cwsRows?.[key] || 0, per = 4, max = Math.max(0, Math.ceil(items.length / per) - 1), shown = items.slice(page * per, page * per + per);
    return `<section class="cws-row"><header><span><h2>${safe(title)}</h2>${sub ? `<p>${safe(sub)}</p>` : ""}</span><span class="cws-row-nav"><button type="button" data-cws-row="${key}:-1" ${page <= 0 ? "disabled" : ""} aria-label="Anterior">${ui("chevron_left")}</button><button type="button" data-cws-row="${key}:1" ${page >= max ? "disabled" : ""} aria-label="Próximo">${ui("chevron_right")}</button></span></header><div class="cws-cards">${shown.map(card).join("")}</div></section>`;
  }
  function mini(e) { return `<button type="button" class="cws-mini" ${itemGo(e)}><img src="${e.icon}" alt="" /><span><strong>${safe(e.name)}</strong>${starRow(e)}</span></button>`; }
  function home(record) {
    const i = record.cwsSlide || 0, s = SLIDES[i];
    const hero = `<section class="cws-hero ${s.cls}" aria-roledescription="carrossel"><div class="cws-hero-art" aria-hidden="true"></div><h1>${safe(s.title)}</h1><p>${safe(s.text)}</p><div class="cws-hero-icons">${s.ids.map((id) => C().byId(id)).filter(Boolean).map((e) => `<button type="button" ${itemGo(e)} title="${safe(e.name)}"><img src="${e.icon}" alt="${safe(e.name)}" /></button>`).join("")}</div><button type="button" class="cws-outline" ${go(s.go)}>Ver coleção</button><div class="cws-hero-nav"><button type="button" data-cws-slide="-1" aria-label="Anterior">${ui("chevron_left")}</button><span>${i + 1} / ${SLIDES.length}</span><button type="button" data-cws-slide="1" aria-label="Próximo">${ui("chevron_right")}</button><button type="button" data-cws-pause aria-label="Pausar">${ui(record.cwsPaused ? "play_arrow" : "pause")}</button></div></section>`;
    const cats = `<section class="cws-topcats"><h2>Principais categorias</h2><div>${TOP_CATS.map(([n, ic, slug, cls]) => `<button type="button" class="${cls}" ${go("category/extensions/" + slug)}><span>${n}</span><i>${ui(ic)}</i></button>`).join("")}</div></section>`;
    const col = (t, ids) => `<div class="cws-col"><h3>${t}</h3>${ids.map((id) => C().byId(id)).filter(Boolean).map(mini).join("")}</div>`;
    const most = `<section class="cws-most"><h2>Mais pesquisadas</h2><div>${col("Tendência", ["darkreader", "gofullpage", "languagetool", "sider", "quillbot"])}${col("Popular", ["acrobat", "adblock", "translate", "grammarly", "ubol"])}${col("Novidades e destaques", ["monica", "todoist", "wappalyzer", "colorzilla", "readaloud"])}</div></section>`;
    const dark = C().byId("darkreader");
    const banner = `<section class="cws-banner is-dark"><div><small>DESTAQUE</small><h2>Deixe a tela mais escura</h2><p>Leia à noite sem cansar os olhos: o Dark Reader cria um tema escuro para todos os sites.</p><button type="button" class="cws-pill" ${itemGo(dark)}>Saiba mais</button></div><img src="${dark.tile}" alt="" /></section>`;
    const pw = C().byId("bitwarden");
    const banner2 = `<section class="cws-banner is-blue"><div><small>SEGURANÇA</small><h2>Nunca mais se esqueça de uma senha</h2><p>Gerenciadores de senhas criam, guardam e preenchem senhas fortes para você.</p><button type="button" class="cws-pill" ${itemGo(pw)}>Conheça o Bitwarden</button></div><img src="${pw.tile}" alt="" /></section>`;
    return `${hero}${cats}${row(record, "rec", "Recomendado", ["translate", "darkreader", "gofullpage", "ubol", "readaloud", "languagetool", "acrobat", "bitwarden"], "As extensões preferidas de quem usa o Chrome todo dia")}${most}${row(record, "nav", "Navegador aprimorado", ["onetab", "videospeed", "stayfocusd", "momentum", "keep", "savedrive", "docsoffline", "remotedesktop"], "Organize guias, acelere vídeos e mantenha o foco")}${banner}${row(record, "study", "Aprenda um novo idioma", ["translate", "deepl", "languagetool", "readwrite", "quillbot", "grammarly"], "Estude enquanto navega")}${row(record, "dev", "Para desenvolvedores", ["wappalyzer", "colorzilla", "reactdevtools", "vuedevtools", "jsonviewer", "tampermonkey"], "Ferramentas para quem cria sites")}${banner2}${row(record, "fun", "Para se divertir", ["ryd", "sponsorblock", "googlearts", "volumemaster", "pinterest", "imagedownloader"])}${row(record, "ai", "Assistentes de IA úteis", ["sider", "monica", "quillbot", "grammarly"])}`;
  }

  // ---------------- Extensões / categorias / temas ----------------
  function sidebar(cat) {
    return `<aside class="cws-side">${C().groups.map((g) => `<h3>${g.title}</h3>${g.cats.map(([slug, name]) => `<button type="button" class="${cat === slug ? "is-on" : ""}" ${go("category/extensions/" + slug)}>${name}</button>`).join("")}`).join("")}</aside>`;
  }
  function extensions(record, r) {
    if (r.cat) {
      const items = C().inCategory(r.cat), name = C().catName(r.cat) || "Extensões";
      return `<div class="cws-cat-layout">${sidebar(r.cat)}<main><h1 class="cws-h1">${safe(name)}</h1><div class="cws-sort"><span>Classificar por</span><button type="button">Relevância ${ui("arrow_drop_down")}</button></div>${items.length ? `<div class="cws-grid">${items.map(card).join("")}</div>` : `<p class="cws-empty">Ainda não há itens nesta categoria do OSLab. Experimente outra categoria ou use a pesquisa.</p>`}</main></div>`;
    }
    return `<div class="cws-cat-layout">${sidebar("")}<main><h1 class="cws-h1">Extensões</h1><section class="cws-banner is-night"><div><small>COLEÇÃO</small><h2>Favoritos de 2025</h2><p>As extensões que mais ajudaram quem estuda e trabalha no Chrome.</p><button type="button" class="cws-pill" ${go("category/extensions/productivity/workflow")}>Ver coleção</button></div><span class="cws-banner-icons">${["gofullpage", "darkreader", "languagetool", "readaloud"].map((id) => `<img src="${C().byId(id).icon}" alt="" />`).join("")}</span></section>
      ${row(record, "x-rec", "Recomendado", ["translate", "ubol", "darkreader", "gofullpage", "acrobat", "bitwarden", "readaloud", "colorzilla"])}${row(record, "x-mess", "Domine a bagunça", ["todoist", "keep", "notion", "evernote", "checkerplus", "docsoffline"], "Organize tarefas, notas e e-mails")}${row(record, "x-tabs", "Assuma o controle das suas guias", ["onetab", "momentum", "stayfocusd", "videospeed"])}${row(record, "x-ai", "Assistentes de IA úteis", ["sider", "monica", "quillbot", "grammarly"])}${row(record, "x-priv", "Privacidade e segurança", ["ubol", "adguard", "privacybadger", "duckduckgo", "bitwarden", "lastpass", "onepassword", "abp"])}</main></div>`;
  }
  const THEMES = [["Just Black", "#000", "#202124"], ["Oceano", "#0b4f8a", "#5ac8fa"], ["Espaço", "#1b1035", "#6a3fbf"], ["Floresta", "#0f3d24", "#3fa56b"], ["Pôr do sol", "#ff7043", "#ffca28"], ["Algodão-doce", "#f8bbd0", "#b3e5fc"], ["Montanhas", "#455a64", "#b0bec5"], ["Lavanda", "#7e57c2", "#d1c4e9"]];
  function themes() {
    return `<div class="cws-cat-layout"><aside class="cws-side"><h3>Temas</h3><button type="button" class="is-on">Todos os temas</button><button type="button">Escuro e preto</button><button type="button">Natureza e paisagens</button><button type="button">Espaço</button><button type="button">Cores</button></aside><main><h1 class="cws-h1">Temas</h1><p class="cws-sub">Temas do Chrome criados pela equipe do Google. Mudam as cores das guias, da barra de ferramentas e da Nova guia.</p><div class="cws-grid">${THEMES.map(([n, a, b], i) => `<button type="button" class="cws-card" data-cws-theme="${safe(n)}"><span class="cws-card-tile"><span class="cws-theme-tile" style="--a:${a};--b:${b}"><i></i><i></i><i></i></span></span><span class="cws-card-meta"><img src="assets/browser/chrome.svg" alt="" /><span><strong>${safe(n)}</strong><span class="cws-rate">${["4,6", "4,5", "4,7", "4,4", "4,6", "4,3", "4,5", "4,4"][i]} ${ui("star-fill", "cws-star")}</span></span></span><p>Tema criado pela equipe do Chrome.</p></button>`).join("")}</div></main></div>`;
  }

  // ---------------- Pesquisa ----------------
  function search(record, r) {
    const f = record.cwsFilter || {};
    let items = C().search(r.q);
    if (f.featured) items = items.filter((e) => e.featured);
    if (f.verified) items = items.filter((e) => e.verified);
    if (f.stars) items = items.filter((e) => C().stars(e) >= f.stars);
    const chk = (k, label) => `<label class="cws-check"><input type="checkbox" data-cws-filter="${k}" ${f[k] ? "checked" : ""} /><span>${label}</span></label>`;
    const starOpt = (n) => `<button type="button" class="cws-star-filter ${f.stars === n ? "is-on" : ""}" data-cws-stars="${n}">${Array.from({ length: 5 }, (_, i) => ui(i < n ? "star-fill" : "star", "cws-star")).join("")}${n < 5 ? "<span>ou mais</span>" : ""}</button>`;
    const resultRow = (e) => `<button type="button" class="cws-result" ${itemGo(e)}><span class="cws-result-tile">${tile(e)}</span><span class="cws-result-body"><strong>${safe(e.name)}</strong><span class="cws-pubrow">${e.verified ? `<span class="cws-pub">${verified(e)}${safe(e.publisher)}</span>` : ""}${featured(e)}</span><span>${starRow(e, false)} ${ui("info", "cws-info")}</span><p>${safe(e.short)}</p></span></button>`;
    return `<div class="cws-search-layout"><aside class="cws-filters"><h3>Tipo:</h3><span class="cws-type"><button type="button" class="is-on">Extensões</button><button type="button">Temas</button></span><h3>Filtrar por</h3>${chk("featured", "Extensões em destaque")}${chk("verified", "Editores verificados")}<h3>Classificações</h3>${[5, 4, 3, 2].map(starOpt).join("")}<button type="button" class="cws-clear-all" data-cws-filter-clear>Remover tudo</button></aside><main><h1 class="cws-visually-hidden">Resultados de pesquisa</h1>${items.length ? items.map(resultRow).join("") : `<div class="cws-empty"><h2>Nenhum resultado para "${safe(r.q)}"</h2><p>Verifique a ortografia ou tente outros termos, como "tradutor", "senhas", "PDF" ou "modo escuro".</p></div>`}</main></div>`;
  }

  // ---------------- Página do item ----------------
  const REVIEWS = {
    tradutorpro: [["M. S.", 5, "26 de nov. de 2026", "Muito bom!!!"], ["Ana Paula", 5, "26 de nov. de 2026", "Muito bom!!! recomendo"], ["Carlos R.", 5, "26 de nov. de 2026", "Ótimo app"], ["Bia", 1, "29 de nov. de 2026", "Depois de instalar, minha página de pesquisa mudou sozinha e começou a abrir propaganda. Não é do Google!"], ["Pedro H.", 1, "30 de nov. de 2026", "Pediu acesso a tudo que eu copio e colo. Removi na hora."]],
    pdfconversor: [["Joana", 5, "25 de nov. de 2026", "top"], ["Lucas", 5, "25 de nov. de 2026", "top demais"], ["Rafa", 1, "27 de nov. de 2026", "Não converte nada, só abre site cheio de anúncio."], ["Sueli", 1, "28 de nov. de 2026", "Meu navegador ficou lento e apareceram outras extensões."]],
    translate: [["Larissa M.", 5, "18 de nov. de 2026", "Uso todo dia para ler artigos em inglês da faculdade."], ["Diego", 4, "2 de nov. de 2026", "Funciona bem, só queria que traduzisse PDF."], ["Renata", 3, "20 de out. de 2026", "Às vezes a tradução da página fica estranha, mas ajuda."]],
    acrobat: [["Fábio", 5, "21 de nov. de 2026", "Converter página em PDF salvou meu trabalho de escola."], ["Mariana", 4, "9 de nov. de 2026", "Bom para assinar documentos."]],
  };
  function reviewsBlock(e) {
    const list = REVIEWS[e.id] || [["Usuário do Chrome", 5, "1 de dez. de 2026", "Muito útil, recomendo."], ["Estudante", 4, "20 de nov. de 2026", "Faz o que promete."]];
    return `<section class="cws-reviews"><h2>Avaliações</h2>${list.map(([n, s, d, t]) => `<article><header><span class="cws-rv-av">${safe(n[0])}</span><strong>${safe(n)}</strong></header><div><span class="cws-rv-stars">${Array.from({ length: 5 }, (_, i) => ui(i < s ? "star-fill" : "star", "cws-star")).join("")}</span><small>${safe(d)}</small></div><p>${safe(t)}</p></article>`).join("")}<p class="cws-sub">As avaliações são das pessoas que usam o item. Desconfie de muitas notas 5 com textos curtos e iguais, publicadas no mesmo dia.</p></section>`;
  }
  function detail(record, r) {
    const e = r.ext;
    if (!e) return `<div class="cws-empty"><h2>Item não encontrado</h2><p>Esse item não existe ou foi removido da Chrome Web Store.</p><button type="button" class="cws-pill" ${go("")}>Voltar para a página inicial</button></div>`;
    if (!e.listed) return `<div class="cws-gone"><div class="cws-alert">${ui("warning-fill")}<span>Este item não está disponível. Ele foi removido da Chrome Web Store porque viola as políticas do programa.</span></div><div class="cws-item-head"><img src="${e.icon}" alt="" /><h1>${safe(e.name)}</h1></div></div>`;
    const installed = S().isInstalled(e.id);
    const shots = e.shots.length ? e.shots : e.tile ? [e.tile] : [];
    const si = Math.min(record.cwsShot || 0, Math.max(0, shots.length - 1));
    const privacy = e.noData ? `<p>O desenvolvedor divulgou que o item não vai coletar nem usar seus dados.</p>` : `<p>${safe(e.name)} divulgou as informações a seguir sobre a coleta e o uso dos seus dados.</p>${e.processes?.length ? `<h3>${safe(e.name)} processa o seguinte:</h3><ul class="cws-proc">${e.processes.map((p) => `<li>${ui("check_circle")}${safe(p)}</li>`).join("")}</ul>` : ""}`;
    const declares = (e.declares?.length ? e.declares : e.fake ? [] : ["Não são vendidos a terceiros, exceto nos casos de uso aprovados", "Não são usados ou transferidos para fins não relacionados à função principal do item", "Não são usados ou transferidos para informações de crédito ou empréstimo"]).map((d) => d.endsWith(" nos") ? d + " casos de uso aprovados" : d);
    const related = C().list.filter((x) => x.listed && x.id !== e.id && x.category === e.category).slice(0, 4);
    const rel = related.length < 4 ? [...related, ...C().list.filter((x) => x.listed && x.id !== e.id && !related.includes(x) && x.mission).slice(0, 4 - related.length)] : related;
    const tabReviews = r.tab === "reviews";
    return `<div class="cws-item">${installed && !e.fake ? "" : ""}<div class="cws-item-head"><img src="${e.icon}" alt="" /><h1>${safe(e.name)}</h1><span class="cws-item-cta">${installed ? `<button type="button" class="cws-btn is-tonal" data-cws-remove="${e.id}">Remover do Chrome</button>` : `<button type="button" class="cws-btn" data-cws-install="${e.id}">Usar no Chrome</button>`}</span></div>
      <div class="cws-item-meta">${e.verified ? `<span class="cws-pub is-link">${verified(e)}${safe(e.publisher)}</span>` : `<span class="cws-pub is-plain">${ui("public")}${safe(e.publisher)}</span>`}${featured(e)}<span class="cws-rate-link">${safe(e.rating)} ${ui("star-fill", "cws-star")} (<button type="button" ${go(`detail/${C().slugify(e.name)}/${e.cid}/reviews`)}>${safe(e.notas)} ${e.notas === "1" ? "nota" : "notas"}</button>)</span>${ui("info", "cws-info")}<span class="cws-share">${ui("share")}Compartilhar</span></div>
      <div class="cws-chips"><span>Extensão</span><button type="button" ${go("category/extensions/" + e.catSlug)}>${safe(e.category)}</button><span class="cws-users">${safe(C().usersLabel(e))}</span></div>
      ${tabReviews ? `<button type="button" class="cws-back" ${itemGo(e)}>${ui("arrow_back")}Voltar para a visão geral</button>${reviewsBlock(e)}` : `
      ${shots.length ? `<section class="cws-shots"><button type="button" data-cws-shot="-1" ${si <= 0 ? "disabled" : ""} aria-label="Anterior">${ui("chevron_left")}</button><img src="${shots[si]}" alt="Captura de tela de ${safe(e.name)}" /><button type="button" data-cws-shot="1" ${si >= shots.length - 1 ? "disabled" : ""} aria-label="Próxima">${ui("chevron_right")}</button></section>${shots.length > 1 ? `<div class="cws-thumbs">${shots.map((s, i) => `<button type="button" class="${i === si ? "is-on" : ""}" data-cws-shot-at="${i}"><img src="${s}" alt="" /></button>`).join("")}</div>` : ""}` : `<section class="cws-shots is-gen">${tile(e, "is-big")}</section>`}
      <section class="cws-overview"><h2>Visão geral</h2>${e.overview.map((p) => `<p>${safe(p)}</p>`).join("")}</section>
      <section class="cws-score"><div><strong>${safe(e.rating)} de 5</strong><span class="cws-rv-stars">${Array.from({ length: 5 }, (_, i) => ui(i < Math.round(C().stars(e)) ? "star-fill" : "star", "cws-star")).join("")}</span><small>${safe(e.notas)} ${e.notas === "1" ? "nota" : "notas"} • Saiba mais sobre resultados e avaliações.</small></div><button type="button" class="cws-link" ${go(`detail/${C().slugify(e.name)}/${e.cid}/reviews`)}>Acessar todas as avaliações</button></section>
      <section class="cws-details"><h2>Detalhes</h2><dl><div><dt>Versão</dt><dd>${safe(e.version)}</dd></div><div><dt>Atualização</dt><dd>${safe(e.updated)}</dd></div><div><dt>Tamanho</dt><dd>${safe(e.size)}</dd></div><div><dt>Idiomas</dt><dd>${safe(e.languages)}</dd></div><div><dt>Desenvolvedor</dt><dd>${safe(e.company || e.publisher)}${e.country ? `<br><small>${safe(e.country)}</small>` : ""}<br><span class="cws-link">Website</span> · <span class="cws-link">E-mail</span></dd></div><div><dt>${safe(e.trader)}</dt><dd>${e.trader === "Negociante" ? "Este desenvolvedor se identificou como negociante de acordo com a definição da União Europeia e se comprometeu a oferecer apenas produtos ou serviços que estejam de acordo com as leis da UE." : "Este desenvolvedor não se identificou como negociante. Para consumidores na União Europeia, os direitos do consumidor não se aplicam aos contratos com este desenvolvedor."}</dd></div></dl><button type="button" class="cws-flag" data-cws-report="${e.id}">${ui("flag")}Sinalizar problema</button></section>
      <section class="cws-privacy"><h2>Privacidade</h2>${privacy}${declares.length ? `<h3>O desenvolvedor declara que seus dados</h3><ul>${declares.map((d) => `<li>${ui("check")}${safe(d)}</li>`).join("")}</ul>` : `<p class="cws-warn-text">${ui("warning")}O desenvolvedor não informou como usa os seus dados.</p>`}</section>
      ${e.mission ? "" : ""}<section class="cws-row"><header><span><h2>Itens relacionados</h2></span></header><div class="cws-cards">${rel.map(card).join("")}</div></section>`}</div>`;
  }

  function reportDialog(record) {
    const id = record.cwsReport, e = id && C().byId(id);
    if (!e) return "";
    const reasons = ["Comportamento suspeito ou malware", "Golpe, phishing ou se passa por outra marca", "Spam ou propaganda enganosa", "Conteúdo ofensivo ou impróprio", "Violação de direitos autorais", "Outro problema"];
    if (record.cwsReportSent) return `<div class="cws-modal-back"><section class="cws-modal" role="dialog" aria-modal="true"><h2>Obrigado pela denúncia</h2><p>A equipe da Chrome Web Store vai analisar <b>${safe(e.name)}</b>. Itens que violam as políticas são removidos da loja e desativados nos navegadores.</p><footer><button type="button" class="cws-btn" data-cws-report-close>Fechar</button></footer></section></div>`;
    return `<div class="cws-modal-back"><form class="cws-modal" role="dialog" aria-modal="true" data-cws-report-form><h2>Sinalizar problema</h2><p class="cws-modal-item"><img src="${e.icon}" alt="" />${safe(e.name)}</p><fieldset><legend>Selecione o motivo da denúncia</legend>${reasons.map((r) => `<label><input type="radio" name="reason" value="${safe(r)}" required /><span>${safe(r)}</span></label>`).join("")}</fieldset><label class="cws-modal-text">Detalhes (opcional)<textarea name="details" rows="2" placeholder="Conte o que você percebeu"></textarea></label><footer><button type="button" class="cws-btn is-text" data-cws-report-close>Cancelar</button><button type="submit" class="cws-btn">Enviar</button></footer></form></div>`;
  }

  function render(record) {
    const r = route(record.browserState?.currentUrl || HOST);
    const body = r.page === "detail" ? detail(record, r) : r.page === "search" ? search(record, r) : r.page === "extensions" ? extensions(record, r) : r.page === "themes" ? themes() : home(record);
    if (r.page === "detail" && r.ext && record.cwsLastView !== r.ext.id + r.tab) { record.cwsLastView = r.ext.id + r.tab; global.setTimeout(() => O.events.emit("ext:store-view", { id: r.ext.id, tab: r.tab || "overview" }, "extStore"), 0); }
    if (r.page !== "detail") record.cwsLastView = null;
    return `<section class="cws-site">${header(record, r)}<div class="cws-body">${body}</div>${footer()}${reportDialog(record)}</section>`;
  }
  const rerender = (record) => O.browserApp.render(record);
  function click(record, event) {
    const t = event.target;
    if (!t.closest(".cws-site")) return false;
    if (!t.closest("[data-cws-more]") && record.cwsMore) { record.cwsMore = false; if (!t.closest("[data-browser-go]")) { rerender(record); return true; } }
    if (t.closest("[data-cws-more]")) { record.cwsMore = !record.cwsMore; rerender(record); return true; }
    const slide = t.closest("[data-cws-slide]")?.dataset.cwsSlide;
    if (slide) { record.cwsSlide = ((record.cwsSlide || 0) + Number(slide) + SLIDES.length) % SLIDES.length; rerender(record); return true; }
    if (t.closest("[data-cws-pause]")) { record.cwsPaused = !record.cwsPaused; rerender(record); return true; }
    const rowNav = t.closest("[data-cws-row]")?.dataset.cwsRow;
    if (rowNav) { const [k, d] = rowNav.split(":"); record.cwsRows = { ...(record.cwsRows || {}), [k]: Math.max(0, (record.cwsRows?.[k] || 0) + Number(d)) }; rerender(record); return true; }
    const shot = t.closest("[data-cws-shot]")?.dataset.cwsShot;
    if (shot) { record.cwsShot = Math.max(0, (record.cwsShot || 0) + Number(shot)); rerender(record); return true; }
    const at = t.closest("[data-cws-shot-at]")?.dataset.cwsShotAt;
    if (at) { record.cwsShot = Number(at); rerender(record); return true; }
    if (t.closest("[data-cws-clear]")) { O.browserApp.navigate(record, HOST); return true; }
    const stars = t.closest("[data-cws-stars]")?.dataset.cwsStars;
    if (stars) { const n = Number(stars); record.cwsFilter = { ...(record.cwsFilter || {}), stars: record.cwsFilter?.stars === n ? 0 : n }; rerender(record); return true; }
    if (t.closest("[data-cws-filter-clear]")) { record.cwsFilter = {}; rerender(record); return true; }
    const inst = t.closest("[data-cws-install]")?.dataset.cwsInstall;
    if (inst) { O.extBrowser.requestInstall(record, inst); return true; }
    const rem = t.closest("[data-cws-remove]")?.dataset.cwsRemove;
    if (rem) { O.extBrowser.requestRemove(record, rem, "store"); return true; }
    const theme = t.closest("[data-cws-theme]")?.dataset.cwsTheme;
    if (theme) { O.extBrowser.blocked(record, null, theme); return true; }
    const rep = t.closest("[data-cws-report]")?.dataset.cwsReport;
    if (rep) { record.cwsReport = rep; record.cwsReportSent = false; rerender(record); O.events.emit("ext:report-open", { id: rep }, "extStore"); return true; }
    if (t.closest("[data-cws-report-close]")) { record.cwsReport = null; record.cwsReportSent = false; rerender(record); return true; }
    if (t.closest(".cws-modal-back") && !t.closest(".cws-modal")) { record.cwsReport = null; rerender(record); return true; }
    return false;
  }
  function change(record, event) {
    const f = event.target.closest("[data-cws-filter]")?.dataset.cwsFilter;
    if (!f) return false;
    record.cwsFilter = { ...(record.cwsFilter || {}), [f]: event.target.checked }; rerender(record); return true;
  }
  function submit(record, event) {
    const s = event.target.closest("[data-cws-search]");
    if (s) { event.preventDefault(); const q = String(new FormData(s).get("q") || "").trim(); if (!q) return true; record.cwsFilter = {}; O.events.emit("ext:store-search", { q }, "extStore"); O.browserApp.navigate(record, `${HOST}/search/${encodeURIComponent(q)}`); return true; }
    const rep = event.target.closest("[data-cws-report-form]");
    if (rep) { event.preventDefault(); const reason = String(new FormData(rep).get("reason") || ""); if (!reason) return true; S().report(record.cwsReport, reason); record.cwsReportSent = true; rerender(record); return true; }
    return false;
  }
  function title(url) {
    const r = route(url);
    if (r.page === "detail") return r.ext ? `${r.ext.name} - Chrome Web Store` : "Chrome Web Store";
    if (r.page === "search") return `${r.q} - Chrome Web Store`;
    if (r.page === "extensions") return `${r.cat ? C().catName(r.cat) || "Extensões" : "Extensões"} - Chrome Web Store`;
    if (r.page === "themes") return "Temas - Chrome Web Store";
    return "Chrome Web Store";
  }
  O.extStore = { HOST, render, click, change, submit, title, route, LOGO, ui };
})(window);
