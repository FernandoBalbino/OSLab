(function createExtCatalog(global) {
  "use strict";
  // Catálogo da Chrome Web Store do OSLab: as 50 extensões reais (dados em ext-data.js) + as cópias falsas e as
  // extensões maliciosas da trilha. Só as extensões das missões instalam; as outras ficam na loja com um aviso.
  const O = global.OSLab = global.OSLab || {};
  const A = "assets/ext/";
  const P = {
    ALL: "Ler e alterar todos os seus dados em todos os sites",
    BLOCK: "Bloquear conteúdo em qualquer página",
    CLIP: "Ler e alterar dados que você copia e cola",
    NOTIF: "Mostrar notificações",
    HIST: "Ler seu histórico de navegação",
    DL: "Gerenciar seus downloads",
    NATIVE: "Comunicar-se com aplicativos nativos cooperativos",
    MGMT: "Gerenciar seus apps, extensões e temas",
    TABS: "Ler seu histórico de navegação e ver suas guias",
    NTP: "Substituir a página que você vê ao abrir uma nova guia",
    SEARCH: (host) => `Alterar suas configurações de pesquisa para: ${host}`,
  };

  // categorias da loja (barra lateral da aba Extensões, como na loja real)
  const groups = [
    { title: "Produtividade", cats: [["productivity/communication", "Comunicação"], ["productivity/education", "Educação"], ["productivity/tools", "Ferramentas"], ["productivity/developer", "Ferramentas para desenvolvedores"], ["productivity/workflow", "Workflow e planejamento"]] },
    { title: "Estilo de vida", cats: [["lifestyle/art", "Arte e design"], ["lifestyle/well_being", "Bem-estar"], ["lifestyle/shopping", "Compras"], ["lifestyle/entertainment", "Entretenimento"], ["lifestyle/household", "Família"], ["lifestyle/games", "Jogos"], ["lifestyle/news", "Notícias e clima"], ["lifestyle/fun", "Para se divertir"], ["lifestyle/social", "Redes sociais"], ["lifestyle/travel", "Viagem"]] },
    { title: "Personalize o Chrome", cats: [["make_chrome_yours/accessibility", "Acessibilidade"], ["make_chrome_yours/functionality", "Funcionalidade e IU"], ["make_chrome_yours/privacy", "Privacidade e segurança"]] },
  ];
  const catSlug = {}; groups.forEach((g) => g.cats.forEach(([slug, name]) => { catSlug[name] = slug; }));

  // extensões das missões: instalam de verdade no Chrome do OSLab (permissões mostradas na caixa "Adicionar")
  const CFG = {
    translate: { mission: 1, perms: [P.ALL], color: "#4285f4", overview: ["Veja traduções facilmente enquanto navega na Web. Pela equipe do Google Tradutor.", "Esta extensão adiciona um botão à barra de ferramentas do navegador. Clique no ícone de tradução sempre que quiser traduzir a página que está visitando.", "A extensão também detecta automaticamente se o idioma da página é diferente do idioma usado na interface do Chrome e oferece a tradução."] },
    darkreader: { mission: 2, perms: [P.ALL], color: "#141e24", overview: ["O Dark Reader analisa as páginas da web e cria um tema escuro enquanto você navega, para reduzir o cansaço dos olhos.", "Ajuste brilho, contraste, filtro sépia e escala de cinza. Ative ou desative o tema escuro em cada site, com um clique.", "O Dark Reader não mostra anúncios e não envia seus dados para lugar nenhum. É código aberto."] },
    ubol: { mission: 3, perms: [P.BLOCK], color: "#800000", overview: ["O uBlock Origin Lite (uBOL) é um bloqueador de conteúdo que não precisa de permissões especiais: ele bloqueia anúncios, rastreadores, mineradores e muito mais, logo depois da instalação.", "Escolha o nível de filtragem de cada site: Sem filtragem, Básico, Ótimo ou Completo.", "Se um site parar de funcionar, diminua a filtragem só naquele site."] },
    readaloud: { mission: 4, perms: [P.ALL], color: "#2e7d32", overview: ["O Read Aloud usa a conversão de texto em fala (TTS) para ler o artigo da página em voz alta, com um clique.", "Ajuda quem tem dislexia, cansa de ler na tela ou quer estudar ouvindo. Funciona com mais de 40 idiomas.", "Escolha a voz e a velocidade da leitura e acompanhe o trecho destacado."] },
    gofullpage: { mission: 5, perms: [], color: "#2d3a8c", overview: ["Capture a tela de uma página inteira, do começo ao fim, sem precisar juntar vários prints.", "Clique no ícone da extensão (ou use Alt+Shift+P), espere a captura e baixe o resultado como imagem PNG ou PDF.", "Não pede nenhuma permissão extra: só funciona quando você clica nela."] },
    languagetool: { mission: 6, perms: [P.ALL], color: "#45a1fc", overview: ["Escreva sem erros em qualquer site: o LanguageTool verifica ortografia, gramática e pontuação enquanto você digita.", "Os erros aparecem sublinhados: vermelho para ortografia, amarelo para gramática e azul para estilo. Clique no erro para ver a sugestão.", "Funciona em e-mails, formulários, redes sociais e editores de texto on-line, em português e em mais de 30 idiomas."] },
    bitwarden: { mission: 7, perms: [P.ALL, P.CLIP, P.NOTIF], color: "#175ddc", overview: ["O Bitwarden é um gerenciador de senhas gratuito e de código aberto que guarda suas senhas num cofre protegido por criptografia.", "Crie uma senha mestra forte: é a única senha que você precisa lembrar. O Bitwarden salva os logins e preenche os formulários para você.", "Use o gerador para criar senhas fortes e diferentes para cada site."] },
    wappalyzer: { mission: 8, perms: [P.ALL], color: "#4608ad", overview: ["O Wappalyzer descobre as tecnologias usadas nos sites que você visita: frameworks, linguagens, bancos de dados, servidores, ferramentas de análise e muito mais.", "Útil para desenvolvedores, técnicos e estudantes que querem entender como um site foi feito.", "Clique no ícone da extensão em qualquer site para ver a lista organizada por categoria."] },
    colorzilla: { mission: 9, perms: [P.ALL], color: "#e53935", overview: ["Conta-gotas avançado: descubra a cor de qualquer ponto da página e copie o código HEX ou RGB com um clique.", "Inclui seletor de cores, histórico das cores escolhidas, analisador de páginas e gerador de gradientes CSS.", "Ferramenta essencial para quem faz sites, artes e apresentações."] },
    acrobat: { mission: 10, perms: [P.ALL, P.DL, P.NATIVE], color: "#b30b00", overview: ["Faça mais no Chrome com as ferramentas do Adobe Acrobat: veja, preencha, comente e assine PDFs direto no navegador.", "Converta páginas da web em PDF de alta qualidade, mantendo o layout, os links e as imagens.", "Extensão oficial da Adobe, criadora do formato PDF."] },
  };
  // extensões já instaladas por "outra pessoa" nas missões de faxina (aparecem na loja, mas não instalam)
  const PRE = { honey: { perms: [P.ALL] }, momentum: { perms: [P.NTP], ntp: true }, volumemaster: { perms: [P.ALL] } };

  // cópias falsas e extensões maliciosas (ícones originais do OSLab: não são marcas reais)
  const fakes = [
    { id: "pdfconversor", cid: "kpdfgratisconvertermhjnbqwplozza", name: "PDF Conversor Grátis - Converter PDF Fácil", short: "Converta PDF para Word, Excel, JPG GRÁTIS!!! O melhor conversor de PDF, 100% grátis e sem limites.", publisher: "pdf-free-tools.net", category: "Ferramentas", rating: "4,9", notas: "41", users: "3.000", version: "1.0.3", updated: "28 de novembro de 2026", size: "4.8MiB", languages: "English", trader: "Não negociante", icon: "fake/pdfconversor.svg", perms: [P.ALL, P.HIST, P.DL, P.CLIP, P.MGMT], listed: true, installable: true, color: "#ff1744",
      overview: ["CONVERTA QUALQUER PDF!!! Word, Excel, PowerPoint, JPG, PNG... tudo GRÁTIS e sem cadastro.", "Mais rápido que os outros conversores. Clique e pronto!!!", "Para funcionar melhor, a extensão precisa de acesso a todos os sites e ao seu histórico."], processes: ["Informações de identificação pessoal", "Histórico da Web", "Atividade do usuário", "Conteúdo do site"], declares: [], noData: false },
    { id: "tradutorpro", cid: "gtpprotranslatorfreexyzmmqqwnvbt", name: "Google Tradutor Pro", short: "Tradutor Google PRO 2026 grátis! Traduza qualquer coisa, mais rápido que o tradutor original.", publisher: "tradutor-pro-apps.com", category: "Educação", rating: "4,9", notas: "12", users: "2.000", version: "3.2.1", updated: "30 de novembro de 2026", size: "6.2MiB", languages: "English", trader: "Não negociante", icon: "fake/tradutorpro.svg", perms: [P.ALL, P.CLIP, P.HIST], listed: true, installable: true, color: "#3b78e7",
      overview: ["O MELHOR TRADUTOR DO GOOGLE, AGORA PRO!!! Traduza sites, textos e vídeos.", "Versão PRO liberada grátis por tempo limitado. Instale agora!", "Google Tradutor Pro não é afiliado ao Google LLC."], processes: ["Informações de identificação pessoal", "Informações de autenticação", "Histórico da Web", "Conteúdo do site"], declares: [], noData: false },
    { id: "buscaturbo", cid: "bscturbonetsearchhjjjkkqqzzwwxxa", name: "Busca Turbo", short: "Pesquisas mais rápidas com a Busca Turbo!", publisher: "buscaturbo.net", category: "Ferramentas", rating: "1,4", notas: "9", users: "40.000", version: "2.4.0", updated: "3 de agosto de 2026", size: "2.1MiB", languages: "English", trader: "Não negociante", icon: "fake/buscaturbo.svg", perms: [P.SEARCH("buscaturbo.net"), P.NTP, P.HIST], listed: false, installable: false, hijack: true, flag: "Esta extensão viola a política da Chrome Web Store", source: "Adicionada por terceiros", color: "#ff6d00", overview: [], processes: [], declares: [] },
    { id: "baixadorhd", cid: "bxdrvideoshdfreeddownqqmmzzaappl", name: "Baixador de Vídeos HD", short: "Baixe vídeos de qualquer site em HD.", publisher: "video-hd-down.top", category: "Ferramentas", rating: "2,1", notas: "77", users: "120.000", version: "5.1.0", updated: "12 de setembro de 2026", size: "3.4MiB", languages: "English", trader: "Não negociante", icon: "fake/baixadorhd.svg", perms: [P.ALL, P.DL, P.TABS], listed: false, installable: false, flag: "Esta extensão contém malware", source: "Adicionada por terceiros", color: "#7b1fa2", overview: [], processes: [], declares: [] },
    { id: "cupomfacil", cid: "cpmfacilplusdescontosbbnnmmqqwwe", name: "Cupom Fácil Plus", short: "Cupons automáticos em todas as lojas.", publisher: "cupomfacil.plus", category: "Compras", rating: "1,9", notas: "31", users: "85.000", version: "1.9.2", updated: "2 de julho de 2026", size: "1.7MiB", languages: "Português (Brasil)", trader: "Não negociante", icon: "fake/cupomfacil.svg", perms: [P.ALL, P.CLIP], listed: false, installable: false, flag: "Esta extensão foi despublicada pelo desenvolvedor", source: "Adicionada por terceiros", color: "#00c853", overview: [], processes: [], declares: [] },
  ];

  const real = Object.entries(O.extData || {}).map(([id, d]) => {
    const c = CFG[id] || {}, pre = PRE[id] || {};
    return {
      id, ...d, icon: A + "icons/" + d.icon, tile: A + "tiles/" + id + ".webp", shots: Array.from({ length: d.shots || 0 }, (_, i) => `${A}shots/${id}-${i + 1}.webp`),
      verified: d.byGoogle || d.good, featured: d.featured, installable: Boolean(c.mission), mission: c.mission || null, perms: c.perms || pre.perms || [P.ALL],
      overview: c.overview || [d.short], color: c.color || "#5f6368", listed: true, fake: false, ntp: Boolean(pre.ntp), catSlug: catSlug[d.category] || "productivity/tools",
    };
  });
  const fake = fakes.map((f) => ({ ...f, icon: A + f.icon, tile: null, shots: [], verified: false, featured: false, fake: true, byGoogle: false, good: false, company: null, catSlug: catSlug[f.category] || "productivity/tools" }));
  const list = [...real, ...fake];
  const byId = (id) => list.find((e) => e.id === id) || null;
  const byCid = (cid) => list.find((e) => e.cid === cid) || null;
  const slugify = (name) => String(name).toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const url = (e) => `chromewebstore.google.com/detail/${slugify(e.name)}/${e.cid}`;
  const usersNum = (e) => { const s = String(e.users || "0"); if (/mi/.test(s)) return parseFloat(s.replace(",", ".")) * 1e6; return Number(s.replace(/\./g, "")) || 0; };
  const usersLabel = (e) => { const n = usersNum(e); return n >= 1e6 ? `${n.toLocaleString("pt-BR")} usuários` : `${n.toLocaleString("pt-BR")} usuários`; };
  const stars = (e) => parseFloat(String(e.rating).replace(",", ".")) || 0;
  const norm = (s) => String(s || "").toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[̀-ͯ]/g, "");
  /** pesquisa da loja: nome, editor, descrição e categoria; as falsas aparecem junto das originais (como na loja real) */
  function search(query) {
    const q = norm(query).trim();
    if (!q) return [];
    const words = q.split(/\s+/).filter((w) => w.length > 1);
    const scored = list.filter((e) => e.listed).map((e) => {
      const name = norm(e.name), hay = `${name} ${norm(e.publisher)} ${norm(e.short)} ${norm(e.category)}`;
      let score = 0;
      if (name.includes(q)) score += 50;
      words.forEach((w) => { if (name.includes(w)) score += 12; else if (hay.includes(w)) score += 4; });
      if (score) score += Math.log10(usersNum(e) + 10);
      return [e, score];
    }).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
    return scored.map(([e]) => e);
  }
  const inCategory = (slug) => list.filter((e) => e.listed && e.catSlug.startsWith(slug)).sort((a, b) => usersNum(b) - usersNum(a));
  const catName = (slug) => groups.flatMap((g) => g.cats).find(([s]) => s === slug)?.[1] || null;

  O.extCatalog = { P, list, groups, byId, byCid, url, slugify, search, inCategory, catName, catSlug, usersNum, usersLabel, stars, norm, missionIds: Object.keys(CFG), A };
})(window);
