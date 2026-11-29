# Caos Tropical — pacote de publicação

Protótipo arcade top-down para navegador: explore as ilhas, dirija, faça missões, corra, pesque e enfrente a fauna e a polícia. O jogo é jogável sozinho; quando o serviço online configurado está disponível, os jogadores entram automaticamente no mesmo mundo público. Não há códigos de sala nem criação de lobby pelo jogador.

## Estrutura

- `index.html`: interface, canvas e controles táteis.
- `game.js`, `world.js`, `city.js`, `extra.js`, `chaos.js`, `chars.js`: simulação, mapa, veículos, missões, cidade e personagens.
- `net.js`, `cloud.js`, `social.js`, `config.js`: rede, conta/save opcionais e configuração Supabase.
- `menu.js`, `tutorial.js`: menu, pausa, configurações e tutorial.
- `tests/`: testes automatizados de rede e mundo.
- `sw.js`, `manifest.webmanifest`, `icon.svg`: PWA/cache offline.

## Publicar o jogo solo

O frontend é estático. Extraia o ZIP e publique **todos os arquivos juntos**, preservando os nomes e a estrutura, em qualquer hospedagem HTTPS de site estático — por exemplo, GitHub Pages. Abra `index.html` pelo servidor publicado; não use `file://` para validar o PWA. O modo solo e o progresso local não precisam de servidor próprio.

## Multiplayer global (opcional)

A rede deste pacote usa Supabase Realtime/Auth. `config.js` já contém a URL e a chave pública (*publishable*) que estavam no repositório de origem; não coloque chaves `service_role` ou secret no navegador. O cliente sempre entra no canal público `caos-global`. O parâmetro antigo `?sala=` é ignorado, e não existe seleção nem divisão automática em salas. Assim, os clientes apontam para o mesmo mundo/canal, sujeito aos limites e à disponibilidade do projeto Supabase.

Para multiplayer e contas/save em uma instância Supabase, o projeto precisa ter os providers, tabelas, funções RPC e políticas definidos em `schema.sql` provisionados, e login anônimo habilitado se quiser permitir convidados. **O ZIP sozinho não instala nem valida esses serviços.** Se o projeto Supabase original estiver inativo, reconfigure `config.js` com um projeto seu e aplique o schema antes de esperar que o online funcione. Nunca publique chaves secretas.

A sincronização de jogo é de protótipo: movimento e chat são transmitidos pelos clientes; presença compartilhada não equivale a simulação autoritativa ou anti-cheat. A economia e ações online não devem ser tratadas como seguras para competição ou compras reais. Uma única sala global pode atingir limites de concorrência/Realtime do plano; este pacote não migra jogadores para outros mundos automaticamente.

O servidor WebSocket legado foi removido deste pacote para evitar um segundo caminho de rede que separava jogadores em shards. Hospedagem estática, por si só, não executa processos Node/WebSocket.

## Controles

- **Computador:** WASD/setas para andar, clique/toque no chão para mover, `E` para entrar/sair de carro, `F` para socar, `T` para interagir, espaço para pescar, `Enter` para chat e `Esc` para pausar.
- **Celular:** joystick à esquerda e botões de ação à direita; a posição pode ser invertida nas configurações.

## Testes locais

Requer Node.js 18 ou superior. A partir desta pasta:

```sh
npm test
```

Para abrir localmente com um servidor HTTP simples:

```sh
python3 -m http.server 8080
```

Depois, acesse `http://localhost:8080`. O Supabase pode não aceitar origens locais não configuradas; nesse caso, o jogo continua disponível no modo solo.
