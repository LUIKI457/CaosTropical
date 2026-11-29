# Caos Tropical — Maquinarama Studios (PWA + Supabase)

Arquivos: `index.html`, `game.js` (jogo), `net.js` (multiplayer Realtime), `cloud.js` (conta/save/amigos), `social.js` (interface social),
`config.js` (URL e chave pública do Supabase), `sw.js`, `manifest.webmanifest`, `icon.svg`, `supabase/schema.sql`, `tests/`.
Hospede tudo na mesma pasta em HTTPS (GitHub Pages serve).

## v13 — mundo vivo (`world.js`)
- **Dia e noite**: ciclo de 8 min com amanhecer, pôr do sol e noite escura. À noite os postes acendem em neon (amarelo, ciano, rosa) e os faróis dos carros e a luz de cada jogador abrem clarões na escuridão.
- **Chuva**: 2 min a cada 10, com céu cinza e gotas. Um relógio 🌙 22:10 🌧️ aparece no topo da tela.
- **26 moradores com rotina**: passeiam de dia, se reúnem na praça à noitinha e dormem 💤 de madrugada. Nunca pisam na água (testado).
- **Trânsito**: 4 carros circulando a Vila Coral e 4 vans de ida e volta nas pontes. Se um atropela você, você leva um BONK; se você bate de carro, quica.
- **Igual pra todo mundo, sem rede**: hora, clima, moradores e carros são função do relógio do aparelho (`Date.now`), então ninguém gasta mensagem do Supabase com isso. Se o relógio de um celular estiver errado, ele vê outra hora.
- Testes: `node tests/world.test.js` e `node tests/net.test.js`.
- **Não testado em navegador**: a aparência (luz, brilho neon, chuva) e o desempenho em celular fraco precisam ser vistos rodando.

## v12 — online no Supabase
- **Contas**: e-mail+senha, ou convidado (login anônimo). Perfil público (nome, cor, moedas, itens).
- **Presença**: lista de jogadores online (canal `lobby`) e na sala (`room:<nome>`); salas públicas `mundo-1`, `mundo-2`… (16 por sala) e privadas por link `?sala=codigo`.
- **Multiplayer sem servidor próprio**: Broadcast agrupado a cada 200 ms (cabe no plano grátis). O jogador mais antigo da sala é o anfitrião e arbitra moedas
  (sem recompensa duplicada, sem coleta remota) e carros; se ele sair, o próximo assume. Tudo que chega de outros jogadores é validado/limpo.
- **Reconexão automática** com backoff, e ao voltar a internet/aba.
- **Save na nuvem** com versão (dois aparelhos não se sobrescrevem às cegas) e autosave. Moedas: o servidor recusa ganho acima de 200 + 6/s.
- **Amigos**: pedidos, aceitar/recusar, remover. **Mensagens privadas** (só entre amigos, limite de velocidade). **Convites** pra sala privada via mensagem.
- Servidor Node antigo (`server/`) continua no zip só como legado (`?ws=`); o caminho oficial agora é o Supabase.

## Como ligar (uma vez)
0. **JogoPerfeito já está configurado** (migração aplicada, chave no `config.js`). Falta só o passo 2.
1. (Projeto novo) Supabase > SQL Editor: cole e rode `supabase/schema.sql`.
2. Authentication > Sign In / Providers: habilite **Allow anonymous sign-ins**. Pra testar, desligue **Confirm email**.
3. Project Settings > API Keys: copie a **publishable key** pro `config.js` (`SUPABASE_KEY`). Nunca a secret/service_role.
4. Publique. Teste com 2 aparelhos/contas: `?sala=teste` na URL junta os dois na mesma sala.

## Limites conhecidos (honestos)
- Loja/preços ainda são calculados no cliente: o servidor limita ganho de moedas, mas não recalcula compras. Próximo passo: Edge Function de compra.
- Broadcast é client-side: um jogador mal-intencionado pode forjar mensagens de movimento/chat de outro. Economia não depende disso.
- Chat global é por balões (efêmero, sem histórico). Faltam bloquear/denunciar, grupos, propriedades compartilhadas, Storage de avatar.
- A biblioteca supabase-js vem do CDN jsDelivr (sem ela o jogo roda solo).
- Testado: lógica do multiplayer com Realtime simulado (`node tests/net.test.js`). **Não testado** contra o Supabase real nem em navegador.

