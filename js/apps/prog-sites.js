(function createProgSites(global) {
  "use strict";
  // Os 15 sites oficiais dentro do navegador do OSLab (Início, Recursos, Sobre, Baixar, Suporte e Obrigado)
  // + a página de resultados do Google para cada programa e um site falso de "crackeados" para comparar.
  const O = global.OSLab;
  const C = () => O.progsCatalog;
  const safe = (v) => O.ui.escapeHtml(v);
  const emit = (type, detail = {}) => O.events.emit(type, detail, "progSites");
  const BAD = "baixe-programas-gratis.net";
  const PAGES = [["/", "Início"], ["/recursos", "Recursos"], ["/sobre", "Sobre"], ["/baixar", "Baixar"], ["/suporte", "Suporte"]];
  // nomes do menu como cada site de verdade usa (sempre apontando para as mesmas páginas)
  const NAV = {
    driverbooster: ["Driver Booster", "Recursos", "Sobre a IObit", "Baixar", "Suporte"],
    avast: ["Antivírus grátis", "Recursos", "Sobre a Avast", "Baixar", "Suporte"],
    winrar: ["Início", "Recursos", "Sobre", "Baixar", "Suporte"],
    acrobat: ["Acrobat Reader", "Recursos", "Sobre a Adobe", "Baixar", "Ajuda"],
    vlc: ["VLC", "Recursos", "Sobre o VideoLAN", "Baixar", "Suporte"],
    notepadpp: ["Início", "Recursos", "Sobre", "Baixar", "Ajuda"],
    cpuz: ["CPU-Z", "Recursos", "Sobre a CPUID", "Baixar", "FAQ"],
    crystaldiskinfo: ["CrystalDiskInfo", "Recursos", "Sobre", "Baixar", "Ajuda"],
    ccleaner: ["CCleaner", "Recursos", "Sobre nós", "Baixar", "Suporte"],
    anydesk: ["AnyDesk", "Recursos", "Sobre nós", "Baixar", "Ajuda"],
    rufus: ["Rufus", "Recursos", "Sobre", "Baixar", "FAQ"],
    revo: ["Início", "Recursos", "Sobre nós", "Baixar", "Suporte"],
    zoom: ["Zoom Workplace", "Recursos", "Sobre a Zoom", "Baixar", "Suporte"],
    obs: ["Início", "Recursos", "Sobre", "Baixar", "Ajuda"],
    steam: ["Steam", "Recursos", "Sobre", "Baixar", "Suporte"],
  };
  const records = new Set();

  // ---------------- endereços ----------------
  const splitUrl = (url) => { const u = String(url || "").replace(/^https?:\/\//, ""); const i = u.indexOf("/"); return i < 0 ? [u.toLowerCase(), "/"] : [u.slice(0, i).toLowerCase(), u.slice(i) || "/"]; };
  const isFile = (host) => /^file:?$/.test(host);
  function isHost(host) { const h = String(host || "").toLowerCase(); return Boolean(C().byHost(h)) || h === BAD || isFile(h); }
  function pageOf(p, path) {
    let rest = path.split("?")[0];
    if (p.base && rest.toLowerCase().startsWith(p.base.toLowerCase())) rest = rest.slice(p.base.length);
    rest = rest.replace(/\/+$/, "") || "/";
    return ["/", "/recursos", "/sobre", "/baixar", "/suporte", "/obrigado"].includes(rest) ? rest : "/";
  }
  const url = (p, page = "/") => `${p.host}${p.base}${page === "/" ? "" : page}`;
  function title(raw) {
    const [host, path] = splitUrl(raw);
    if (isFile(host)) return decodeURIComponent(path.split("/").pop() || "Arquivo");
    if (host === BAD) return "Baixar Grátis Crackeado 2026 ✔";
    const p = C().byHost(host);
    if (!p) return null;
    const page = pageOf(p, path);
    if (page === "/") return p.result[0];
    if (page === "/obrigado") return `Obrigado por baixar o ${p.name}!`;
    const label = PAGES.find(([k]) => k === page)?.[1] || "";
    return `${label} | ${p.name}`;
  }
  function favicon(raw) {
    const [host] = splitUrl(raw);
    if (host === BAD) return "assets/drivers/driver-file.svg";
    return C().byHost(host)?.icon || null;
  }
  /** "vlc" ou "baixar avast" digitado na barra de endereço vira pesquisa */
  const isKeyword = (value) => { const v = String(value || "").trim(); return Boolean(v) && !v.includes(".") && !v.includes("/") && (Boolean(C().matchQuery(v)) || C().isGeneric(v)); };

  // ---------------- Google ----------------
  function recordSearch(term) {
    const p = C().matchQuery(term);
    if (p || C().isGeneric(term)) emit("progs:search", { query: term, id: p?.id || null, generic: !p });
  }
  function resultCard(p, i) {
    const crumbs = `${p.host}${p.base ? ` › ${p.base.split("/").filter(Boolean).join(" › ")}` : ""}`;
    const links = i === 0 ? `<div class="psr-links">${[["/baixar", "Baixar", `Baixe o ${p.name} ${p.version} grátis no site oficial.`], ["/recursos", "Recursos", "Veja tudo o que o programa faz."], ["/sobre", "Sobre", `Conheça ${p.publisher}.`], ["/suporte", "Suporte", "Perguntas frequentes e ajuda."]].map(([pg, label, d]) => `<button type="button" data-browser-go="${url(p, pg)}"><strong>${label}</strong><small>${safe(d)}</small></button>`).join("")}</div>` : "";
    return `<article class="google-result-card psr-card ${i === 0 ? "first-result" : ""}"><div><span class="result-favicon psr-fav"><img src="${p.icon}" alt="" /></span><span><strong>${safe(p.publisher)}</strong><small>https://${safe(crumbs)}</small></span></div><button type="button" data-browser-go="${url(p)}" ${i === 0 ? "data-browser-first-result" : ""}>${safe(p.result[0])}</button><p>${safe(p.result[1])}</p>${links}</article>`;
  }
  function searchResults(query) {
    const p = C().matchQuery(query);
    const generic = !p && C().isGeneric(query);
    if (!p && !generic) return null;
    const head = `<header><button type="button" class="google-mini-logo" data-browser-go="google.com">Google</button><form class="google-results-search" data-google-search><input name="query" value="${safe(query)}" aria-label="Pesquisar" /><button type="submit"><img src="assets/icons/search.png" alt="Pesquisar" /></button></form><img src="assets/icons/avatar.webp" alt="Perfil do aluno" /></header><nav><strong>Todos</strong><span>Imagens</span><span>Vídeos</span><span>Notícias</span><span>Mais</span></nav>`;
    if (generic) {
      return `<section class="google-results-page psr-page">${head}<main><p class="google-result-count">Aproximadamente 2.480.000 resultados (0,38 segundos)</p><article class="psr-list"><h2>Programas essenciais para o PC novo</h2><p>Sites oficiais de cada programa. Sempre baixe do site de quem fez o programa.</p>${C().list.map((x) => `<button type="button" data-browser-go="${url(x)}"><img src="${x.icon}" alt="" /><span><strong>${safe(x.name)}</strong><small>${safe(x.category)} · ${safe(x.host)}</small></span></button>`).join("")}</article></main></section>`;
    }
    const others = [
      `<article class="google-result-card is-sponsored psr-bad"><div><span class="result-favicon is-bad">↓</span><span><strong><em>Patrocinado</em> · ${BAD}</strong><small>https://${BAD} › ${safe(p.id)}</small></span></div><button type="button" data-browser-go="${BAD}/${p.id}">Baixar ${safe(p.name)} GRÁTIS Crackeado 2026 PT-BR ✔ Link Rápido</button><p>${safe(p.name)} completo e ativado. Sem vírus!!! Clique e baixe agora mesmo, sem cadastro.</p></article>`,
      `<article class="google-result-card"><div><span class="result-favicon">W</span><span><strong>Wikipédia</strong><small>https://pt.wikipedia.org › wiki › ${safe(p.name.replace(/ /g, "_"))}</small></span></div><button type="button" data-prog-wiki="${p.id}">${safe(p.name)} – Wikipédia, a enciclopédia livre</button><p>${safe(p.name)} é um programa de computador desenvolvido por ${safe(p.publisher)}. ${safe(p.site.about[0])}</p></article>`,
      `<article class="google-result-card"><div><span class="result-favicon">T</span><span><strong>Tutoriais de Informática</strong><small>https://tutoriais.oslab.local › ${safe(p.id)}</small></span></div><button type="button" data-prog-wiki="${p.id}">Como baixar e instalar o ${safe(p.name)} passo a passo (2026)</button><p>Aprenda a usar o ${safe(p.name)}: onde baixar com segurança, como instalar e as funções principais.</p></article>`,
    ];
    return `<section class="google-results-page psr-page">${head}<main><p class="google-result-count">Aproximadamente ${(1200000 + p.order * 734100).toLocaleString("pt-BR")} resultados (0,${20 + p.order} segundos)</p>${resultCard(p, 0)}${others.join("")}<aside><h2>Pesquisas relacionadas</h2><div><button data-google-suggestion="baixar ${safe(p.name)}">baixar ${safe(p.name)}</button><button data-google-suggestion="${safe(p.name)} é seguro">${safe(p.name)} é seguro</button><button data-google-suggestion="como usar o ${safe(p.name)}">como usar o ${safe(p.name)}</button><button data-google-suggestion="programas para pc novo">programas para pc novo</button></div></aside></main></section>`;
  }

  // ---------------- partes comuns dos sites ----------------
  function header(p, page) {
    const nav = NAV[p.id] || PAGES.map(([, l]) => l);
    const brand = { driverbooster: `<span class="ps-wordmark">IObit</span>`, avast: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">avast</span>`, winrar: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">WinRAR</span>`, acrobat: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">Adobe</span>`, vlc: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">VideoLAN</span><small>ORGANIZATION</small>`, notepadpp: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">Notepad++</span>`, cpuz: `<span class="ps-wordmark">CPUID</span>`, crystaldiskinfo: `<span class="ps-wordmark">Crystal Dew World</span>`, ccleaner: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">CCleaner</span>`, anydesk: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">AnyDesk</span>`, rufus: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">Rufus</span>`, revo: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">Revo Uninstaller</span>`, zoom: `<span class="ps-wordmark">zoom</span>`, obs: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">OBS</span>`, steam: `<img src="${p.icon}" alt="" /><span class="ps-wordmark">STEAM</span><sup>®</sup>` }[p.id];
    const pageKey = page === "/obrigado" ? "/baixar" : page;
    return `<header class="ps-top"><button type="button" class="ps-brand" data-browser-go="${url(p)}" aria-label="Página inicial de ${safe(p.publisher)}">${brand}</button><nav>${PAGES.map(([key], i) => `<button type="button" data-browser-go="${url(p, key)}" class="${pageKey === key ? "is-on" : ""}">${safe(nav[i])}</button>`).join("")}</nav><button type="button" class="ps-top-cta" data-browser-go="${url(p, "/baixar")}">${p.id === "steam" ? "Instalar o Steam" : "Baixar"}</button></header>`;
  }
  function footer(p) {
    return `<footer class="ps-foot"><div><strong>${safe(p.publisher)}</strong><span>${PAGES.map(([key, label]) => `<button type="button" data-browser-go="${url(p, key)}">${label}</button>`).join("")}</span></div><small>© ${p.id === "rufus" ? "2011-2026 Pete Batard" : `2026 ${safe(p.publisher)}`} · Site simulado no OSLab para fins educacionais. Nenhum arquivo real é baixado.</small></footer>`;
  }
  const dlButton = (p, label, cls = "") => `<button type="button" class="ps-dl ${cls}" data-prog-download="${p.id}">${safe(label)}</button>`;
  function hero(p) {
    const s = p.site;
    return `<section class="ps-hero"><div class="ps-hero-copy">${s.kicker ? `<small>${safe(s.kicker)}</small>` : ""}<h1>${safe(s.title)}</h1><p>${safe(s.text)}</p><div class="ps-hero-cta">${dlButton(p, s.cta, "is-big")}<button type="button" class="ps-ghost" data-browser-go="${url(p, "/recursos")}">Ver recursos</button></div><span class="ps-note">${safe(s.note)}</span></div><div class="ps-hero-art"><span class="ps-hero-glow"></span><img src="${p.icon}" alt="${safe(p.name)}" /></div></section>`;
  }
  const featureGrid = (p) => `<section class="ps-features"><h2>${p.id === "vlc" ? "Simples, rápido e poderoso" : `Por que usar o ${safe(p.name)}?`}</h2><div>${p.site.features.map(([t, d], i) => `<article><b>${String(i + 1).padStart(2, "0")}</b><h3>${safe(t)}</h3><p>${safe(d)}</p></article>`).join("")}</div></section>`;
  function home(p) {
    if (p.id === "rufus") return rufusHome(p);
    return `${hero(p)}${featureGrid(p)}<section class="ps-band"><div><h2>${safe(p.site.facts[0][0])}</h2><p>${safe(p.site.facts[0][1])}</p></div><div><h2>${safe(p.site.facts[1][0])}</h2><p>${safe(p.site.facts[1][1])}</p></div><div><h2>${safe(p.site.facts[2][0])}</h2><p>${safe(p.site.facts[2][1])}</p></div></section><section class="ps-cta-row"><img src="${p.icon}" alt="" /><div><h2>Baixe o ${safe(p.name)} ${safe(p.version)}</h2><p>${safe(p.site.note)}</p></div>${dlButton(p, p.site.cta)}</section>`;
  }
  function features(p) {
    return `<section class="ps-page-head"><small>RECURSOS</small><h1>Tudo o que o ${safe(p.name)} faz</h1><p>${safe(p.site.text)}</p></section><section class="ps-feature-list">${p.site.features.map(([t, d]) => `<article><img src="${p.icon}" alt="" /><div><h3>${safe(t)}</h3><p>${safe(d)}</p></div></article>`).join("")}</section>${p.id === "ccleaner" || p.id === "driverbooster" || p.id === "revo" ? compare(p) : ""}<section class="ps-cta-row"><img src="${p.icon}" alt="" /><div><h2>Pronto para começar?</h2><p>${safe(p.site.note)}</p></div>${dlButton(p, p.site.cta)}</section>`;
  }
  function compare(p) {
    const rows = { ccleaner: [["Verificação de Saúde", true, true], ["Limpeza Personalizada", true, true], ["Limpeza automática agendada", false, true], ["Atualizador de Drivers", false, true], ["Atualizador de Software", false, true]], driverbooster: [["Escanear drivers", true, true], ["Atualizar drivers manualmente", true, true], ["Atualização automática", false, true], ["Backup de drivers", false, true], ["Suporte técnico 24/7", false, true]], revo: [["Desinstalar programas", true, true], ["Procurar sobras", true, true], ["Desinstalação forçada", false, true], ["Monitoramento em tempo real", false, true], ["Versão portátil", false, true]] }[p.id];
    return `<section class="ps-compare"><h2>Compare as versões</h2><table><thead><tr><th></th><th>Grátis</th><th>${p.id === "ccleaner" ? "Professional" : "PRO"}</th></tr></thead><tbody>${rows.map(([f, a, b]) => `<tr><td>${safe(f)}</td><td>${a ? "✓" : "—"}</td><td>${b ? "✓" : "—"}</td></tr>`).join("")}</tbody><tfoot><tr><td></td><td>${dlButton(p, "Baixar grátis")}</td><td><button type="button" class="ps-buy" data-prog-buy="${p.id}">Comprar</button></td></tr></tfoot></table></section>`;
  }
  function about(p) {
    const s = p.site;
    return `<section class="ps-page-head"><small>SOBRE</small><h1>${p.id === "vlc" ? "Sobre o VideoLAN" : p.id === "rufus" ? "Sobre o Rufus" : `Sobre ${safe(p.publisher)}`}</h1><p>${safe(s.about[0])}</p></section><section class="ps-about"><div>${s.about.map((t) => `<p>${safe(t)}</p>`).join("")}</div><dl>${s.facts.map(([v, l]) => `<div><dt>${safe(v)}</dt><dd>${safe(l)}</dd></div>`).join("")}</dl></section><section class="ps-safety"><img src="assets/learning/icons/shield_checkmark.svg" alt="" /><div><h2>Como saber se o site é o oficial?</h2><p>Confira o endereço na barra do navegador: <strong>${safe(p.host)}</strong>. Sites com nomes como "baixe-gratis" ou que oferecem versões "crackeadas" não são oficiais e podem trazer vírus.</p></div></section>`;
  }
  function support(p) {
    return `<section class="ps-page-head"><small>${p.id === "cpuz" || p.id === "rufus" ? "FAQ" : "SUPORTE"}</small><h1>Perguntas frequentes</h1><p>Dúvidas comuns sobre o ${safe(p.name)}.</p></section><section class="ps-faq">${p.site.faq.map(([q, a], i) => `<details ${i === 0 ? "open" : ""}><summary>${safe(q)}</summary><p>${safe(a)}</p></details>`).join("")}</section><section class="ps-req"><h2>Requisitos do sistema</h2><ul>${p.site.req.map((r) => `<li>${safe(r)}</li>`).join("")}</ul></section>`;
  }

  // ---------------- página Baixar (cada site do seu jeito) ----------------
  function download(record, p) {
    const s = p.site, info = `<dl class="ps-dl-info"><div><dt>Versão</dt><dd>${safe(p.version)}</dd></div><div><dt>Arquivo</dt><dd>${safe(p.file)}</dd></div><div><dt>Tamanho</dt><dd>${p.sizeMb} MB</dd></div><div><dt>Sistema</dt><dd>${safe(s.req[0])}</dd></div></dl>`;
    let main = "";
    if (p.id === "acrobat") {
      const offers = record.progOffers?.acrobat || Object.fromEntries(p.offers.map(([id]) => [id, true]));
      main = `<section class="ps-adobe-dl"><div class="ps-adobe-step"><span>Etapa 1 de 3</span><h1>Adobe Acrobat Reader</h1><p>Versão 2025.001 · Windows 11 · Português do Brasil</p><p class="ps-small">Ao clicar no botão Baixar o Acrobat Reader, você concorda com os termos de licença de software da Adobe.</p>${dlButton(p, "Baixar o Acrobat Reader", "is-big")}<p class="ps-small">O tamanho total do arquivo é de 680 MB. O instalador baixa o restante durante a instalação.</p></div><aside class="ps-adobe-offers"><h2>Ofertas opcionais</h2>${p.offers.map(([id, label]) => `<label><input type="checkbox" data-prog-offer="${id}" ${offers[id] ? "checked" : ""} /><span>${safe(label)}</span></label>`).join("")}<p class="ps-small">As ofertas opcionais são programas de parceiros. Desmarque se você não quer instalá-los.</p></aside></section>`;
    } else if (p.id === "rufus") {
      main = rufusTable(p);
    } else if (p.id === "cpuz") {
      main = `<section class="ps-cpuid-dl"><h1>CPU-Z 3.01 for windows® x86/x64</h1><p>August 20th, 2026 · 2.6 MB · Inglês</p><div class="ps-cpuid-btns">${dlButton(p, "SETUP • ENGLISH", "is-setup")}<button type="button" class="ps-dl is-zip" data-prog-other="zip">ZIP • ENGLISH</button></div><p class="ps-small">SETUP: instala com atalhos no Menu Iniciar e na Área de Trabalho. ZIP: versão portátil.</p></section>`;
    } else if (p.id === "crystaldiskinfo") {
      main = `<section class="ps-cdi-dl"><h1>CrystalDiskInfo 9.9.2</h1><table><thead><tr><th>Edição</th><th>Instalador</th><th>ZIP</th></tr></thead><tbody><tr><td>Standard Edition</td><td>${dlButton(p, "Instalador (Vista~)")}</td><td><button type="button" class="ps-dl is-zip" data-prog-other="zip">ZIP (XP~)</button></td></tr><tr><td>Shizuku Edition</td><td><button type="button" class="ps-dl is-zip" data-prog-other="edition">Instalador</button></td><td><button type="button" class="ps-dl is-zip" data-prog-other="edition">ZIP</button></td></tr></tbody></table><p class="ps-small">O instalador traz uma oferta de aplicativo de parceiro (você pode recusar durante a instalação). A versão ZIP não tem propaganda.</p></section>`;
    } else if (p.id === "obs") {
      main = `<section class="ps-obs-dl"><h1>Baixar OBS Studio</h1><p>Versão: 33.0.1 · Lançado em 23 de outubro de 2026</p><div class="ps-obs-os">${dlButton(p, "Windows", "is-on")}<button type="button" class="ps-dl" data-prog-other="mac">macOS</button><button type="button" class="ps-dl" data-prog-other="linux">Linux</button></div><div class="ps-obs-card"><img src="${p.icon}" alt="" /><div><strong>Windows 10 e 11</strong><small>Instalador · 150 MB</small></div>${dlButton(p, "Baixar instalador")}</div></section>`;
    } else if (p.id === "zoom") {
      main = `<section class="ps-zoom-dl"><h1>Central de downloads</h1><div class="ps-zoom-card"><img src="${p.icon}" alt="" /><div><h2>Zoom Workplace para Windows</h2><p>O aplicativo Zoom Workplace reúne reuniões, chat, telefone e quadros brancos.</p><small>Versão 6.6.5 (64 bits)</small></div>${dlButton(p, "Baixar", "is-big")}</div><div class="ps-zoom-card is-muted"><div><h2>Zoom Workplace para Windows (ARM)</h2><small>Versão 6.6.5</small></div><button type="button" class="ps-dl" data-prog-other="arm">Baixar</button></div></section>`;
    } else if (p.id === "steam") {
      main = `<section class="ps-steam-dl"><h1>Steam, a plataforma definitiva de jogos</h1><p>Instale o Steam no seu computador. O instalador tem só 2,3 MB e baixa o resto sozinho.</p>${dlButton(p, "Baixar o Steam", "is-big")}<p class="ps-small">Também disponível para: <button type="button" data-prog-other="mac">macOS</button> <button type="button" data-prog-other="linux">Linux</button></p></section>`;
    } else {
      main = `<section class="ps-dl-main"><img src="${p.icon}" alt="" /><div><small>${safe(p.category)}</small><h1>Baixar ${safe(p.name)}</h1><p>${safe(s.text)}</p>${dlButton(p, s.cta, "is-big")}${p.id === "vlc" ? '<button type="button" class="ps-ghost" data-prog-other="os">Outros sistemas</button>' : ""}${info}</div></section>`;
    }
    return `${main}<section class="ps-howto"><h2>Como instalar</h2><ol><li><b>1</b><span>Clique em Baixar e espere terminar de baixar (seta de Downloads no canto do navegador).</span></li><li><b>2</b><span>Clique em <strong>Abrir arquivo</strong> no painel de downloads.</span></li><li><b>3</b><span>No Controle de Conta de Usuário, confira o editor verificado (<strong>${safe(p.signer)}</strong>) e clique em Sim.</span></li><li><b>4</b><span>${p.portable ? "O programa abre direto: ele é portátil e não precisa ser instalado." : "Siga o instalador e leia cada tela antes de clicar em Próximo."}</span></li></ol></section><section class="ps-req"><h2>Requisitos do sistema</h2><ul>${s.req.map((r) => `<li>${safe(r)}</li>`).join("")}</ul></section>`;
  }
  function thanks(p) {
    const d = O.software.getDownload(p.id);
    return `<section class="ps-thanks"><img src="${p.icon}" alt="" /><h1>Obrigado por baixar o ${safe(p.name)}!</h1><p>${d?.status === "completed" ? "O arquivo terminou de baixar. Agora abra o arquivo." : "O arquivo começou a baixar. Acompanhe pelo botão Downloads do navegador (seta no canto de cima)."}</p><ol><li><b>1</b><span>Abra <strong>${safe(p.file)}</strong> no painel de downloads (ou na pasta Downloads).</span></li><li><b>2</b><span>Clique em <strong>Sim</strong> no Controle de Conta de Usuário.</span></li><li><b>3</b><span>${p.portable ? "O programa abre direto, sem instalar." : "Siga as instruções do instalador."}</span></li></ol><button type="button" class="ps-ghost" data-prog-download="${p.id}">Não começou a baixar? Clique aqui</button></section>`;
  }
  // ---------------- Rufus: o site é uma página só, com a tabela de downloads ----------------
  function rufusTable(p) {
    return `<section class="ps-rufus-dl"><h2>Baixar</h2><p>Últimas versões:</p><table><thead><tr><th>Link</th><th>Tipo</th><th>Plataforma</th><th>Tamanho</th><th>Data</th></tr></thead><tbody><tr><td>${dlButton(p, "rufus-4.15.exe", "is-link")}</td><td>Padrão</td><td>Windows x64</td><td>1.9 MB</td><td>2026.06.30</td></tr><tr><td><button type="button" class="ps-dl is-link" data-prog-other="portable">rufus-4.15p.exe</button></td><td>Portátil</td><td>Windows x64</td><td>1.9 MB</td><td>2026.06.30</td></tr><tr><td><button type="button" class="ps-dl is-link" data-prog-other="x86">rufus-4.15_x86.exe</button></td><td>Padrão</td><td>Windows x86</td><td>1.8 MB</td><td>2026.06.30</td></tr><tr><td><button type="button" class="ps-dl is-link" data-prog-other="arm">rufus-4.15_arm64.exe</button></td><td>Padrão</td><td>Windows ARM64</td><td>5.2 MB</td><td>2026.06.30</td></tr></tbody></table><p class="ps-small">Rufus é software livre (GNU GPL v3). Você pode distribuir, modificar ou até vender o software, desde que respeite a licença.</p></section>`;
  }
  function rufusHome(p) {
    return `<section class="ps-rufus-home"><img src="${p.icon}" alt="" /><div><h1>Rufus</h1><p class="ps-lead">Criar pendrives bootáveis facilmente</p><p>Rufus é um utilitário que ajuda a formatar e criar pendrives inicializáveis, como pendrives, cartões de memória etc.</p><p>Ele é especialmente útil quando:</p><ul><li>você precisa criar uma mídia de instalação USB a partir de ISOs (Windows, Linux, UEFI etc.)</li><li>você precisa trabalhar num sistema que não tem um sistema operacional instalado</li><li>você precisa gravar um BIOS ou outro firmware a partir do DOS</li></ul><p>Apesar do tamanho pequeno, o Rufus oferece tudo o que você precisa!</p></div></section>${rufusTable(p)}`;
  }
  // ---------------- site falso (para comparar) ----------------
  function badSite(record, path) {
    const p = C().byId(path.split("/").filter(Boolean)[0]) || C().list[0];
    return `<section class="bad-site ps-bad"><div class="bad-ads"><span>ANÚNCIO</span><strong>Seu PC está lento! 1.284 erros encontrados</strong><button type="button" data-prog-bad>Corrigir agora</button></div><h1>${safe(p.name)} Crackeado Grátis 2026 PT-BR + Ativador</h1><p>Clique no botão verde para baixar. Link direto, sem vírus, sem cadastro!!!</p><div class="bad-buttons"><button type="button" data-prog-bad>⬇ BAIXAR AGORA</button><button type="button" data-prog-bad>⬇ BAIXAR GRÁTIS</button><button type="button" data-prog-bad>⬇ LINK DIRETO</button></div><aside class="bad-lesson"><strong>Por que desconfiar deste site?</strong><ul><li>O endereço (${BAD}) não é da empresa que fez o ${safe(p.name)}.</li><li>"Crackeado" quer dizer pirata: esses arquivos costumam trazer vírus e programas espiões.</li><li>Vários botões de baixar parecidos: quase todos são propaganda.</li></ul><button type="button" data-browser-go="${url(p)}">Ir para o site oficial (${safe(p.host)})</button></aside></section>`;
  }
  // ---------------- arquivo local (Notepad++ › Executar › Abrir no Chrome) ----------------
  function localFile(raw) {
    const parts = decodeURIComponent(raw).replace(/^file:\/*/, "").split("/");
    const name = parts.pop(), folderLabel = parts.pop();
    const roots = O.fileSystem.roots, folder = { Documents: roots.documents, Desktop: roots.desktop, Downloads: roots.downloads, Pictures: roots.pictures, Videos: roots.videos }[folderLabel] || roots.documents;
    const file = O.fileSystem.find(folder, name, "file");
    if (!file) return `<section class="offline-browser-error"><span>!</span><h2>Não é possível acessar o arquivo</h2><p>Ele pode ter sido movido, editado ou excluído.</p></section>`;
    if (!/\.html?$/i.test(name)) return `<section class="ps-local-text"><pre>${safe(file.content || "")}</pre></section>`;
    return `<iframe class="ps-local-page" sandbox="" title="${safe(name)}" srcdoc="${safe(file.content || "<p></p>")}"></iframe>`;
  }

  function render(record) {
    records.add(record);
    const [host, path] = splitUrl(record.browserState?.currentUrl || record.browserHost);
    if (isFile(host)) return localFile(record.browserState.currentUrl);
    if (host === BAD) return badSite(record, path);
    const p = C().byHost(host);
    const page = pageOf(p, path);
    const body = page === "/recursos" ? features(p) : page === "/sobre" ? about(p) : page === "/baixar" ? download(record, p) : page === "/suporte" ? support(p) : page === "/obrigado" ? thanks(p) : home(p);
    return `<section class="ps-site ps-${p.id}" data-prog-site="${p.id}">${header(p, page)}<main class="ps-main ps-page-${page.slice(1) || "inicio"}">${body}</main>${footer(p)}</section>`;
  }

  function click(record, event) {
    const dl = event.target.closest("[data-prog-download]")?.dataset.progDownload;
    if (dl) {
      const p = C().byId(dl);
      const offers = p.id === "acrobat" ? (record.progOffers?.acrobat || Object.fromEntries(p.offers.map(([id]) => [id, true]))) : null;
      if (offers) { const d = O.progApps.data("acrobat"); d.pendingOffers = p.offers.filter(([id]) => offers[id]).map(([id]) => id === "mcafee-scan" ? "McAfee Security Scan Plus" : "McAfee Safe Connect"); O.progApps.save(); }
      emit("progs:download-click", { id: p.id, offers: offers ? Object.values(offers).filter(Boolean).length : 0 });
      const result = O.software.startDownload(p.id);
      record.downloadPanelOpen = true;
      if (result.existing && result.download.status === "completed") O.ui.notify("Arquivo já baixado", `${result.download.fileName} já está pronto para abrir.`, "info");
      O.browserApp.navigate(record, url(p, "/obrigado"));
      return true;
    }
    const other = event.target.closest("[data-prog-other]")?.dataset.progOther;
    if (other) {
      const msg = { zip: "A versão ZIP é portátil. Nesta trilha, baixe o instalador (SETUP).", mac: "Esta versão é para computadores Apple. O OSLab é Windows.", linux: "Esta versão é para Linux. O OSLab é Windows.", arm: "Esta versão é para processadores ARM. Este PC é x64 (Intel).", x86: "Esta versão é para Windows 32 bits. Este PC é 64 bits (x64).", portable: "A versão portátil também funciona, mas nesta trilha baixe a versão Padrão.", edition: "Essa edição tem personagens e vozes. Baixe a Standard Edition.", os: "Escolha a versão para Windows 64 bits, a do botão laranja." }[other];
      O.ui.notify("Versão diferente", msg, "info", 5200);
      return true;
    }
    if (event.target.closest("[data-prog-buy]")) { O.ui.notify("Versão paga", "Compras só com a autorização de um responsável. A versão grátis é suficiente para a trilha.", "info", 5200); return true; }
    if (event.target.closest("[data-prog-bad]")) { O.ui.notify("Cuidado!", "Em um site assim, esse botão baixaria um programa pirata com vírus ou abriria propaganda. Use o site oficial.", "warning", 6200); emit("progs:bad-click", {}); return true; }
    const wiki = event.target.closest("[data-prog-wiki]")?.dataset.progWiki;
    if (wiki) { const p = C().byId(wiki); O.ui.notify(p.name, `Este artigo explica o programa, mas o lugar seguro para baixar é o site oficial: ${p.host}.`, "info", 5200); return true; }
    return false;
  }
  function change(record, event) {
    const offer = event.target.closest("[data-prog-offer]")?.dataset.progOffer;
    if (!offer) return false;
    const p = C().byId("acrobat");
    record.progOffers = record.progOffers || {};
    record.progOffers.acrobat = { ...(record.progOffers.acrobat || Object.fromEntries(p.offers.map(([id]) => [id, true]))), [offer]: event.target.checked };
    emit("progs:offer-site", { id: "acrobat", offer, checked: event.target.checked, remaining: Object.values(record.progOffers.acrobat).filter(Boolean).length });
    return true;
  }
  const submit = () => false;

  O.progSites = { BAD, isHost, render, click, change, submit, searchResults, recordSearch, title, favicon, isKeyword, url: (id, page) => url(C().byId(id), page), splitUrl, pageOf };
})(window);
