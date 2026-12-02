# Civitasgame

A ideia é criar um jogo estilo bitlife. O jogador vai seguir a vida de um político, podendo escolher o que fazer que impacta diretamente sua reputação, aprovação e estatísticas do país.



Na tela inicial o jogador escolhe seu candidato, nome do candidato, nome do partido e nome do país.

O sistema do jogo consiste em um botão que ao ser clicado inicia uma ação. Essa ação depende das estatísticas atuais, por exemplo, baixa popularidade pode iniciar uma ação de protesto, altos impostos inicia uma crise.

A tela da ação possui o título, descrição e as escolhas

Cada escolha afeta as estatísticas

A tela de jogo possui uma navbar com o tempo de governo

Um barra na parte inferior da tela (fixa) com o botão de iniciar ação (botão redondo com um +), estatísticas (um ícone de gráfico de barras) e leis (ícone de papel)

A parte das leis o jogador pode escolher uma lei para ser aprovada (existe a chance da lei ser negada caso as estatísticas estejam baixas). As leis vão ter uma descrição e título + oq elas melhoram na estatísticas.

A parte das estatísticas vai ser sliders(não interativos) no centro da tela mostrando todas as estatísticas (cada slider tem uma cor diferente)

Crie pelo menos 30 eventos diferentes, 2 finais ruins(impechmam, morte) e 2 finais bons

Ao ganhar/perder o jogador pode iniciar outro game, com um novo candidato

O jogo acaba quando o jogador cumprir os 4 anos de mandato

Tela de Créditos com os nomes:



Mateus Antônio

Davi Neres 

Leticia Domingos

Henrique Samuel 

Brenda Vilaça 



Use a seguinte paleta de cores:

Cor base: 

Cor dos botões:

Cor dos títulos:



Use as imagens em anexo no jogo (a foto dos 2 candidatos, o background



Use a biblioteca idb para salvar as informações localmente

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://civitasgame.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ac8cd022-cff4-472d-bdcd-0ca52ec2b7fa).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