## v19 — Menu, pausa e tutorial (`menu.js`, `tutorial.js`)
- **Título** com logo e menu: Continuar (ou Começar), Novo jogo (apaga o progresso do aparelho, com confirmação), Campanhas (mostra o progresso da campanha 1; a 2 aparece como "em breve"), Configurações e Créditos. O perfil/conta (antiga tela de nome e avatar) abre por Começar ou por Configurações.
- **Configurações:** lado dos botões (direita/esquerda, espelha joystick e botões de ação) e qualidade gráfica (Baixa 1x, Média 1.5x, Alta 2x de resolução; Baixa também limita partículas). Salvo em `caos_cfg`. Rever tutorial.
- **Pausa** ⏸ (botão no canto direito ou Esc): Continuar, Salvar, Configurações, Voltar ao menu (salva e recarrega pulando a abertura).
- **Tutorial** na primeira vez (guardado em `caos_tut`, pulável): 3 telas de dicas e 8 balões guiados com seta e destaque (andar, soco, entrar no veículo, sair, falar com NPC, entrar numa porta, sair, procurado). Termina com +25 moedas.
- Sem som novo. `net.js`, `cloud.js`, `social.js` e `server/` não foram alterados.
- Truque: `window.__tutHold` e o embrulho de `upd` em `menu.js` congelam o mundo durante a pausa e as dicas.

### v19: sem testar / pendente
- Nada foi aberto num navegador: só `node --check` nos arquivos novos. Testar no celular: espelhamento de botões, qualidade gráfica, setas do tutorial e botão ⏸ (pode ficar perto do balão no topo).
- A seta de "entrar numa loja" usa a geometria das lojas copiada do `city.js` (anel de raio 520); se mudarem lá, ajustar `SHOPS` em `tutorial.js`.
- Novo jogo não apaga o progresso na nuvem: quem tem conta pode recuperar o antigo ao entrar.
- Voltar ao menu recarrega a página; a conexão online reinicia.
- Ainda não feitos: policiais com viaturas e prisão (tarefa 1) e campanha 2 com seletor de capítulos (tarefa 2).

## v18 — Lojas por dentro + polícia (city.js)
- As 9 lojas da cidade têm interior (toque 🏪 na porta, 🛒 no balcão, 🚪 pra sair): mercadinho (arma), lanchonete/café (velocidade), banco (guardar/sacar +10%), roupas (abre a loja de itens), farmácia e hotel (limpam o procurado), fliperama (50% de ganhar), posto (turbo no veículo).
- Procurado ★ (0 a 5): explosão na cidade, roubar veículo ou nocautear policial. Policiais perseguem (mais deles e mais rápidos a cada estrela), multam ao encostar e podem ser nocauteados. Cai sozinho depois de ~25s sem crimes. Sirene vermelha/azul nas bordas da tela.

## v17 — Personagens redesenhados (chars.js)
- Cabeça maior, olhos com brilho, sobrancelhas, nariz, orelhas, bochechas; boca que muda (sorriso, falando, "ai!").
- 6 penteados (curto, espetado, coques, longo, moicano, black power), 4 roupas (regata, listrada, moletom, jardineira), calças e tênis variados por personagem.
- Anda virado pra direção do movimento, inclina ao correr, respira parado e amassa ao apanhar. Mantém chapéu, mascote, roupa do pet e personagens de emoji.

## v16 — Veículos, campanha, mais mapa (extra.js)
- Veículos: 🏍️ moto (rápida), ⛵ barco (só na água), 🚁 helicóptero (voa sobre tudo). Mesmo botão 🚗/E do carro.
- Mapa: 4 ilhas novas (Vulcão, Praia Neon, Floresta Mística, Ilha dos Piratas) com pontes, Vila Coral maior e cidade com 9 prédios/lojas (fachada; interior das lojas ainda não).
- Campanha "O Mapa do Capitão": 9 etapas (moto, barco, helicóptero, guardas e chefe Caranguejo Rei). Seta e marcador mostram o objetivo; progresso salvo em `caos_story`.
- Personagens: arma na mão, estrelinhas ao apanhar e chamas no frenesi. Correção: NPCs sem o campo `n` (entrega completava em qualquer NPC).
- Sem som nesta versão (a pedido).

