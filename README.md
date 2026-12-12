# pontos.hair — Hair Beauty Club

Site e protótipo navegável da Grace Pro, implementado com React, TypeScript e Vite.

## Executar

Requer Node.js 22.16 ou superior.

```sh
npm install
npm run dev
```

No PowerShell com scripts bloqueados, use `npm.cmd` no lugar de `npm`.

```sh
npm test
npm run build
npm run preview
```

O site inicia em inglês. O seletor EN/PT traduz a navegação, páginas, formulários, estados e mensagens.

## Navegação e mobile

A faixa de marcas desliza continuamente em um ciclo suave, com botão para pausar ou retomar e pausa ao passar o mouse sobre os logos. No celular, a faixa mantém rolagem contínua sem ampliar a largura da página. Com movimento reduzido ativado no dispositivo, todas as marcas aparecem em uma grade estática.

As mudanças de página usam transição de saída e entrada quando a View Transitions API está disponível. Os demais navegadores recebem uma entrada suave por CSS. A preferência de movimento reduzido desativa as animações. Links, histórico e âncoras continuam funcionando sem depender da animação; cliques rápidos mantêm o destino mais recente.

O menu compacto atende telas de até 960 px, fecha ao selecionar uma página, clicar fora ou pressionar Escape, e mantém os atalhos de acesso e cadastro. Em telas de até 600 px, os cards e os formulários usam uma coluna. Controles de toque têm pelo menos 44 px e campos mobile usam fonte de 16 px. Tabelas e navegação interna possuem rolagem horizontal própria, e o botão de sair está disponível no mobile.

A revisão desta versão incluiu análise dos breakpoints, compilação, testes da navegação e renderização das páginas em ambos os idiomas. A ferramenta de navegador não estava disponível para inspeção visual em dispositivos; essa verificação ainda precisa ser realizada antes de afirmar compatibilidade visual completa.

## Explorar o protótipo

O bloco de apresentação na página inicial e em Sobre nós segue a referência de texto à esquerda e mapa à direita. O mapa destaca os seis mercados Grace Pro: Polônia, Tchéquia, Eslováquia, Lituânia, Letônia e Estônia. Clique nos países ou use os botões de seleção para ver os detalhes e abrir o catálogo filtrado. Os contornos também respondem a Tab, Enter e Espaço. Países sem experiências locais cadastradas exibem a coleção como em preparação.

