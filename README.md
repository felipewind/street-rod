# Street Racing

Jogo de rachas, apostas e carros clássicos para navegador, no espírito dos
jogos de MS-DOS do fim dos anos 80. Código, arte, textos, fonte e música são
próprios. HTML, CSS e JavaScript puros: sem dependências, sem compilação, sem
servidor.

**Jogar:** https://felipewind.github.io/street-rod/

## Como se joga

| Ação | Teclado | Celular |
| --- | --- | --- |
| Navegar e confirmar | setas, Enter, Esc (ou mouse) | toque direto nos carros, lugares e opções |
| Acelerar | seta para cima (segurar) | lado direito da tela |
| Arrancar no sinal verde e subir marcha | espaço ou seta para a direita | lado esquerdo da tela |
| Reduzir marcha | seta para baixo ou para a esquerda | pedal MARCHA -, no canto esquerdo |
| Voltar | Esc | VOLTAR, no canto de cima, ou o voltar do celular |
| Silenciar | M | botão Opções |

Na largada, mantenha o giro na faixa verde do conta-giros e arranque
quando o semáforo abrir. Depois, troque de marcha quando a luz TROCA acender.
Há três níveis de dificuldade (Fácil, Normal e Difícil), no botão Opções.
No Fácil, o carro sobe a marcha sozinho se você esquecer e tocar antes do
verde não queima a largada.
A pista, no mapa, permite treinar sem apostar.

A aposta sai do bolso na largada: fechar o jogo no meio do racha vale como
derrota. Depois de um racha por dinheiro, alguns pilotos aceitam apostar o
documento do carro.

## Rodar localmente

Abra `index.html` com dois cliques. Para testar também a instalação e o modo
offline, que exigem HTTP, use qualquer servidor estático:

```sh
python3 -m http.server 8000
```

e abra http://localhost:8000.

## Instalar no celular

No Chrome do Android, abra o endereço do jogo e escolha **Instalar o jogo** na
tela inicial (ou o menu do navegador, "Adicionar à tela inicial"). Instalado,
ele abre em tela cheia, deitado, e funciona sem internet.

## Publicação

Cada push na `main` publica no GitHub Pages pelo workflow
`.github/workflows/pages.yml`. Em *Settings > Pages*, a fonte deve ser
**GitHub Actions**. Todos os caminhos são relativos.

A cada publicação, aumente o número em `js/version.js`: ele aparece na tela
inicial e renova o cache offline.

## Organização

```
index.html              tela e ordem dos scripts
manifest.webmanifest    instalação (PWA)
sw.js                   cache offline
js/data/                carros, pilotos e fonte bitmap
js/renderer.js          paleta, primitivas em pixel e texto
js/art/                 desenho dos carros, retratos e cenários
js/racing.js            física da arrancada e piloto automático
js/opponents.js         quem aparece, o que aceita apostar
js/economy.js           dinheiro, apostas, reputação, bicos
js/state.js, storage.js partida e gravação em LocalStorage
js/audio.js             motores, efeitos e música sintetizados
js/ui.js, game.js       menus, janelas, troca de telas
js/screens/             título, garagem, mapa, drive-in, conversa, corrida
js/pwa.js, main.js      instalação, tela cheia, teclado e toque
```

Os scripts são clássicos, reunidos no objeto `SR`, porque módulos ES não
carregam quando o arquivo é aberto direto do disco.

## Fases

- [x] **1. Protótipo jogável:** garagem, drive-in, adversários, racha, apostas
- [ ] **2. Evolução:** oficina, peças, concessionária, desgaste e reparos
- [ ] **3. Conteúdo:** mais pilotos, pistas e níveis de dificuldade
- [ ] **4. Polimento:** arte, animações, áudio e ajustes
