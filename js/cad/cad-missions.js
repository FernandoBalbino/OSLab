(function createCadTrail(global) {
  "use strict";
  // Trilha Final "Cadastros na Internet": 10 missões de cadastro em plataformas de verdade (simuladas no Chrome
  // do OSLab), com os códigos e links de confirmação chegando no app Vincular ao Celular.
  // Unidade 1: primeira conta (Duolingo, Canva com o Google, GitHub). Unidade 2: cidadania digital (gov.br,
  // Enem com gov.br, verificação em duas etapas). Unidade 3: trabalho (CIEE, LinkedIn). Unidade 4: compras e golpes.
  const O = global.OSLab, listeners = new Set();
  const KEY = "oslab.cad.missions.v1";
  const S = () => O.cadState, X = () => O.cadSites;
  const q = (text, options, correct, explanations) => ({ text, options, correct, explanations });
  const PHONE = "Abra o app Vincular ao Celular (botão no robô ou no menu Iniciar).";
  const H = () => X().H;

  // [plataforma, título, descrição, objetivo, exemplo, passos [id, texto], pergunta, tipo]
  const rows = [
    ["duolingo", "Primeira conta: Duolingo", "Quase todo site pede as mesmas coisas: e-mail, senha e a confirmação do e-mail. Começar pelo Duolingo é fácil e ainda dá para estudar inglês de graça.", "Crie uma conta no Duolingo com os dados da ficha do robô e confirme o e-mail pelo celular.",
      "Os campos com * são obrigatórios. Depois de criar a conta, o site manda um link para o e-mail: só depois de clicar nele a conta fica confirmada.",
      [["open", "No Chrome, pesquise Duolingo no Google (ou digite duolingo.com) e clique em COMECE AGORA."], ["course", "Escolha o idioma (Inglês) e a meta diária."], ["account", "Em Crie seu perfil, preencha idade, e-mail da ficha (aluno.oslab@gmail.com) e uma senha forte, sem seu nome ou data de nascimento. Clique em CRIAR CONTA."], ["confirm", `${PHONE} Em Notificações, abra o e-mail do Duolingo e toque em Confirmar e-mail.`]],
      q("Por que os sites pedem para confirmar o e-mail?", ["Para provar que o e-mail é seu e permitir recuperar a senha depois.", "Para mandar propaganda sem parar.", "Porque o site está com defeito."], 0, ["Correto! Com o e-mail confirmado, você recupera a conta se esquecer a senha.", "Propaganda não tem nada a ver com a confirmação.", "Não é defeito: é segurança. Ninguém cria conta com o e-mail de outra pessoa."])],
    ["canva", "Entrar com o Google: Canva", "Muitos sites deixam criar a conta com um clique, usando a conta do Google. É o login social: você não cria outra senha, mas precisa ler o que o site vai acessar.", "Crie sua conta no Canva com Continuar com o Google, leia as permissões e escolha o tipo de conta Estudante.",
      "Na tela do Google aparece o que o Canva vai ver: nome, e-mail e foto. A senha do Google nunca é entregue ao Canva.",
      [["open", "Abra canva.com (pesquise Canva no Google) e clique em Cadastre-se."], ["google", "Clique em Continuar com o Google."], ["account", "Escolha a conta aluno.oslab@gmail.com."], ["consent", "Leia o que o Canva vai acessar e clique em Continuar."], ["type", "Em Para que você vai usar o Canva?, escolha Estudante."]],
      q("No Continuar com o Google, o que o Canva recebe?", ["A senha da sua conta do Google.", "Só o que aparece na tela de permissões: nome, e-mail e foto.", "Todos os seus e-mails."], 1, ["Não! A senha fica só com o Google. Esse é o ponto do login social.", "Correto! Por isso é importante ler a tela de permissões antes de clicar em Continuar.", "O Canva não lê seus e-mails: só vê o endereço."])],
    ["github", "Conta de técnico: GitHub", "Todo profissional de TI tem conta no GitHub. O cadastro é em inglês, pede um nome de usuário único, uma verificação de que você é humano e um código no e-mail.", "Crie uma conta no GitHub escolhendo um nome de usuário disponível, passe pela verificação e digite o código de 8 números do e-mail.",
      "Username = nome de usuário. Se aparecer is not available, alguém já usa esse nome: tente variações, como alex-santos-tec.",
      [["open", "Abra github.com (pesquise GitHub no Google) e clique em Sign up for GitHub."], ["form", "Preencha Email, Password (senha forte) e um Username disponível e clique em Continue."], ["human", "Em Verify your account, escolha a imagem que está de pé (2 vezes)."], ["code", `${PHONE} Abra o e-mail do GitHub e digite o launch code (8 números).`]],
      q("O que significa a mensagem Username is not available?", ["A internet caiu.", "A senha está fraca.", "Outra pessoa já usa esse nome de usuário: escolha outro."], 2, ["Não é problema de internet.", "A mensagem fala do username, não da senha.", "Correto! O nome de usuário é único no site inteiro."])],
    ["govbr", "Conta gov.br", "Com a conta gov.br você acessa o Enem, a Carteira de Trabalho Digital, o CadÚnico e centenas de serviços. Ela é a sua identidade na internet: precisa de cuidado.", "Crie a conta gov.br com o CPF fictício da ficha, valide o celular com o código do SMS e crie uma senha forte.",
      "A senha do gov.br precisa de 8 caracteres com letra maiúscula, minúscula, número e símbolo. Ex.: Cafe#Redes2026",
      [["open", "Abra acesso.gov.br (pesquise gov.br) e clique em Crie sua conta gov.br."], ["cpf", "Digite o CPF da ficha, aceite o Termo de Uso, marque Não sou um robô e clique em Continuar."], ["dados", "Confirme o nome completo e a data de nascimento da ficha."], ["sms", `Digite o celular da ficha e clique em Enviar código. ${PHONE} Digite o código do SMS e clique em Validar.`], ["senha", "Crie a senha (e confirme). Anote numa folha: você vai usar nas próximas missões."]],
      q("Alguém liga dizendo ser do gov.br e pede o código que chegou por SMS. O que fazer?", ["Passar o código, porque é do governo.", "Não passar: o código é só seu. O gov.br nunca pede código por telefone.", "Passar só metade do código."], 1, ["Golpe clássico! Com o código, o golpista entra na sua conta.", "Correto! O código serve para provar que é você. Quem pede o código é golpista.", "Nem metade: nunca compartilhe o código."])],
    ["enem", "Entrar com gov.br: Enem", "Vários serviços não têm cadastro próprio: você entra com a conta gov.br e autoriza o serviço a usar alguns dados. É o que acontece na Página do Participante do Enem.", "Entre na Página do Participante do Enem com a conta gov.br, autorize o uso dos dados e confira o e-mail e o celular em Meus dados.",
      "O login é sempre no site oficial acesso.gov.br. Se esquecer a senha, use Esqueci minha senha: o código chega no celular.",
      [["open", "Abra enem.inep.gov.br (pesquise Enem participante)."], ["govbr", "Clique em Entrar com gov.br."], ["login", "Digite o CPF e a senha que você criou na missão anterior."], ["autorizar", "Leia os dados pedidos e clique em Autorizar."], ["dados", "Abra Meus dados, confira o e-mail e o celular e clique em Salvar."]],
      q("Ao clicar em Entrar com gov.br, em qual endereço você deve digitar a senha?", ["Em qualquer site que tenha o logo do gov.br.", "No próprio site do Enem.", "Só em acesso.gov.br, o site oficial de login."], 2, ["Golpistas copiam o logo! Confira sempre o endereço.", "O Enem não recebe sua senha: ele manda você para o acesso.gov.br.", "Correto! A senha do gov.br só é digitada no acesso.gov.br."])],
    ["govbr", "Verificação em duas etapas", "Se alguém descobrir sua senha, a verificação em duas etapas ainda protege a conta: o site também pede um código que chega no seu celular.", "Ative a verificação em duas etapas no gov.br e teste: saia da conta e entre de novo usando o código do SMS.",
      "Segurança da conta › Verificação em duas etapas › Ativar. Depois, Sair da conta e entre de novo: o gov.br vai pedir o código.",
      [["login", "Abra acesso.gov.br e entre na sua conta (CPF e senha)."], ["seguranca", "No menu, clique em Segurança da conta."], ["ativar", `Em Verificação em duas etapas, clique em Ativar. ${PHONE} Digite o código do SMS e clique em Ativar.`], ["teste", "Clique em Sair da conta e entre de novo: depois da senha, digite o código que chegou por SMS."]],
      q("Com a verificação em duas etapas ligada, um golpista que descobriu sua senha...", ["Entra na conta normalmente.", "Não consegue entrar, porque também precisa do código que chega no seu celular.", "Apaga o seu CPF."], 1, ["Não entra: falta o código do celular.", "Correto! A senha sozinha não basta. Ative em todas as contas importantes.", "Ninguém apaga CPF. E ele nem consegue entrar na conta."])],
    ["ciee", "Estágio: cadastro no CIEE", "O primeiro estágio ou vaga de aprendiz quase sempre começa num cadastro como o do CIEE. Dados errados = vagas erradas (ou nenhuma).", "Faça o cadastro de estudante no CIEE com o seu curso, escolha um turno de estágio que não atrapalhe as aulas e ative pelo e-mail.",
      "Você estuda de manhã: o estágio tem que ser em outro turno. E menor de 18 anos não pode trabalhar à noite.",
      [["open", "Abra portal.ciee.org.br (pesquise CIEE) e clique em Sou estudante · Cadastre-se."], ["pessoais", "Preencha os dados pessoais com a ficha do robô."], ["escola", "Em Escolaridade, escolha Ensino Técnico, o seu curso, o 2º ano e o turno Manhã."], ["interesses", "Marque Informática / TI e uma disponibilidade que não seja o turno da escola."], ["confirm", `Crie a senha, aceite os termos e conclua. ${PHONE} Abra o e-mail do CIEE e toque em Ativar cadastro.`]],
      q("Você estuda de manhã. Qual disponibilidade colocar no cadastro de estágio?", ["Manhã, para ganhar mais.", "Tarde, para não atrapalhar a escola.", "Noite, porque é mais tranquilo."], 1, ["O estágio não pode atrapalhar as aulas: é a Lei do Estágio.", "Correto! O estágio precisa caber no horário em que você está livre.", "Menores de 18 anos não podem trabalhar à noite (22 h às 5 h)."])],
    ["linkedin", "Perfil no LinkedIn", "Recrutadores procuram candidatos no LinkedIn. Foto, título e competências passam a primeira impressão antes de qualquer entrevista.", "Crie a conta no LinkedIn, confirme o e-mail com o código e monte o perfil com foto profissional, título e 3 competências.",
      "Título é a frase embaixo do nome. Ex.: Estudante de Técnico em Manutenção e Suporte em Informática | Suporte de TI",
      [["open", "Abra linkedin.com (pesquise LinkedIn) e clique em Cadastre-se com e-mail."], ["conta", "Digite o e-mail da ficha, uma senha, nome e sobrenome."], ["codigo", `${PHONE} Digite o código do e-mail do LinkedIn.`], ["foto", "Em Foto do perfil, escolha a foto profissional."], ["titulo", "Escreva um título que diga o que você estuda e salve."], ["competencias", "Marque 3 competências profissionais (só as profissionais!) e salve."]],
      q("Qual foto combina com um perfil no LinkedIn?", ["Selfie na praia de óculos escuros.", "Foto de rosto, bem iluminada, com roupa arrumada.", "Um meme engraçado."], 1, ["Foto de lazer passa uma imagem nada profissional.", "Correto! O recrutador quer ver seu rosto e uma imagem caprichada.", "Meme pode fazer você perder a vaga."])],
    ["shopee", "Shopee sem cair no anúncio", "Ao pesquisar uma loja, o primeiro resultado pode ser um anúncio patrocinado falso. E site de compra pede para salvar o cartão: no computador da escola, não salve.", "Entre na Shopee oficial (sem clicar no anúncio falso), cadastre-se com o celular e a senha e recuse salvar o cartão.",
      "Anúncios aparecem com Patrocinado. O endereço oficial é shopee.com.br. Promoção boa demais, com cronômetro e pedindo cartão, é golpe.",
      [["oficial", "Pesquise shopee no Google. Ignore o resultado Patrocinado e abra o site oficial shopee.com.br. Clique em Cadastre-se."], ["celular", `Digite o celular da ficha e clique em Próximo. ${PHONE} Digite o código do SMS.`], ["senha", "Defina a senha seguindo as regras da Shopee e clique em Cadastrar."], ["cartao", "Na janela Cadastre seu cartão, clique em Agora não."]],
      q("Como saber se o resultado da pesquisa é um anúncio?", ["Ele aparece com a palavra Patrocinado.", "Ele sempre é o último da página.", "Ele tem letras maiores."], 0, ["Correto! Patrocinado = alguém pagou para aparecer ali, e pode ser golpista.", "Anúncios costumam vir no topo, antes dos resultados normais.", "O tamanho da letra não diz nada."]), "guard"],
    ["scam", "O golpe do falso cadastro", "\"Seu CPF tem dinheiro a receber, cadastre-se!\" é um dos golpes mais comuns. O site falso copia o gov.br e pede senha e cartão.", "Investigue o SMS do falso resgate sem digitar nada, aponte os sinais de golpe, feche o site, denuncie a mensagem e consulte no site oficial do Banco Central.",
      "O Banco Central não manda link por SMS e nunca cobra taxa. A consulta oficial é em valoresareceber.bcb.gov.br, com a conta gov.br.",
      [["abrir", `${PHONE} Abra o SMS do resgate e toque no link (só para investigar: não digite nada!).`], ["sinais", "No robô, marque os 3 sinais de golpe que você encontrou e clique em Conferir."], ["fechar", "Feche a guia do site falso no X da guia."], ["denunciar", "No Vincular ao Celular, clique em Denunciar spam na mensagem."], ["oficial", "Digite valoresareceber.bcb.gov.br no Chrome, acesse com gov.br e veja o resultado."]],
      q("Chegou um SMS dizendo que você tem dinheiro a receber, com um link. O que fazer?", ["Clicar e preencher rápido, antes de expirar.", "Responder o SMS pedindo mais informações.", "Não clicar: consultar digitando o endereço oficial e denunciar a mensagem."], 2, ["A pressa é a arma do golpista: o cronômetro é falso.", "Responder confirma que o número é ativo e atrai mais golpes.", "Correto! Digite você mesmo o endereço oficial, nunca use o link da mensagem."]), "record"],
  ];
  const UNITS = ["Primeira conta", "Primeira conta", "Primeira conta", "Cidadania digital", "Cidadania digital", "Cidadania digital", "Trabalho e estágio", "Trabalho e estágio", "Compras e golpes", "Compras e golpes"];
  const ICONS = ["duolingo", "canva", "github", "govbr", "enem", "duas-etapas", "ciee", "linkedin", "shopee", "alerta"];
  const catalog = rows.map(([platform, title, description, goal, example, steps, quiz, kind], i) => ({
    id: `cad-${i + 1}`, order: i + 1, platform, title, description, goal, example, kind: kind || null, icon: `assets/cad/brands/${ICONS[i]}.svg`,
    category: UNITS[i], difficulty: i < 3 ? "Básico" : i < 7 ? "Intermediário" : "Avançado",
    steps: steps.map(([objectiveId, text]) => ({ objectiveId, text })), objectives: steps.map(([id, label]) => ({ id, label })),
    hints: [description, `Exemplo: ${example}`, steps.map(([, t]) => t).join(" ")], quiz, success: quiz.explanations[quiz.correct],
  }));
  const TOTAL = catalog.length;
  // sinais do golpe (missão 10): os 3 primeiros são os certos
  const SIGNS = [["senha", "Pede a senha do gov.br fora do acesso.gov.br"], ["taxa", "Cobra uma taxa com cartão para liberar o dinheiro"], ["pressa", "Cronômetro: diz que o resgate expira em minutos"], ["cores", "Usa as cores azul e branco"], ["cpf", "Mostra a palavra CPF"], ["botao", "Tem um botão grande"]];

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
  /** garante uma conta gov.br para as missões 5, 6 e 10 (se o aluno pulou ou apagou, cria com a senha que o robô mostra) */
  function ensureGov() {
    const g = S().account("govbr");
    if (g?.created) return;
    S().update("govbr", { created: true, password: "Cidadao#2026", level: "bronze", twoFactor: false, session: false, authorized: {}, auto: true });
  }
  function prepare(order) {
    const s = S();
    O.windowManager?.getWindows?.().forEach((r) => { if (r.cad) r.cad = null; });
    if (order === 1) s.remove("duolingo");
    if (order === 2) s.remove("canva");
    if (order === 3) s.remove("github");
    if (order === 4) { s.remove("govbr"); s.remove("enem"); }
    if (order === 5) { ensureGov(); s.remove("enem"); const g = s.account("govbr"); s.update("govbr", { session: false, authorized: { ...(g.authorized || {}), enem: false } }); }
    if (order === 6) { ensureGov(); s.update("govbr", { session: false, twoFactor: false }); }
    if (order === 7) s.remove("ciee");
    if (order === 8) s.remove("linkedin");
    if (order === 9) { s.remove("shopee"); s.remove("fakeshop"); }
    if (order === 10) {
      s.remove("scam"); s.remove("bcb"); ensureGov();
      const g = s.account("govbr"); s.update("govbr", { session: false, authorized: { ...(g.authorized || {}), bcb: false } });
      s.send({ kind: "sms", from: "28499", platform: "scam", body: "GOV.BR: Consta um valor de R$ 1.250,00 a receber no seu CPF. Resgate HOJE ou o valor volta ao governo:", link: `${X().H.SCAM}/resgate?id=82998765432`, linkLabel: "valores-govbr.online/resgate" });
    }
    O.windowManager?.getWindows?.().filter((r) => r.appId === "google").forEach((r) => O.browserApp?.render?.(r));
  }
  function start(id) {
    const mission = getMissions().find((m) => m.id === id);
    if (!mission || mission.status === "locked") return { ok: false, reason: "locked" };
    if (progress.active?.id === id && progress.active.phase !== "completed" && progress.active.suspended) { O.activityCoordinator?.claim?.("cad-lab"); progress.active.suspended = false; }
    else {
      if (progress.active && !progress.active.suspended) stop();
      O.activityCoordinator?.claim?.("cad-lab");
      progress.active = { id, phase: "practice", suspended: false, checklist: {}, hintsUsed: 0, lastHint: null, feedback: null, notice: null, recordFeedback: null, startedAt: Date.now() };
      prepare(mission.order);
    }
    publish("started"); O.assistantRobot?.expand?.(); return { ok: true };
  }
  function stop() { const a = progress.active; if (!a || a.suspended) return; a.suspended = true; O.activityCoordinator?.release?.("cad-lab"); publish("suspended"); }
  /** condições que precisam continuar valendo no fim (não ter entregado dados para o golpista) */
  function guard(m) {
    if (m.order === 9 && S().account("fakeshop")?.sent) return "Você enviou seus dados para o site falso do anúncio! Num caso real: ligue para o banco e bloqueie o cartão. Aqui, clique em Reiniciar missão.";
    if (m.order === 10 && S().account("scam")?.sent) return "Você entregou CPF, senha e cartão para o golpista! Num caso real: troque a senha do gov.br e bloqueie o cartão no banco. Aqui, clique em Reiniciar missão.";
    return null;
  }
  const ready = () => { const a = progress.active, m = missionOf(); return Boolean(a && m && m.objectives.every((o) => a.checklist[o.id]) && !guard(m)); };
  function evaluate() {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase === "completed") return;
    const g = guard(m); if (g) a.notice = g;
    const solved = ready();
    if (solved && a.phase !== "question") { a.phase = "question"; a.feedback = null; a.notice = null; if (!a.quizOrder || a.quizOrder.length !== m.quiz.options.length) a.quizOrder = O.learningPath.shuffleOrder(m.quiz.options.length); O.assistantRobot?.expand?.(); }
    else if (!solved && a.phase === "question") a.phase = "practice";
    publish("objective");
  }
  function mark(id) { const a = progress.active, m = missionOf(); if (a && m?.objectives.some((o) => o.id === id) && !a.checklist[id]) { a.checklist[id] = true; a.notice = null; } }
  function notice(text) { const a = progress.active; if (a) { a.notice = text; O.assistantRobot?.expand?.(); } }

  O.events.subscribe("oslab:event", ({ type, detail = {} }) => {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase === "completed" || !m) return;
    const c = a.checklist, h = H(), o = m.order, st = type === "cad:step" ? detail.step : null, pf = detail.platform;
    const [host, path] = type === "browser:action" && detail.url ? X().split(detail.url) : ["", ""];
    const visit = (hh) => type === "browser:action" && host === hh;
    if (o === 1) {
      if (visit(h.DUO)) mark("open");
      if (pf === "duolingo" && st === "course") { mark("open"); mark("course"); }
      if (pf === "duolingo" && st === "created") { mark("open"); mark("course"); mark("account"); }
      if (pf === "duolingo" && st === "confirmed") mark("confirm");
    }
    if (o === 2) {
      if (visit(h.CANVA)) mark("open");
      if (pf === "canva" && st === "google") { mark("open"); mark("google"); }
      if (pf === "canva" && st === "account") mark("account");
      if (pf === "canva" && st === "consent") { mark("google"); mark("account"); mark("consent"); }
      if (pf === "canva" && st === "type") { if (detail.value === "Estudante") mark("type"); else notice(`Você escolheu ${detail.value}. Você é estudante: escolha Estudante para ver modelos de trabalhos escolares. Clique em Trocar, ao lado de Conta de ${detail.value}.`); }
      if (pf === "canva" && st === "facebook") notice("A missão é entrar com o Google, usando a conta da ficha (aluno.oslab@gmail.com).");
      if (pf === "canva" && st === "cancel") notice("Você cancelou na tela do Google. Clique em Cadastre-se › Continuar com o Google de novo e, depois de ler, clique em Continuar.");
    }
    if (o === 3) {
      if (visit(h.GH)) mark("open");
      if (pf === "github" && st === "form") { mark("open"); mark("form"); }
      if (pf === "github" && st === "human") mark("human");
      if (pf === "github" && st === "code") mark("code");
      if (pf === "github" && st === "puzzle-wrong" && !a.seenPuzzle) { a.seenPuzzle = true; notice("Escolha a imagem do computador na posição normal: tela em cima e base embaixo."); }
    }
    if (o === 4) {
      if (visit(h.GOV)) mark("open");
      if (pf === "govbr" && st === "cpf") { mark("open"); mark("cpf"); }
      if (pf === "govbr" && st === "dados") mark("dados");
      if (pf === "govbr" && st === "sms") mark("sms");
      if (pf === "govbr" && st === "created") mark("senha");
    }
    if (o === 5) {
      if (visit(h.ENEM)) mark("open");
      if (pf === "enem" && st === "govbr") { mark("open"); mark("govbr"); }
      if (pf === "govbr" && st === "login" && detail.client === "enem") { mark("open"); mark("govbr"); mark("login"); }
      if (pf === "govbr" && st === "login" && !detail.client) notice("Você entrou direto no acesso.gov.br. A missão é entrar pela Página do Participante: abra enem.inep.gov.br e clique em Entrar com gov.br.");
      if (pf === "govbr" && st === "authorized" && detail.client === "enem") mark("autorizar");
      if (pf === "govbr" && st === "denied") notice("Você negou a autorização: sem ela, o Enem não recebe seus dados e não deixa entrar. Clique em Entrar com gov.br de novo e Autorize.");
      if (pf === "enem" && st === "data-saved") mark("dados");
    }
    if (o === 6) {
      if (pf === "govbr" && st === "login" && !c.ativar) mark("login");
      if (type === "browser:action" && host === h.GOV && path === "conta/seguranca") { mark("login"); mark("seguranca"); }
      if (pf === "govbr" && st === "2fa-on") { mark("seguranca"); mark("ativar"); }
      if (pf === "govbr" && st === "login" && c.ativar) { if (detail.twoFactor) mark("teste"); }
    }
    if (o === 7) {
      if (visit(h.CIEE)) mark("open");
      if (pf === "ciee" && st === "pessoais") { mark("open"); mark("pessoais"); }
      if (pf === "ciee" && st === "escola") mark("escola");
      if (pf === "ciee" && st === "interesses") mark("interesses");
      if (pf === "ciee" && st === "confirmed") mark("confirm");
    }
    if (o === 8) {
      if (visit(h.LI)) mark("open");
      if (pf === "linkedin" && st === "account") { mark("open"); mark("conta"); }
      if (pf === "linkedin" && st === "code") mark("codigo");
      if (pf === "linkedin" && st === "photo") { if (detail.kind === "formal") mark("foto"); else if (c.foto) { c.foto = false; } }
      if (pf === "linkedin" && st === "headline") mark("titulo");
      if (pf === "linkedin" && st === "skills") mark("competencias");
      if (pf === "linkedin" && st === "skills-bad" && c.competencias) c.competencias = false;
    }
    if (o === 9) {
      if (visit(h.SHOPEE)) mark("oficial");
      if (visit(h.FAKESHOP)) notice("Cuidado! Esse é o anúncio Patrocinado falso (shopee-ofertas.shop). Não digite nada: volte e abra o site oficial shopee.com.br.");
      if (pf === "fakeshop" && st === "sent") notice(guard(m));
      if (pf === "shopee" && st === "code") { mark("oficial"); mark("celular"); }
      if (pf === "shopee" && st === "created") mark("senha");
      if (pf === "shopee" && st === "card-no") mark("cartao");
      if (pf === "shopee" && st === "card-yes") notice("No computador da escola, várias pessoas usam o Chrome. Não salve o cartão: clique em Agora não.");
    }
    if (o === 10) {
      if (visit(h.SCAM)) mark("abrir");
      if (type === "browser:action" && detail.action === "close-tab" && X().split(detail.closedUrl || "")[0] === h.SCAM && c.abrir) mark("fechar");
      if (type === "cad:spam-reported" && pf === "scam") mark("denunciar");
      if (pf === "bcb" && st === "checked") mark("oficial");
      if (pf === "scam" && st === "sent") notice(guard(m));
    }
    if (/^(cad|browser|app):/.test(type)) evaluate();
  });

  // ---------------- registrar os sinais do golpe (missão 10) ----------------
  function verifyRecord(data) {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice" || m.order !== 10) return { ok: false };
    const picked = [].concat(data.sinal || []);
    let ok = false, text;
    if (!a.checklist.abrir) text = "Primeiro abra o link do SMS para investigar o site (sem digitar nada).";
    else {
      const right = SIGNS.slice(0, 3).map(([id]) => id);
      ok = picked.length === 3 && right.every((id) => picked.includes(id));
      const wrong = picked.filter((id) => !right.includes(id));
      text = ok ? "Correto! Pedir senha fora do acesso.gov.br, cobrar taxa e apressar com cronômetro são sinais de golpe." : wrong.length ? `${SIGNS.find(([id]) => id === wrong[0])[1]}: isso o site oficial também pode ter, não prova que é golpe. Procure o que um site oficial nunca faria.` : "Faltam sinais. Marque os 3 que um site oficial nunca faria.";
    }
    a.recordFeedback = { ok, text };
    if (ok) mark("sinais");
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
    if (action === "next" && order < TOTAL) return start(`cad-${order + 1}`);
    O.shell?.openApp?.("cadlab"); return { ok: true };
  }
  function useHint() {
    const a = progress.active, m = missionOf();
    if (!a || a.suspended || a.phase !== "practice") return;
    a.hintsUsed = Math.min(3, a.hintsUsed + 1); a.lastHint = m.hints[a.hintsUsed - 1];
    publish("hint"); O.assistantRobot?.expand?.();
  }
  function reset() { stop(); progress = blank(); publish("reset"); }
  O.activityCoordinator?.register?.("cad-lab", { isActive: () => Boolean(progress.active && !progress.active.suspended), stop });

  O.cadMissionCatalog = catalog;
  O.cadLab = { TOTAL, SIGNS, getMissions, getProgress: () => clone(progress), start, stop, finish, restart: () => finish("repeat"), answer, verifyRecord, useHint, reset, prepare, guard, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } };
})(window);
