(function createProgsTrail(global) {
  "use strict";
  // Trilha "Programas do PC Novo": 15 missões, uma por programa. Pesquisar no Google, entrar no site oficial,
  // baixar, conferir o Controle de Conta, instalar (recusando ofertas extras) e usar o básico do programa.
  const O = global.OSLab, listeners = new Set();
  const KEY = "oslab.progs.missions.v1";
  const C = () => O.progsCatalog;
  const q = (text, options, correct, explanations) => ({ text, options, correct, explanations });
  const S = { search: (p) => ["search", `Pesquise ${p.name} no Google do OSLab.`], site: (p) => ["site", `Abra o site oficial: ${p.host}.`], download: (p) => ["download", `Clique em Baixar e espere ${p.file} terminar.`], install: (p) => ["install", `Abra o arquivo, clique em Sim no Controle de Conta e instale o ${p.name}.`], run: (p) => ["install", `Abra o arquivo baixado: o ${p.name} é portátil e abre sem instalar.`] };

  // [programa, título, descrição, objetivo, exemplo, passos extras [id, texto], pergunta, gravar?]
  const rows = [
    ["driverbooster", "Atualize os drivers", "Num PC novo, os drivers que vêm de fábrica costumam estar velhos. O Driver Booster encontra e atualiza todos.", "Instale o Driver Booster, escaneie e atualize os drivers criando um ponto de restauração.",
      "O instalador do Driver Booster oferece outro programa no final. Leia e clique em Recusar.",
      [["offer", "No fim da instalação, clique em Recusar na oferta extra."], ["scan", "No Driver Booster, clique no botão ESCANEAR."], ["update", "Clique em Atualizar Agora, deixe marcado o ponto de restauração e espere terminar."]],
      q("Por que criar um ponto de restauração antes de atualizar drivers?", ["Para voltar o Windows ao estado anterior se um driver novo der problema.", "Para baixar os drivers mais rápido.", "Para apagar os drivers antigos para sempre."], 0, ["Correto! Se o PC ficar com tela preta ou sem som depois, dá para voltar no tempo.", "O ponto de restauração não muda a velocidade para baixar.", "Ele faz o contrário: guarda o estado de antes para poder voltar."])],
    ["avast", "Proteja o PC com antivírus", "Todo PC precisa de um antivírus. O Avast One é gratuito e verifica o computador em tempo real.", "Instale o Avast One sem o navegador extra, execute o Smart Scan e resolva a ameaça encontrada.",
      "Na tela do instalador, desmarque \"Sim, instalar o navegador Avast Secure Browser\" antes de clicar em Instalar.",
      [["offer", "No instalador, desmarque a oferta do navegador extra e clique em Instalar."], ["scan", "No Avast One, clique em Executar o Smart Scan."], ["resolve", "Clique em Resolver tudo para mandar a ameaça para a Quarentena."]],
      q("Um site oferece um jogo pago \"crackeado\" de graça. O que fazer?", ["Não baixar: arquivos piratas costumam trazer vírus.", "Baixar e desativar o antivírus para funcionar.", "Baixar e mandar para os amigos."], 0, ["Correto! O Smart Scan achou um vírus justamente num arquivo crackeado.", "Desligar o antivírus deixa o vírus entrar sem nenhuma barreira.", "Você espalharia o vírus para os amigos."])],
    ["winrar", "Extraia um arquivo .rar", "Trabalhos e programas costumam chegar compactados em .rar ou .zip. O WinRAR abre e extrai esses arquivos.", "Instale o WinRAR, abra Trabalho_de_Redes.rar em Downloads e extraia para uma pasta.",
      "No WinRAR, dê dois cliques no arquivo .rar para ver o que tem dentro. Depois clique em Extrair para › OK.",
      [["open", "No WinRAR, abra Trabalho_de_Redes.rar (pasta Downloads)."], ["extract", "Clique em Extrair para e depois em OK."]],
      q("Para que serve um arquivo .rar?", ["Guardar vários arquivos compactados em um só, ocupando menos espaço.", "Deixar o computador mais rápido.", "Proteger o computador contra vírus."], 0, ["Correto! Por isso é fácil enviar um trabalho inteiro por e-mail.", "Compactar não acelera o computador.", "Um .rar pode até carregar vírus: confira de onde veio."])],
    ["acrobat", "Leia e destaque um PDF", "PDF é o formato de apostilas, boletos e documentos. O Acrobat Reader é o leitor gratuito da Adobe.", "Baixe o Acrobat Reader sem as ofertas, abra a apostila em Documentos e destaque a frase de segurança da página 3.",
      "Na página de download da Adobe, as \"Ofertas opcionais\" vêm marcadas. Desmarque as duas antes de clicar em Baixar.",
      [["offers", "Na página Baixar, desmarque as duas ofertas opcionais."], ["open", "No Acrobat Reader, abra Apostila_Manutencao_de_Computadores.pdf (Documentos)."], ["highlight", "Vá até a página 3, escolha a ferramenta Destacar texto e clique na frase sobre desligar o computador da tomada."]],
      q("O que são as \"ofertas opcionais\" marcadas na página Baixar?", ["Programas extras de parceiros, que você pode desmarcar.", "Partes obrigatórias do Acrobat Reader.", "Atualizações do Windows."], 0, ["Correto! Se ficarem marcadas, outros programas entram no seu PC junto.", "O Reader funciona sem elas.", "Atualizações do Windows vêm pelo Windows Update."]), "offers"],
    ["vlc", "Assista à videoaula", "O VLC toca quase todo tipo de vídeo, sem instalar codecs. É grátis e sem propaganda.", "Instale o VLC, abra Aula_Hardware.mp4 na pasta Vídeos, pause e coloque em tela cheia.",
      "No VLC, use Mídia › Abrir arquivo. O botão ⏸ pausa e o botão de tela cheia fica embaixo (ou dê dois cliques no vídeo).",
      [["open", "No VLC, abra Aula_Hardware.mp4 (Mídia › Abrir arquivo, pasta Vídeos)."], ["pause", "Pause o vídeo."], ["fullscreen", "Coloque em tela cheia (botão de tela cheia ou dois cliques no vídeo)."]],
      q("Por que baixar o VLC só em videolan.org?", ["É o site oficial: outros sites podem trazer programas indesejados junto.", "Porque nos outros sites ele é pago.", "Porque o site oficial deixa o vídeo em 4K."], 0, ["Correto! Sites de terceiros costumam embrulhar o VLC com propaganda.", "O VLC é grátis em qualquer lugar, mas só o oficial é seguro.", "A qualidade depende do vídeo, não do site."])],
    ["notepadpp", "Seu primeiro código", "O Notepad++ é o editor de código mais usado para começar a programar páginas da web.", "Instale o Notepad++, escreva uma página com <h1>, salve como index.html em Documentos e abra no Chrome.",
      "Escreva por exemplo: <h1>Meu nome</h1>. Use Arquivo › Salvar como, digite index.html e depois Executar › Executar no Chrome.",
      [["type", "No Notepad++, escreva um código com a tag <h1>, por exemplo <h1>Meu nome</h1>."], ["save", "Arquivo › Salvar como: salve como index.html em Documentos."], ["run", "Abra a página no navegador: Executar › Executar no Chrome."]],
      q("Por que o arquivo foi salvo com o final .html?", ["Para o navegador entender que é uma página da web.", "Para o arquivo ficar menor.", "Para o Notepad++ não abrir mais o arquivo."], 0, ["Correto! A extensão diz ao Windows e ao navegador o tipo do arquivo.", "O tamanho é o mesmo.", "O Notepad++ continua abrindo .html, agora com cores no código."])],
    ["cpuz", "Descubra as peças do PC", "Antes de fazer upgrade ou orçamento, o técnico precisa saber as peças. O CPU-Z mostra tudo sem abrir o gabinete.", "Instale o CPU-Z, veja as abas Mainboard e Memory e registre processador, núcleos/threads e memória.",
      "A aba CPU mostra o processador (Name) e, embaixo, Cores e Threads. A aba Memory mostra o tipo e o tamanho da RAM.",
      [["mainboard", "No CPU-Z, abra a aba Mainboard (placa-mãe)."], ["memory", "Abra a aba Memory (memória RAM)."], ["recorded", "No robô, registre o processador, os núcleos/threads e a memória e clique em Conferir."]],
      q("Um cliente quer mais memória RAM. Qual aba do CPU-Z mostra o tipo da memória (DDR4)?", ["Memory (e SPD, que mostra cada pente).", "Caches.", "Bench."], 0, ["Correto! O pente novo precisa ser do mesmo tipo: DDR4.", "Caches mostra a memória interna do processador.", "Bench é o teste de desempenho do processador."]), "record"],
    ["crystaldiskinfo", "Confira a saúde do disco", "Disco estragando perde arquivos. O CrystalDiskInfo lê o S.M.A.R.T. e avisa antes do problema.", "Instale o CrystalDiskInfo sem o aplicativo de parceiro, abra o disco D: e registre o que está errado.",
      "No instalador, desmarque o aplicativo de parceiro. No programa, clique no disco D: (em amarelo) e veja as linhas amarelas da tabela.",
      [["offer", "No instalador, desmarque a oferta do aplicativo de parceiro."], ["disk", "No CrystalDiskInfo, clique no disco D: lá em cima."], ["recorded", "No robô, registre o disco, o estado e o atributo em amarelo e clique em Conferir."]],
      q("O CrystalDiskInfo mostrou \"Cuidado\" no disco D:. O que o técnico recomenda?", ["Fazer backup dos arquivos importantes logo e planejar a troca do disco.", "Ignorar, porque o computador ainda liga.", "Formatar o disco para o aviso sumir."], 0, ["Correto! Setores realocados crescendo indicam que o disco está falhando.", "O disco pode parar de vez a qualquer momento.", "Formatar não conserta setores estragados e apaga tudo."]), "record"],
    ["ccleaner", "Limpe o PC", "Arquivos temporários, cache e a Lixeira cheia ocupam espaço. O CCleaner limpa tudo isso com segurança.", "Instale o CCleaner sem a oferta extra e faça a Verificação de Saúde até o fim.",
      "No instalador, desmarque \"Sim, instale também o Avast Free Antivirus\". No CCleaner: Verificação de Saúde › Iniciar › Corrigir tudo.",
      [["offer", "No instalador, desmarque a oferta do outro programa e clique em Instalar."], ["health", "No CCleaner, faça a Verificação de Saúde: Iniciar e depois Corrigir tudo."]],
      q("O que a Verificação de Saúde do CCleaner apagou?", ["Arquivos inúteis, temporários, rastreadores e a Lixeira.", "Os documentos e fotos do usuário.", "O Windows inteiro."], 0, ["Correto! Seus documentos continuam lá. Confira a Lixeira: ela ficou vazia.", "Documentos e fotos não são apagados.", "O Windows continua funcionando normalmente."])],
    ["anydesk", "Suporte à distância", "Com o AnyDesk o técnico vê a tela do cliente e resolve o problema sem sair do lugar.", "Abra o AnyDesk, conecte no computador do Seu Antônio, resolva o som e rejeite o pedido do desconhecido.",
      "Digite o endereço do cliente na barra de cima e clique em Conectar. Na tela dele, clique no ícone de som da barra de tarefas.",
      [["connect", "Digite o endereço do cliente que o robô mostra e clique em Conectar."], ["fix", "Na tela do Seu Antônio, clique no ícone de som e tire do mudo."], ["reject", "Clique em Desconectar. Quando um desconhecido pedir acesso, clique em Rejeitar."]],
      q("Alguém diz ser do banco e pede para você aceitar uma conexão do AnyDesk. O que fazer?", ["Rejeitar: bancos nunca pedem acesso remoto ao seu computador.", "Aceitar, porque é do banco.", "Passar a senha do banco para agilizar."], 0, ["Correto! É um golpe muito comum. Desligue e ligue para o banco pelo número oficial.", "Golpistas fingem ser do banco justamente para você aceitar.", "Nunca passe senhas para ninguém."]), "anydesk"],
    ["rufus", "Pendrive de instalação", "Para formatar e reinstalar o Windows, o técnico cria um pendrive de instalação com o Rufus.", "Baixe e abra o Rufus, escolha a ISO do Windows 11 em Downloads e crie o pendrive.",
      "O Rufus é portátil: abra o arquivo baixado. Em SELECIONAR, escolha a ISO. Depois INICIAR › OK › OK.",
      [["iso", "No Rufus, clique em SELECIONAR e escolha Win11_25H2_BrazilianPortuguese_x64.iso."], ["done", "Clique em INICIAR, confirme as opções e o aviso, e espere aparecer PRONTO."]],
      q("O que acontece com os arquivos que estavam no pendrive?", ["São apagados: o Rufus formata o pendrive.", "Continuam lá, junto com o Windows.", "Vão para a Lixeira do computador."], 0, ["Correto! Por isso o Rufus mostra o AVISO antes. Faça backup do pendrive primeiro.", "O pendrive é formatado: o que estava nele some.", "Arquivos apagados do pendrive não vão para a Lixeira."])],
    ["revo", "Remova os programas que vieram de fábrica", "PCs novos vêm com jogos e ofertas pré-instalados. O Revo remove o programa e as sobras.", "Instale o Revo Uninstaller e remova o Vertex Jogos Grátis apagando as sobras do registro e das pastas.",
      "Selecione Vertex Jogos Grátis e clique em Desinstalar. Depois de Escanear, use Selecionar tudo › Excluir nas duas listas.",
      [["uninstall", "No Revo, selecione Vertex Jogos Grátis e clique em Desinstalar."], ["leftovers", "Clique em Escanear e exclua as sobras do registro e dos arquivos (Selecionar tudo › Excluir)."]],
      q("Qual a vantagem do Revo sobre a desinstalação comum?", ["Ele procura e apaga as sobras no registro e nas pastas.", "Ele instala programas mais rápido.", "Ele deixa o programa desinstalado funcionando."], 0, ["Correto! As sobras ocupam espaço e às vezes continuam abrindo propaganda.", "O Revo é um desinstalador.", "Desinstalado, o programa sai do computador."])],
    ["zoom", "Entre na aula on-line", "Aulas e reuniões on-line acontecem no Zoom. Para entrar basta o ID e a senha.", "Instale o Zoom, entre na reunião com o ID e a senha do robô, responda no chat, levante a mão e saia.",
      "Clique em Ingressar em uma reunião. Use o ID e a senha que o robô mostra. O chat e o Reagir ficam na barra de baixo.",
      [["join", "No Zoom, clique em Ingressar em uma reunião e use o ID e a senha do robô."], ["chat", "Abra o Chat e escreva Presente."], ["hand", "Clique em Reagir › Levantar a mão."], ["leave", "Quando o professor encerrar, clique em Sair › Sair da reunião."]],
      q("Numa aula on-line, como pedir para falar sem interromper?", ["Usar Reagir › Levantar a mão.", "Ligar o microfone e falar por cima.", "Sair e entrar de novo na reunião."], 0, ["Correto! O professor vê a mãozinha e chama você.", "Falar por cima atrapalha a aula.", "Sair não chama a atenção do professor."]), "zoom"],
    ["obs", "Grave a tela", "Para tutoriais e trabalhos em vídeo, o OBS Studio grava a tela do computador.", "Instale o OBS Studio, adicione a Captura de tela em Fontes e grave alguns segundos.",
      "Em Fontes, clique no + › Captura de tela › OK › OK. Depois clique em Iniciar gravação e, alguns segundos depois, em Parar gravação.",
      [["source", "No OBS, clique no + de Fontes e adicione uma Captura de tela."], ["start", "Clique em Iniciar gravação."], ["stop", "Espere alguns segundos e clique em Parar gravação. O vídeo vai para a pasta Vídeos."]],
      q("Sem nenhuma fonte, como fica a gravação do OBS?", ["Preta: é preciso adicionar a Captura de tela em Fontes.", "Igual, ele grava a tela sozinho.", "Ele grava só a webcam."], 0, ["Correto! O OBS só grava o que está nas Fontes da cena.", "O OBS não adivinha o que gravar.", "A webcam também precisa ser adicionada como fonte."])],
    ["steam", "Jogue com segurança", "O Steam é a maior loja de jogos para PC. Muitos jogos são gratuitos.", "Instale o Steam, entre com a conta do robô e instale e abra um jogo gratuito.",
      "Entre com a conta e a senha do robô. Na Loja, abra um jogo de Gratuitos para jogar, clique em Jogar › Instalar e depois em JOGAR.",
      [["login", "No Steam, entre com o nome da conta e a senha que o robô mostra."], ["get", "Na Loja, abra um jogo gratuito e clique em Jogar › Instalar."], ["play", "Espere o download e clique em JOGAR na Biblioteca."]],
      q("Como proteger a sua conta do Steam?", ["Ativar o Steam Guard e nunca passar a senha ou o código para ninguém.", "Usar a mesma senha de todos os sites.", "Comprar itens de jogo fora do Steam, que é mais barato."], 0, ["Correto! Com o Steam Guard, quem tiver só a senha não entra.", "Se um site vazar, todas as contas ficam expostas.", "Negociar fora do Steam é golpe comum."]), "steam"],
  ];
  const catalog = rows.map(([pid, title, description, goal, example, extra, quiz, kind]) => {
    const p = C().byId(pid);
    const base = [S.search(p), S.site(p), ...(pid === "acrobat" ? [] : [S.download(p)]), p.portable ? S.run(p) : S.install(p)];
    let steps = [...base, ...extra];
    if (pid === "acrobat") steps = [S.search(p), S.site(p), extra[0], S.download(p), S.install(p), extra[1], extra[2]];
    if (pid === "avast" || pid === "crystaldiskinfo" || pid === "ccleaner") steps = [S.search(p), S.site(p), S.download(p), extra[0], S.install(p), ...extra.slice(1)];
    const i = p.order - 1;
    return {
      id: `progs-${p.order}`, order: p.order, prog: pid, title, description, goal, icon: p.icon, example, kind: kind || null,
      category: ["O essencial do PC novo", "Abrir qualquer arquivo", "Conhecer e cuidar do PC", "Ferramentas do técnico", "Reunir, gravar e jogar"][Math.floor(i / 3)],
      difficulty: i < 6 ? "Básico" : "Intermediário",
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

  // ---------------- arquivos de cada missão ----------------
  const FS = () => O.fileSystem;
  // nomes dos arquivos e dados de demonstração (os programas usam os mesmos, em O.progDemo)
  const DEMO = { THREAT: "jogo_crackeado_2026.exe", RAR_DEMO: "Trabalho_de_Redes.rar", PDF_DEMO: "Apostila_Manutencao_de_Computadores.pdf", VIDEO_DEMO: "Aula_Hardware.mp4", ISO: "Win11_25H2_BrazilianPortuguese_x64.iso", CLIENT_ID: "735 802 146", MEETING_ID: "845 6213 9047", MEETING_PASS: "aula2026", ACCOUNT: { user: "aluno_oslab", pass: "Jogos2026" } };
  const D = () => ({ ...DEMO, ...(O.progDemo || {}) });
  function scenario(order) {
    const R = FS().roots, P = O.progApps;
    if (order === 2) P.ensureFile(R.downloads, D().THREAT || "jogo_crackeado_2026.exe", 2516582, "application/x-msdownload");
    if (order === 3) { P.ensureFile(R.downloads, D().RAR_DEMO || "Trabalho_de_Redes.rar", 11812044, "application/vnd.rar"); const f = FS().find(R.downloads, "Trabalho_de_Redes", "folder"); if (f) FS().permanentlyDelete(f.id); }
    if (order === 4) P.ensureFile(R.documents, D().PDF_DEMO || "Apostila_Manutencao_de_Computadores.pdf", 1887436, "application/pdf");
    if (order === 5) P.ensureFile(R.videos, D().VIDEO_DEMO || "Aula_Hardware.mp4", 48234496, "video/mp4");
    if (order === 9) ["fotos_antigas_2023.zip", "instalador_velho.exe", "video_repetido.mp4"].forEach((n, i) => { if (!FS().recycleItems().some((x) => x.name === n)) { const it = FS().create({ parentId: R.downloads, kind: "file", name: n, sizeBytes: [184549376, 96468992, 241172480][i] }); FS().delete(it.id); } });
    if (order === 11) P.ensureFile(R.downloads, D().ISO || "Win11_25H2_BrazilianPortuguese_x64.iso", 5798205849, "application/x-iso9660-image");
    O.shell?.refreshDesktop?.();
  }
  /** "Reiniciar missão": desinstala o programa, apaga o download e prepara os arquivos de novo */
  function prepare(order) {
    const m = catalog[order - 1], id = m.prog, prog = C().byId(id);
    ["proginstaller", id].forEach((app) => O.shell?.closeApp?.(app));
    if (O.software?.isInstalled?.(id)) O.software.uninstall(id, { elevated: true });
    O.software?.clearDownloads?.((d) => d === id);
    O.progApps?.removeFile?.(FS().roots.downloads, prog.file);
    O.progApps?.reset?.(id);
    scenario(order);
  }
  function start(id) {
    const mission = getMissions().find((m) => m.id === id);
    if (!mission || mission.status === "locked") return { ok: false, reason: "locked" };
    if (progress.active?.id === id && progress.active.phase !== "completed" && progress.active.suspended) { O.activityCoordinator?.claim?.("prog-lab"); progress.active.suspended = false; }
    else {
      if (progress.active && !progress.active.suspended) stop();
      O.activityCoordinator?.claim?.("prog-lab");
      progress.active = { id, phase: "practice", suspended: false, checklist: {}, hintsUsed: 0, lastHint: null, feedback: null, notice: null, recordFeedback: null, startedAt: Date.now() };
      prepare(mission.order);
    }
    publish("started"); O.assistantRobot?.expand?.(); return { ok: true };
  }
  function stop() { const a = progress.active; if (!a || a.suspended) return; a.suspended = true; O.activityCoordinator?.release?.("prog-lab"); publish("suspended"); }
  const ready = () => { const a = progress.active, m = missionOf(); return Boolean(a && m && m.objectives.every((o) => a.checklist[o.id])); };
  function evaluate() {
    const a = progress.active;
    if (!a || a.suspended || a.phase === "completed") return;
    const solved = ready();
    if (solved && a.phase !== "question") { a.phase = "question"; a.feedback = null; a.notice = null; O.assistantRobot?.expand?.(); }
    else if (!solved && a.phase === "question") a.phase = "practice";
    publish("objective");
  }
  function mark(id) { const a = progress.active, m = missionOf(); if (a && m?.objectives.some((o) => o.id === id) && !a.checklist[id]) { a.checklist[id] = true; a.notice = null; } }
  function notice(text) { const a = progress.active; if (a) { a.notice = text; O.assistantRobot?.expand?.(); } }
  const hostOf = (url) => String(url || "").replace(/^https?:\/\//, "").split("/")[0].toLowerCase();

  O.events.subscribe("oslab:event", ({ type, detail = {} }) => {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase === "completed" || !m) return;
    const pid = m.prog, p = C().byId(pid), c = a.checklist;
    const earlier = (...ids) => ids.forEach(mark);
    // ---- pesquisar, site oficial, baixar e instalar ----
    if (type === "progs:search") { if (detail.id === pid) mark("search"); else if (detail.id) notice(`Essa pesquisa é de outro programa. A missão pede o ${p.name}.`); }
    if (type === "browser:action" && detail.url) {
      const host = hostOf(detail.url);
      if (C().byHost(host)?.id === pid) earlier("search", "site");
      if (host === O.progSites?.BAD) notice(`Esse site (${host}) NÃO é oficial: oferece programa "crackeado", que costuma trazer vírus. Volte e abra ${p.host}.`);
    }
    if (type === "progs:download-click" && detail.id === pid) {
      earlier("search", "site");
      if (pid === "acrobat") { if (detail.offers === 0) mark("offers"); else notice("As ofertas opcionais ficaram marcadas! Programas extras serão instalados junto. Clique em Reiniciar missão e desmarque as duas antes de baixar."); }
    }
    if (type === "install:download-started" && O.software?.installers?.[detail.installerId]?.prog && detail.installerId !== pid) notice(`Você baixou outro programa. Tudo bem, mas a missão pede o ${p.name}.`);
    if (type === "install:download-completed" && detail.installerId === pid) earlier("search", "site", "download");
    if (type === "progs:uac" && detail.id === pid && !detail.accepted) notice(`Você clicou em Não. Para instalar, abra o arquivo de novo e clique em Sim: o editor verificado é ${p.signer}, o certo.`);
    if (type === "install:completed" && detail.installerId === pid) earlier("search", "site", "download", "install");
    if (type === "progs:portable-run" && detail.id === pid) earlier("search", "site", "download", "install");
    if (type === "progs:offer" && detail.id === pid) {
      if (!detail.accepted) mark("offer");
      else notice("Você aceitou a oferta extra, e um programa a mais foi instalado. Clique em Reiniciar missão e, desta vez, recuse ou desmarque a oferta.");
    }
    // ---- usar o programa ----
    const D2 = D();
    if (pid === "driverbooster") {
      if (type === "progs:db-scanned" && c.install) mark("scan");
      if (type === "progs:db-updated") { if (detail.restorePoint) { mark("scan"); mark("update"); } else notice("Você desmarcou o ponto de restauração. Escaneie de novo e atualize deixando o ponto de restauração marcado (Reiniciar missão)."); }
    }
    if (pid === "avast") {
      if (type === "progs:avast-scanned") { mark("scan"); if (!detail.threats) notice("Nenhuma ameaça encontrada. Clique em Reiniciar missão para colocar o arquivo suspeito de volta em Downloads."); }
      if (type === "progs:avast-resolved" && detail.count > 0) mark("resolve");
    }
    if (pid === "winrar") {
      if (type === "progs:winrar-open" && detail.name === D2.RAR_DEMO) mark("open");
      if (type === "progs:winrar-extracted" && detail.name === D2.RAR_DEMO) { mark("open"); mark("extract"); }
    }
    if (pid === "acrobat") {
      if (type === "progs:acrobat-open" && detail.name === D2.PDF_DEMO) mark("open");
      if (type === "progs:acrobat-highlight") { if (detail.key && detail.on) mark("highlight"); else if (detail.on) notice("Frase destacada, mas a missão pede a frase sobre desligar o computador da tomada, na página 3."); }
    }
    if (pid === "vlc") {
      if (type === "progs:vlc-open" && detail.name === D2.VIDEO_DEMO) mark("open");
      if (type === "progs:vlc-pause" && c.open) mark("pause");
      if (type === "progs:vlc-fullscreen" && detail.on && c.open) mark("fullscreen");
    }
    if (pid === "notepadpp") {
      if (type === "progs:npp-typed" && detail.hasTag) mark("type");
      if (type === "progs:npp-saved") { if (/\.html?$/i.test(detail.name) && /<h1/i.test(detail.content)) { mark("type"); mark("save"); } else if (!/\.html?$/i.test(detail.name)) notice(`Você salvou como ${detail.name}. Para ser uma página da web, o nome precisa terminar em .html (index.html).`); }
      if (type === "progs:npp-run" && c.save) mark("run");
    }
    if (pid === "cpuz") {
      if (type === "progs:cpuz-tab" && detail.tab === "mainboard") mark("mainboard");
      if (type === "progs:cpuz-tab" && detail.tab === "memory") mark("memory");
    }
    if (pid === "crystaldiskinfo" && type === "progs:cdi-disk" && detail.letter === "D:") mark("disk");
    if (pid === "ccleaner" && type === "progs:cc-health-done") mark("health");
    if (pid === "anydesk") {
      if (type === "progs:anydesk-connected") { if (detail.ok) mark("connect"); else notice(`Endereço errado. O endereço do Seu Antônio é ${D2.CLIENT_ID}.`); }
      if (type === "progs:anydesk-fixed") { mark("connect"); mark("fix"); }
      if (type === "progs:anydesk-incoming") { if (!detail.accepted && c.fix) mark("reject"); else if (detail.accepted) notice("Você aceitou um desconhecido! Nunca faça isso. Clique em Reiniciar missão para praticar de novo."); }
    }
    if (pid === "rufus") {
      if (type === "progs:rufus-iso") mark("iso");
      if (type === "progs:rufus-done" && c.iso) mark("done");
    }
    if (pid === "revo") {
      if (type === "progs:revo-uninstalled") { if (detail.id === "vertex-games") mark("uninstall"); else notice(`Você desinstalou ${detail.name}. A missão pede o Vertex Jogos Grátis.`); }
      if (type === "progs:revo-leftovers" && detail.id === "vertex-games") { if (detail.registry && detail.files) mark("leftovers"); else notice("Ficaram sobras para trás. Reinicie a missão e use Selecionar tudo › Excluir nas duas listas."); }
    }
    if (pid === "zoom") {
      if (type === "progs:zoom-join" && detail.ok) mark("join");
      if (type === "progs:zoom-join" && !detail.ok) notice(detail.reason === "pass" ? `Senha errada. A senha é ${D2.MEETING_PASS}.` : `ID errado. O ID da reunião é ${D2.MEETING_ID}.`);
      if (type === "progs:zoom-chat" && /presente/i.test(detail.text) && c.join) mark("chat");
      if (type === "progs:zoom-hand" && detail.up && c.join) mark("hand");
      if (type === "progs:zoom-leave" && c.hand) mark("leave");
    }
    if (pid === "obs") {
      if (type === "progs:obs-source" && detail.type === "display") mark("source");
      if (type === "progs:obs-rec-start" && c.source) mark("start");
      if (type === "progs:obs-rec-stop") { if (detail.withScreen && c.start) mark("stop"); else if (!detail.withScreen) notice("A gravação saiu preta: não há Captura de tela nas Fontes. Adicione e grave de novo."); }
    }
    if (pid === "steam") {
      if (type === "progs:steam-login" && detail.ok) mark("login");
      if (type === "progs:steam-login" && !detail.ok) notice(`Conta ou senha errada. Use ${D2.ACCOUNT?.user} e ${D2.ACCOUNT?.pass} (com J maiúsculo).`);
      if (type === "progs:steam-install-start" && c.login) mark("get");
      if (type === "progs:steam-buy") notice("Esse jogo é pago. Escolha um da seção Gratuitos para jogar.");
      if (type === "progs:steam-play" && c.get) mark("play");
    }
    if (/^(progs|install|browser|app):/.test(type)) evaluate();
  });

  // ---------------- registrar o que encontrou (CPU-Z e CrystalDiskInfo) ----------------
  function verifyRecord(data) {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice") return { ok: false };
    let ok = false, text;
    if (m.prog === "cpuz") {
      if (!a.checklist.mainboard || !a.checklist.memory) text = "Primeiro abra as abas Mainboard e Memory do CPU-Z.";
      else { ok = data.cpu === "Intel Core i5 1135G7" && data.threads === "4 núcleos / 8 threads" && data.ram === "8 GB DDR4"; text = ok ? "Correto! Você levantou a configuração do PC como um técnico." : "Ainda não. Name e Cores/Threads ficam na aba CPU; Type e Size, na aba Memory."; }
    }
    if (m.prog === "crystaldiskinfo") {
      if (!a.checklist.disk) text = "Primeiro abra o disco D: no CrystalDiskInfo.";
      else { ok = data.disk === "D: (HD SATA de 1 TB)" && data.health === "Cuidado" && data.attr === "Contagem de setores realocados"; text = ok ? "Correto! O disco D: está falhando: hora de fazer backup." : "Ainda não. Veja o quadro Estado de saúde e as linhas em amarelo da tabela."; }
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
    if (action === "next" && order < TOTAL) return start(`progs-${order + 1}`);
    O.shell?.openApp?.("progslab"); return { ok: true };
  }
  function useHint() {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice") return;
    a.hintsUsed = Math.min(3, a.hintsUsed + 1); a.lastHint = m.hints[a.hintsUsed - 1];
    publish("hint"); O.assistantRobot?.expand?.();
  }
  function reset() { stop(); progress = blank(); publish("reset"); }
  O.activityCoordinator?.register?.("prog-lab", { isActive: () => Boolean(progress.active && !progress.active.suspended), stop });

  O.progsMissionCatalog = catalog;
  O.progLab = { TOTAL, getMissions, getProgress: () => clone(progress), start, stop, finish, restart: () => finish("repeat"), answer, verifyRecord, useHint, reset, prepare, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } };
})(window);
