# ZN Runner — Corrida 3D

Jogo original de corrida infinita em HTML, CSS, JavaScript e Three.js. Foi preparado para funcionar como site estático e ser publicado gratuitamente no GitHub Pages.

## O que está incluído

- Três corredores selecionáveis, mantendo as referências visuais fornecidas.
- Cenário 3D com trilhos, prédios, iluminação, neblina e sombras.
- Corrida, mudança de faixa, salto, deslize, moedas, obstáculos e recorde local.
- Controles por gesto, botões de toque e teclado.
- Três perfis gráficos: Ultra, Alta e Leve, com sombras, materiais metálicos, textura procedural e iluminação neon.
- Layout adaptado a celulares, incluindo recortes e áreas seguras do iPhone.
- PWA instalável pela Tela de Início do iPhone e cache local para reabertura após a primeira carga online.
- Mensagem de diagnóstico se o navegador não oferecer WebGL.

## Publicar pelo GitHub no celular

1. Extraia o arquivo ZIP no app **Arquivos** do iPhone.
2. No Safari, abra o repositório existente: [znisback/zn-runner](https://github.com/znisback/zn-runner).
3. Use **Add file → Upload files** para enviar o conteúdo extraído.
5. Envie o conteúdo extraído, preservando a estrutura de pastas. A página `index.html` precisa ficar na raiz e as imagens em `assets/characters/`.
5. Confirme em **Commit changes**.
6. Abra **Settings → Pages**. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`. Salve.
7. Aguarde a publicação. O endereço será `https://SEU-USUARIO.github.io/zn-runner/`.

### Dica para o Safari no iPhone

Se a opção de enviar pastas não aparecer, no menu `aA` do Safari escolha **Solicitar Site para Computador** e tente novamente. Não envie somente o ZIP para a raiz: o GitHub Pages não descompacta automaticamente arquivos ZIP.

## Executar localmente

Como o jogo usa módulos JavaScript e importa Three.js de uma CDN, abra-o por um servidor web (por exemplo, GitHub Pages), não diretamente pelo endereço `file://`.

## Controles

- Esquerda/direita: trocar de faixa.
- Para cima: pular.
- Para baixo: deslizar.
- `P` ou `Esc`: pausar/continuar.
- No celular: deslize na tela ou use os botões.

## Compatibilidade

Requer navegador moderno com WebGL e conexão à internet na primeira carga para obter Three.js pela CDN. O service worker tenta guardar o módulo para uso posterior offline. O recorde é salvo localmente no navegador.

## Instalar como app no iPhone (gratuito)

Depois de publicar o site em HTTPS, abra o endereço no Safari → Compartilhar → **Adicionar à Tela de Início** → ative **Abrir como App da Web** → Adicionar. Isso cria um ícone e abre em tela própria; não gera um arquivo IPA.

## Sobre gerar um IPA

Para compilar um IPA gratuitamente, o caminho oficial é usar Xcode em um Mac e uma Conta Apple gratuita (Personal Team). O perfil de instalação gratuita expira após 7 dias; será necessário recompilar/reinstalar. A publicação na App Store exige adesão paga ao Apple Developer Program. Sem Mac, não existe um método oficial gratuito e garantido para compilar/assinar um IPA iOS. Veja a documentação oficial da Apple e do Capacitor antes de escolher esse caminho.

## Nota sobre os personagens

As imagens em `assets/characters/` são referências fornecidas para este projeto. Os modelos atuais são construídos proceduralmente; não são modelos GLB com rig profissional.
