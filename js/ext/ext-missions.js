(function createExtTrail(global) {
  "use strict";
  // Trilha "Extensões do Chrome": 15 missões. Unidades 1 a 3: instalar pela Chrome Web Store e usar de verdade
  // 9 extensões; unidade 4: permissões e acesso ao site; unidade 5: extensões do mal (sequestro, malware, cópia falsa).
  const O = global.OSLab, listeners = new Set();
  const KEY = "oslab.ext.missions.v1";
  const C = () => O.extCatalog, S = () => O.extState, X = () => O.extSites;
  const q = (text, options, correct, explanations) => ({ text, options, correct, explanations });
  const STORE = "Abra a Chrome Web Store (pesquise chrome web store no Google ou use ⋮ › Extensões › Visitar a Chrome Web Store).";
  const inst = (name) => ["install", `Na loja, pesquise ${name}, abra a página e clique em Usar no Chrome › Adicionar extensão.`];
  const pinS = (name) => ["pin", `Clique no quebra-cabeça (Extensões) e no alfinete do ${name} para fixar o ícone na barra.`];
  const H = () => X().H;

  // [id da extensão, título, descrição, objetivo, exemplo, passos [id, texto], pergunta, tipo]
  const rows = [
    ["translate", "Traduza um site em inglês", "Muito conteúdo de informática está em inglês. O Google Tradutor traduz a página inteira com um clique.", "Instale o Google Tradutor oficial, fixe o ícone na barra e traduza o site techexplained.org para o português.",
      "Na loja, o Google Tradutor original tem o selo azul de editor verificado (Google) e 36 milhões de usuários.",
      [["store", STORE], inst("Google Tradutor"), pinS("Google Tradutor"), ["open", "Abra o site techexplained.org (ele está em inglês)."], ["translate", "Clique no ícone do Google Tradutor e em TRADUZIR ESTA PÁGINA."]],
      q("Por que conferir o editor antes de instalar o Google Tradutor?", ["Não precisa: toda extensão da loja é segura.", "Porque existem cópias com nome parecido: a original é do Google, com selo de verificado.", "Porque o tradutor só funciona com editor em inglês."], 1, ["Não é bem assim: a loja tem cópias falsas e extensões que pedem permissões demais. Sempre confira.", "Correto! O selo azul e os milhões de usuários mostram que é a extensão original.", "O idioma do editor não muda nada. O que importa é ser o editor oficial (Google)."])],
    ["darkreader", "Leia à noite sem cansar os olhos", "O Dark Reader cria um tema escuro para qualquer site e deixa você ajustar brilho e contraste.", "Instale o Dark Reader, diminua o brilho e desative o tema escuro só no site do Mercadinho.",
      "Depois de instalar, todos os sites ficam escuros. No pop-up, o botão com o nome do site liga e desliga só naquele site.",
      [inst("Dark Reader"), ["popup", "Abra um site, clique no quebra-cabeça e em Dark Reader para abrir o pop-up."], ["adjust", "No pop-up, diminua o Brilho para 90% ou menos."], ["site", "Abra mercadinhodobairro.com.br e, no pop-up, clique no nome do site para desativar o tema escuro só nele (as fotos dos produtos ficam com cores estranhas)."]],
      q("O que faz o botão com o nome do site no pop-up do Dark Reader?", ["Desinstala a extensão.", "Bloqueia o site para sempre.", "Liga ou desliga o tema escuro só naquele site."], 2, ["Para desinstalar, use o quebra-cabeça › ⋮ › Remover do Chrome.", "O Dark Reader não bloqueia sites, só muda as cores.", "Correto! Assim o tema escuro continua nos outros sites."])],
    ["ubol", "Navegue sem anúncios", "Anúncios enganosos e pop-ups de \"prêmio\" são porta de entrada para golpes. O uBlock Origin Lite bloqueia tudo isso.", "Instale o uBlock Origin Lite, veja os anúncios sumirem do site de notícias e libere só o site das videoaulas.",
      "Alguns sites pedem para desativar o bloqueador. No pop-up do uBOL, arraste para Sem filtragem só naquele site.",
      [inst("uBlock Origin Lite"), ["news", "Abra noticiasdobairro.com.br: os anúncios e o pop-up falso de prêmio somem."], ["popup", "Clique no quebra-cabeça e em uBlock Origin Lite para ver o nível de filtragem do site."], ["allow", "Abra aulas.oslab.tv. O site pede para desativar o bloqueador: no pop-up do uBOL, escolha Sem filtragem (o primeiro ponto)."], ["play", "Clique no ▶ da videoaula."]],
      q("Um site parou de funcionar com o bloqueador de anúncios. O que fazer?", ["Diminuir a filtragem só nesse site e manter a proteção nos outros.", "Desinstalar o bloqueador para sempre.", "Clicar nos anúncios para liberar o site."], 0, ["Correto! Você continua protegido no resto da internet.", "Sem o bloqueador, os anúncios enganosos voltam em todos os sites.", "Nunca clique em anúncios suspeitos: eles levam a golpes."])],
    ["readaloud", "Estude ouvindo", "Ouvir o texto ajuda a revisar, descansar os olhos e é essencial para quem tem dislexia ou baixa visão.", "Instale o Read Aloud e ouça o texto A história do computador, mudando a velocidade da leitura.",
      "O Read Aloud lê o artigo da página e destaca o trecho que está lendo. Ligue o som do computador.",
      [inst("Read Aloud"), ["open", "Abra portal.aluno.oslab › Biblioteca (A história do computador)."], ["play", "Clique no quebra-cabeça › Read Aloud e no ▶ para ouvir o texto."], ["rate", "Mude a Velocidade para 1,25x ou mais."], ["stop", "Clique no ■ para parar a leitura."]],
      q("Para quem o Read Aloud é mais útil?", ["Só para quem não sabe ler.", "Para deixar a internet mais rápida.", "Para quem tem dislexia, baixa visão ou aprende melhor ouvindo."], 2, ["Não: ele ajuda muita gente que sabe ler, mas aprende melhor ouvindo.", "Ele não muda a velocidade da internet.", "Correto! É uma ferramenta de acessibilidade."])],
    ["gofullpage", "Print da página inteira", "O Print Screen só pega o que aparece na tela. O GoFullPage rola a página e captura tudo numa imagem só.", "Instale o GoFullPage, capture o horário inteiro do Portal do Aluno e baixe a imagem para Downloads.",
      "Repare que o GoFullPage não pede nenhuma permissão: ele só age na guia em que você clica nele.",
      [inst("GoFullPage"), pinS("GoFullPage"), ["open", "Abra portal.aluno.oslab › Horário (a página é comprida)."], ["capture", "Clique no ícone do GoFullPage e espere a captura terminar."], ["save", "Na guia da captura, clique em Baixar: a imagem vai para a pasta Downloads."]],
      q("Por que o GoFullPage não pede permissão para ler todos os sites?", ["Porque ele lê os sites escondido.", "Porque só age na guia em que você clica nele.", "Porque é pago."], 1, ["Extensões não podem ler sites sem permissão. Ele não precisa: só age quando você clica.", "Correto! É o acesso \"ao clicar\": a extensão mais segura é a que pede menos.", "Ele é gratuito. A permissão não tem nada a ver com o preço."])],
    ["languagetool", "Escreva sem erros", "E-mails e mensagens com erros passam má impressão. O LanguageTool corrige ortografia e gramática enquanto você escreve.", "Instale o LanguageTool, corrija todos os erros da mensagem para o professor e envie.",
      "Vermelho é ortografia, amarelo é gramática e azul é estilo. Clique na palavra sublinhada e depois na sugestão.",
      [inst("LanguageTool"), ["open", "Abra portal.aluno.oslab › Fale com o professor."], ["fix", "Clique em cada palavra sublinhada e aceite a sugestão, até o contador ficar verde."], ["send", "Clique em Enviar mensagem."]],
      q("No LanguageTool, o que significa o sublinhado vermelho?", ["Erro de ortografia (palavra escrita errada).", "Palavra em outro idioma.", "Texto copiado da internet."], 0, ["Correto! Amarelo é gramática e azul, estilo.", "Ele não marca idioma: marca erro de ortografia.", "Ele não verifica plágio, só a escrita."])],
    ["bitwarden", "Cofre de senhas", "Usar a mesma senha em tudo é perigoso. O Bitwarden guarda senhas diferentes num cofre e preenche para você.", "Instale o Bitwarden, crie o cofre com uma senha mestra forte, salve o login do portal e entre usando o preenchimento automático.",
      "A senha mestra precisa de 12 ou mais caracteres, com maiúsculas, minúsculas, números e símbolos. Ex.: Cafe#Redes2026!",
      [inst("Bitwarden"), ["account", "Abra o Bitwarden (quebra-cabeça › Bitwarden) › Criar conta, com uma senha mestra forte."], ["save", "Abra portal.aluno.oslab › Entrar, entre com a matrícula e a senha do robô e clique em Salvar na barra do Bitwarden."], ["autofill", "Clique em Sair, abra Entrar de novo e use Preencher no Bitwarden para entrar sem digitar."]],
      q("Usando um gerenciador de senhas, qual senha você precisa decorar?", ["Todas as senhas de todos os sites.", "Nenhuma: o gerenciador adivinha.", "Só a senha mestra: as outras ficam no cofre."], 2, ["Esse é o trabalho do gerenciador: ele guarda as senhas para você.", "Ele não adivinha: você precisa da senha mestra para abrir o cofre.", "Correto! Por isso a senha mestra precisa ser forte e só sua."]), "bitwarden"],
    ["wappalyzer", "Descubra como o site foi feito", "Antes de dar manutenção ou orçamento num site, o técnico precisa saber as tecnologias dele.", "Instale o Wappalyzer, analise o site do Mercadinho do Bairro e registre as tecnologias.",
      "O Wappalyzer agrupa por categoria: Frameworks web, Linguagens de programação, Bancos de dados, Frameworks de UI...",
      [inst("Wappalyzer"), ["open", "Abra mercadinhodobairro.com.br."], ["scan", "Clique no quebra-cabeça › Wappalyzer para ver as tecnologias."], ["recorded", "No robô, registre o framework, a linguagem, o banco de dados e o CSS e clique em Conferir."]],
      q("Para que um técnico usa o Wappalyzer?", ["Para invadir o servidor do site.", "Para saber as tecnologias do site antes de dar manutenção ou orçamento.", "Para baixar o site inteiro."], 1, ["Não: ele só lê sinais públicos da página, como um detetive.", "Correto! Saber que é Laravel com MySQL já diz qual profissional chamar.", "Ele não baixa nada: só identifica as tecnologias."]), "record"],
    ["colorzilla", "A cor exata", "Designers e programadores precisam do código exato das cores. O conta-gotas do ColorZilla pega a cor de qualquer ponto da página.", "Instale o ColorZilla, pegue a cor do logo do Portal do Aluno com o conta-gotas e registre o código HEX.",
      "No ColorZilla, clique em Selecionar cor da página e depois no logo PA. O código é copiado: cole no robô com Ctrl+V.",
      [inst("ColorZilla"), ["open", "Abra portal.aluno.oslab."], ["pick", "No ColorZilla, clique em Selecionar cor da página e depois no quadrado verde do logo PA."], ["recorded", "No robô, cole (Ctrl+V) ou digite a cor em HEX e clique em Conferir."]],
      q("O que é um código como #1B7F5C?", ["O endereço IP do site.", "A senha do portal.", "Uma cor em hexadecimal: as quantidades de vermelho, verde e azul."], 2, ["IP é um endereço de rede, com números separados por pontos.", "Não é senha. É o código da cor.", "Correto! 1B é o vermelho, 7F o verde e 5C o azul."]), "record"],
    ["acrobat", "Conversor de PDF seguro", "Quem procura \"converter PDF\" encontra extensões falsas que pedem permissões demais. Compare antes de instalar.", "Compare as duas extensões de PDF, instale só o Adobe Acrobat e converta o boletim em PDF.",
      "A falsa tem editor sem selo, poucos usuários, muitas notas 5 do mesmo dia e pede histórico, downloads e o que você copia.",
      [["compare", "Na loja, pesquise PDF e abra as duas: PDF Conversor Grátis e Adobe Acrobat. Compare o editor, os usuários e a privacidade."], ["install", "Instale só o Adobe Acrobat (editor verificado: Adobe). Se a caixa Adicionar mostrar a extensão falsa, clique em Cancelar."], ["open", "Abra portal.aluno.oslab › Boletim."], ["convert", "Clique no quebra-cabeça › Adobe Acrobat › Converter página da web em PDF."]],
      q("Por que a PDF Conversor Grátis é suspeita?", ["Porque o ícone é vermelho.", "Porque é grátis.", "Editor não verificado, poucos usuários, notas 5 iguais e permissões demais para um conversor."], 2, ["A cor do ícone não diz nada.", "Muitas extensões ótimas são grátis.", "Correto! Um conversor não precisa do seu histórico nem do que você copia e cola."]), "guard"],
    ["wappalyzer", "Acesso ao site", "Muitas extensões leem todos os sites que você abre. Você pode limitar: só ao clicar ou só em sites específicos.", "Veja quem tem acesso total ao site, limite o Wappalyzer e o LanguageTool e confira as permissões do Bitwarden.",
      "No quebra-cabeça, cada extensão tem o ⋮ › Pode ler e alterar os dados do site, com 3 opções.",
      [["puzzle", "Abra mercadinhodobairro.com.br e clique no quebra-cabeça: veja a seção Acesso total."], ["wap", "No ⋮ do Wappalyzer › Pode ler e alterar os dados do site, escolha Ao clicar na extensão."], ["lt", "Abra portal.aluno.oslab e, no ⋮ do LanguageTool, escolha Em portal.aluno.oslab."], ["details", "Abra ⋮ › Extensões › Gerenciar extensões e clique em Detalhes do Bitwarden para ler as Permissões."]],
      q("Qual acesso é o mais seguro para uma extensão que você usa de vez em quando?", ["Ao clicar na extensão: ela só lê o site quando você pede.", "Em todos os sites.", "Tanto faz."], 0, ["Correto! Menos acesso, menos risco se a extensão for vendida ou invadida.", "Assim ela lê tudo o que você abre, até o banco.", "Faz diferença: quanto menos acesso, mais seguro."]), "access"],
    ["honey", "Faxina nas extensões", "Extensões demais deixam o Chrome lento e aumentam o risco. Um técnico revisa, desliga e remove o que não é usado.", "No Chrome do cliente, remova o Honey e o Volume Master, desligue o Momentum sem remover e desligue o Modo do desenvolvedor.",
      "Desligar deixa a extensão instalada, mas parada. Remover tira do Chrome. O Modo do desenvolvedor só serve para quem programa extensões.",
      [["open", "Abra chrome://extensions (⋮ › Extensões › Gerenciar extensões)."], ["honey", "Remova a extensão Honey (o cliente não faz compras on-line)."], ["volume", "Remova o Volume Master pelo quebra-cabeça › ⋮ › Remover do Chrome."], ["momentum", "Desligue o Momentum no botão do cartão dele (não remova)."], ["dev", "Desligue o Modo do desenvolvedor (canto superior direito)."]],
      q("Qual a diferença entre desligar e remover uma extensão?", ["Não tem diferença.", "Desligada fica instalada, mas parada; removida sai do Chrome.", "Desligar apaga as senhas do computador."], 1, ["Tem sim: a desligada pode ser ligada de novo em um clique.", "Correto! Desligue o que é usado às vezes e remova o que não serve mais.", "Nada é apagado do computador ao desligar uma extensão."]), "cleanup"],
    ["buscaturbo", "Pesquisa sequestrada", "Algumas extensões trocam o mecanismo de pesquisa e a nova guia para encher você de anúncios. É o sequestro do navegador.", "Descubra quem trocou a pesquisa do Chrome, desative pelas Configurações, remova a extensão e confira a pesquisa no Google.",
      "Em ⋮ › Configurações › Mecanismo de pesquisa aparece o aviso: a extensão está controlando esta configuração.",
      [["notice", "Pesquise algo na barra de endereço do Chrome (por exemplo: placa-mãe) e veja que não abre o Google."], ["settings", "Abra ⋮ › Configurações › Mecanismo de pesquisa e veja quem controla a pesquisa."], ["disable", "Clique em Desativar ao lado da Busca Turbo."], ["remove", "Em chrome://extensions, remova a Busca Turbo (marque Denunciar abuso)."], ["google", "Pesquise de novo na barra de endereço: agora abre o Google."]],
      q("Qual destes é sinal de que uma extensão sequestrou o navegador?", ["O Chrome pediu para atualizar.", "O Google ficou com tema escuro.", "A pesquisa e a nova guia mudaram sozinhas e aparece \"controlando esta configuração\"."], 2, ["Atualizar o Chrome é normal e seguro.", "Tema escuro é coisa do Dark Reader ou da aparência do Chrome.", "Correto! O aviso nas Configurações mostra qual extensão foi."]), "hijack"],
    ["baixadorhd", "Verificação de segurança", "O Chrome verifica as extensões e avisa quando alguma contém malware ou foi tirada da loja.", "Rode a Verificação de segurança, revise as extensões perigosas e remova as duas.",
      "⋮ › Configurações › Privacidade e segurança › Verificação de segurança › Verificar agora. Em Extensões, clique em Revisar.",
      [["check", "Abra ⋮ › Configurações › Privacidade e segurança › Verificação de segurança e clique em Verificar agora."], ["review", "Na linha Extensões, clique em Revisar."], ["video", "Remova o Baixador de Vídeos HD (contém malware)."], ["coupon", "Remova o Cupom Fácil Plus (despublicada pelo desenvolvedor)."]],
      q("A Verificação de segurança diz que uma extensão contém malware. O que fazer?", ["Remover na hora e trocar as senhas importantes.", "Manter, porque ela ainda funciona.", "Desligar o antivírus."], 0, ["Correto! Ela pode ter capturado o que você digitou: troque as senhas.", "Funcionar não quer dizer que é segura: malware trabalha escondido.", "O antivírus ajuda a proteger. Nunca desligue."]), "safety"],
    ["tradutorpro", "A cópia falsa", "Golpistas copiam o nome de extensões famosas para roubar dados. Saber identificar e denunciar protege todo mundo.", "Encontre a cópia falsa do Google Tradutor, confira as avaliações e denuncie na loja, sem instalar.",
      "Compare com o original: editor sem selo, \"Pro\" no nome, 2.000 usuários, notas 5 curtas do mesmo dia.",
      [["search", "Na Chrome Web Store, pesquise tradutor."], ["open", "Abra o Google Tradutor Pro e compare com o Google Tradutor original."], ["reviews", "No Google Tradutor Pro, clique nas notas (ou em Acessar todas as avaliações) e leia as avaliações."], ["report", "Clique em Sinalizar problema e denuncie como Golpe, phishing ou se passa por outra marca."]],
      q("Qual destes NÃO é sinal de extensão falsa?", ["Nome que imita uma marca famosa com \"Pro\" ou \"Grátis\".", "Editor verificado, milhões de usuários e selo Em destaque.", "Muitas notas 5 curtas publicadas no mesmo dia."], 1, ["Esse é um sinal clássico de cópia falsa.", "Correto! Esses são sinais de uma extensão confiável.", "Avaliações compradas costumam ser curtas e do mesmo dia."]), "guard"],
  ];
  const catalog = rows.map(([eid, title, description, goal, example, steps, quiz, kind], i) => {
    const e = C().byId(eid);
    return {
      id: `ext-${i + 1}`, order: i + 1, ext: eid, title, description, goal, example, kind: kind || null, icon: e.icon,
      category: ["Primeiros passos", "Extensões para estudar", "Extensões do técnico", "Permissões e acesso ao site", "Extensões do mal"][Math.floor(i / 3)],
      difficulty: i < 6 ? "Básico" : i < 12 ? "Intermediário" : "Avançado",
      steps: steps.map(([objectiveId, text]) => ({ objectiveId, text })), objectives: steps.map(([id, label]) => ({ id, label })),
      hints: [description, `Exemplo: ${example}`, steps.map(([, t]) => t).join(" ")], quiz, success: quiz.explanations[quiz.correct],
    };
  });
  const TOTAL = catalog.length;

  const clone = (v) => JSON.parse(JSON.stringify(v));
  const blank = () => ({ version: 1, completed: {}, active: null, totalScore: 0 });
  function load() { try { const v = JSON.parse(global.localStorage.getItem(KEY)); return v?.version === 1 && v.completed ? { ...blank(), ...v } : blank(); } catch (_) { return blank(); } }
  let progress = load();
  if (progress.active && !catalog.some((m) => m.id === progress.active.id)) progress.active = null;
  function save() { try { global.localStorage.setItem(KEY, JSON.stringify(progress)); } catch (_) { /* sem armazenamento */ } }
  function publish(reason) { save(); listeners.forEach((fn) => fn(clone(progress), reason)); O.assistantRobot?.render?.(); }
  const missionOf = (a = progress.active) => catalog.find((m) => m.id === a?.id);
  function getMissions() {
    return catalog.map((m, i) => ({ ...m, status: progress.active?.id === m.id && progress.active.phase !== "completed" ? "active" : progress.completed[m.id] ? "completed" : !i || progress.completed[catalog[i - 1].id] ? "available" : "locked" }));
  }

  // ---------------- preparar cada missão ----------------
  const MISSION_EXT = ["translate", "darkreader", "ubol", "readaloud", "gofullpage", "languagetool", "bitwarden", "wappalyzer", "colorzilla", "acrobat"];
  function prepare(order) {
    const s = S();
    O.windowManager?.getWindows?.().forEach((r) => { if (r.ext) { r.ext.popup = null; r.ext.puzzle = false; r.ext.dialog = null; r.ext.bubble = null; r.ext.picking = false; } r.extRead && O.extBrowser.stopReading(r); r.cwsReport = null; r.bwOffer = null; r.ltCard = null; r.paFill = null; r.aulasPlaying = false; r.nbPopupClosed = false; r.nbCookie = false; r.csSafety = null; });
    s.update("_portal", { logged: false, sent: false });
    const m = catalog[order - 1];
    if (order <= 10) { s.remove(m.ext, { via: "mission-reset" }); if (order === 10) s.remove("pdfconversor", { via: "mission-reset" }); }
    if (order === 6) s.update("languagetool", { fixed: {} });
    if (order === 11) ["wappalyzer", "languagetool", "bitwarden"].forEach((id) => { if (!s.isInstalled(id)) s.install(id, { silent: true }); s.setEnabled(id, true); s.setAccess(id, "all"); });
    if (order === 12) { ["honey", "momentum", "volumemaster"].forEach((id) => { s.remove(id, { via: "mission-reset" }); s.install(id, { silent: true, source: "store" }); }); s.setDevMode(true); }
    if (order === 13) { s.remove("buscaturbo", { via: "mission-reset" }); s.install("buscaturbo", { silent: true, source: "third" }); }
    if (order === 14) { ["baixadorhd", "cupomfacil"].forEach((id) => { s.remove(id, { via: "mission-reset" }); s.install(id, { silent: true, source: "third" }); }); }
    if (order === 15) s.remove("tradutorpro", { via: "mission-reset" });
    O.windowManager?.getWindows?.().filter((r) => r.appId === "google").forEach((r) => O.browserApp.render(r));
  }
  function start(id) {
    const mission = getMissions().find((m) => m.id === id);
    if (!mission || mission.status === "locked") return { ok: false, reason: "locked" };
    if (progress.active?.id === id && progress.active.phase !== "completed" && progress.active.suspended) { O.activityCoordinator?.claim?.("ext-lab"); progress.active.suspended = false; }
    else {
      if (progress.active && !progress.active.suspended) stop();
      O.activityCoordinator?.claim?.("ext-lab");
      progress.active = { id, phase: "practice", suspended: false, checklist: {}, hintsUsed: 0, lastHint: null, feedback: null, notice: null, recordFeedback: null, seen: {}, startedAt: Date.now() };
      prepare(mission.order);
    }
    publish("started"); O.assistantRobot?.expand?.(); return { ok: true };
  }
  function stop() { const a = progress.active; if (!a || a.suspended) return; a.suspended = true; O.activityCoordinator?.release?.("ext-lab"); publish("suspended"); }
  /** condições que precisam continuar valendo no fim (ex.: não deixar a extensão falsa instalada) */
  function guard(m) {
    if (m.order === 10 && S().isInstalled("pdfconversor")) return "A extensão falsa PDF Conversor Grátis está instalada! Remova: quebra-cabeça › ⋮ › Remover do Chrome.";
    if (m.order === 15 && S().isInstalled("tradutorpro")) return "Você instalou o Google Tradutor Pro, a cópia falsa! Remova: quebra-cabeça › ⋮ › Remover do Chrome.";
    if (m.order === 12 && !S().isInstalled("momentum") && progress.active?.checklist?.momentum) return "O Momentum foi removido, mas a missão pedia só para desligar. Clique em Reiniciar missão.";
    return null;
  }
  const ready = () => { const a = progress.active, m = missionOf(); return Boolean(a && m && m.objectives.every((o) => a.checklist[o.id]) && !guard(m)); };
  function evaluate() {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase === "completed") return;
    const g = guard(m); if (g) a.notice = g;
    const solved = ready();
    if (solved && a.phase !== "question") { a.phase = "question"; a.feedback = null; a.notice = null; O.assistantRobot?.expand?.(); }
    else if (!solved && a.phase === "question") a.phase = "practice";
    publish("objective");
  }
  function mark(id) { const a = progress.active, m = missionOf(); if (a && m?.objectives.some((o) => o.id === id) && !a.checklist[id]) { a.checklist[id] = true; a.notice = null; } }
  function notice(text) { const a = progress.active; if (a) { a.notice = text; O.assistantRobot?.expand?.(); } }
  const split = (url) => X().split(url || "");

  O.events.subscribe("oslab:event", ({ type, detail = {} }) => {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase === "completed" || !m) return;
    const c = a.checklist, eid = m.ext, h = H(), o = m.order;
    const [host, path] = type === "browser:action" && detail.url ? split(detail.url) : ["", ""];
    const page = path.split("?")[0].replace(/\/$/, "");
    const installedNow = type === "ext:installed" && detail.id === eid;
    // ---- comum às missões de instalar ----
    if (o <= 9) {
      if (type === "browser:action" && host === O.extStore.HOST) mark("store");
      if (type === "ext:store-view" && detail.id === eid) mark("store");
      if (installedNow) { mark("store"); mark("install"); }
      if (type === "ext:pinned" && detail.id === eid && detail.on && S().isInstalled(eid)) mark("pin");
      if (type === "ext:installed" && detail.fake) notice("Essa extensão é uma cópia falsa! Remova: quebra-cabeça › ⋮ › Remover do Chrome. Instale a original, do editor verificado.");
      if (type === "ext:store-blocked" && detail.id) notice(`Essa extensão não instala no OSLab. A missão pede o ${C().byId(eid).name.split(/[:–]| - /)[0].trim()}: pesquise na loja e abra a página dele.`);
    }
    const isInst = S().isInstalled(eid);
    if (o === 1) {
      if (type === "browser:action" && host === h.TECH) mark("open");
      if (type === "ext:translated" && detail.host === h.TECH && detail.lang === "pt") { mark("open"); mark("translate"); }
    }
    if (o === 2) {
      if (type === "ext:popup" && detail.id === "darkreader") mark("popup");
      if (type === "ext:dr-adjust" && detail.key === "brightness") { if (detail.value <= 90) { mark("popup"); mark("adjust"); } else notice("Para descansar os olhos à noite, diminua o Brilho: arraste para a esquerda até 90% ou menos."); }
      if (type === "ext:dr-site") { if (detail.host === h.MARKET && detail.off) mark("site"); else if (detail.off) notice(`Você desativou o tema escuro em ${detail.host}. A missão pede o site mercadinhodobairro.com.br.`); }
      if (type === "ext:dr-on" && !detail.on) notice("Você desligou o Dark Reader em todos os sites. Ligue de novo e desative só no site do Mercadinho (botão com o nome do site).");
    }
    if (o === 3) {
      if (type === "browser:action" && host === h.NEWS && isInst && X().ubolLevel(h.NEWS) >= 2) mark("news");
      if (type === "ext:popup" && detail.id === "ubol") mark("popup");
      if (type === "ext:ubol-level") { if (detail.host === h.AULAS && detail.level === 0) mark("allow"); else if (detail.host === h.NEWS && detail.level < 2) notice("No site de notícias, deixe a filtragem em Ótimo ou Completo: os anúncios de lá são enganosos."); }
      if (type === "ext:video-play" && !detail.blocked && c.allow) mark("play");
    }
    if (o === 4) {
      if (type === "browser:action" && host === h.PORTAL && page === "biblioteca") mark("open");
      if (type === "ext:ra-play" && detail.host === h.PORTAL && detail.path === "biblioteca") { mark("open"); mark("play"); }
      if (type === "ext:ra-play" && detail.path !== "biblioteca") notice("O Read Aloud está lendo outra página. Abra portal.aluno.oslab › Biblioteca e clique em ▶ de novo.");
      if (type === "ext:ra-rate") { if (detail.rate >= 1.25) mark("rate"); }
      if ((type === "ext:ra-stop" || type === "ext:ra-done") && c.play) mark("stop");
    }
    if (o === 5) {
      if (type === "browser:action" && host === h.PORTAL && page === "horario") mark("open");
      if (type === "ext:gfp-captured") { if (detail.host === h.PORTAL && detail.path === "horario") { mark("open"); mark("capture"); } else notice("Você capturou outra página. A missão pede o Horário do Portal do Aluno."); }
      if (type === "ext:gfp-saved" && detail.host === h.PORTAL && detail.path === "horario") { if (detail.kind === "png") { mark("capture"); mark("save"); } else notice("Você baixou em PDF. A missão pede a imagem: clique em Baixar (PNG)."); }
    }
    if (o === 6) {
      if (type === "browser:action" && host === h.PORTAL && page === "mensagem") mark("open");
      if (type === "ext:lt-fix" && detail.left === 0) mark("fix");
      if (type === "ext:portal-message") { if (detail.lt && detail.left === 0) { mark("fix"); mark("send"); } else if (!detail.lt) notice("A mensagem foi enviada sem o LanguageTool. Instale a extensão, corrija os erros e envie de novo."); else notice(`Ainda há ${detail.left} erro(s) sublinhado(s). Corrija todos antes de enviar.`); }
    }
    if (o === 7) {
      if (type === "ext:bw-account") mark("account");
      if (type === "ext:bw-weak") notice("Senha mestra fraca. Use 12 ou mais caracteres, com letras maiúsculas e minúsculas, números e símbolos.");
      if (type === "ext:bw-saved") mark("save");
      if (type === "ext:portal-login" && !detail.ok) notice(`Matrícula ou senha errada. Use ${X().DEMO.MATRICULA} e ${X().DEMO.SENHA}.`);
      if (type === "ext:portal-login" && detail.ok && detail.autofilled && c.save) mark("autofill");
      if (type === "ext:portal-login" && detail.ok && !c.account) notice("Primeiro crie a conta no Bitwarden. Depois entre no portal para o Bitwarden oferecer salvar a senha.");
    }
    if (o === 8) {
      if (type === "browser:action" && host === h.MARKET) mark("open");
      if (type === "ext:wap-open" && detail.host === h.MARKET) { mark("open"); mark("scan"); }
    }
    if (o === 9) {
      if (type === "browser:action" && host === h.PORTAL) mark("open");
      if (type === "ext:cz-pick") { if (detail.logo) mark("pick"); else notice(`Você pegou a cor ${detail.hex}, mas não é a do logo. Clique em Selecionar cor da página e depois no quadrado verde PA.`); }
    }
    if (o === 10) {
      const seen = a.seen;
      if (type === "ext:store-view" && (detail.id === "pdfconversor" || detail.id === "acrobat")) { seen[detail.id] = true; if (seen.pdfconversor && seen.acrobat) mark("compare"); }
      if (installedNow) mark("install");
      if (type === "ext:installed" && detail.id === "pdfconversor") notice("Você instalou a extensão falsa! Remova agora: quebra-cabeça › ⋮ › Remover do Chrome.");
      if (type === "ext:add-dialog" && detail.id === "pdfconversor") notice("Leia a caixa: um conversor de PDF pedindo seu histórico, downloads e o que você copia e cola? Clique em Cancelar.");
      if (type === "browser:action" && host === h.PORTAL && page === "boletim") mark("open");
      if (type === "ext:acrobat-pdf") { if (detail.host === h.PORTAL && detail.path === "boletim") { mark("open"); mark("convert"); } else notice("Você converteu outra página. A missão pede o Boletim do Portal do Aluno."); }
      if (type === "ext:fake-used") notice("A extensão falsa abriu um site cheio de anúncios pedindo para baixar um programa. Feche e remova a extensão.");
    }
    if (o === 11) {
      if (type === "ext:puzzle" && detail.host === h.MARKET) mark("puzzle");
      if (type === "ext:access" && detail.id === "wappalyzer") { if (detail.access === "click") mark("wap"); else notice("No Wappalyzer, escolha Ao clicar na extensão."); }
      if (type === "ext:access" && detail.id === "languagetool") { if (detail.access === "site" && detail.host === h.PORTAL) mark("lt"); else notice("No LanguageTool, abra o portal.aluno.oslab e escolha Em portal.aluno.oslab."); }
      if (type === "browser:action" && detail.url === "chrome://extensions/?id=bitwarden") mark("details");
    }
    if (o === 12) {
      if (type === "browser:action" && host === "chrome:" && page.startsWith("extensions")) mark("open");
      if (type === "ext:removed" && detail.id === "honey") mark("honey");
      if (type === "ext:removed" && detail.id === "volumemaster") mark("volume");
      if (type === "ext:removed" && detail.id === "momentum") notice("O Momentum foi removido, mas a missão pedia só para desligar. Clique em Reiniciar missão.");
      if (type === "ext:enabled" && detail.id === "momentum" && !detail.on) mark("momentum");
      if (type === "ext:enabled" && detail.id === "momentum" && detail.on && c.momentum) a.checklist.momentum = false;
      if (type === "ext:devmode" && !detail.on) mark("dev");
      if (type === "ext:removed" && MISSION_EXT.includes(detail.id)) notice(`Você removeu ${C().byId(detail.id).name}, que o cliente usa. Tudo bem: dá para instalar de novo pela loja.`);
    }
    if (o === 13) {
      if (type === "ext:hijack-search") mark("notice");
      if (type === "browser:action" && host === "chrome:" && page.startsWith("settings")) mark("settings");
      if ((type === "ext:settings-disable" && detail.id === "buscaturbo") || (type === "ext:enabled" && detail.id === "buscaturbo" && !detail.on)) mark("disable");
      if (type === "ext:removed" && detail.id === "buscaturbo") { if (c.disable || c.settings) mark("remove"); else { mark("remove"); } }
      if (type === "browser:action" && detail.action === "search" && detail.source === "address" && !S().isInstalled("buscaturbo") && c.remove) mark("google");
    }
    if (o === 14) {
      if (type === "ext:safety-check") mark("check");
      if (type === "browser:action" && host === "chrome:" && page.startsWith("extensions") && c.check) mark("review");
      if (type === "ext:removed" && detail.id === "baixadorhd") { mark("video"); if (c.check) mark("review"); }
      if (type === "ext:removed" && detail.id === "cupomfacil") { mark("coupon"); if (c.check) mark("review"); }
      if (type === "ext:kept") notice("Você escolheu Manter uma extensão perigosa! Ela continua agindo escondida. Remova pelo chrome://extensions.");
    }
    if (o === 15) {
      if (type === "ext:store-search" && /tradu/i.test(detail.q)) mark("search");
      if (type === "ext:store-view" && detail.id === "tradutorpro") { mark("search"); mark("open"); if (detail.tab === "reviews") mark("reviews"); }
      if (type === "ext:reported" && detail.id === "tradutorpro") { if (/Golpe/.test(detail.reason)) mark("report"); else notice("Denúncia enviada, mas o motivo certo é Golpe, phishing ou se passa por outra marca: ela finge ser do Google. Denuncie de novo."); }
      if (type === "ext:reported" && detail.id === "translate") notice("Você denunciou o Google Tradutor original! A cópia falsa é o Google Tradutor Pro.");
      if (type === "ext:add-dialog" && detail.id === "tradutorpro") notice("Cuidado! Essa é a cópia falsa. Clique em Cancelar: a missão pede para denunciar, sem instalar.");
      if (type === "ext:phish") notice("A extensão falsa pediu a senha da sua conta Google: é phishing. Remova a extensão.");
    }
    if (/^(ext|browser|app):/.test(type)) evaluate();
  });

  // ---------------- registrar o que encontrou (Wappalyzer e ColorZilla) ----------------
  function verifyRecord(data) {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice") return { ok: false };
    let ok = false, text;
    if (m.order === 8) {
      if (!a.checklist.scan) text = "Primeiro abra o site do Mercadinho e clique no Wappalyzer.";
      else { ok = data.framework === "Laravel" && data.lang === "PHP" && data.db === "MySQL" && data.css === "Tailwind CSS"; text = ok ? "Correto! É um site Laravel (PHP) com MySQL e Tailwind CSS: você já sabe que profissional chamar." : "Ainda não. Confira as categorias do Wappalyzer: Frameworks web, Linguagens de programação, Bancos de dados e Frameworks de UI."; }
    }
    if (m.order === 9) {
      const hex = String(data.hex || "").trim().toUpperCase().replace(/^#?/, "#");
      if (!a.checklist.pick) text = "Primeiro pegue a cor do logo com o conta-gotas do ColorZilla.";
      else { ok = hex === X().DEMO.LOGO.toUpperCase(); text = ok ? `Correto! A cor do logo é ${X().DEMO.LOGO}.` : `${hex} não é a cor do logo. Use Ctrl+V para colar o código que o ColorZilla copiou.`; }
    }
    a.recordFeedback = { ok, text };
    if (ok) mark("recorded");
    evaluate();
    return { ok };
  }
  function answer(index) {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "question" || !ready() || !Number.isInteger(index) || index < 0 || index > 2) return { ok: false };
    const correct = index === m.quiz.correct;
    a.feedback = { index, correct, text: m.quiz.explanations[index] };
    if (correct) { a.phase = "completed"; progress.completed[a.id] = { score: 10, completedAt: Date.now() }; progress.totalScore = Object.keys(progress.completed).length * 10; }
    publish(correct ? "completed" : "answer-incorrect"); O.assistantRobot?.expand?.();
    return { ok: true, correct };
  }
  function finish(action = "return") {
    const a = progress.active, order = missionOf()?.order;
    if (!a || action === "next" && a.phase !== "completed") return { ok: false };
    const id = a.id; stop(); progress.active = null; publish("finished");
    if (action === "repeat") return start(id);
    if (action === "next" && order < TOTAL) return start(`ext-${order + 1}`);
    O.shell?.openApp?.("extlab"); return { ok: true };
  }
  function useHint() {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice") return;
    a.hintsUsed = Math.min(3, a.hintsUsed + 1); a.lastHint = m.hints[a.hintsUsed - 1];
    publish("hint"); O.assistantRobot?.expand?.();
  }
  function reset() { stop(); progress = blank(); publish("reset"); }
  O.activityCoordinator?.register?.("ext-lab", { isActive: () => Boolean(progress.active && !progress.active.suspended), stop });

  O.extMissionCatalog = catalog;
  O.extLab = { TOTAL, getMissions, getProgress: () => clone(progress), start, stop, finish, restart: () => finish("repeat"), answer, verifyRecord, useHint, reset, prepare, guard, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } };
})(window);