Os contornos geográficos são do [Natural Earth, em domínio público](https://www.naturalearthdata.com/about/terms-of-use/), com [fonte GeoJSON](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson). A geometria reduzida é incluída no projeto; o mapa não exige chaves, serviços externos nem acesso à rede durante o uso. Para gerar os contornos novamente, execute `node scripts/prepare-market-map.mjs`.

- Página inicial: `/#/`
- Catálogo e filtros: `/#/experiences`
- Recompensa confirmada: `/#/experience/hair-trendy`
- Cadastro individual: `/#/join`
- Acesso e conta demonstrativa: `/#/login`
- Área do profissional: `/#/dashboard`
- Console demonstrativo da equipe: `/#/admin`
- Informações e redefinição dos dados: `/#/prototype`

A opção **Explore with a demo account** abre um perfil fictício com 4.800 pontos manuais. Novos perfis começam com zero pontos. No console, escolha um profissional e registre uma compra com referência única, valor, moeda e quantidade explícita de pontos. Não há conversão automática.

Solicitar Hair Trendy reserva 2.400 pontos e uma das três vagas. A aprovação confirma o consumo sem um segundo desconto; recusa ou cancelamento da solicitação pendente libera pontos e vaga. Não é possível enviar solicitações ativas duplicadas para a mesma recompensa nem ultrapassar saldo ou capacidade.

## Escopo e decisões

Os textos institucionais de `projeto/HAIR BEAUTY CLUB.docx` estão centralizados em `src/data/club-copy.ts`, com tradução para português. As oito partes do briefing aparecem nas seções de apresentação, benefícios, três passos, experiências, Spotlight, convite ao cadastro, categorias de experiências e equipe Grace Pro. Os cinco benefícios, os quatro tipos de suporte, os sete municípios da seleção inicial e a descrição completa da publicação Hair Trendy foram incluídos. País e cidade contextualizam o painel da equipe; os contatos locais continuam pendentes.

Foram preservadas as decisões posteriores ao documento: a conversão de €1 por ponto permanece pendente, a estatística de 2.330 contas não é exibida, e as três vagas da Hair Trendy são definitivas. Rótulos editoriais do Word, como “Botão” e “Ícone”, orientam os componentes e não aparecem como conteúdo do site.

Esta entrega é um protótipo de interface com persistência local (`localStorage`), sem backend, autenticação real, envio de e-mail, integrações ou reservas reais. O console é deliberadamente aberto para demonstrar o trabalho da equipe. Use dados fictícios. A persistência é individual por navegador e endereço do site.

Confirmado: cadastro aberto e individual, compras lançadas manualmente, inglês e português, aprovação de resgates com reserva de pontos/vaga, Hair Trendy por 2.400 pontos e três vagas na primeira edição.

Pendente: conversão e validade de pontos, elegibilidade e liberação, datas e catálogo definitivo, preços das demais experiências, representantes e seus contatos. As 2.330 contas do briefing não foram importadas nem exibidas como estatística.

As mentorias com Yulia Litvinova e José Almendral custam 10.000 pontos cada, acontecem na Polônia e têm data a definir. Ambas aceitam solicitações demonstrativas sujeitas à aprovação, com reserva de pontos e sem um limite de vagas publicado. Seus cards seguem o mesmo padrão visual das demais experiências, sem seção ou selo de destaque.

As demais experiências são prévias editoriais, com datas e preços em aberto. A seleção principal apresenta, nesta ordem: HAIR.LAB VIP em São Paulo, mentoria com Yulia Litvinova, Candlelight em Varsóvia e coleção com José Almendral. Marcos Veríssimo e Durim em Milão continuam disponíveis no catálogo de experiências. A grade usa quatro colunas no desktop, duas no tablet e uma no celular. O HAIR.LAB utiliza a capa fornecida `images/capahairlab.jpeg`, otimizada para WebP. As capas Hair Trendy ilustram a publicação, e o benefício descrito é uma matéria patrocinada no **site**, conforme o briefing.

## Imagens

As novas fotos usam versões WebP responsivas: `yuliaimg` na capa de Yulia, `bnt` na capa do card de José, `jose` na imagem principal da página de José e `resgate1` na abertura do catálogo e na galeria de Yulia. A foto `bnt` foi retirada do resumo de benefícios. O campo opcional `detailCover` permite usar uma foto diferente da capa do card na página da experiência. Para processar apenas essas quatro fotos, execute `node scripts/prepare-mentoring-assets.mjs`.

A capa de Photography & content day usa `images/cap1.jpeg`, com versões WebP responsivas. Execute `node scripts/prepare-content-cover.mjs` para regenerá-las.

As capas de Dieslley Braz e Hair Trendy usam `images/capadieslley.WEBP` e `images/IMG_6440.JPG.jpeg`. Execute `node scripts/prepare-editorial-covers.mjs` para regenerar as versões WebP responsivas. A arte do Dieslley é exibida inteira no card.

Todos os 26 arquivos das oito pastas originais estão integrados às galerias das respectivas experiências. `public/images/inventory.json` relaciona cada original à sua versão no site. As imagens possuem variantes responsivas e carregamento tardio, preservando os originais na pasta superior `images`.

A imagem principal da página inicial usa a arte `images/IMG_6428.PNG`, com versões WebP responsivas e encaixe sem corte do nome da marca. Para gerar apenas essa imagem, execute `node scripts/prepare-hero.mjs`.

As capas de HairLab, Candlelight e Durim usam os arquivos fornecidos `capahairlab.jpeg`, `capacandlelights.jpeg` e `capadurim.WEBP`, respectivamente. A capa de Durim é idêntica ao arquivo `Durim/CAPA.WEBP` já processado; sua versão existente é reutilizada e exibida inteira. As demais fotos continuam nas galerias.

Para gerar novamente os arquivos a partir da pasta original:

```sh
npm run assets
```

O projeto já inclui os arquivos processados, portanto este comando não é necessário para executar ou compilar uma cópia independente.

## Próxima etapa de produto

Ao evoluir para produção: implementar identidade e autorização no servidor, banco de dados, razão de pontos transacional, controle de concorrência de vagas, trilha de auditoria e integração das compras. As validações deste protótipo são destinadas à demonstração e não representam segurança de produção.
