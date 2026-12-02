# Tarefas para o Claude — ZN Runner

## Contexto
Este é um protótipo original de endless runner 3D em HTML/CSS/JavaScript com Three.js. Não é para extrair, descriptografar ou reutilizar arquivos internos do Subway Surfers. Use as fotos em `assets/characters/` apenas como referências visuais para criar modelos originais.

## Personagens (exatamente 3)
1. `zn-base-referencia.jpeg` (terceira foto enviada): criar o personagem ZN. Usar a silhueta geral como inspiração: capuz/boné, óculos e roupa urbana. O corpo/roupa deve ser preto, com padrão `ZN` repetido por toda a roupa e um símbolo esportivo branco no centro do peito. Não copiar logotipos ou assets do jogo original.
2. `personagem-1-referencia.jpeg`: criar modelo 3D original inspirado na primeira referência.
3. `personagem-2-referencia.jpeg`: criar modelo 3D original inspirado na segunda referência.

## Prioridades
- Substituir os bonecos geométricos temporários em `game.js` por modelos 3D próprios (GLB/GLTF), com animações idle/run/jump/slide.
- Criar `assets/models/` e carregar os modelos com GLTFLoader.
- Fazer a tela de seleção exibir exatamente os três personagens.
- Melhorar colisões para usar hitboxes e estado de deslize confiáveis.
- Ajustar câmera em terceira pessoa, trilhos, obstáculos e moedas para mobile.
- Implementar pause, reinício, recorde e acessibilidade básica.
- Manter controles por swipe e botões touch.
- Não adicionar personagens extras.

## Entrega
Faça alterações diretamente nos arquivos existentes, explique cada arquivo alterado e liste como testar em navegador mobile/desktop. Não afirme que modelos ou animações estão prontos se forem apenas placeholders.

## Upgrade visual já aplicado
O protótipo recebeu ACES tone mapping, sombras PCF, iluminação de preenchimento, prédios laterais com janelas, vigas/luzes superiores, trilhos metálicos e câmera um pouco mais cinematográfica. Próximo passo: trocar os placeholders por modelos GLB detalhados, texturas PBR e animações reais; preservar opção de qualidade para celulares mais fracos.

## Modelos e efeitos — atualização
Foi implementada uma primeira geração procedural de personagens com cabeça/rosto, capuz/boné, cabelo, óculos/máscara, torso, calças, braços articulados, pernas, tênis e materiais com textura procedural. O ZN usa tecido preto com padrão ZN repetido e emblema branco estilizado no peito. Também há ciclos de corrida articulados e partículas ao coletar moedas/colidir.

Ainda é necessário:
- Refinar proporções e silhuetas olhando as três imagens de referência.
- Produzir modelos GLB autorais de maior fidelidade, com malhas limpas, UVs e mapas PBR (albedo, normal, roughness).
- Criar animações de corrida, idle, salto e deslize com rig/skin real, e transições suaves.
- Melhorar rosto, cabelo, roupa e tênis com geometria detalhada; adicionar LOD e opção de qualidade.
- Rever as hitboxes e garantir que o estado de deslize altere a postura e a colisão do personagem.

## Status atual
Feito (procedural, validado só por sintaxe; ainda não testado no navegador):
- Hitboxes em caixas alinhadas aos eixos para corredor, obstáculos e moedas.
- Três obstáculos com respostas claras: bloco (trocar de faixa), barreira baixa (pular), barreira alta (deslizar).
- Deslize com postura: personagem encolhe, hitbox diminui; deslizar no ar faz queda rápida.
- Pausa (botão, P/Esc e ao sair da aba), reinício, volta ao menu, recorde com aviso de novo recorde.
- Controles de teclado, anel de foco visível, `prefers-reduced-motion` (sem partículas e sem transições).
- Qualidade Leve/Alta: sombras, resolução e número de segmentos das malhas (LOD por qualidade).
- Câmera com campo de visão maior em modo retrato.
- Mapas PBR procedurais para o tecido (albedo, normal gerado por Sobel a partir de altura, roughness).
- Efeito no ZN: tiras neon com pulso mais intenso ao deslizar e halo no chão que segue o personagem, some no ar.
- Animações com transição suave (blend) entre idle, corrida, pulo e deslize.
- Tênis do ZN maiores (ajuste de proporção baseado na referência; não validado visualmente).