## v15 — Combate caótico + atmosfera (chaos.js)
- Caixas 🎁 espalhadas dão arma maluca: 🩴 chinelo (tapa), 🥥 coco, 🍍 bazuca de abacaxi, 🦈 tubarão (6 explosões em linha). Botão 👊/F usa a arma.
- Explosões em cadeia jogam todo mundo longe (caranguejos que caem no mar somem: SPLASH).
- Combos enchem a barra ⚡: cheia, aperte ⚡/G = TERREMOTO. 6 acertos seguidos = FRENESI (mais rápido).
- Eventos aleatórios (45 a 110s): invasão de caranguejos gigantes (3 ondas) ou chuva de cocos. Tecla V força um evento (teste).
- Arte: ciclo dia/entardecer/noite (4 min), vagalumes, brilho da água, sombras de nuvens, vinheta, sprites de caixa/projéteis/caranguejo gigante, explosões com brilho e onda de choque.

## Estado anterior (v11)
- Casas por dentro: chegue na porta de qualquer casa e toque 🚪 (ou T). A sua mostra a decoração; saia pelo tapete 🚪 sair.
- Minigame novo: Caça ao Tesouro (🗺️ na Ilha do Tesouro): ache o baú em 90s guiado por quente/frio (40 a 120 moedas).
- Arte: carros redesenhados (rodas, brilho, faixa, faróis) e flores/pedras/conchas/grama desenhadas no lugar de emoji.

## v10
- MAPA: arquipélago com 5 ilhas (Vila Coral, Tesouro, Palmeira, Casas, Porto da Pesca) ligadas por pontes. Água bloqueia (só dá pra andar em terra e pontes). Minimapa novo.
- Multiplayer falso removido (sem bots; status "solo"). O WebSocket real continua pronto pro primo.
- NPCs (💬 ou tecla T): 5 moradores dão missões (entrega, pesca, moedas, bonks). Cada NPC é um emprego; completar missões sobe o nível (até 5) e o pagamento. Salvo no aparelho.
- Casas extras na Vila das Casas; corrida agora passa pelas ilhas; pesca no Porto.


## v9
- Barraca: toldo e produto decoráveis na loja; ela rende moedas sozinha (inclusive com o jogo fechado, até 60). Chegue perto pra recolher (a partir de 5). Decorar acelera a renda.
- Sprites desenhados (estilo cartum) pros 5 animais: caranguejo, tartaruga, flamingo, macaco e arara.
- Soco com animação de punho.

## v8
- Batalha: botão 👊 (tecla F) dá soco com BONK, combo (a cada 3 acertos +3 moedas) e bots atingidos revidam por 4s (fuja!).
- Personagens colecionáveis (🦖🤖🧜👽🐲, trocam o corpo todo) e coleção X/5 na loja.
- Casa decorável (parede, telhado, jardim) e roupa pro pet. Tudo salvo no localStorage.
- Online: campos novos no state: ch, pa (o servidor precisa liberar na lista de campos).

## v7
- NOVO: minigame de pesca (🎣 na praia sul): espere o peixe, aperte no verde (botão ou espaço). Peixes valem 3 a 25 moedas; tem bota velha.
- Correção: faltava fechar a tag </style> no index.html (a página podia abrir em branco).
- O online (servidor) ficou com outro primo; o protocolo está no README.
- NOVO: carros, moedas e avisos de corrida sincronizados pelo servidor (um motorista por carro, moedas iguais pra todos na sala). Mensagens novas: car, cexit, take, coins/coin, race.
- Correções: digitar "e" no apelido entrava no carro; loja não rolava no celular; tela borrada em celulares (agora usa a densidade de pixels); carro "herdava" velocidade ao sair; teclas presas ao trocar de aba; áudio suspenso no iOS; roundRect em Safari antigo.
- Jogadores remotos agora andam suave (interpolação).
- sw.js: network-first + atualização imediata (cache caos-v5).
- NOVO: pasta `server/` (Node + ws), salas de até 20, anti-spam, ids travados por conexão.

## Rodar o servidor
`cd server && npm install && npm start` (porta 8080 ou $PORT). Hospede em Render/Railway/Fly e use a URL `wss://...`.
Teste sem editar o código: abra `index.html?ws=wss://SEU-SERVIDOR`. Definitivo: preencha `WS_URL` no topo do script. Sala privada: acrescente `?room=codigo` na URL do WebSocket.

## Protocolo WebSocket (JSON: {"t": tipo, "d": dados})
Cliente envia: state {id,x,y,name,color,h,p,cr} (a cada 100ms), chat {id,txt}, emo {id,e}, bonk {to,kx,ky}.
Servidor repassa aos outros da sala (valida/limita) e manda {"t":"leave","d":{"id":...}} ao desconectar.

## Falta fazer
3. Contas/avatar na nuvem, amigos. 5. Troca de itens e passe, barraca decorável. 7. Sprites: faltam carros/árvores/cenário e mais minigames.
