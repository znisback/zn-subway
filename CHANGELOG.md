# Atualizações — ZN Runner

## Revisão de 02/12/2026
- Melhorias de estabilidade no teste e inicialização de WebGL.
- Limite de resolução para reduzir carga gráfica em celulares.
- Cenário com movimento contínuo de prédios, travessas, placas e estruturas de iluminação.
- Redução de luzes dinâmicas e correção de material compartilhado para evitar vazamento ao trocar personagens.
- Interface redesenhada para iPhone, áreas seguras, modo paisagem e acessibilidade de zoom.
- Botão de pausa com área de toque corrigida.
- Preparação para publicação no GitHub Pages com README, `.nojekyll` e favicon SVG.
- Validação sintática de JavaScript e parsing do HTML.

## Limitações conhecidas
- Ainda não há teste visual em navegador real nesta revisão.
- Personagens são geometria procedural, não modelos GLB profissionais com rig/skin.
- Three.js é carregado por CDN, então é necessária conexão com a internet.


## 2026-12-02 — Atualização visual e PWA
- Adicionados perfis gráficos Ultra/Alta/Leve, sombras configuráveis, materiais e luzes de destaque.
- Melhorados cenário, moedas, obstáculos e identidade visual do menu.
- Adicionado manifesto, ícones e service worker para instalação como PWA e cache após a primeira carga.
- Marca do menu usa o texto neutro “PAZ & RESPEITO”.