Não feito:
- Modelos GLB autorais com malhas limpas, UVs e mapas PBR exportados. Os personagens continuam sendo geometria procedural.
- Animação com rig/skin real. O blend atual gira articulações de geometria primitiva.
- LOD com múltiplos níveis de distância (THREE.LOD). Hoje o LOD é por qualidade, porque a câmera fica sempre à mesma distância.
- Validação visual das proporções contra as três referências.

## Regras das referências
- As fotos mostram logotipos de terceiros (boné com grafite, Nike, Under Armour). Não copiar nenhum logotipo, marca ou arte do jogo original.
- Usar as fotos só como referência de silhueta, cores e acessórios.

## Próximos passos para a IA (em ordem)
1. Testar no navegador desktop e em celular real. Corrigir erros do console antes de qualquer outra mudança.
2. Validar hitboxes com um modo de debug (desenhar as caixas) e ajustar altura do deslize (SLIDE_H) e das barreiras.
3. Gerar modelos GLB autorais no Blender (ou ferramenta equivalente): um por personagem, com malha limpa, UVs e mapas PBR (albedo, normal, roughness).
4. Fazer rig com ossos (quadril, coluna, ombros, braços, pernas, pés) e skin nos três GLB.
5. Criar clipes de animação idle, run, jump e slide no GLB e trocar o blend procedural por um AnimationMixer com crossfade.
6. Carregar os GLB com GLTFLoader a partir de `assets/models/`, com fallback para o modelo procedural se o arquivo não existir.
7. Adicionar LOD real com THREE.LOD (alto, médio e baixo) para o modo Leve e para celulares fracos.
8. Revisar as proporções comparando cada GLB lado a lado com a referência correspondente.
9. Somente depois de tudo validado, atualizar este arquivo marcando os itens como concluídos.


## Revisão técnica e preparação para GitHub Pages — 02/12/2026

Aplicado nesta revisão:
- Corrigido o carregamento de WebGL para reutilizar o contexto testado e mostrar uma mensagem clara quando WebGL não está disponível.
- Limitada a resolução interna a DPR 1.5 em Alta e DPR 1 em Leve para reduzir o custo em telas de alta densidade.
- O cenário de prédios, travessas, estruturas de iluminação e placas agora se desloca em direção à câmera, reforçando a sensação de movimento.
- Agrupadas as estruturas de iluminação em objetos móveis; reduzida a quantidade de luzes pontuais dinâmicas.
- Corrigido vazamento potencial de materiais ao selecionar repetidamente o segundo personagem: o tecido das calças agora é compartilhado.
- Melhorado o CSS para safe areas do iPhone, orientação paisagem, botões, painel e controles touch.
- Corrigido o botão de pausa no HUD para receber toque mesmo com o contêiner do HUD sem eventos de ponteiro.
- Removido o bloqueio de zoom do viewport para melhorar acessibilidade.
- Adicionados `README.md`, `.nojekyll` e ícone SVG; o projeto está estruturado para publicação estática pelo GitHub Pages.

Verificações realizadas:
- `node --check game.js`: passou.
- `node --check characters.js`: passou.
- Parser HTML padrão: passou.
- Não foi possível executar um teste visual real de navegador nesta sessão. Ainda é necessário testar no Safari/iPhone e num navegador desktop.

Limitações que permanecem:
- Os personagens continuam sendo modelos procedurais; não foram criados arquivos GLB com rig/skin profissional.
- O jogo carrega Three.js pela CDN e precisa de internet na primeira abertura.
- O GitHub e o Replit não retornaram repositórios/projetos acessíveis nesta conta durante a revisão; por isso não houve publicação nem alteração remota.
