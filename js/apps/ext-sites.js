(function createExtSites(global) {
  "use strict";
  // Sites de prática da trilha de extensões + páginas internas do Chrome (chrome://extensions e chrome://settings)
  // + as páginas das próprias extensões (captura do GoFullPage, PDF do Acrobat, nova guia do Momentum).
  const O = global.OSLab = global.OSLab || {};
  const C = () => O.extCatalog, S = () => O.extState;
  const safe = (v) => O.ui.escapeHtml(String(v ?? ""));
  const ui = (n, cls = "") => `<i class="ext-ui ${cls}" aria-hidden="true" style="-webkit-mask-image:url(assets/ext/ui/${n}.svg);mask-image:url(assets/ext/ui/${n}.svg)"></i>`;
  const H = { TECH: "techexplained.org", PORTAL: "portal.aluno.oslab", NEWS: "noticiasdobairro.com.br", AULAS: "aulas.oslab.tv", MARKET: "mercadinhodobairro.com.br", TURBO: "buscaturbo.net", PDFX: "pdf-free-tools.net" };
  const HOSTS = new Set([...Object.values(H), O.extStore?.HOST || "chromewebstore.google.com", "chrome:", "chrome-extension:"]);
  const isHost = (h) => HOSTS.has(String(h || "").toLowerCase());
  const split = (url) => { const clean = String(url || "").replace(/^https?:\/\//, ""); const i = clean.indexOf("/"); return i < 0 ? [clean.toLowerCase(), ""] : [clean.slice(0, i).toLowerCase(), clean.slice(i + 1).replace(/^\/+/, "")]; };
  const pathOf = (record) => split(record.browserState?.currentUrl || record.browserHost)[1].split("?")[0].replace(/\/$/, "");
  const queryOf = (record) => new URLSearchParams(split(record.browserState?.currentUrl || "")[1].split("?")[1] || "");
  const DEMO = { MATRICULA: "20260142", SENHA: "Lab@Redes2026", LOGO: "#1B7F5C" };

  // ---------------- techexplained.org (artigo em inglês para o Google Tradutor) ----------------
  const ARTICLE = [
    ["h1", "How does a computer work?", "Como funciona um computador?"],
    ["p", "A computer is a machine that receives data, processes it and shows the result. It does this millions of times per second.", "Um computador é uma máquina que recebe dados, processa esses dados e mostra o resultado. Ele faz isso milhões de vezes por segundo."],
    ["h2", "The four main parts", "As quatro partes principais"],
    ["p", "The processor (CPU) is the brain of the computer: it runs the instructions of every program.", "O processador (CPU) é o cérebro do computador: ele executa as instruções de todos os programas."],
    ["p", "The memory (RAM) keeps the data that is being used right now. When you turn off the computer, the RAM is cleared.", "A memória (RAM) guarda os dados que estão sendo usados agora. Quando você desliga o computador, a RAM é apagada."],
    ["p", "The storage (SSD or hard drive) keeps your files and programs even when the computer is off.", "O armazenamento (SSD ou HD) guarda seus arquivos e programas mesmo com o computador desligado."],
    ["p", "The motherboard connects everything, and the power supply gives energy to all the parts.", "A placa-mãe conecta tudo, e a fonte de alimentação fornece energia para todas as peças."],
    ["h2", "Tip for technicians", "Dica para técnicos"],
    ["p", "Before opening a computer, always unplug the power cable and touch a metal surface to discharge static electricity.", "Antes de abrir um computador, sempre tire o cabo de energia da tomada e toque numa superfície de metal para descarregar a eletricidade estática."],
  ];
  function tech(record) {
    const tr = S().canRun("translate", H.TECH) && S().data("translate").pages?.[H.TECH] === "pt";
    const t = (en, pt) => safe(tr ? pt : en);
    return `<section class="ext-page tx-site" lang="${tr ? "pt-BR" : "en"}"><header><strong>Tech<b>Explained</b></strong><nav><span>${t("Hardware", "Hardware")}</span><span>${t("Software", "Software")}</span><span>${t("Networks", "Redes")}</span><span>${t("About", "Sobre")}</span></nav></header><main><small class="tx-kicker">${t("BEGINNER GUIDE · 5 MIN READ", "GUIA PARA INICIANTES · 5 MIN DE LEITURA")}</small>${ARTICLE.map(([tag, en, pt]) => `<${tag}>${t(en, pt)}</${tag}>`).join("")}<figure class="tx-figure"><img src="assets/progs/icons/cpuz.png" alt="" onerror="this.remove()" /><figcaption>${t("Every part has a job. Learn them all to become a great technician.", "Cada peça tem uma função. Aprenda todas para se tornar um ótimo técnico.")}</figcaption></figure></main><footer>${t("© 2026 TechExplained · Learning made simple", "© 2026 TechExplained · Aprender de um jeito simples")}</footer></section>`;
  }

  // ---------------- Portal do Aluno ----------------
  const NAV = [["", "Início"], ["biblioteca", "Biblioteca"], ["horario", "Horário"], ["boletim", "Boletim"], ["mensagem", "Fale com o professor"], ["login", "Entrar"]];
  const READ = ["O primeiro computador eletrônico de uso geral, o ENIAC, ficou pronto em 1946 e ocupava uma sala inteira.", "Ele pesava cerca de trinta toneladas e usava milhares de válvulas, que queimavam com frequência.", "Nos anos 1950 surgiram os transistores, muito menores e mais confiáveis que as válvulas.", "Depois vieram os circuitos integrados, que colocaram milhares de transistores num único chip.", "Em 1971 foi lançado o primeiro microprocessador, e o computador começou a caber em cima da mesa.", "Hoje, um celular tem mais poder de processamento do que todos os computadores da época do ENIAC juntos."];
  const LT_TEXT = [["Professor, ontem o computador do laboratório ", null], ["nao", { right: "não", type: "spell", msg: "Possível erro ortográfico." }], [" ligava e eu acho que o problema é na fonte. ", null], ["Agente", { right: "A gente", type: "grammar", msg: "Se a intenção é dizer \"nós\", o correto é \"a gente\" (separado)." }], [" testou o cabo de energia, ", null], ["mais", { right: "mas", type: "grammar", msg: "Use \"mas\" para dar ideia de oposição." }], [" não resolveu. Amanhã eu trago o ", null], ["multimetro", { right: "multímetro", type: "spell", msg: "Possível erro ortográfico." }], [" para a gente medir as tensões da fonte. ", null], ["Obrigado pela atenção", null], [" ", null], ["!", { right: ".", type: "style", msg: "Em mensagens formais, prefira o ponto final." }]];
  function ltText(fixed = {}, apply = true) { return LT_TEXT.map(([txt, err], i) => (err && apply && fixed[i] ? err.right : txt)).join(""); }
  function portalHead(path) {
    const logged = S().data("_portal").logged;
    return `<header class="pa-head"><span class="pa-logo" data-cz="${DEMO.LOGO}" style="background:${DEMO.LOGO}" title="Portal do Aluno">PA</span><span class="pa-brand"><strong>Portal do Aluno</strong><small>Escola Técnica OSLab · 2º ano</small></span><nav>${NAV.map(([p, n]) => p === "login" && logged ? `<button type="button" data-ext-portal-logout title="Matrícula ${DEMO.MATRICULA}">Sair</button>` : `<button type="button" class="${path === p ? "is-on" : ""}" data-browser-go="${H.PORTAL}${p ? "/" + p : ""}">${n}</button>`).join("")}</nav></header>`;
  }
  function portal(record) {
    const path = pathOf(record), data = S().data("_portal");
    let main;
    if (path === "biblioteca") main = `<article class="pa-article" data-ra-root><small>BIBLIOTECA · HISTÓRIA DA INFORMÁTICA</small><h1>A história do computador</h1>${READ.map((s, i) => `<p><span data-ra="${i}">${safe(s)}</span></p>`).join("")}<p class="pa-note">Dica: use uma extensão de leitura em voz alta para ouvir este texto.</p></article>`;
    else if (path === "horario") {
      const days = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"], subj = ["Redes de computadores", "Sistemas Operacionais", "Informática Aplicada", "Suporte Técnico", "Diagnóstico de Sistemas", "Matemática", "Português", "Física", "Tópicos avançados de redes", "Educação Física"];
      const rows = ["07:00", "07:50", "08:40", "09:50", "10:40", "11:30"].map((h, r) => `<tr><th>${h}</th>${days.map((_, d) => `<td><span class="pa-sub s${(r * 3 + d * 2) % 10}">${subj[(r * 3 + d * 2) % 10]}</span></td>`).join("")}</tr>`).join("");
      const provas = [["08/12", "Redes de computadores", "Prova prática: cabeamento e crimpagem"], ["09/12", "Sistemas Operacionais", "Instalação do Windows e do Linux"], ["10/12", "Informática Aplicada", "Planilhas e funções"], ["11/12", "Suporte Técnico", "Atendimento ao usuário (simulação)"], ["12/12", "Diagnóstico de Sistemas", "Teste de fonte e memória"], ["15/12", "Tópicos avançados de redes", "VLAN e roteamento"], ["16/12", "Matemática", "Funções e gráficos"], ["17/12", "Português", "Redação técnica"], ["18/12", "Física", "Eletricidade básica"], ["19/12", "Recuperação", "Todas as disciplinas"]];
      main = `<section class="pa-sched"><small>2º ANO B · MANUTENÇÃO E SUPORTE EM INFORMÁTICA</small><h1>Horário de aulas e calendário de provas</h1><p>A página é comprida: para guardar tudo numa imagem só, use uma extensão de captura de página inteira.</p><table class="pa-table"><thead><tr><th>Horário</th>${days.map((d) => `<th>${d}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table><h2>Calendário de provas — dezembro</h2><table class="pa-table is-list"><thead><tr><th>Data</th><th>Disciplina</th><th>Conteúdo</th></tr></thead><tbody>${provas.map(([d, s, c]) => `<tr><td><b>${d}</b></td><td>${s}</td><td>${c}</td></tr>`).join("")}</tbody></table><h2>Avisos</h2><ul class="pa-list"><li>Traga o kit de ferramentas nas aulas práticas de Redes.</li><li>O laboratório 2 fica fechado na quinta (manutenção da rede elétrica).</li><li>A entrega do projeto final de Suporte Técnico é até 19/12.</li><li>Os boletins ficam disponíveis no portal depois do conselho de classe.</li></ul><footer class="pa-end">Fim do horário · Atualizado em 2 de dezembro de 2026</footer></section>`;
    } else if (path === "boletim") {
      const notas = [["Redes de computadores", 8.5, 9, 7.5], ["Sistemas Operacionais", 9, 8, 8.5], ["Informática Aplicada", 10, 9.5, 9], ["Suporte Técnico e Atendimento", 7, 8.5, 9], ["Diagnóstico de Sistemas e Redes", 8, 7, 8], ["Tópicos avançados de redes", 6.5, 8, 7.5]];
      main = `<section class="pa-sched"><small>BOLETIM 2026 · 2º ANO B</small><h1>Boletim de Fernando</h1><p>Matrícula ${DEMO.MATRICULA} · Curso Técnico em Manutenção e Suporte em Informática</p><table class="pa-table is-list"><thead><tr><th>Disciplina</th><th>1º bim.</th><th>2º bim.</th><th>3º bim.</th><th>Média</th><th>Situação</th></tr></thead><tbody>${notas.map(([d, ...n]) => { const m = n.reduce((a, b) => a + b, 0) / n.length; return `<tr><td>${d}</td>${n.map((x) => `<td>${x.toFixed(1).replace(".", ",")}</td>`).join("")}<td><b>${m.toFixed(1).replace(".", ",")}</b></td><td><span class="pa-ok">Aprovado</span></td></tr>`; }).join("")}</tbody></table><p class="pa-note">Para guardar ou imprimir o boletim, converta esta página em PDF.</p></section>`;
    } else if (path === "mensagem") {
      const lt = S().canRun("languagetool", H.PORTAL), fixed = S().data("languagetool").fixed || {};
      const errors = LT_TEXT.map(([, e], i) => (e && !fixed[i] ? i : -1)).filter((i) => i >= 0);
      const editor = lt ? `<div class="lt-editor" data-lt-editor tabindex="0" aria-label="Mensagem">${LT_TEXT.map(([txt, e], i) => (!e ? safe(txt) : fixed[i] ? `<span class="lt-fixed">${safe(e.right)}</span>` : `<span class="lt-err is-${e.type}" data-lt-err="${i}">${safe(txt)}</span>`)).join("")}${record.ltCard != null && LT_TEXT[record.ltCard]?.[1] && !fixed[record.ltCard] ? ltCard(record.ltCard) : ""}<button type="button" class="lt-badge ${errors.length ? "" : "is-ok"}" data-lt-badge title="LanguageTool">${errors.length ? errors.length : ui("check")}</button></div>` : `<textarea name="msg" rows="6" data-pa-msg>${safe(ltText({}, false))}</textarea>`;
      main = `<section class="pa-form"><small>MENSAGENS</small><h1>Fale com o professor</h1>${data.sent ? `<div class="pa-sent">${ui("check_circle")}<span><strong>Mensagem enviada!</strong><small>O professor Fernando vai responder pelo portal.</small></span></div>` : ""}<form data-pa-msg-form><label>Para<input value="Prof. de Diagnóstico de Sistemas" readonly /></label><label>Assunto<input value="Computador do laboratório não liga" readonly /></label><label class="pa-msg-label">Mensagem${editor}</label><button type="submit" class="pa-btn">Enviar mensagem</button></form></section>`;
    } else if (path === "login") {
      const bw = S().canRun("bitwarden", H.PORTAL) && S().data("bitwarden").account;
      main = data.logged ? `<section class="pa-form"><div class="pa-sent">${ui("check_circle")}<span><strong>Você entrou no Portal do Aluno</strong><small>Matrícula ${DEMO.MATRICULA}. Clique em Sair, no menu, para sair.</small></span></div></section>` : `<section class="pa-form pa-login"><span class="pa-logo is-big" style="background:${DEMO.LOGO}">PA</span><h1>Entrar no Portal do Aluno</h1><form data-pa-login autocomplete="off"><label>Matrícula<input name="user" value="${safe(record.paFill?.user || "")}" inputmode="numeric" ${bw ? 'class="bw-field"' : ""} /></label><label>Senha<input name="pass" type="password" value="${safe(record.paFill?.pass || "")}" ${bw ? 'class="bw-field"' : ""} /></label>${record.paError ? `<p class="pa-error">${safe(record.paError)}</p>` : ""}<button type="submit" class="pa-btn">Entrar</button><small>Esqueceu a senha? Procure a secretaria.</small></form></section>`;
    } else {
      main = `<section class="pa-home"><div class="pa-hero"><h1>Bem-vindo ao Portal do Aluno</h1><p>Horários, notas, biblioteca e mensagens da Escola Técnica OSLab.</p></div><div class="pa-cards">${[["biblioteca", "menu_book", "Biblioteca", "Textos para estudar"], ["horario", "event_note", "Horário", "Aulas e provas de dezembro"], ["boletim", "description", "Boletim", "Notas do ano"], ["mensagem", "mail", "Fale com o professor", "Mande uma mensagem"]].map(([p, ic, t, d]) => `<button type="button" data-browser-go="${H.PORTAL}/${p}">${ui(ic === "menu_book" ? "school" : ic)}<strong>${t}</strong><small>${d}</small></button>`).join("")}</div><section class="pa-news"><h2>Avisos</h2><article><b>02/12</b> Semana de provas começa dia 08. Confira o horário.</article><article><b>28/11</b> Laboratório 2 com computadores novos: extensões só da Chrome Web Store oficial!</article></section></section>`;
    }
    return `<section class="ext-page pa-site">${portalHead(path)}<main class="pa-main">${main}</main><footer class="pa-foot">Escola Técnica OSLab · Portal do Aluno · ambiente de demonstração</footer>${bwBar(record)}</section>`;
  }
  function ltCard(i) {
    const e = LT_TEXT[i][1];
    return `<div class="lt-card" role="dialog"><header><i class="lt-dot is-${e.type}"></i><strong>${e.type === "spell" ? "Ortografia" : e.type === "grammar" ? "Gramática" : "Estilo"}</strong><img src="${C().byId("languagetool").icon}" alt="" /></header><p>${safe(e.msg)}</p><button type="button" class="lt-fix" data-lt-fix="${i}">${safe(e.right)}</button><footer><button type="button" data-lt-ignore="${i}">Ignorar</button><span>LanguageTool</span></footer></div>`;
  }
  function bwBar(record) {
    if (!record.bwOffer) return "";
    return `<div class="bw-bar" role="alert"><img src="${C().byId("bitwarden").icon}" alt="" /><span><strong>Deseja que o Bitwarden lembre esta senha para você?</strong><small>${safe(H.PORTAL)} · ${safe(record.bwOffer.user)}</small></span><button type="button" class="bw-btn" data-bw-save>Salvar</button><button type="button" class="bw-btn is-text" data-bw-never>Nunca</button><button type="button" class="bw-x" data-bw-never aria-label="Fechar">${ui("close")}</button></div>`;
  }

  // ---------------- Notícias do Bairro (anúncios para o uBlock Origin Lite) ----------------
  function ubolLevel(host) { if (!S().canRun("ubol", host)) return 0; const d = S().data("ubol"); return d.levels?.[host] ?? d.def ?? 2; }
  function ad(level, cls, html) {
    if (level >= 2) return "";
    if (level === 1) return `<div class="nb-ad-empty ${cls}" aria-hidden="true"></div>`;
    return `<div class="nb-ad ${cls}">${html}<small>Publicidade</small></div>`;
  }
  function news(record) {
    const lv = ubolLevel(H.NEWS);
    const items = [["Feira de tecnologia da escola acontece no sábado", "Alunos do curso técnico vão mostrar projetos de redes, robótica e manutenção de computadores."], ["Prefeitura amplia Wi-Fi gratuito nas praças", "Mais 12 pontos de acesso foram instalados no bairro. Veja como se conectar com segurança."], ["Golpe do falso suporte técnico: saiba se proteger", "Criminosos ligam dizendo ser da operadora e pedem para instalar programas de acesso remoto."], ["Oficina gratuita de conserto de celulares", "As inscrições vão até sexta-feira na associação de moradores."]];
    return `<section class="ext-page nb-site">${ad(lv, "is-top", `<div class="nb-ad-art is-car"><b>SUPER OFERTA</b><span>Carro 0 km com parcelas de R$ 99</span><em>CLIQUE AQUI</em></div>`)}<header class="nb-head"><strong>Notícias <span>do Bairro</span></strong><nav><span>Cidade</span><span>Tecnologia</span><span>Esportes</span><span>Empregos</span></nav></header><div class="nb-layout"><main>${items.map(([t, d], i) => `<article class="nb-item"><span class="nb-thumb t${i}"></span><span><h2>${safe(t)}</h2><p>${safe(d)}</p><small>Há ${i + 1} h · Redação</small></span></article>${i === 1 ? ad(lv, "is-mid", `<div class="nb-ad-art is-game"><b>JOGUE AGORA</b><span>O jogo que todo mundo está viciado!</span><em>BAIXAR GRÁTIS</em></div>`) : ""}`).join("")}</main><aside>${ad(lv, "is-side", `<div class="nb-ad-art is-loan"><b>EMPRÉSTIMO NA HORA</b><span>Sem consulta!</span><em>QUERO</em></div>`)}${ad(lv, "is-side", `<div class="nb-ad-art is-diet"><b>PERCA 10 KG</b><span>Com este truque simples</span><em>SAIBA MAIS</em></div>`)}<section class="nb-box"><h3>Mais lidas</h3><ol><li>Horário dos ônibus muda em dezembro</li><li>Escola abre vagas para o curso técnico</li><li>Como economizar energia em casa</li></ol></section></aside></div>${lv >= 2 || record.nbPopupClosed ? "" : `<div class="nb-pop"><div><button type="button" data-nb-pop-close aria-label="Fechar">${ui("close")}</button><b>PARABÉNS!!!</b><span>Você foi o visitante 1.000.000 e ganhou um celular novo!</span><em>RESGATAR PRÊMIO</em><small>Anúncio</small></div></div>`}${lv >= 3 || record.nbCookie ? "" : `<div class="nb-cookie"><span>Usamos cookies para personalizar anúncios e analisar o tráfego. Ao continuar, você concorda.</span><button type="button" data-nb-cookie>Aceitar</button></div>`}</section>`;
  }
  // ---------------- Aulas OSLab TV (detecta bloqueador de anúncios) ----------------
  function aulas(record) {
    const lv = ubolLevel(H.AULAS), playing = record.aulasPlaying && lv === 0;
    return `<section class="ext-page av-site"><header><strong>Aulas<b>OSLab</b><small>TV</small></strong><nav><span>Hardware</span><span>Redes</span><span>Sistemas</span></nav></header><main><div class="av-player">${lv > 0 ? `<div class="av-block">${ui("block")}<h2>Bloqueador de anúncios detectado</h2><p>Nossas videoaulas são gratuitas graças aos anúncios. Desative o bloqueador neste site para assistir.</p><small>Se usar o uBlock Origin Lite: clique no ícone dele e escolha <b>Sem filtragem</b> para ${H.AULAS}.</small></div>` : playing ? `<div class="av-video is-on"><span class="av-scene"></span><div class="av-bar"><i></i></div><small>Reproduzindo · Montagem de PC: encaixando a memória RAM</small></div>` : `<button type="button" class="av-video" data-av-play><span class="av-scene"></span><span class="av-play">${ui("play_arrow")}</span><small>Videoaula 07 · Montagem de PC (12:48)</small></button>`}</div><h1>Montagem de PC: encaixando a memória RAM</h1><p>Professor Fernando mostra como identificar o slot certo, alinhar o chanfro e travar o pente de memória.</p></main></section>`;
  }

  // ---------------- Mercadinho do Bairro (Wappalyzer e Dark Reader) ----------------
  const PRODUCTS = [["Banana prata (kg)", "R$ 5,99", "#f9d64a"], ["Tomate (kg)", "R$ 7,49", "#e53935"], ["Alface crespa", "R$ 3,50", "#43a047"], ["Laranja pera (kg)", "R$ 4,99", "#fb8c00"], ["Uva roxa (500 g)", "R$ 9,90", "#6a1b9a"], ["Limão (kg)", "R$ 3,99", "#7cb342"], ["Pão francês (kg)", "R$ 14,90", "#c68642"], ["Leite integral 1 L", "R$ 5,29", "#eceff1"]];
  function market() {
    return `<section class="ext-page mk-site"><header><span class="mk-logo">MB</span><strong>Mercadinho do Bairro</strong><form class="mk-search" onsubmit="return false"><input placeholder="Buscar produtos" aria-label="Buscar produtos" /></form><span class="mk-cart">${ui("shopping_bag")} Carrinho (0)</span></header><div class="mk-banner"><b>Hortifrúti fresquinho</b><span>Entrega grátis no bairro acima de R$ 50</span></div><main class="mk-grid">${PRODUCTS.map(([n, p, c]) => `<article><span class="mk-photo" style="--c:${c}"><i></i></span><strong>${n}</strong><span>${p}</span><button type="button">Adicionar</button></article>`).join("")}</main><footer>Mercadinho do Bairro · Pagamento seguro · Pedido pelo site ou pelo WhatsApp</footer></section>`;
  }

  // ---------------- Busca Turbo (sequestrador de pesquisa) e site falso de PDF ----------------
  function turbo(record) {
    const q = queryOf(record).get("q") || "";
    const box = `<form class="bt-search" data-bt-search><input name="q" value="${safe(q)}" placeholder="Pesquise com a Busca Turbo" aria-label="Pesquisar" /><button type="submit">${ui("search")}</button></form>`;
    if (!q) return `<section class="ext-page bt-site is-home"><img src="${C().byId("buscaturbo").icon}" alt="" /><h1>Busca <b>Turbo</b></h1>${box}<p>${ui("bolt")} Pesquisa turbinada · Ofertas exclusivas</p><div class="bt-ads"><span>Otimizador de PC GRÁTIS</span><span>Jogos sem download</span><span>Ganhe dinheiro em casa</span></div></section>`;
    return `<section class="ext-page bt-site"><header><img src="${C().byId("buscaturbo").icon}" alt="" /><b>Busca Turbo</b>${box}</header><main><p class="bt-count">Resultados para <b>${safe(q)}</b></p>${["Baixe o Otimizador de PC Turbo — deixe seu computador 300% mais rápido", "Ofertas imperdíveis: celulares com até 90% de desconto", `${safe(q)} — veja agora no Portal de Ofertas`].map((t) => `<article class="bt-ad"><small>Patrocinado · ofertas-turbo.click</small><h2>${t}</h2><p>Clique aqui e aproveite antes que acabe!</p></article>`).join("")}<article><small>pt.wikipedia.org</small><h2>${safe(q)} – Wikipédia</h2><p>Resultado orgânico misturado com anúncios. Repare: esta página não é o Google.</p></article></main></section>`;
  }
  const pdfx = () => `<section class="ext-page px-fake"><h1>PDF Free Tools</h1><div class="px-fake-ads"><span>BAIXAR CONVERSOR (.exe)</span><span>Seu PC está lento! Clique aqui</span><span>Ganhe um celular</span></div><p>Para converter, baixe nosso programa e desative o antivírus.</p></section>`;

  // ---------------- chrome://extensions ----------------
  function navChrome(active) {
    return `<aside class="ce-nav"><button type="button" class="${active === "list" ? "is-on" : ""}" data-browser-go="chrome://extensions">${ui("extension")}Minhas extensões</button><button type="button" class="${active === "shortcuts" ? "is-on" : ""}" data-browser-go="chrome://extensions/shortcuts">${ui("keyboard")}Atalhos do teclado</button><hr /><button type="button" class="ce-store" data-browser-go="${O.extStore.HOST}"><img src="${O.extStore.LOGO}" alt="" /><span>Descubra mais extensões e temas na <u>Chrome Web Store</u></span></button></aside>`;
  }
  const toggle = (attr, on, label) => `<button type="button" role="switch" aria-checked="${on}" class="ce-switch ${on ? "is-on" : ""}" ${attr} aria-label="${safe(label)}"><i></i></button>`;
  function review() {
    const ids = S().flagged();
    if (!ids.length) return "";
    return `<section class="ce-review"><header>${ui("gpp_maybe")}<span><h2>Revise ${ids.length} ${ids.length > 1 ? "extensões" : "extensão"}</h2><p>${ids.length > 1 ? "Estas extensões podem não ser seguras. Elas podem conter malware, violar as políticas da Chrome Web Store ou ter sido despublicadas pelo desenvolvedor." : "Esta extensão pode não ser segura. Ela pode conter malware, violar as políticas da Chrome Web Store ou ter sido despublicada pelo desenvolvedor."}</p></span><button type="button" class="ce-btn" data-ce-remove-all>Remover todas</button></header>${ids.map((id) => { const e = C().byId(id); return `<div class="ce-review-row"><img src="${e.icon}" alt="" /><span><strong>${safe(e.name)}</strong><small>${safe(e.flag)}</small></span><button type="button" class="ce-btn is-text" data-ce-keep="${id}">Manter</button><button type="button" class="ce-btn" data-ce-remove="${id}" data-ce-via="review">Remover</button></div>`; }).join("")}</section>`;
  }
  function extensionsPage(record) {
    const q = queryOf(record), id = q.get("id"), path = pathOf(record);
    const dev = S().devMode;
    const head = `<header class="ce-head"><span class="ce-title">${ui("menu")}<b>Extensões</b></span><form class="ce-find" data-ce-find onsubmit="return false">${ui("search")}<input name="q" value="${safe(record.ceFilter || "")}" placeholder="Pesquisar extensões" aria-label="Pesquisar extensões" data-ce-filter /></form><label class="ce-dev"><span>Modo do desenvolvedor</span>${toggle("data-ce-dev", dev, "Modo do desenvolvedor")}</label></header>${dev ? `<div class="ce-devbar"><button type="button" class="ce-btn is-outline" data-ce-devtool>Carregar sem compactação</button><button type="button" class="ce-btn is-outline" data-ce-devtool>Compactar extensão</button><button type="button" class="ce-btn is-outline" data-ce-devtool>Atualizar</button></div>` : ""}`;
    if (path === "extensions/shortcuts") return `<section class="ext-page ce-page">${head}<div class="ce-layout">${navChrome("shortcuts")}<main><section class="ce-card-wide"><h2>Atalhos do teclado</h2>${S().list().filter((x) => x.enabled).map((x) => `<div class="ce-kv"><span><img src="${x.ext.icon}" alt="" />${safe(x.ext.name)}</span><span class="ce-muted">${x.id === "gofullpage" ? "Alt+Shift+P" : "Não definido"}</span></div>`).join("") || '<p class="ce-muted">Nenhuma extensão instalada.</p>'}</section></main></div></section>`;
    const x = id && S().entry(id) ? { id, ...S().entry(id), ext: C().byId(id) } : null;
    if (x) {
      const e = x.ext, host = record.ceHostHint || H.PORTAL;
      const access = x.access === "none" ? `<p class="ce-muted">Esta extensão não precisa de permissão especial para ler e alterar os dados do site.</p>` : `<select data-ce-access="${id}" aria-label="Acesso ao site"><option value="click" ${x.access === "click" ? "selected" : ""}>Ao clicar</option><option value="site" ${x.access === "site" ? "selected" : ""}>Em sites específicos${x.access === "site" && x.sites[0] ? ` (${safe(x.sites[0])})` : ""}</option><option value="all" ${x.access === "all" ? "selected" : ""}>Em todos os sites</option></select>`;
      return `<section class="ext-page ce-page">${head}<div class="ce-layout">${navChrome("list")}<main><section class="ce-detail"><header><button type="button" class="ce-back" data-browser-go="chrome://extensions" aria-label="Voltar">${ui("arrow_back")}</button><img src="${e.icon}" alt="" /><h2>${safe(e.name)}</h2></header>
        <div class="ce-kv"><span>${x.enabled ? "Ligada" : "Desligada"}</span>${toggle(`data-ce-enable="${id}"`, x.enabled, "Ligar ou desligar")}</div>
        ${x.ext.flag ? `<div class="ce-warn">${ui("gpp_bad")}<span>${safe(x.ext.flag)}</span></div>` : ""}
        <div class="ce-kv is-col"><b>Descrição</b><span>${safe(e.short)}</span></div><div class="ce-kv"><b>Versão</b><span>${safe(e.version)}</span></div><div class="ce-kv"><b>Tamanho</b><span>${safe(e.size)}</span></div>${dev ? `<div class="ce-kv"><b>ID</b><span class="ce-mono">${safe(e.cid)}</span></div>` : ""}
        <div class="ce-kv is-col"><b>Permissões</b>${e.perms.length ? `<ul>${e.perms.map((p) => `<li>${safe(p)}</li>`).join("")}</ul>` : '<span class="ce-muted">Esta extensão não exige permissões especiais.</span>'}</div>
        <div class="ce-kv is-col"><b>Acesso ao site</b><span class="ce-muted">Permitir que esta extensão leia e altere todos os seus dados nos sites que você visita:</span>${access}</div>
        <div class="ce-kv"><span><b>Permitir no modo de navegação anônima</b><small class="ce-muted">Aviso: o Google Chrome não pode impedir que extensões registrem seu histórico de navegação.</small></span>${toggle(`data-ce-incognito="${id}"`, x.incognito, "Permitir no modo anônimo")}</div>
        <div class="ce-kv"><b>Fixar na barra de ferramentas</b>${toggle(`data-ce-pin="${id}"`, x.pinned, "Fixar na barra de ferramentas")}</div>
        ${e.listed ? `<button type="button" class="ce-row-link" data-browser-go="${C().url(e)}"><span>Ver na Chrome Web Store</span>${ui("open_in_new")}</button>` : ""}<div class="ce-kv"><b>Origem</b><span>${safe(x.source === "store" ? "Chrome Web Store" : e.source || "Adicionada por terceiros")}</span></div>
        <button type="button" class="ce-row-link is-danger" data-ce-remove="${id}" data-ce-via="details"><span>Remover extensão</span>${ui("chevron_right")}</button></section></main></div></section>`;
    }
    const f = C().norm(record.ceFilter || "");
    const items = S().list().filter((x) => !f || C().norm(x.ext.name).includes(f));
    const cards = items.map((x) => `<article class="ce-card ${x.enabled ? "" : "is-off"}"><div class="ce-card-top"><img src="${x.ext.icon}" alt="" /><span><strong>${safe(x.ext.name)}${dev ? ` <small>${safe(x.ext.version)}</small>` : ""}</strong><p>${safe(x.ext.short)}</p>${dev ? `<small class="ce-mono">ID: ${safe(x.ext.cid)}</small>` : ""}${x.ext.flag && !S().kept(x.id) ? `<small class="ce-flag">${ui("warning-fill")}${safe(x.ext.flag)}</small>` : ""}</span></div><div class="ce-card-actions"><button type="button" class="ce-btn is-outline" data-browser-go="chrome://extensions/?id=${x.id}">Detalhes</button><button type="button" class="ce-btn is-outline" data-ce-remove="${x.id}" data-ce-via="card">Remover</button>${toggle(`data-ce-enable="${x.id}"`, x.enabled, `Ligar ou desligar ${x.ext.name}`)}</div></article>`).join("");
    return `<section class="ext-page ce-page">${head}<div class="ce-layout">${navChrome("list")}<main>${review()}${items.length ? `<div class="ce-grid">${cards}</div>` : `<div class="ce-empty">${ui("extension")}<p>${f ? "Nenhuma extensão encontrada." : "Você ainda não tem extensões."}</p><button type="button" class="ce-btn" data-browser-go="${O.extStore.HOST}">Descobrir extensões</button></div>`}</main></div></section>`;
  }

  // ---------------- chrome://settings ----------------
  const ENGINES = ["Google", "Bing", "Yahoo!", "DuckDuckGo", "Ecosia"];
  function settings(record) {
    const path = pathOf(record).replace(/^settings\/?/, "");
    const hj = S().hijacker("search"), hje = hj && C().byId(hj);
    const managed = (what) => hje ? `<div class="cs-managed"><img src="${hje.icon}" alt="" /><span>A extensão <b>${safe(hje.name)}</b> está controlando esta configuração${what ? ` (${what})` : ""}</span><button type="button" class="ce-btn" data-cs-disable="${hj}">Desativar</button></div>` : "";
    const nav = [["", "person", "Você e o Google"], ["autofill", "key", "Preenchimento automático e senhas"], ["privacy", "shield", "Privacidade e segurança"], ["performance", "speed", "Desempenho"], ["appearance", "palette", "Aparência"], ["search", "search", "Mecanismo de pesquisa"], ["defaultBrowser", "language", "Navegador padrão"], ["onStartup", "refresh", "Na inicialização"]];
    const engine = S().data("_chrome").engine || "Google";
    const sec = {
      search: `<section class="cs-card" data-site-anchor="search"><h2>Mecanismo de pesquisa</h2>${managed("")}<div class="cs-row"><span>Mecanismo de pesquisa usado na <a>barra de endereço</a></span><select data-cs-engine ${hje ? "disabled" : ""}>${(hje ? ["Busca Turbo"] : ENGINES).map((n) => `<option ${n === engine ? "selected" : ""}>${n}</option>`).join("")}</select></div><div class="cs-row is-link"><span>Gerenciar mecanismos de pesquisa e pesquisa no site</span>${ui("chevron_right")}</div></section>`,
      onStartup: `<section class="cs-card" data-site-anchor="onStartup"><h2>Na inicialização</h2>${S().hijacker("ntp") && C().byId(S().hijacker("ntp")).hijack ? managed("página inicial e nova guia") : ""}<label class="cs-radio"><input type="radio" name="st" checked /> Abrir a página Nova guia</label><label class="cs-radio"><input type="radio" name="st" /> Continuar de onde você parou</label><label class="cs-radio"><input type="radio" name="st" /> Abrir uma página específica ou um conjunto de páginas</label></section>`,
      privacy: `<section class="cs-card" data-site-anchor="privacy"><h2>Privacidade e segurança</h2><button type="button" class="cs-row is-link" data-browser-go="chrome://settings/safetyCheck"><span>${ui("shield_lock")}<span><b>Verificação de segurança</b><small>O Chrome verifica regularmente se o navegador tem as configurações mais seguras</small></span></span>${ui("chevron_right")}</button><div class="cs-row is-link"><span>${ui("delete")}<span><b>Excluir dados de navegação</b><small>Excluir histórico, cookies, cache e mais</small></span></span>${ui("chevron_right")}</div><div class="cs-row is-link"><span>${ui("lock")}<span><b>Segurança</b><small>Navegação segura (proteção contra sites perigosos) e outras configurações de segurança</small></span></span>${ui("chevron_right")}</div></section>`,
      "": `<section class="cs-card" data-site-anchor="you"><h2>Você e o Google</h2><div class="cs-row"><span class="cs-user"><img src="assets/icons/avatar.webp" alt="" /><span><b>Fernando</b><small>aluno@oslab.edu</small></span></span><span class="ce-muted">Sincronização ativada</span></div></section>`,
      appearance: `<section class="cs-card" data-site-anchor="appearance"><h2>Aparência</h2><div class="cs-row"><span>Tema</span><button type="button" class="ce-btn is-outline" data-chrome-customize>Personalizar o Chrome</button></div><div class="cs-row"><span>Mostrar botão "Página inicial"</span>${toggle("", false, "Página inicial")}</div></section>`,
    };
    if (path === "safetyCheck") {
      const st = record.csSafety, flagged = S().flagged();
      const rows = st === "done" ? `<div class="cs-res">${ui("check_circle", "is-ok")}<span><b>Atualizações</b><small>O Chrome está atualizado</small></span></div><div class="cs-res">${ui("check_circle", "is-ok")}<span><b>Senhas</b><small>Nenhuma senha comprometida</small></span></div><div class="cs-res">${ui("check_circle", "is-ok")}<span><b>Navegação segura</b><small>A Proteção padrão está ativada</small></span></div><div class="cs-res">${flagged.length ? ui("warning-fill", "is-bad") : ui("check_circle", "is-ok")}<span><b>Extensões</b><small>${flagged.length ? `${flagged.length} ${flagged.length > 1 ? "extensões potencialmente prejudiciais estão ativadas" : "extensão potencialmente prejudicial está ativada"}. Você também pode removê-${flagged.length > 1 ? "las" : "la"}.` : "Você está protegido contra extensões potencialmente prejudiciais"}</small></span>${flagged.length ? `<button type="button" class="ce-btn" data-browser-go="chrome://extensions">Revisar</button>` : ""}</div>` : st === "running" ? `<div class="cs-res">${ui("autorenew", "is-spin")}<span><b>Verificando…</b><small>Atualizações, senhas, navegação segura e extensões</small></span></div>` : "";
      return `<section class="ext-page cs-page"><header class="cs-head">${ui("menu")}<b>Configurações</b><span class="cs-find">${ui("search")}Pesquisar configurações</span></header><div class="ce-layout"><aside class="ce-nav">${nav.map(([p, ic, n]) => `<button type="button" class="${p === "privacy" ? "is-on" : ""}" data-browser-go="chrome://settings/${p}">${ui(ic)}${n}</button>`).join("")}<hr /><button type="button" data-browser-go="chrome://extensions">${ui("extension")}Extensões ${ui("open_in_new", "is-sm")}</button></aside><main><section class="cs-card"><header class="cs-sc-head"><button type="button" class="ce-back" data-browser-go="chrome://settings/privacy" aria-label="Voltar">${ui("arrow_back")}</button><h2>Verificação de segurança</h2></header><div class="cs-row"><span>${ui("shield_lock")}<span>O Chrome pode ajudar a proteger você contra violações de dados, extensões nocivas e muito mais</span></span><button type="button" class="ce-btn" data-cs-check ${st === "running" ? "disabled" : ""}>${st === "done" ? "Verificar de novo" : "Verificar agora"}</button></div>${rows}</section></main></div></section>`;
    }
    const order = path === "search" ? ["search"] : path === "onStartup" ? ["onStartup"] : path === "privacy" ? ["privacy"] : path === "appearance" ? ["appearance"] : ["", "privacy", "appearance", "search", "onStartup"];
    return `<section class="ext-page cs-page"><header class="cs-head">${ui("menu")}<b>Configurações</b><span class="cs-find">${ui("search")}Pesquisar configurações</span></header><div class="ce-layout"><aside class="ce-nav">${nav.map(([p, ic, n]) => `<button type="button" class="${p === path ? "is-on" : ""}" data-browser-go="chrome://settings${p ? "/" + p : ""}">${ui(ic)}${n}</button>`).join("")}<hr /><button type="button" data-browser-go="chrome://extensions">${ui("extension")}Extensões ${ui("open_in_new", "is-sm")}</button><button type="button">${ui("info")}Sobre o Google Chrome</button></aside><main>${order.map((k) => sec[k] || "").join("")}</main></div></section>`;
  }

  // ---------------- páginas das extensões (chrome-extension://) ----------------
  function extPage(record) {
    const [, rest] = split(record.browserState?.currentUrl || "");
    const [extId, page] = rest.replace(/^\/+/, "").split("/");
    const cap = O.extBrowser?.capture?.(record);
    if (extId === "gofullpage") {
      const name = cap?.file || "screencapture.png";
      return `<section class="ext-page gfp-page"><header><img src="${C().byId("gofullpage").icon}" alt="" /><span><b>GoFullPage</b><small>${safe(name)}</small></span><span class="gfp-tools"><button type="button" title="Editar" data-gfp="edit">${ui("edit")}</button><button type="button" title="Baixar PDF" data-gfp="pdf">${ui("picture_as_pdf")}</button><button type="button" class="gfp-dl" title="Baixar imagem" data-gfp="png">${ui("download")}<span>Baixar</span></button><button type="button" title="Excluir" data-gfp="delete">${ui("delete")}</button></span></header>${record.gfpSaved ? `<div class="gfp-saved">${ui("check_circle")}Arquivo salvo em <b>Downloads</b>: ${safe(record.gfpSaved)}</div>` : ""}<main>${cap ? `<div class="gfp-shot"><div class="gfp-inner">${cap.html}</div></div>` : `<p class="gfp-empty">Nenhuma captura. Abra um site e clique no ícone do GoFullPage.</p>`}</main></section>`;
    }
    if (extId === "acrobat") {
      return `<section class="ext-page acr-page"><header><img src="${C().byId("acrobat").icon}" alt="" /><b>Adobe Acrobat</b><span class="acr-file">${safe(cap?.pdf || "documento.pdf")}</span><span class="acr-tools"><button type="button">${ui("edit_note")}Preencher e assinar</button><button type="button">${ui("chat")}Comentar</button><button type="button">${ui("print")}</button><button type="button">${ui("download")}</button></span></header><main>${cap ? `<div class="acr-paper"><div class="gfp-inner">${cap.html}</div></div>` : ""}</main></section>`;
    }
    if (extId === "momentum") {
      const h = new Date();
      return `<section class="ext-page mo-page"><div class="mo-clock">${String(h.getHours()).padStart(2, "0")}:${String(h.getMinutes()).padStart(2, "0")}</div><h1>Boa ${h.getHours() < 12 ? "manhã" : h.getHours() < 18 ? "tarde" : "noite"}, Fernando.</h1><p>Qual é o seu foco principal hoje?</p><input aria-label="Foco principal" /><footer><span>Momentum</span><q>Pequenos passos todos os dias.</q></footer></section>`;
    }
    return `<section class="ext-page ce-page"><div class="ce-empty">${ui("extension")}<p>Esta página da extensão não está disponível.</p></div></section>`;
  }

  function render(record) {
    const host = record.browserHost;
    if (host === O.extStore.HOST) return O.extStore.render(record);
    if (host === "chrome:") { const p = pathOf(record); return p.startsWith("settings") ? settings(record) : extensionsPage(record); }
    if (host === "chrome-extension:") return extPage(record);
    if (host === H.TECH) return tech(record);
    if (host === H.PORTAL) return portal(record);
    if (host === H.NEWS) return news(record);
    if (host === H.AULAS) return aulas(record);
    if (host === H.MARKET) return market();
    if (host === H.TURBO) return turbo(record);
    if (host === H.PDFX) return pdfx();
    return "";
  }
  const rerender = (r) => O.browserApp.render(r);
  function click(record, event) {
    const t = event.target;
    if (O.extStore.click(record, event)) return true;
    if (!t.closest(".ext-page")) return false;
    const errI = t.closest("[data-lt-err]")?.dataset.ltErr;
    if (errI != null) { record.ltCard = Number(errI); rerender(record); return true; }
    const fix = t.closest("[data-lt-fix]")?.dataset.ltFix;
    if (fix != null) { const f = { ...(S().data("languagetool").fixed || {}), [fix]: true }; record.ltCard = null; const left = LT_TEXT.filter(([, e], i) => e && !f[i]).length; S().update("languagetool", { fixed: f }, "ext:lt-fix", { index: Number(fix), left }); return true; }
    const ign = t.closest("[data-lt-ignore]")?.dataset.ltIgnore;
    if (ign != null) { record.ltCard = null; rerender(record); return true; }
    if (t.closest("[data-lt-badge]")) { const first = LT_TEXT.findIndex(([, e], i) => e && !S().data("languagetool").fixed?.[i]); record.ltCard = first >= 0 ? first : null; rerender(record); return true; }
    if (record.ltCard != null && !t.closest(".lt-card")) { record.ltCard = null; rerender(record); return true; }
    if (t.closest("[data-ext-portal-logout]")) { S().update("_portal", { logged: false }, "ext:portal-logout"); record.paFill = null; O.browserApp.navigate(record, `${H.PORTAL}/login`); return true; }
    if (t.closest("[data-bw-save]")) { const o = record.bwOffer; record.bwOffer = null; const d = S().data("bitwarden"); S().update("bitwarden", { items: [...(d.items || []).filter((i) => i.url !== H.PORTAL), { name: "Portal do Aluno", url: H.PORTAL, user: o.user, pass: o.pass }] }, "ext:bw-saved", { host: H.PORTAL }); return true; }
    if (t.closest("[data-bw-never]")) { record.bwOffer = null; rerender(record); return true; }
    if (t.closest("[data-nb-pop-close]")) { record.nbPopupClosed = true; rerender(record); return true; }
    if (t.closest("[data-nb-cookie]")) { record.nbCookie = true; rerender(record); return true; }
    if (t.closest("[data-av-play]")) { record.aulasPlaying = true; rerender(record); O.events.emit("ext:video-play", { host: H.AULAS, blocked: ubolLevel(H.AULAS) > 0 }, "extSites"); return true; }
    if (t.closest(".nb-ad, .bt-ad")) { O.ui.notify("Anúncio", "Esse anúncio leva para um site suspeito. Não clique em propagandas que prometem prêmios ou ofertas boas demais.", "warning"); return true; }
    // chrome://extensions
    if (t.closest("[data-ce-dev]")) { S().setDevMode(!S().devMode); return true; }
    if (t.closest("[data-ce-devtool]")) { O.ui.notify("Modo do desenvolvedor", "Essas opções servem para quem programa extensões. Carregar extensões de fora da loja é perigoso: deixe o modo do desenvolvedor desligado.", "info"); return true; }
    const en = t.closest("[data-ce-enable]")?.dataset.ceEnable;
    if (en) { S().setEnabled(en, !S().entry(en)?.enabled); return true; }
    const pin = t.closest("[data-ce-pin]")?.dataset.cePin;
    if (pin) { S().setPinned(pin, !S().entry(pin)?.pinned); return true; }
    const inc = t.closest("[data-ce-incognito]")?.dataset.ceIncognito;
    if (inc) { S().setIncognito(inc, !S().entry(inc)?.incognito); return true; }
    const rm = t.closest("[data-ce-remove]");
    if (rm) { O.extBrowser.requestRemove(record, rm.dataset.ceRemove, rm.dataset.ceVia || "extensions"); return true; }
    if (t.closest("[data-ce-remove-all]")) { S().flagged().forEach((id) => S().remove(id, { via: "review" })); return true; }
    const keep = t.closest("[data-ce-keep]")?.dataset.ceKeep;
    if (keep) { S().keep(keep); return true; }
    const dis = t.closest("[data-cs-disable]")?.dataset.csDisable;
    if (dis) { S().setEnabled(dis, false); O.events.emit("ext:settings-disable", { id: dis }, "extSites"); return true; }
    if (t.closest("[data-cs-check]")) { record.csSafety = "running"; rerender(record); O.events.emit("ext:safety-check", {}, "extSites"); global.setTimeout(() => { record.csSafety = "done"; if (record.element?.isConnected) rerender(record); O.events.emit("ext:safety-done", { flagged: S().flagged().length }, "extSites"); }, 1300); return true; }
    const gfp = t.closest("[data-gfp]")?.dataset.gfp;
    if (gfp) { O.extBrowser.gfpAction(record, gfp); return true; }
    return false;
  }
  function change(record, event) {
    if (O.extStore.change(record, event)) return true;
    const acc = event.target.closest("[data-ce-access]")?.dataset.ceAccess;
    if (acc) { const v = event.target.value; S().setAccess(acc, v, v === "site" ? record.ceHostHint || H.PORTAL : null); return true; }
    if (event.target.matches("[data-cs-engine]")) { S().update("_chrome", { engine: event.target.value }, "ext:engine", { engine: event.target.value }); return true; }
    return false;
  }
  function input(record, event) {
    if (event.target.matches("[data-ce-filter]")) { record.ceFilter = event.target.value; const pos = event.target.selectionStart; rerender(record); const inp = record.content.querySelector("[data-ce-filter]"); if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); } return true; }
    return false;
  }
  function submit(record, event) {
    if (O.extStore.submit(record, event)) return true;
    const login = event.target.closest("[data-pa-login]");
    if (login) {
      event.preventDefault();
      const fd = new FormData(login), user = String(fd.get("user") || "").trim(), pass = String(fd.get("pass") || "");
      record.paFill = { user, pass };
      if (user !== DEMO.MATRICULA || pass !== DEMO.SENHA) { record.paError = "Matrícula ou senha incorretas."; rerender(record); O.events.emit("ext:portal-login", { ok: false }, "extSites"); return true; }
      record.paError = null; record.paFill = null;
      const bw = S().canRun("bitwarden", H.PORTAL) && S().data("bitwarden").account;
      const saved = S().data("bitwarden").items?.some((i) => i.url === H.PORTAL);
      record.bwOffer = bw && !saved ? { user, pass } : null;
      S().update("_portal", { logged: true }, "ext:portal-login", { ok: true, autofilled: Boolean(record.bwAutofilled) });
      record.bwAutofilled = false;
      return true;
    }
    const msg = event.target.closest("[data-pa-msg-form]");
    if (msg) { event.preventDefault(); const lt = S().canRun("languagetool", H.PORTAL), f = S().data("languagetool").fixed || {}; const left = LT_TEXT.filter(([, e], i) => e && !f[i]).length; S().update("_portal", { sent: true }, "ext:portal-message", { lt, left: lt ? left : null }); return true; }
    const bt = event.target.closest("[data-bt-search]");
    if (bt) { event.preventDefault(); const q = String(new FormData(bt).get("q") || "").trim(); if (q) O.browserApp.navigate(record, `${H.TURBO}/search?q=${encodeURIComponent(q)}`); return true; }
    return false;
  }

  // ---------------- integração com o Chrome do OSLab ----------------
  const TITLES = { [H.TECH]: "How does a computer work? - TechExplained", [H.NEWS]: "Notícias do Bairro", [H.AULAS]: "Aulas OSLab TV", [H.MARKET]: "Mercadinho do Bairro", [H.PDFX]: "PDF Free Tools", [H.TURBO]: "Busca Turbo" };
  function title(url) {
    const [host, rest] = split(url);
    if (!isHost(host)) return null;
    if (host === O.extStore.HOST) return O.extStore.title(url);
    if (host === "chrome:") return rest.startsWith("settings") ? "Configurações" : "Extensões";
    if (host === "chrome-extension:") return rest.startsWith("gofullpage") ? "GoFullPage - captura" : rest.startsWith("acrobat") ? "Adobe Acrobat" : rest.startsWith("momentum") ? "Nova guia" : "Extensão";
    if (host === H.PORTAL) return `${(NAV.find(([p]) => p === rest.split("?")[0].replace(/\/$/, "")) || ["", "Início"])[1]} - Portal do Aluno`;
    if (host === H.TECH && S().data("translate").pages?.[H.TECH] === "pt" && S().canRun("translate", H.TECH)) return "Como funciona um computador? - TechExplained";
    return TITLES[host] || host;
  }
  function logo(url) {
    const [host, rest] = split(url);
    if (host === O.extStore.HOST) return O.extStore.LOGO;
    if (host === "chrome:") return "assets/browser/chrome.svg";
    if (host === "chrome-extension:") { const id = rest.split("/")[0]; return C().byId(id)?.icon || "assets/ext/ui/extension.svg"; }
    if (host === H.TURBO) return C().byId("buscaturbo").icon;
    return null;
  }
  /** resultados do Google para a trilha: a loja, as extensões e os sites de prática */
  function searchResults(query) {
    const q = C().norm(query);
    const wantsStore = /web ?store|loja (de|do) chrome|extens|chrome store|addon|plugin/.test(q);
    const hits = C().search(query).filter((e) => !e.fake).slice(0, 3);
    const named = hits.length && C().norm(hits[0].name).split(/[\s:–-]+/).filter((w) => w.length > 3).some((w) => q.includes(w));
    const site = [[/tech ?explained|how does a computer/, H.TECH, "How does a computer work? - TechExplained", "A beginner guide to the main parts of a computer: CPU, RAM, storage, motherboard and power supply."], [/portal (do )?aluno|horario de aulas|boletim/, H.PORTAL, "Portal do Aluno - Escola Técnica OSLab", "Horários, boletim, biblioteca e mensagens para os alunos do 2º ano."], [/noticias do bairro|noticias/, H.NEWS, "Notícias do Bairro", "As notícias da cidade, tecnologia, esportes e empregos."], [/mercadinho/, H.MARKET, "Mercadinho do Bairro - Hortifrúti e mercearia", "Compre frutas, verduras e pão fresquinho com entrega no bairro."], [/aulas oslab|videoaula/, H.AULAS, "Aulas OSLab TV - Videoaulas grátis", "Videoaulas de hardware, redes e sistemas."]].find(([re]) => re.test(q));
    if (!wantsStore && !named && !site) return null;
    const res = [];
    if (site) res.push([site[1], site[2], site[3]]);
    if (named) hits.forEach((e) => res.push([C().url(e), `${e.name} - Chrome Web Store`, e.short]));
    if (wantsStore || named) res.push([O.extStore.HOST, "Chrome Web Store", "Adicione novos recursos ao seu navegador e personalize sua experiência de navegação."]);
    const cards = res.map(([u, t, d], i) => `<article class="google-result-card psr-card ${i === 0 ? "first-result" : ""}"><div><span class="result-favicon psr-fav"><img src="${logo(u) || "assets/digital/brands/google.png"}" alt="" /></span><span><strong>${safe(split(u)[0] === O.extStore.HOST ? "Chrome Web Store" : split(u)[0])}</strong><small>https://${safe(u.length > 64 ? u.slice(0, 64) + "…" : u)}</small></span></div><button type="button" data-browser-go="${safe(u)}" ${i === 0 ? "data-browser-first-result" : ""}>${safe(t)}</button><p>${safe(d)}</p></article>`).join("");
    const head = `<header><button type="button" class="google-mini-logo" data-browser-go="google.com">Google</button><form class="google-results-search" data-google-search><input name="query" value="${safe(query)}" aria-label="Pesquisar" /><button type="submit"><img src="assets/icons/search.png" alt="Pesquisar" /></button></form><img src="assets/icons/avatar.webp" alt="Perfil do aluno" /></header><nav><strong>Todos</strong><span>Imagens</span><span>Vídeos</span><span>Notícias</span><span>Mais</span></nav>`;
    return `<section class="google-results-page psr-page ext-results">${head}<main><p class="google-result-count">Aproximadamente ${(res.length * 1730000).toLocaleString("pt-BR")} resultados (0,31 segundos)</p>${cards}</main></section>`;
  }
  O.extSites = { H, DEMO, LT_TEXT, READ, isHost, render, click, change, input, submit, title, logo, searchResults, split, ubolLevel };
})(window);
