# OSLab

Laboratório virtual estático para alunos praticarem conceitos de Sistemas Operacionais em uma interface inspirada no Windows 11. O projeto funciona somente com HTML, CSS e JavaScript puro, sem backend ou etapa de compilação, e é compatível com GitHub Pages.

## Versão publicada

- Aplicação: <https://fernandobalbino.github.io/OSLab/>
- Código-fonte: <https://github.com/FernandoBalbino/OSLab>
- Telão para espelhar na TV: <https://fernandobalbino.github.io/OSLab/telao/>
- Atividade do Gerenciador de Tarefas: <https://fernandobalbino.github.io/OSLab/atividade/>
- Telão da trilha Programas do PC Novo: <https://fernandobalbino.github.io/OSLab/slideprogramas/>
- Slides Windows 11, 10 e 7 (áreas de trabalho com prints reais): <https://fernandobalbino.github.io/OSLab/slidewindows/>
- Trilha Final: Cadastros na Internet: <https://fernandobalbino.github.io/OSLab/index.html?app=cadlab>

## Telão

A página [`/telao/`](https://fernandobalbino.github.io/OSLab/telao/) é para espelhar na TV da sala. Primeiro ela mostra o endereço da atividade bem grande e, em seguida, as trilhas novas com o ícone e o nome que aparecem na Área de Trabalho. Um toque na tela (ou **F**) deixa em tela cheia, e a tela não apaga enquanto ela estiver aberta. `/telão/` (com til) leva para a mesma página.

Por padrão aparecem as trilhas Gerenciador de Tarefas e Microsoft Store. Para mostrar outras, use `?trilhas=` com os nomes de `js/core/app-registry.js`, por exemplo `telao/?trilhas=wifilab,audiolab`. Para tirar a atividade e mostrar só o endereço do OSLab, use `telao/?atividade=0`. Código: `telao/index.html`.

## Atividade: Gerenciador de Tarefas

A página [`/atividade/`](https://fernandobalbino.github.io/OSLab/atividade/) tem 5 questões, cada uma de um tipo, para o aluno entender para que serve o Gerenciador de Tarefas e como ele é usado no dia a dia:

1. **Múltipla escolha:** para que serve o Gerenciador.
2. **Ordenar:** o Roblox travou; tocar nos passos na ordem certa para finalizar só o jogo.
3. **Prática:** o computador está lento antes da prova on-line. O aluno usa um Gerenciador de Tarefas simulado para fechar Netflix, Minecraft, Discord e Spotify sem fechar o Chrome da prova. O antivírus dá Acesso negado e o Windows Explorer só reinicia.
4. **Ligar:** quatro problemas do dia a dia ↔ Aplicativos de inicialização, Desempenho, Detalhes (PID) e Modo de eficiência.
5. **Escrita:** com as próprias palavras, para que serve e uma situação real. O mínimo é de 80 caracteres e quem corrige é o professor.

Cada questão é conferida uma vez e mostra o porquê da resposta. No fim, uma tela mostra o nome, os acertos (de 4 objetivas), a resposta escrita e o botão para abrir o OSLab e fazer as trilhas. As respostas ficam só no navegador do aluno, então é preciso mostrar a tela ao professor. O botão "Começar de novo" limpa as respostas para o próximo aluno do mesmo Chromebook. A página fica fora do precache, por isso os Chromebooks não baixam o OSLab de novo. Código: `atividade/index.html`.

## Principais recursos

- entrada direta na tela de login do perfil **Aluno**, sem tela de carregamento;
- solicitação de tela cheia após uma ação do usuário;
- área de trabalho limpa;
- Computador, Lixeira, Explorador de Arquivos, Google e Configurações;
- menu Iniciar, pesquisa, barra de tarefas, relógio e painel de configurações rápidas inspirado no original do win11React;
- várias janelas abertas ao mesmo tempo, com foco independente e controles para mover, redimensionar, minimizar, maximizar, restaurar e fechar;
- aplicativo Configurações em português, com telas próprias para Sistema, Bluetooth e dispositivos, Rede e Internet, Personalização, Aplicativos e Hora e idioma;
- aplicativo Missões com 12 atividades reais, progressão linear, dicas, pontuação, medalhas, checklist, retomada e limpeza de cenários;
- aplicativo Exercícios com 10 diagnósticos de Sistema e Rede, progressão sequencial, ajudante robô, dicas passo a passo sob demanda, testes finais e restauração segura do ambiente;
- laboratório VPN com sete missões práticas, servidores comerciais e corporativos, indicador global, sites simulados, dicas progressivas, revisão final e modo professor;
- trilha **Instalação e Desinstalação** com 12 missões, Google local, downloads `.exe` de 60 segundos, instaladores em etapas, atalhos sincronizados, pacote Office fictício e Painel de Controle clássico;
- Gerenciador de Tarefas no padrão do Windows 11 (tema escuro), com Processos agrupados, Desempenho, Aplicativos de inicialização, Detalhes, Serviços, pesquisa por nome/PID, modo de eficiência e Reiniciar tarefa;
- menu de contexto inspirado no Windows 11, com submenus de exibição, classificação e criação;
- menu de contexto próprio para arquivos e pastas, com ações de abrir, renomear, copiar caminho e excluir;
- sistema de arquivos hierárquico em Área de Trabalho, Documentos, Downloads e Imagens, com criar, renomear, recortar, copiar, colar, mover e pesquisa recursiva;
- Lixeira funcional para árvores de pastas, com restauração, exclusão permanente e esvaziamento;
- sete papéis de parede selecionáveis, aplicados imediatamente e preservados no navegador;
- distribuição automática dos ícones da área de trabalho em novas colunas, sempre limitada à região acima da barra de tarefas;
- persistência versionada do sistema e do progresso das missões no `localStorage`.

## Minha Primeira Vida Digital

A nova trilha tem 12 missões e oito serviços dentro do navegador virtual: Gmail, Outlook, Yahoo, Netflix, Spotify, Discord, YouTube e Drive. Contas locais, código de verificação Netflix no Gmail, planos e cartão de demonstração, perfis, favoritos e pasta persistentes. Players simulados e imagens locais disponíveis offline.

## Gerenciamento de Usuários e Permissões

A trilha possui sete missões práticas no shell simulado do Windows 11: criar uma conta local, entrar e personalizar o perfil, comprovar a privacidade dos arquivos, comparar instalações por usuário e para todos, usar a elevação UAC, compartilhar documentos com permissões de leitura ou modificação e configurar um laboratório escolar. Todas as contas e senhas são fictícias. Os verificadores de senha, perfis, arquivos, preferências e dados individuais dos aplicativos permanecem apenas no armazenamento local do navegador.

O perfil legado **Aluno** é migrado como administrador e mantém a senha didática já usada pelo OSLab. Cada novo usuário recebe Área de Trabalho, Documentos, Downloads, Imagens, atalhos e papel de parede próprios. A pasta **Pública** é compartilhada, enquanto operações administrativas usam uma autorização pontual que não transforma toda a sessão em administradora.

Veja o [guia de uso e reinício](docs/minha-primeira-vida-digital.md), os [créditos](docs/digital-life-credits.md) e o [relatório de testes](qa-evidence/digital-life/report.md).

## Drivers: instalando uma impressora

Trilha com 12 missões curtas, guiadas pelo robô, com exemplo, dicas e uma pergunta no fim de cada missão:

1. Ler marca e modelo na etiqueta (app **Impressora**).
2. Ver o erro de impressão e o **Dispositivo desconhecido** (Código 28) no **Gerenciador de Dispositivos**.
3. Conferir o tipo de sistema em **Informações do Sistema** (Windows 11, 64 bits).
4. Pesquisar no Google do OSLab: marca + modelo + driver.
5. Escolher o site oficial (`suporte.printix.com.br`), não o site suspeito (`baixardriversgratis.net`).
6. Achar o modelo exato no meio de nomes parecidos (2300, 2305, 2350 Pro, 2355, 2530, 3250, 3255).
7. Selecionar o sistema operacional certo na página do produto.
8. Baixar o pacote completo, e não o driver de 32 bits, o firmware ou o arquivo para Mac.
9. Instalar e conectar o cabo USB quando o instalador pedir.
10. Conferir fornecedor, data e versão na guia **Driver** das propriedades.
11. Imprimir a página de teste.
12. Usar **Reverter Driver** depois de uma atualização beta que embaralha a impressão.

A marca **Printix** e os modelos são fictícios; o site imita a estrutura de um portal de suporte de fabricante sem copiar marca real. A foto da impressora foi enviada pelo professor, com o logotipo trocado. O Gerenciador de Dispositivos usa os ícones do próprio Windows 11 (veja os créditos). Rota direta: `index.html?app=driverslab`.

Slides para passar antes da atividade: [`/slide/`](https://fernandobalbino.github.io/OSLab/slide/). Use as setas ou o espaço para avançar, **F** para tela cheia e **N** para as notas da aula. Código: `js/drivers/`, `js/apps/drivers-app.js` e `css/drivers.css`; testes em `tests/drivers-lab.test.mjs`.

## Som: sem áudio na aula on-line

Trilha com 12 missões sobre um sintoma só, "sem som", e as três famílias de causa que parecem iguais. O robô guia cada missão com exemplo, dicas e uma pergunta no fim. Só se avança quando o teste da **Aula On-line** comprova que o som (ou o microfone) funciona.

| Unidade | Missões |
| --- | --- |
| Leia os sinais | 1. X vermelho no ícone de som · 2. Código 28 no Gerenciador · 3. Triângulo (28) × seta para baixo (22) |
| Driver faltando | 4. Fabricante e modelo do notebook · 5. Driver de áudio no site oficial `suporte.vertex.com.br` · 6. Instalar, reiniciar (Código 14) e testar |
| Desabilitado | 7. Habilitar o controlador (Código 22) · 8. Alto-falantes "Não permitido" em Configurações › Som · 9. Microfone desabilitado |
| Mudo e saída errada | 10. Mudo do sistema (ícone diferente do X vermelho) · 11. Aplicativo no mudo no Mixer de volume · 12. Som indo para a TV (HDMI) |

Peças novas:
- app **Aula On-line**, que toca um bipe curto só quando o som simulado funciona;
- página **Configurações › Sistema › Som**, com Todos os dispositivos de som e Mixer de volume;
- ícone de som da barra de tarefas com três estados: normal, mudo e sem dispositivo;
- instalador do driver de áudio com reinício;
- dispositivos de som e câmera no Gerenciador, com Habilitar e Desabilitar.

Vertex (notebook) e Sonora (chip de som) são marcas fictícias. Rota direta: `index.html?app=audiolab`. Código: `js/audio/`, `js/apps/audio-app.js` e `css/audio.css`; testes em `tests/audio-lab.test.mjs`.

## Gerenciador de Tarefas

Trilha com 12 missões práticas, do básico ao intermediário. O robô mostra em todas as missões uma animação curta de como abrir o Gerenciador: botão direito (toque com dois dedos no touchpad do Chromebook) em um **espaço vazio** da barra de tarefas › **Gerenciador de Tarefas**. No navegador, Ctrl+Shift+Esc abre o gerenciador do próprio Chrome, por isso a trilha ensina o caminho pela barra.

| Unidade | Missões |
| --- | --- |
| Abrir e entender | 1. Abrir pela barra de tarefas · 2. Aplicativos, segundo plano e processos do Windows |
| Programas travados | 3. Cinco programas abertos: o Editor de Texto trava no X (Não respondendo) e tudo é finalizado pelo Gerenciador · 4. Achar o processo certo pelo PID · 5. Menu Iniciar parado: Reiniciar o Windows Explorer |
| Computador lento | 6. CPU em 100% · 7. Memória cheia (o Chrome não abre) · 8. Modo de eficiência sem fechar o download · 9. Ler processador, memória e disco em Desempenho |
| Inicialização | 10. O Discord abre sozinho: reiniciar, ver, desabilitar e reiniciar de novo · 11. Inicialização lenta (impacto Alto) · 12. Desafio final: o chamado da secretaria |

Peças novas:
- Gerenciador de Tarefas refeito no padrão do Windows 11 (tema escuro ou claro): Processos agrupados, mapa de calor, Desempenho com gráficos, Histórico de aplicativos, Aplicativos de inicialização (Editor, Status, Impacto), Usuários, Detalhes com PID, Serviços, Executar nova tarefa, menu do botão direito, Modo de eficiência e Reiniciar tarefa no Windows Explorer;
- menu Energia igual ao do Windows 11 (Suspender, Desligar, Reiniciar) com as telas pretas de "Reiniciando", "Desligando" e o logotipo com os pontinhos ao ligar. Reiniciar e Desligar recarregam o OSLab; a missão ativa e os programas de inicialização ficam salvos e continuam depois de entrar com a senha;
- programas de inicialização de verdade: os habilitados abrem ao entrar na conta (o Discord abre uma janela; os outros rodam em segundo plano);
- qualquer janela pode travar: título "(Não respondendo)", janela esbranquiçada e o X sem efeito;
- botão direito em um ícone da barra de tarefas abre a lista do aplicativo (como no Windows 11); o Gerenciador só aparece no espaço vazio.

Se o aluno usar Sair ou Suspender quando a missão pede para reiniciar, o robô explica a diferença. Reiniciar no meio das missões 3 a 8 recria o problema e avisa por quê. Rota direta: `index.html?app=tasklab`. Código: `js/taskmgr/`, `js/apps/taskmgr-app.js`, `js/apps/task-manager.js`, `js/core/process-manager.js`, `css/taskmgr.css` e `css/task-manager.css`; testes em `tests/taskmgr-lab.test.mjs`.

## Google Chrome

A Nova guia segue o Chrome atual: logotipo oficial do Google, caixa de pesquisa com microfone e Lens, atalhos com os ícones reais dos sites simulados (Gmail, YouTube, Netflix, Drive, Spotify, Discord, Outlook e Yahoo) e o botão **Personalizar o Chrome**. Na primeira vez que o Chrome abre, o aluno escolhe o tema claro ou escuro (com miniaturas), e a escolha fica salva. Todas as páginas de resultados usam o cabeçalho do Google (logotipo, caixa com limpar, teclado, microfone e Lens, abas Tudo, Imagens, Vídeos…). Os botões de pesquisa pronta foram retirados: o aluno digita a própria pesquisa.

## Windows 11: ligar, atualizar, modo claro/escuro e Explorador

- **Ao entrar no site**, aparece a tela de inicialização do Windows (logotipo e pontinhos). Nesse tempo o OSLab baixa todos os arquivos para funcionar offline (“Preparando o OSLab 42%”) e procura uma versão mais nova. Se houver, mostra “Trabalhando nas atualizações · X% concluído · Não desligue o computador”, ativa a versão nova e recarrega sozinho. O login só aparece quando o OSLab está na versão mais recente (ou sem internet, com a versão salva). O Service Worker baixa cada arquivo direto do servidor (`cache: 'reload'`) para não misturar arquivos antigos do navegador.
- **Modo claro ou escuro**: no primeiro acesso de cada usuário, o OSLab pergunta “Escolha o seu modo” com miniaturas do papel de parede atual. O modo vale para tudo junto (barra de tarefas, Iniciar, Configurações rápidas, menus, janelas, Configurações, Explorador e Gerenciador de Tarefas) e fica salvo no perfil. Para trocar: Configurações › Personalização › Cores. O Gerenciador de Tarefas segue o sistema (ou Claro/Escuro nas configurações dele).
- **Explorador de Arquivos** no padrão do Windows 11: guia na barra de título, Voltar/Avançar/Acima/Atualizar, endereço em partes clicáveis, pesquisa, barra de comandos (Novo, Recortar, Copiar, Colar, Renomear, Compartilhar, Excluir, Classificar, Visualizar), painel Detalhes, barra lateral com Início, Galeria, pastas fixadas, Lixeira e Este Computador, Início com Acesso rápido e Recentes, exibição em ícones grandes, médios, lista ou detalhes e barra de status. Os ícones foram extraídos do próprio Windows 11 (veja os créditos).

## Windows 10

- **Ao entrar no site**, aparece o Gerenciador de Inicialização azul (“Escolher um sistema operacional”) com Windows 10, Windows 11 e Windows 7. Setas e Enter escolhem; sem toque, o padrão inicia sozinho no tempo marcado (30 s, que se troca em “Alterar padrões ou escolher outras opções”). A última escolha vira o padrão. Ao reiniciar pelo menu Energia, o OSLab volta direto para o mesmo Windows.
- **Link direto** para a turma: `?os=win10` ou `?os=win11` no fim do endereço pula a escolha.
- No Windows 10 mudam a tela de bloqueio (arraste para cima, clique ou tecle), a entrada (“A senha está incorreta”, “Bem-vindo”), a área de trabalho, a barra de tarefas (caixa “Digite aqui para pesquisar”, Cortana, Visão de Tarefas, POR/PTB2), o menu Iniciar com lista A–Z, pastas e blocos, a Pesquisa, o calendário, a Central de Ações, os painéis de rede, volume e bateria, os menus de contexto e a Visão de Tarefas (Win+Tab). Os aplicativos (Explorador, Configurações, Gerenciador de Tarefas…) são os mesmos do Windows 11 e seguem o tema atual; o Windows 10 não tem escolha de tema.
- As outras trilhas ficam fora do Windows 10 (não aparecem no Iniciar nem na área de trabalho). A única trilha do Windows 10 é a **Windows 10 na prática** (abaixo), que só aparece e só começa no Windows 10.
- O **Painel de Controle** foi refeito igual ao original (vale para os dois Windows): barra de endereço com caminho clicável, pesquisa, “Exibir por” (Categoria, Ícones grandes, Ícones pequenos), as 8 categorias com títulos verdes e links azuis, páginas de categoria com painel à esquerda, Todos os Itens (36), Central de Rede e Compartilhamento e Programas e Recursos (tabela, Organizar e Desinstalar). As **Configurações** do Windows 10 têm a página inicial com os 13 blocos e a busca “Localizar uma configuração”, e Sistema com Vídeo (Luz noturna) e Sobre.
- No Windows 10 também dá para ajustar janelas arrastando até a borda (Aero Snap), fixar e desafixar na barra de tarefas, trocar a pesquisa entre caixa, ícone e oculta, esconder os botões Cortana e Visão de Tarefas, fixar, redimensionar e desafixar blocos do Iniciar (Pequeno, Médio, Largo, Grande) e expandir a Central de Ações.

## Windows 10 na prática

A trilha **Windows 10 na prática** tem 15 missões com o robô guiando passo a passo e, em quase todos os passos, um **print do próprio simulador** com um anel vermelho mostrando onde clicar (toque no print para ampliar). Os nomes aparecem sempre inteiros, como na tela (Central de Ações, Visão de Tarefas, Painel de Controle…).

- **Unidade 1 · Primeiros passos:** bloquear e entrar; Menu Iniciar com o índice de letras e a pasta Sistema do Windows; pesquisar pela caixa “Digite aqui para pesquisar”.
- **Unidade 2 · Dia a dia e Configurações:** criar, renomear, excluir e restaurar a pasta Trabalhos; Wi-Fi (REDE_OSLAB, chave `oslab2026`) e volume pela área de notificação; Configurações › Sistema › Sobre (edição e RAM).
- **Unidade 3 · Janelas e barra de tarefas:** Visão de Tarefas; ajustar janelas lado a lado e maximizar arrastando; fixar e desafixar na barra de tarefas.
- **Unidade 4 · Windows 10 × Windows 11:** blocos do Iniciar; pesquisa e botão Cortana; Central de Ações e calendário; menu de contexto completo; Painel de Controle; desafio final.
- Cada missão termina com uma pergunta de 3 opções sobre a diferença para o Windows 11. **Reiniciar missão** volta o Windows ao estado do começo da missão (janelas minimizadas, pasta Trabalhos apagada, barra de tarefas, blocos, Central de Ações e Modo avião de volta ao padrão), para quando o aluno faz fora de ordem ou apaga algo da missão.
- Atalhos de teclado que mexeriam no Windows de verdade do Chromebook ou do PC (Windows + L, Windows + Tab) só aparecem como “No Windows de verdade: …”.
- Os prints ficam em `assets/w10lab/prints/` e são gerados jogando a trilha inteira no simulador com o Playwright.

## Windows 7

- No Gerenciador de Inicialização azul aparece também o **Windows 7**. Ele tem a tela “Iniciando o Windows”, o logon com a moldura da foto, a caixa de senha com a seta azul, “O nome de usuário ou a senha está incorreta.”, “Bem-vindo”, o botão vermelho de desligar e o papel de parede Harmony.
- Área de trabalho e superbarra do Windows 7: a bola do Iniciar, ícones grandes, vidro Aero, área de notificação (rede, volume, Central de Ações, ícones ocultos), relógio com calendário e relógio de ponteiros, e o botão Mostrar área de trabalho com Aero Peek.
- Menu Iniciar em duas colunas: programas recentes, **Todos os Programas** (Acessórios, Ferramentas do Sistema), a caixa “Pesquisar programas e arquivos” e a coluna da direita (Documentos, Imagens, Computador, Painel de Controle…), com a setinha de Desligar (Trocar usuário, Fazer logoff, Bloquear, Reiniciar, Suspender).
- Janelas Aero com os botões de legenda do Windows 7, Aero Snap (arrastar até a borda), Lista de Atalhos na barra de tarefas (fixar e desafixar), menus do botão direito clássicos (Exibir, Classificar por, Novo, Resolução de tela, Personalizar; Computador › Propriedades abre a tela Sistema do Painel de Controle), redes sem fio com “Conectar-se a uma Rede”, Mixer de Volume e Data e Hora.
- As Configurações não existem no Windows 7: o que as abriria leva ao Painel de Controle. O Windows 7 fica sempre no tema claro.
- Código: `js/ui/win7.js` e `css/win7.css` (o vidro não usa desfoque nas janelas, para rodar liso no Chromebook).

## Windows 7 na prática

A trilha **Windows 7 na prática** só aparece e só começa no Windows 7. São 15 missões de uso básico, com o robô e um **print do próprio simulador** em quase todos os passos:

- **Unidade 1 · Primeiros passos:** bloquear e entrar pela setinha de Desligar; Todos os Programas › Acessórios › Bloco de Notas; Pesquisar programas e arquivos.
- **Unidade 2 · Pastas e arquivos:** pasta Trabalhos na Área de Trabalho (criar, renomear, excluir e restaurar); Windows Explorer › Documentos › pasta Provas; Exibir e Classificar por.
- **Unidade 3 · Janelas e barra de tarefas:** fixar o Bloco de Notas pela Lista de Atalhos; Aero Snap lado a lado e maximizar; Aero Peek e Mostrar área de trabalho.
- **Unidade 4 · Área de notificação:** Wi-Fi (REDE_OSLAB, chave `oslab2026`) e Central de Rede e Compartilhamento; volume, sem áudio e Mixer de Volume; relógio, calendário e Data e Hora.
- **Unidade 5 · Painel de Controle e desafio:** Exibir por, Programas e Recursos; Computador › Propriedades › Gerenciador de Dispositivos; desafio final.
- Cada missão diz como é “E no Windows 10 e 11?” e termina com uma pergunta de 3 opções. **Reiniciar missão** volta ao começo (janelas minimizadas, pastas Trabalhos e Provas apagadas, barra de tarefas padrão, Wi-Fi desconectado).
- Código: `js/w7/w7-missions.js` e `js/apps/w7-trail-app.js`; prints em `assets/w7lab/prints/`; testes em `tests/w7-lab.test.mjs`.

## Slides Windows 11, 10 e 7

A página [`/slidewindows/`](https://fernandobalbino.github.io/OSLab/slidewindows/) é a aula para a TV: linha do tempo, **um slide grande para a área de trabalho de cada Windows** (print real com setas e o nome do Windows em destaque), Menu Iniciar e barra de tarefas lado a lado, resumo das diferenças, como descobrir a versão (winver) e o convite para praticar no OSLab. Setas ou espaço avançam, **F** é tela cheia e **N** mostra as notas da aula.

## Microsoft Store

A trilha **Microsoft Store** ensina a baixar aplicativos pela loja oficial do Windows, em 12 missões: conhecer a loja; pesquisar e conferir editor, preço e nota; instalar e abrir (ChatGPT); instalar e entrar na conta (Spotify, Netflix e Discord, com o e-mail e a senha que o robô mostra); instalar dois navegadores e abrir pelo Iniciar (Brave e Opera); desenhar e salvar no ibis Paint; procurar por categoria (Microsoft To Do); diferenciar grátis, pago e classificação indicativa (Forza Horizon 5 e Minecraft Launcher); atualizar pela Biblioteca; e desinstalar em Configurações › Aplicativos › Aplicativos instalados.

A loja segue o visual da Microsoft Store do Windows 11 (claro e escuro): Página Inicial com destaques, Aplicativos com categorias, Jogos, pesquisa, página do produto com capturas de tela, Downloads e Biblioteca com "Obter atualizações". São 42 produtos com ícones e imagens do catálogo oficial. Os 12 aplicativos funcionais (ChatGPT, Spotify, Netflix, Discord, ibis Paint, Brave, Opera, Firefox, Calculadora, To Do, Relógio e Notas Autoadesivas) baixam com porcentagem, aparecem no Iniciar e abrem com as ações básicas. Os outros mostram o aviso de que ainda não existem no OSLab; os pagos lembram de pedir autorização a um responsável.

Contas de demonstração: `aluno.oslab@gmail.com` com as senhas `Musica2026` (Spotify), `Filmes2026` (Netflix) e `Conversa2026` (Discord).

**Reiniciar missão**: nas trilhas Gerenciador de Tarefas e Microsoft Store, o robô e a página da trilha têm o botão Reiniciar missão. Ele volta tudo ao começo da missão (desinstala ou instala os aplicativos, sai da conta, recria os programas travados), para o aluno nunca ficar parado. Código: `js/store/`, `js/apps/store-app.js`, `js/apps/store-apps.js`, `js/apps/store-trail-app.js` e `css/store.css`; testes em `tests/store-lab.test.mjs`. Rota direta: `index.html?app=storelab`.

## Programas do PC Novo

A trilha **Programas do PC Novo** tem 15 missões, uma por programa, na ordem em que um técnico prepara um computador novo. Em todas o aluno pesquisa no Google do OSLab, entra no site oficial (não no site "crackeado" que aparece patrocinado), clica em **Baixar**, abre o arquivo pelo painel de downloads, confere o editor verificado no Controle de Conta de Usuário e instala, recusando as ofertas de parceiros. Depois usa o básico do programa e responde uma pergunta.

| Unidade | Missões |
| --- | --- |
| O essencial do PC novo | Driver Booster (escanear e atualizar com ponto de restauração), Avast One (Smart Scan e Quarentena), WinRAR (abrir e extrair um .rar) |
| Abrir qualquer arquivo | Adobe Acrobat Reader (desmarcar as ofertas, abrir e destacar um PDF), VLC (abrir, pausar e tela cheia), Notepad++ (escrever, salvar como .html e abrir no Chrome) |
| Conhecer e cuidar do PC | CPU-Z (abas Mainboard e Memory e registrar as peças), CrystalDiskInfo (disco D: em Cuidado), CCleaner (Verificação de Saúde) |
| Ferramentas do técnico | AnyDesk (conectar no cliente, tirar o som do mudo e rejeitar um desconhecido), Rufus (pendrive de instalação do Windows 11), Revo Uninstaller (remover um programa de fábrica e as sobras) |
| Reunir, gravar e jogar | Zoom Workplace (entrar com ID e senha, chat, levantar a mão e sair), OBS Studio (Captura de tela e gravação na pasta Vídeos), Steam (entrar, instalar e abrir um jogo gratuito) |

Os 15 sites ficam dentro dos navegadores do OSLab, com Início, Recursos, Sobre, Baixar, Suporte e a página de obrigado, cada um com as cores e o jeito do site de verdade (a página Baixar da Adobe tem as ofertas opcionais marcadas, a do Rufus é a tabela de versões etc.). Os botões usam sempre **Baixar**. Os instaladores seguem o estilo de cada programa (NSIS, Inno Setup, WinRAR, instaladores modernos com oferta de parceiro, Adobe e Zoom) e os programas são réplicas das telas atuais, com o básico funcionando: menus, abas, janela Abrir/Salvar do Windows e arquivos de verdade no Explorador (Downloads, Documentos e a nova pasta Vídeos).

Dados de demonstração que o robô mostra: AnyDesk do cliente `735 802 146`; reunião do Zoom `845 6213 9047`, senha `aula2026`; Steam `aluno_oslab`, senha `Jogos2026`. O robô também traz o botão **Reiniciar missão**, que desinstala o programa, apaga o arquivo baixado e prepara os arquivos da missão de novo.

Código: `js/progs/` (catálogo e missões), `js/apps/prog-core.js`, `prog-installer.js`, `prog-sites.js`, `prog-apps-1.js` a `prog-apps-3.js`, `prog-trail-app.js`, `css/progs.css` e `css/prog-apps.css`; testes em `tests/progs-lab.test.mjs`. Rota direta: `index.html?app=progslab`. A página [`/slideprogramas/`](https://fernandobalbino.github.io/OSLab/slideprogramas/) é o telão desta trilha: mostra o ícone, o nome, como entrar e os 15 programas (toque ou **F** para tela cheia).

## Extensões do Chrome

A trilha **Extensões do Chrome** tem 15 missões no Chrome do OSLab, que agora tem a mecânica de extensões completa: botão de quebra-cabeça (menu Extensões com as seções Acesso total, Acesso solicitado e Nenhum acesso necessário), alfinete para fixar o ícone na barra, ⋮ de cada extensão (Pode ler e alterar os dados do site: Ao clicar na extensão, Em *site* ou Em todos os sites; Fixar; Remover do Chrome; Gerenciar extensão), caixa **Adicionar "…"? / Ela pode:**, balão depois da instalação, pop-up de cada extensão e os efeitos nas páginas. O menu ⋮ do Chrome ganhou **Extensões › Gerenciar extensões / Visitar a Chrome Web Store** e **Configurações**.

A **Chrome Web Store** (`chromewebstore.google.com`) é uma réplica da loja atual: Discover com o carrossel, Principais categorias, Recomendado, Mais pesquisadas e banners; aba Extensões com todas as categorias da barra lateral; Temas; pesquisa com os filtros (Extensões em destaque, Editores verificados, Classificações); página do item com Usar no Chrome/Remover do Chrome, editor verificado, Em destaque, nota, usuários, capturas de tela, Visão geral, avaliações, Detalhes, Privacidade, Itens relacionados e **Sinalizar problema**. Tem 50 extensões reais (nome, editor, nota, número de notas, usuários, categoria, versão, tamanho, idiomas e privacidade declarada, com os ícones e as imagens da loja). Só as 10 das missões instalam; as outras aparecem normalmente e, se o aluno clicar em Usar no Chrome, o OSLab mostra um aviso. Há também cópias falsas (PDF Conversor Grátis, Google Tradutor Pro) e extensões maliciosas que já foram tiradas da loja (Busca Turbo, Baixador de Vídeos HD, Cupom Fácil Plus).

| Unidade | Missões |
| --- | --- |
| Primeiros passos | Google Tradutor (instalar, fixar e traduzir um site em inglês), Dark Reader (brilho e desativar só num site), uBlock Origin Lite (anúncios e pop-up falso somem; Sem filtragem só no site de videoaulas) |
| Extensões para estudar | Read Aloud (ouvir o texto e mudar a velocidade), GoFullPage (capturar a página inteira e baixar o PNG em Downloads), LanguageTool (corrigir a mensagem para o professor) |
| Extensões do técnico | Bitwarden (senha mestra forte, salvar e preencher o login), Wappalyzer (tecnologias de um site Laravel/PHP/MySQL/Tailwind), ColorZilla (conta-gotas na cor do logo) |
| Permissões e acesso ao site | PDF seguro (comparar a falsa com o Adobe Acrobat e converter o boletim em PDF), Acesso ao site (Ao clicar / Em um site / Detalhes e permissões), Faxina (remover, desligar e Modo do desenvolvedor) |
| Extensões do mal | Pesquisa sequestrada (Busca Turbo controlando a pesquisa nas Configurações), Verificação de segurança (revisar e remover extensões com malware), A cópia falsa (avaliações e Sinalizar problema) |

Páginas internas: `chrome://extensions` (cartões, Detalhes, Acesso ao site, Permitir no modo anônimo, Fixar, Modo do desenvolvedor, Atalhos do teclado e o quadro **Revise N extensões**), `chrome://settings` (Mecanismo de pesquisa com o aviso "está controlando esta configuração", Na inicialização e **Verificação de segurança**) e as páginas das extensões (captura do GoFullPage, PDF do Acrobat e a Nova guia do Momentum). Sites de prática: `techexplained.org`, `portal.aluno.oslab` (Biblioteca, Horário, Boletim, Fale com o professor e Entrar: matrícula `20260142`, senha `Lab@Redes2026`), `noticiasdobairro.com.br`, `aulas.oslab.tv`, `mercadinhodobairro.com.br` e `buscaturbo.net`.

Código: `js/ext/` (dados da loja, catálogo, estado e missões), `js/apps/ext-store.js`, `ext-sites.js`, `ext-browser.js`, `ext-trail-app.js` e `css/ext.css`; testes em `tests/ext-lab.test.mjs`. Rota direta: `index.html?app=extlab`.

## Destaque de trilha nova e perguntas embaralhadas

**Destaque automático da trilha mais nova.** A trilha mais recente aparece destacada para o aluno — badge **NOVO**, brilho pulsante e seta — no atalho da área de trabalho, na barra de tarefas e no menu Iniciar. O destaque some sozinho quando o aluno conclui aquela trilha. É automático: a última trilha da lista `ORDER` em `js/ui/trail-highlight.js` é sempre a destacada; ao criar uma trilha nova no futuro, acrescente o `id` dela no fim dessa lista e ela passa a ser a destacada. Respeita `prefers-reduced-motion`.

**Prints passo a passo no robô.** Cada passo da Trilha Final mostra, abaixo do texto, um **print do próprio simulador** daquela tela (`assets/cad/steps/`), como reforço visual de onde clicar e o que fazer. Clicar na miniatura abre a imagem ampliada. São 77 imagens (uma por passo das 16 missões), capturadas do próprio OSLab; se um print faltar, a miniatura some sozinha (`js/ui/step-shots.js`). Os passos em texto continuam funcionando offline.

**Alternativas embaralhadas.** A ordem das alternativas de cada pergunta é embaralhada por tentativa (`OSLab.learningPath.shuffleOrder`), para a resposta certa não cair sempre na mesma posição e o aluno ter de ler cada opção. A ordem fica estável durante a tentativa; o clique é mapeado para o índice original, então a correção continua certa. Aplicado na Trilha Final de Cadastros.

## Trilha Final: Cadastros na Internet

A **Trilha Final** fecha o OSLab com 16 missões de cadastro nas plataformas que o aluno vai usar na vida. Tudo acontece no Chrome do OSLab, com sites simulados, e os códigos de verificação e links de confirmação chegam no novo app **Vincular ao Celular** (o Phone Link do Windows 11), que mostra os SMS e as notificações de e-mail do "celular do Alex". Os dados pessoais são fictícios e ficam na **ficha do robô** (nome, CPF válido de teste, nascimento, celular e e-mail): os sites só aceitam esses dados, para ninguém digitar CPF de verdade.

| Unidade | Missões |
| --- | --- |
| Primeira conta | 1. Duolingo (idioma, meta, perfil, senha e confirmar o e-mail pelo link) · 2. Canva com **Continuar com o Google** (escolher a conta, ler as permissões, tipo Estudante) · 3. GitHub em inglês (username disponível, regra de senha do GitHub, "Pick the image that is the correct way up" e launch code de 8 números) |
| Cidadania digital | 4. Conta gov.br (CPF, termo, Não sou um robô, dados da Receita, SMS e senha forte) · 5. Página do Participante do Enem com **Entrar com gov.br** e autorização de dados · 6. Verificação em duas etapas no gov.br (ativar e testar saindo e entrando de novo) |
| Trabalho e estágio | 7. CIEE (dados, Ensino Técnico + curso + 2º ano + manhã, disponibilidade que não bate com a escola nem à noite, ativar pelo e-mail) · 8. LinkedIn (código no e-mail, foto profissional, título e 3 competências profissionais) |
| Compras e golpes | 9. Shopee sem clicar no anúncio **Patrocinado** falso, cadastro com SMS e recusar salvar o cartão · 10. Golpe dos "valores a receber": abrir o SMS sem digitar nada, marcar os 3 sinais de golpe, fechar a guia, **Denunciar spam** e consultar no site oficial do Banco Central com gov.br |
| Contas do dia a dia | 11. Conta Google (criar o @gmail.com, senha forte, código por SMS) · 12. Conta Microsoft (para Windows, Office e Xbox; código por e-mail) |
| Redes e lazer | 13. Instagram com privacidade (conta privada + verificação em duas etapas) · 14. Steam com Steam Guard (confirmação de e-mail + 2FA) |
| Mais compras e trabalho | 15. Mercado Livre (e-mail, código, CPF e senha) · 16. Carteira de Trabalho Digital (entra com gov.br e mostra o número da carteira) |

Peças novas:
- app **Vincular ao Celular** (área de trabalho e menu Iniciar), com Mensagens e Notificações, código em destaque com Copiar, link que abre em nova guia do Chrome e Denunciar spam e bloquear; cada mensagem nova também aparece como notificação do Windows;
- 18 sites simulados: `duolingo.com`, `canva.com`, `accounts.google.com` (login social e criar Conta Google), `github.com`, `acesso.gov.br` (criar conta, entrar, autorizar, Segurança da conta e **Esqueci minha senha**), `enem.inep.gov.br`, `portal.ciee.org.br`, `linkedin.com`, `shopee.com.br`, `shopee-ofertas.shop` (falso), `valores-govbr.online` (golpe), `valoresareceber.bcb.gov.br`, `account.microsoft.com`, `instagram.com`, `store.steampowered.com`, `mercadolivre.com.br` e `carteiradetrabalho.gov.br`;
- regras de senha de cada site na tela (cada regra fica verde ao digitar), aviso de senha fácil de adivinhar (nome, ano de nascimento, 123456, "senha") e faixa "Simulação do OSLab" em todos os sites.

O botão **Reiniciar missão** (no robô e na página da trilha) apaga a conta da missão no site simulado e prepara tudo de novo (na missão 10, manda um SMS novo do golpe). Se o aluno entregar dados ao site falso (missões 9 e 10), a missão só termina depois de reiniciar. Se a conta gov.br não existir nas missões 5, 6 e 10, o robô cria uma e mostra a senha. **Redefinir progresso** zera a trilha, as contas e as mensagens para o próximo aluno. Rota direta: `index.html?app=cadlab`; telão: `telao/?trilhas=cadlab`. Código: `js/cad/` (estado, sites e missões), `js/apps/cad-phone-app.js`, `js/apps/cad-trail-app.js` e `css/cad.css`; testes em `tests/cad-lab.test.mjs`.

## Trilhas em fases

Todas as trilhas mostram as missões como fases (número, ícone e nome), agrupadas por unidade e visíveis de uma vez em 1366 × 768, sem rolar. O painel da direita mostra só o objetivo e o botão; o passo a passo fica no robô durante a missão.

## Segurança Digital no WhatsApp

A trilha começa quando o aluno abre o **WhatsApp** na área de trabalho. Na primeira vez ele digita o **nome** que vai aparecer para a turma, recebe um **número aleatório de Maceió** (+55 82 9XXXX-XXXX) e escolhe o tema (claro ou escuro), com uma miniatura de cada. A interface segue o padrão do WhatsApp Web.

A cada **60 segundos** chega uma pessoa nova (30 no total), com animação de "digitando…", notificação do Windows e selo de não lidas. Algumas falas usam o nome do aluno. Ele sempre escolhe entre **3 respostas**, e a escolha é "digitada" na caixa de mensagem. O robô **OSLab Dicas** comenta cada conversa encerrada e, no fim, mostra um relatório com medalha.

| Pedem ajuda no computador (19) | Inesperados e golpes (11) |
| --- | --- |
| Rafael: senha do Wi-Fi conectado · Dona Marta: planilha na Lixeira · Prof. Tadeu: arquivo perdido (pesquisa do Explorador) · Bia: imagem de capivara do Google · Tia Rose: lista no Word (.docx) · Davi: espaço livre do disco · Carol: trocar a senha da Netflix e sair de todos os aparelhos · Seu Antônio: criar perfil na Netflix · Fernanda: pasta Currículos e mover arquivo · Lucas: Win+Shift+S e Ctrl+Shift+Esc · Júnior: Facebook hackeado (apagar post, trocar senha, dois fatores) · Gabriel: confirmação em duas etapas e privacidade no próprio WhatsApp · Seu Paulo: `comprovante_pix.pdf.exe` disfarçado · Ana Clara: programa travado no Gerenciador de Tarefas · Marcos: IPv4 pelo `ipconfig` · Júlia: ligar a VPN em Wi-Fi público · Madrinha Célia: conta "Pedro" como usuário padrão · Kauã: esvaziar a Lixeira · Seu Osvaldo: atender um cliente irritado com calma e diagnóstico simples | Hacker que diz ter fotos da webcam e pede PIX · Cleiton querendo o número da amiga · golpe do número novo da "mãe" · corrente falsa da vovó · prêmio falso com link · perfil falso pedindo localização · falso suporte pedindo código · número errado da pamonharia · vaga que cobra taxa · "Rei do Tigrinho" (aposta) · colega pedindo para espalhar meme de outro aluno (cyberbullying) |

As tarefas são conferidas no estado do OSLab: anexos pelo seletor "Abrir" (arquivos reais do Explorador), senha do Wi-Fi, espaço do disco, pastas, Lixeira, contas de usuário, VPN, Gerenciador de Tarefas, `ipconfig`, as Configurações do próprio WhatsApp, contas da Netflix (`netflix.com/login`) e do Facebook (`facebook.com`) simuladas no Chrome e a busca de imagens do Google ("capivara"). O Word salva um `.docx` em Documentos.

### Grupo da turma em tempo real (Render)

Na lista aparece o grupo **2º Técnico em Manutenção e Suporte de Informática**: um chat de verdade entre todos os alunos que estão com o WhatsApp aberto, com nome e número de cada um. O robô avisa que o grupo existe e convida a mandar um "oi". É o único pedaço que usa internet: o servidor fica em `server/zap-group/` (Node + `ws`, sem banco de dados, guarda só as últimas 60 mensagens na memória) e é publicado no Render pelo `render.yaml`. Sem internet ou com o servidor dormindo, o grupo aparece como "sem conexão" e a trilha continua igual.

- O navegador só conecta enquanto a janela do WhatsApp está aberta e reconecta sozinho com espera crescente.
- No plano gratuito do Render o servidor dorme após 15 minutos sem uso; o primeiro aluno pode esperar cerca de 1 minuto até o grupo ficar online.
- O servidor só aceita a página publicada no GitHub Pages (e localhost/rede local para testes), limita o tamanho das mensagens e o ritmo de envio.

Para testar sem esperar um minuto por pessoa, abra `index.html?zapintervalo=5` (segundos, de 3 a 600). Para testar o grupo com um servidor local: `cd server/zap-group && npm install && npm start` e abra `index.html?zapgrupo=ws://localhost:8787`. As Configurações ⚙️ do WhatsApp têm "Reiniciar a trilha" para o próximo aluno. Código: `js/zap/`, `js/apps/zap-app.js` e `css/zap.css`; testes em `tests/zap-trail.test.mjs` e `tests/zap-group-server.test.mjs`. Créditos das fotos em `THIRD_PARTY_NOTICES.md`.

## Missões

As 12 missões cobrem abertura de aplicativos, controle de janelas, criação/renomeação/movimentação/cópia/restauração/pesquisa de arquivos, personalização, volume, encerramento de aplicativo travado e organização integrada do computador.

O ciclo real é: o motor prepara o cenário, o aluno age nos aplicativos do simulador, o barramento recebe o evento depois da alteração de estado e a missão valida o resultado final. Uma missão ativa aparece em um widget flutuante acima da barra de tarefas.

## Exercícios de diagnóstico

O aplicativo **Exercícios** fica na Área de Trabalho, no menu Iniciar e na pesquisa. Os dez cenários cobrem armazenamento cheio, programa travado, CPU alta, falta de RAM, inicialização lenta, Wi-Fi desativado, modo avião, cabo Ethernet, IP incorreto e falha de DNS.

Cada exercício prepara um problema temporário e acompanha o estado real do simulador. O percurso começa no exercício 1 e cada etapa seguinte só é liberada depois da conclusão de todas as anteriores. Abrir uma ferramenta não conclui a atividade: o aluno precisa corrigir a causa e executar **Testar novamente**. A orientação completa informa o que abrir, onde clicar, como fazer e como conferir, mas só é revelada quando o aluno aperta **Dica**. Reiniciar, sair, trocar de atividade ou recarregar restaura o sistema ao estado anterior; somente conclusões, tentativas, dica e progresso ficam no `localStorage`.

O Terminal aceita `ipconfig`, `ipconfig /all`, `ping` e `nslookup`. Configurações de Rede, o navegador e os comandos usam a mesma rede virtual, portanto seus resultados permanecem coerentes mesmo sem internet real.

## Laboratório VPN

Os aplicativos **VPN** e **Laboratório VPN** ficam na Área de Trabalho, no menu Iniciar e na pesquisa. As sete missões cobrem catálogo regional, acesso remoto à empresa, IP público aparente, Wi-Fi público, análise de risco bancária, latência em videoconferência e allowlist de IP da escola. Elas são liberadas em ordem e cada uma usa ações reais dentro do desktop simulado.

O navegador oferece páginas locais para `netflix.com`, `meuip.com`, `portal.empresa.local`, `bancoos.com`, `speedtest.os`, `meet.os` e `admin.escola.local`. A página captura a conexão no momento em que é aberta ou atualizada; assim, trocar o servidor VPN não muda silenciosamente uma página já carregada. O catálogo fictício possui 20 capas locais e a atividade regional de Supernatural diferencia Brasil e Estados Unidos.

O estado canônico da conexão é mantido por `js/vpn/vpn-state.js` na chave `oslab.vpn.state.v1`. O motor das atividades usa `js/vpn/vpn-lab-engine.js`, e as conclusões, dicas, checklist e revisão ficam em `oslab.vpn.progress.v1`. Para adicionar um servidor, inclua a definição em `servers` dentro de `vpn-state.js`; para adicionar uma missão, crie a entrada estruturada em `vpn-mission-catalog.js` e a respectiva regra de checklist no motor.

As capas estão em `assets/vpn/posters` e seus créditos em `assets/vpn/posters/CREDITS.md`; as bandeiras e licença ficam em `assets/vpn/flags`. **Redefinir laboratório** apaga conexão e progresso VPN. O modo professor abre pelo botão **Painel do professor** no aplicativo VPN ou pelo atalho `Ctrl + Shift + Alt + V`, permitindo selecionar Wi-Fi, servidor, missão e conclusão. Tudo é simulado: não há túnel, consulta de IP, acesso bancário, streaming ou conexão a uma rede real.

## Instalação e desinstalação de programas

O aplicativo **Instalação de Programas** fica na Área de Trabalho e no Menu Iniciar. Sua trilha preserva as missões originais e adiciona 12 atividades sequenciais: abrir o navegador, pesquisar AppJavaFX, escolher o resultado correto, encontrar o download, aguardar 60 segundos, abrir o `.exe`, concluir o instalador, executar o programa, localizar o pacote Office, instalar Word/Excel/Apresentações, testar os três aplicativos e remover o AppJavaFX pelo Painel de Controle.

O navegador continua totalmente local. A página inicial lembra o Google em tema claro e responde a pesquisas por AppJavaFX, pacote Office, Word, Excel, apresentações, leitor PDF, editor de texto, navegador e programas para computador. Os primeiros resultados de AppJavaFX e Office abrem landing pages fictícias completas; nenhum endereço externo é carregado.

Os downloads são temporizadores visuais de exatamente 60 segundos. `AppJavaFX-Setup.exe` e `OfficeSetup.exe` nunca existem como executáveis reais. O assistente reutilizável possui destino, opções, confirmação, progresso e conclusão. No AppJavaFX, a caixa **Criar atalho na Área de Trabalho** controla o Desktop, enquanto o Menu Iniciar recebe o programa em qualquer instalação. O pacote Office adiciona Word, Excel e Apresentações Slides, cada um com uma interface visual própria.

O estado canônico fica em `js/install/software-state.js`, persistido na chave `oslab.software.state.v1`. Downloads, programas instalados, atalhos, pesquisas, sites visitados, instaladores e programas abertos são atualizados pelo mesmo módulo. O progresso pedagógico usa `oslab.install.missions.progress.v1`. **Redefinir trilha** limpa somente esse laboratório e seus programas simulados.

O **Painel de Controle** segue a aparência clássica por categorias. Em **Programas → Desinstalar um programa**, a tabela Programas e Recursos reflete imediatamente o estado instalado. Ao remover o AppJavaFX, sua janela, o item da tabela e os atalhos do Menu Iniciar e da Área de Trabalho desaparecem juntos.

### Teste manual da trilha de instalação

1. Entre com a senha `alunos2026`, abra **Instalação de Programas** e inicie a missão 1.
2. Abra o Google, pesquise `AppJavaFX` e escolha o primeiro resultado.
3. Use o menu **Download**, baixe `AppJavaFX-Setup.exe` e acompanhe os 60 segundos no painel do navegador.
4. Abra o arquivo, avance até as opções, marque o atalho, instale e conclua.
5. Abra o AppJavaFX pela Área de Trabalho. Para testar a opção contrária, reinstale sem marcar a caixa e confirme que ele permanece apenas no Menu Iniciar.
6. Pesquise `pacote office`, abra o primeiro resultado, baixe `OfficeSetup.exe`, aguarde e instale o pacote.
7. Abra Word, Excel e Apresentações Slides pelo Menu Iniciar.
8. Abra **Painel de Controle → Programas → Desinstalar um programa**, selecione AppJavaFX e confirme a remoção.

### Teste manual dos exercícios

1. **Armazenamento cheio:** localize os arquivos grandes, mova-os para a Lixeira, esvazie-a e use **Testar novamente** para concluir o download.
2. **Programa travado:** selecione o Editor de Texto marcado como não respondendo no Gerenciador de Tarefas e finalize somente esse processo.
3. **Computador muito lento:** ordene ou compare a CPU, encerre o Sincronizador de Mídia e confirme que o uso e a velocidade normalizaram.
4. **Memória RAM insuficiente:** libere memória encerrando um aplicativo não essencial e teste a abertura do navegador.
5. **Inicialização lenta:** abra Aplicativos de inicialização, desabilite itens de alto impacto, mantenha a Segurança do Windows e reinicie de forma simulada.
6. **Wi-Fi desativado:** ative o Wi-Fi, conecte-se à `REDE_OSLAB` e teste o navegador.
7. **Modo avião:** desative o modo avião, reative e conecte o Wi-Fi, depois teste uma página.
8. **Cabo Ethernet:** selecione Ethernet, conecte o cabo virtual, aguarde a configuração e teste a navegação.
9. **IP incorreto:** ative DHCP ou informe um IP da rede `192.168.1.0/24` e confirme com `ping 192.168.1.1`.
10. **DNS:** compare os pings por IP e nome, configure DNS automático ou `8.8.8.8` e teste `google.com` no Terminal e navegador.

## Acesso

- Perfil: `Aluno`
- Senha: `alunos2026`

A senha é validada apenas no navegador. Como o projeto é totalmente estático e destinado ao GitHub Pages, esse login é uma simulação visual e não deve ser tratado como autenticação segura.

Os navegadores só permitem entrar em tela cheia depois de um clique ou envio de formulário. O OSLab solicita esse modo ao confirmar a senha e também oferece o botão **Abrir em tela cheia** na tela de login. Se o navegador negar a permissão, a interface continua ocupando toda a área disponível da guia.

## Personalização

Abra **Configurações → Personalização → Plano de fundo** para escolher entre `bg.png` e `bg2.jpg` até `bg7.jpg`. A seleção é salva no `localStorage`, portanto continua ativa após atualizar ou reabrir o site no mesmo navegador.

## Arquivos, pastas e Lixeira

Clique com o botão direito na área de trabalho e escolha **Novo → Pasta** ou **Novo → Documento de Texto**. O nome entra em edição imediatamente; confirme clicando fora ou pressionando **Enter**. Pastas podem ser abertas no Explorador e arquivos de texto possuem uma área de edição com salvamento automático.

Ao clicar com o botão direito em um item, use **Renomear** ou **Excluir**. A exclusão envia o item para a Lixeira. Dentro da Lixeira, selecione o item para habilitar **Restaurar** e **Excluir permanentemente**.

As preferências, a árvore de arquivos e a Lixeira ficam reunidas na chave versionada `oslab-state-v1`. Estados antigos são migrados para a árvore hierárquica sem descartar os itens existentes. O progresso pedagógico usa a chave separada `oslab.missions.progress`.

## Gerenciador de Tarefas

Clique com o botão direito em um espaço vazio da barra de tarefas e escolha **Gerenciador de Tarefas**. A lista usa processos fictícios do Windows com consumo baixo e adiciona em tempo real os aplicativos abertos. Processos essenciais são protegidos; aplicativos podem ser finalizados e têm sua janela encerrada pelo controlador central.

## Arquitetura

- `js/core`: eventos, registro de aplicativos, sistema de arquivos e processos;
- `js/apps`: Missões, Exercícios, Gerenciador de Tarefas, Terminal, navegador offline e superfícies de diagnóstico;
- `js/missions`: catálogo, motor e persistência;
- `js/exercises`: catálogo, máquina de estados e persistência dos exercícios;
- `js/vpn`: estado global, catálogo, motor e persistência do laboratório VPN;
- `js/install`: estado de software, catálogo, motor e persistência da trilha de instalação;
- `js/users`: contas locais, perfis persistentes e motor da trilha de usuários e permissões;
- `js/core/network-manager.js` e `js/core/system-state.js`: estado canônico de rede, armazenamento, desempenho e snapshots;
- `js/ui`: notificações, confirmações, widget e modal de conclusão;
- `script.js`: integração com o shell, as janelas e os aplicativos existentes;
- `css/learning.css`, `css/vpn.css`, `css/install-lab.css`, `css/software-apps.css`, `css/missions.css` e `css/task-manager.css`: estilos das superfícies educacionais e do sistema.

Para adicionar uma missão, inclua uma entrada em `js/missions/mission-catalog.js` com dados, objetivos, dicas e as funções `setup`, `validate`, `cleanup` e `reset`. A validação deve consultar o estado real e reagir aos eventos de `OSLab.events`.

## Executar localmente

Abra um servidor HTTP na raiz do projeto. Um exemplo com Python:

```powershell
python -m http.server 4173
```

Depois, acesse `http://localhost:4173`.

Execute as verificações automatizadas com:

```powershell
node tests/run-tests.js
```

## Publicação no GitHub Pages

O projeto usa somente caminhos relativos e não exige etapa de compilação. A raiz da branch `main` é publicada diretamente pelo GitHub Pages. O arquivo `.nojekyll` evita processamento desnecessário pelo Jekyll.

## Instalação e uso offline

O OSLab é uma PWA instalável. Após o primeiro acesso completo, o Service Worker salva localmente a interface, scripts, estilos, papéis de parede, ícones, imagens de configurações, missões e demais recursos internos.

No Chrome ou Chromebook, use o menu do navegador → **Instalar OSLab** (ou **Criar atalho**). O progresso das missões, dos exercícios e as preferências continuam salvos no `localStorage` do dispositivo. O navegador, o Terminal e todas as funções internas usam dados simulados locais e continuam disponíveis sem internet.

O cache atual é `oslab-offline-v59`. Ao alterar recursos, incremente `CACHE_VERSION` em `service-worker.js`; versões antigas são excluídas automaticamente e o site oferece a atualização quando a nova versão está pronta.

## Créditos

Parte dos ícones e da referência de interação foi adaptada do projeto [blueedgetechno/win11React](https://github.com/blueedgetechno/win11React), disponibilizado sob licença CC0-1.0. A cópia da licença está em `LICENSE-win11React.txt`.
