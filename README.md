# Maier Web — landing-catalog

Base institucional em Next.js App Router, React, TypeScript e Tailwind CSS.

## Desenvolvimento

```bash
npm run dev
```

A aplicação fica em `src/app`. Os componentes reutilizáveis estão em
`src/components`, as tipagens em `src/types` e os dados em `src/data`.
O catálogo apresenta Modelo 01 — Essencial, Modelo 02 — Moderno e Modelo 03 — Impacto, estruturas de landing pages personalizáveis para diferentes marcas, produtos, serviços e campanhas. A escolha considera design, organização das seções e preferências de apresentação.

## Validação

```bash
npm run lint
npx tsc --noEmit
npm run build
```

As fontes Geist e Geist Mono foram preservadas via `next/font/google`;
o build precisa conseguir baixar essas fontes.

## Exportação estática

`npm run build` gera a pasta `out/`, compatível com hospedagem estática.
Para uma futura publicação no Firebase Hosting, usar `out` como diretório
público, sem reescrita de todas as URLs para `index.html` (modo SPA).
A configuração mantém `output: "export"` e `trailingSlash: true`.
Os workflows de produção e preview validam a exportação antes de publicar.
As tarefas locais de correção não executam deploy automaticamente.

A rota `/modelos/[slug]` usa `generateStaticParams()` com os slugs de
`src/data/templates.ts`. Com o catálogo vazio, retorna o marcador técnico
`__empty__`, que resulta em `notFound()` e não representa um modelo.
O export desta versão exige ao menos um parâmetro mesmo sem modelos reais. Slugs sem modelo retornam 404.
Após cadastrar modelos, executar um novo build para gerar suas páginas.
`cacheComponents` e `partialPrefetching` foram removidos: o build com PPR
falha com `Invariant: PPR cannot be enabled in export mode`.

Os nomes técnicos dos sites Firebase das demonstrações permanecem inalterados.

## Design System — Etapa 2

Tema claro com tokens em `src/app/globals.css`, integrados ao
Tailwind CSS 4 por `@theme inline`. Geist Sans é a fonte principal e Geist Mono
é reservada a referências técnicas. Não há alternância automática de tema.

- Cores: azul-marinho `#121D34` (texto, primário, cabeçalho e tela inicial),
  branco `#FFFFFF` (fundo) e cinza-azulado `#64748B` (texto secundário). Superfície
  `#F8FAFC`, muted `#F1F4F8`, bordas `#E2E8F0` e hover `#2A3A5C` são derivados.
- `#64748B` só é usado sobre branco ou superfície. Sobre o azul-marinho, o texto é
  branco, para manter contraste AA.
- Títulos mobile/desktop: H1 36/56, H2 30/40, H3 24/28 e H4 18/22 px;
  a escala desktop entra em 1024 px. Texto normal 16, secundário 14, pequeno 12 px.
- Containers: `variant="default"` (1200 px), `narrow` (768 px), `wide` (1400 px).
  Larguras incluem padding lateral de 20/32/40 px.
- Escala: acima de 1618 px de janela, o tamanho base cresce de 16 px até 21,6 px
  (`html` em `globals.css`), e textos, espaços e containers acompanham. As medidas em
  px desta seção valem para a base de 16 px. Usar rem em componentes novos.
- Seções: `spacing="sm"`, `md` ou `lg`. Padding por lado em mobile/tablet/desktop:
  40/56/64, 56/72/96 e 72/96/120 px, respectivamente.
- Button: variantes `primary`, `secondary`, `outline`, `ghost` e, para
  fundos azul-marinho, `inverse` e `inverse-outline`; tamanhos `sm`, `md`, `lg`; alturas mínimas de 44/48/56 px. O tipo nativo padrão é `button`.
  Para navegação, usar `next/link` com `buttonStyles({ variant, size })`.
- Badge: rótulo neutro com borda opcional (`bordered`). Card: bloco estático,
  ou link semântico ao receber `href`; apenas a versão link tem hover.
- Divider: separador semântico `hr`. Heading mantém o nível HTML escolhido.
- Foco visível, link para pular ao conteúdo, alvos de navegação de pelo menos
  44 px e respeito a `prefers-reduced-motion`. No mobile, os links permanecem
  visíveis em linhas flexíveis, sem menu recolhido ou JavaScript adicional.

### Visualizar os componentes

```bash
npm run dev
```

Acessar `http://localhost:3000/design-system`. A página é uma demonstração
interna, sem conteúdo comercial definitivo. Os botões demonstrativos não
executam ações; os exemplos de links apontam para páginas existentes.

### Excluir a demonstração da versão comercial

```bash
npm run build
```

Esse é o build comercial padrão: `/design-system` **não é uma rota** nesse
modo e não deve aparecer em `out/design-system/`. O arquivo `page.demo.tsx`
só é reconhecido quando a configuração inclui a extensão `demo.tsx`.
`next.config.ts` habilita essa extensão no servidor de desenvolvimento ou
quando `INCLUDE_DESIGN_SYSTEM=true` é explicitamente definido.

Para gerar uma exportação de validação com a demonstração:

```bash
INCLUDE_DESIGN_SYSTEM=true npm run build
```

Não publicar esse artefato no Firebase. Antes de publicar, garantir que a
variável está ausente e executar novamente `npm run build`, que recria `out/`
sem a demonstração. A exclusão é feita no roteamento, não por `noindex`,
ocultação de links, renderização vazia ou remoção manual de arquivos exportados.

O Footer é síncrono e calcula o copyright durante a geração estática, sem
`use cache`. O ano é atualizado em cada novo build.

## Páginas institucionais — Etapa 4

- `/servicos`: três categorias em seções verticais, com público ou aplicações,
  funcionalidades possíveis e links de orçamento específicos por serviço.
- `/como-funciona`: cinco etapas, materiais necessários, manutenção opcional
  e chamada para contato.
- `/contato`: formulário visual com validação ao sair dos campos. Campos
  obrigatórios vazios (inclusive só espaços) e e-mail inválido geram mensagens
  associadas aos campos. A correção do valor remove a mensagem de erro.

O formulário é um Client Component isolado em `Suspense`. O parâmetro
`servico` é lido no cliente e aceita somente `profissionais`, `empresas`,
`campanhas` e `contabilidade`. Valores desconhecidos ou ausentes mantêm o select sem seleção.
A opção “Ainda não sei” pode ser escolhida manualmente. A navegação para outro
serviço reinicia o formulário, sem persistir os dados preenchidos.

O envio permanece desabilitado e o evento de submit é bloqueado. Não há
integração externa, armazenamento de dados, registro de informações pessoais
no console ou mensagem de sucesso. A validação atual serve para a demonstração;
a integração futura deve adicionar envio real e validação no serviço receptor
antes de habilitar o botão.

Para testar manualmente, executar `npm run dev` e abrir:

```text
http://localhost:3000/servicos
http://localhost:3000/como-funciona
http://localhost:3000/contato
http://localhost:3000/contato?servico=profissionais
http://localhost:3000/contato?servico=empresas
http://localhost:3000/contato?servico=campanhas
http://localhost:3000/contato?servico=desconhecido
```

Conferir a opção selecionada, navegar com Tab e sair dos campos obrigatórios
vazios ou com e-mail inválido para verificar os erros. O botão deve continuar
desabilitado mesmo com dados válidos. Conferir também as larguras de 375, 768,
1280 e 1440 px e executar `npm run build` para validar a exportação estática.

## Catálogo de landing pages personalizáveis — Etapa 9.5

| Modelo | Estilo | Página / contato | Demonstração |
| --- | --- | --- | --- |
| Modelo 01 — Essencial | Elegante e minimalista; estrutura direta, benefícios, características, etapas e depoimentos demonstrativos | `/modelos/essencial/` · `/contato?modelo=essencial` | https://landing-wellness-demo.web.app |
| Modelo 02 — Moderno | Dinâmico e sofisticado; estrutura abrangente, diferenciais, etapas e comparação de opções comerciais | `/modelos/moderno/` · `/contato?modelo=moderno` | https://landing-saas-demo.web.app |
| Modelo 03 — Impacto | Dark Premium; composições assimétricas, Bento Grid, vitrine visual e etapas | `/modelos/impacto/` · `/contato?modelo=impacto` | https://landing-impacto-demo.web.app |

Cada modelo pode ser adaptado a diferentes segmentos. Textos, logotipo, imagens,
cores, benefícios, depoimentos reais autorizados, FAQ, CTAs e canais de contato
podem ser personalizados conforme a proposta contratada. O Moderno permite
configurar a exibição de preços na seção de opções; isso não representa preço
de contratação da landing page. O catálogo não é um editor automático de sites.

### Arquitetura, categorias e ordenação

`src/data/templates.ts` é a fonte única dos três registros ativos. A ordem do
array determina a ordem comercial 01 → 02 → 03, sem ordenação alfabética. IDs internos
históricos permanecem estáveis para evitar mudanças desnecessárias; não são nomes
comerciais. `src/types/template.ts` define a tipagem e os campos opcionais para
conteúdo completo, avisos comerciais e descrição SEO.

As categorias agora representam estilo: `minimalista`, `moderno` e `dark`
(rótulo “Dark Premium”), com rótulos em `src/lib/templates.ts`. Não representam
segmentos ou restrições de uso. Os filtros visíveis continuam retirados: `/modelos` renderiza o
`TemplateGrid` diretamente no servidor, sem montar `TemplateFilters` e sem estado
oculto. O componente de filtros e o helper `filterTemplatesByCategory` permanecem
disponíveis e testados para uma eventual reativação. Não há busca textual.

`TemplateCard`, `TemplateDetails` e `TemplateGallery` continuam genéricos. Os cards
têm um único CTA primário de largura total para a demonstração, sem links para
as páginas internas nem links aninhados. Imagens
mantêm proporção com `object-contain`; cards usam coluna flexível para alinhar ações.
A Home continua institucional, sem listagem completa dos modelos.

### Compatibilidade com os endereços anteriores

Os aliases estão centralizados em `templateSlugAliases` e `resolveTemplateSlug`:

- `bemviver` → `essencial`.
- `flowdesk` → `moderno`.

`generateStaticParams` gera as novas rotas e as duas rotas históricas. As antigas
são páginas estáticas de compatibilidade com link HTML para a nova página,
canonical apontando para a nova URL e `noindex, follow`. Não há redirecionamento
HTTP 301 nem navegação automática. O link funciona sem JavaScript. Essas páginas
não representam novos registros nem aparecem como cards. Slugs desconhecidos ou
inativos continuam em `notFound()`. Não existe sitemap, robots customizado,
Twitter Card ou dados estruturados de produtos neste projeto; não foram criados.

### Contato independente da finalidade comercial

`/contato?modelo=essencial`, `/contato?modelo=moderno` e `/contato?modelo=impacto`
identificam o modelo de origem, mostrado em um aviso no formulário e incluído na mensagem.
Os parâmetros antigos continuam aceitos, exibindo os nomes atuais. Valores
inválidos ou ausentes não selecionam um modelo como fallback.

O formulário não tem campo para escolher o modelo; ele vem só do link. O tipo
de projeto é independente: somente `servico=profissionais`, `empresas` ou
`campanhas` pode pré-selecioná-lo, e o visitante pode alterá-lo;
um estilo visual não determina automaticamente uma finalidade comercial.
Ao navegar para outro modelo/serviço, os campos são reiniciados como antes.

O envio permanece desabilitado, com `preventDefault` no submit. Não há backend,
integrações, persistência, mensagem falsa de sucesso ou preenchimento automático
da descrição. Os dados institucionais de contato foram preservados.

### Imagens atuais e origem

Recursos copiados sem alteração dos projetos fornecidos, consultados somente em
leitura sob `VendaProduto/ChatGpt/`:

| Arquivo no catálogo | Projeto / arquivo de origem | Dimensões | Bytes |
| --- | --- | --- | --- |
| `public/images/templates/essencial/cover.webp` | `1-landing-product-wellness/public/images/modelo-01-catalogo.webp` | 1200 × 630 | 28.784 |
| `public/images/templates/essencial/abstract.svg` | `1-landing-product-wellness/public/images/essencial-abstract.svg` | viewBox 800 × 800 | 1.683 |
| `public/images/templates/moderno/cover.webp` | `2-landing-template-saas/public/images/modelo-02-catalogo.webp` | 1200 × 630 | 34.914 |
| `public/images/templates/moderno/abstract.svg` | `2-landing-template-saas/public/images/modelo-02-abstrato.svg` | viewBox 1000 × 720 | 3.101 |
| `public/images/templates/impacto/cover.webp` | `3-landing-template-impacto/public/images/modelo-03-catalogo.webp` | 1200 × 630 | 18.740 |
| `public/images/templates/impacto/abstract.svg` | `3-landing-template-impacto/public/images/escultura-impacto.svg` | viewBox 720 × 720 | 2.844 |

As capas são **composições demonstrativas**, não capturas reais das páginas.
Os SVGs são composições abstratas originais, sem interfaces de software ou
embalagens. A galeria identifica essa natureza e não duplica imagens. A imagem
social PNG do Moderno foi inspecionada, mas não copiada porque a capa já atende
ao Open Graph. Os arquivos originais permanecem nos respectivos projetos.

Foram removidos somente os recursos obsoletos sem referências válidas no catálogo:
`public/images/templates/bemviver/cover.webp`,
`public/images/templates/flowdesk/cover.webp` e
`public/images/templates/flowdesk/dashboard.svg`. Não são necessários para as
páginas de compatibilidade, que apontam para as páginas atuais.

### Adicionar futuros modelos

1. Adicionar recursos aprovados em `public/images/templates/<slug>/`.
2. Cadastrar um único objeto tipado em `src/data/templates.ts`, na ordem comercial
   desejada: `id`, `slug`, `name`, `description`, `details`, `category`, `thumbnail`,
   `images`, `demoUrl`, `features`, `active` e campos opcionais de SEO/aviso.
3. Usar uma categoria de estilo existente ou estender tipo e rótulos, sem associar
   automaticamente estilo a serviço. Registrar aliases somente em renomeações.
4. Conferir rotas, imagens, contato e metadados; executar as validações abaixo.

Modelos inativos ficam fora da listagem, do contato e dos slugs gerados, inclusive
aliases. O marcador técnico `__empty__` mantém o tratamento existente para um
catálogo vazio e não é um modelo comercial. O Modelo 03 — Impacto não tem alias.

### Validação e conferência manual

```bash
npm run lint
npx next typegen
npx tsc --noEmit
node tests/catalog.test.mjs
npm run build
npm run check:export
node tests/export.test.mjs
```

Não existem scripts npm `test` ou `typecheck`; os testes usam o runner nativo do
Node e o TypeScript já instalado, sem novas dependências. `catalog.test.mjs`
exercita dados, aliases, filtros preservados, componentes, metadados e contato com
hooks simulados. Não é um teste de hidratação. `export.test.mjs` audita os arquivos
reais de `out/`, imagens, links, SEO e páginas de compatibilidade, após o build.

Os testes também podem ser executados juntos com `node --test tests/*.test.mjs`
(o Node 24 não aceita o diretório `tests/` como argumento). As duas suítes
também rodam no CI/CD, conforme a seção de build e Firebase Hosting abaixo.

Conferir `/modelos`, `/modelos/essencial/`, `/modelos/moderno/`, `/modelos/impacto/`, as duas rotas
históricas e os contatos com parâmetros novos, antigos, ausentes e inválidos.
Em navegador, revisar 320, 375, 768, 1024 e 1440 px: grid, alinhamento de botões,
legibilidade, galeria, imagens, overflow, header/footer, menu quando aplicável,
foco/teclado, mudança manual dos selects e console sem erros de hidratação.
Abrir as três demonstrações em nova aba e verificar os links de orçamento.
Testar os links das páginas antigas também com JavaScript desabilitado.

## Build de produção e Firebase Hosting

O build comercial usa `next build --webpack`, opção oficial do Next.js 16.
O desenvolvimento (`npm run dev`) mantém Turbopack. O fallback de produção
permite validar a exportação neste ambiente, onde Turbopack não consegue abrir
uma porta interna para executar o processador CSS (`EPERM`).

O Tailwind CSS 4 é processado por `@tailwindcss/postcss` em `postcss.config.mjs`,
com versões alinhadas em 4.3.5. O loader `@tailwindcss/turbopack` foi removido;
não se deve processar Tailwind simultaneamente pelos dois caminhos. Os tokens
`@theme` permanecem no código-fonte e são transformados em CSS padrão no build.

A configuração mantém apenas exportação, barras finais, imagens não otimizadas
e a seleção de extensões da demonstração. `cacheComponents` e
`partialPrefetching` não são necessários: a combinação anterior reproduziu
`Invariant: PPR cannot be enabled in export mode` ao final do build, impedindo
a conclusão da exportação. `agentFeedback` é uma ferramenta de desenvolvimento,
não uma exigência do site, e permanece ausente. O Footer não depende de cache.
As funções de página que aguardam `params` continuam assíncronas, como exige
a API desta versão. `dynamicParams = false` impede novos slugs em execução.

Validação antes de publicar:

```bash
npm ci
npm run lint
npx next typegen
npx tsc --noEmit
node --test tests/catalog.test.mjs
npm run build
npm run check:export
node --test tests/export.test.mjs
```

Os dois workflows (`firebase-hosting-merge.yml` e
`firebase-hosting-pull-request.yml`, Node 22) executam exatamente essa sequência:
`catalog.test.mjs` antes do build e `export.test.mjs` após o build e o
`check:export`. Qualquer falha interrompe o job antes da ação do Firebase, sem
publicação nem preview.

`check:export` falha se faltar ou estiver vazio qualquer HTML obrigatório
(`index`, `404`, `servicos`, `modelos`, `como-funciona`, `contato`, as páginas
`modelos/essencial`, `moderno`, `impacto` e os aliases `bemviver` e `flowdesk`),
se faltar ou divergir de `public/` a capa ou o SVG de algum modelo, se o canonical
ou o `noindex` das páginas de modelos e aliases estiver incorreto, se faltarem
assets referenciados, CSS/JS, utilitários do design system ou se `@theme` não
estiver processado. Também impede a presença da rota de demonstração no build
comercial. Os dois workflows executam essa checagem **antes** da ação Firebase.
O build no CI define `INCLUDE_DESIGN_SYSTEM=false` explicitamente.

O Firebase Hosting continua servindo `out`, sem SSR e sem rewrite SPA.
Para testar os arquivos diretamente (sem usar `next start`):

```bash
python3 -m http.server 3100 --bind 127.0.0.1 --directory out
```

Abrir `http://localhost:3100/` e as rotas institucionais com barra final.
O `404.html` é usado pelo Firebase para rotas desconhecidas.


## Resultado da validação da Etapa 9.5

- Lint e TypeScript aprovados no projeto e na cópia limpa.
- Sete testes de dados/componentes e quatro testes dos arquivos exportados
  aprovados nos dois ambientes. Não existia uma suíte de testes no repositório;
  as duas suítes foram adicionadas sem modificar dependências ou scripts npm.
- Build Webpack e `check:export` aprovados nos dois ambientes. A cópia temporária
  começou sem `.next/`, `out/` ou `next-env.d.ts`; reutilizou `node_modules` por
  symlink devido às restrições do ambiente, sem novo `npm ci`.
- Algumas tentativas do build encontraram novamente a falha ambiental ao ler
  `TypeScript --showConfig`; a repetição passou sem alterar configurações.
- HTMLs de Home, catálogo, contato, Essencial, Moderno e dos aliases gerados.
  Assets locais e links internos de todos os HTMLs exportados foram verificados;
  CSS e JavaScript estão presentes. A rota de demonstração do Design System está
  excluída. A exportação não depende de servidor Node.js em produção.
- Auditoria de referências antigas: IDs internos históricos, aliases e URLs de
  demonstração são as únicas referências antigas no código comercial. O README
  registra caminhos de origem e recursos removidos como histórico justificado.
  O texto público dos HTMLs não contém as antigas marcas ou categorias exclusivas.
  IDs históricos podem existir nos payloads técnicos; não são rótulos ao visitante.
- Comparação SHA-256 de 46 arquivos do Modelo 01 e 61 arquivos do Modelo 02,
  além do Git status de ambos, confirmou preservação dos projetos de origem.
  As quatro imagens copiadas têm bytes idênticos às respectivas fontes.
- Git diff confirmou preservação de Home, seções institucionais, header/footer,
  CSS institucional, Next.js, PostCSS, dependências, lockfile, Firebase e workflows.
- Chrome headless foi bloqueado em `setsockopt`; servidor Python e acesso HTTP
  local também foram bloqueados ao criar sockets. Não houve validação funcional
  ou visual no navegador, nem captura de tela da aplicação nesta etapa.

Classificação: **REPROVADO PARA PUBLICAÇÃO** enquanto a conferência obrigatória
em navegador descrita acima estiver pendente: cinco larguras, overflow, foco,
seletores, imagens, aliases, links externos e console/hidratação. A implementação
e as validações automatizadas estão concluídas. Nenhum deploy, commit ou push foi
realizado; a publicação continua pelo CI/CD existente após a revisão manual.

Arquivos criados: as quatro imagens em `public/images/templates/essencial/` e
`public/images/templates/moderno/`, além de `tests/catalog.test.mjs` e
`tests/export.test.mjs`. Arquivos modificados: este README,
`src/types/template.ts`, `src/data/templates.ts`, `src/lib/templates.ts`,
`src/app/modelos/page.tsx`, `src/app/modelos/[slug]/page.tsx`,
`src/app/contato/page.tsx`, `src/components/contact/ContactForm.tsx` e os componentes
`TemplateCard.tsx`, `TemplateDetails.tsx` e `TemplateGallery.tsx` em
`src/components/templates/`. Os três recursos removidos estão discriminados
na seção de imagens acima. As páginas antigas são geradas pela mesma rota
reutilizável, sem criar arquivos de página específicos ou registros duplicados.


## Simplificação da navegação — Etapa 9.5.1

`TemplateCard` apresenta somente **Ver demonstração**, com estilo `primary`,
largura total, altura mínima de 48 px, hover, foco visível e ícone decorativo de
link externo. O destino vem de `demoUrl`, abre em nova aba e usa
`rel="noopener noreferrer"`. Não há condições específicas por modelo. O texto
acessível identifica o modelo e a abertura de nova aba. Sem `demoUrl`, o card
não inventa outro destino. A coluna flexível mantém o alinhamento das ações.

O botão removido, **Conhecer modelo**, apontava para `/modelos/<slug>` no código
inspecionado, com os novos slugs. Não foi encontrado link incorreto para os aliases
no card, título ou imagem. A mudança elimina essa etapa intermediária; não foi
possível reproduzir o relato no site publicado com o navegador deste ambiente.
As páginas individuais e de compatibilidade continuam geradas e testadas,
incluindo SEO, canonical, contato e demonstração. A navegação institucional de
contato e os seletores independentes permanecem como antes, com envio desabilitado.

Os testes de cards e HTML exportado verificam CTA único, ausência do link removido,
destinos centralizados, nova aba, segurança, estilo principal e navegação para
contato. A revisão manual ainda deve conferir 320, 375, 768, 1024 e 1440 px,
alinhamento, espaços, contraste, foco/teclado, overflow e abertura das demos.

Validação da Etapa 9.5.1: lint, TypeScript, oito testes de dados/componentes,
quatro testes de exportação, build Webpack e `check:export` aprovados. As quatro
rotas individuais/históricas e seus metadados permanecem exportados. A comparação
com o estado inicial desta etapa confirmou mudanças somente no card, nas duas
suítes e neste README, além dos artefatos gerados de build/cache. A criação de
socket local continua bloqueada (`Operation not permitted`); a conferência visual
e funcional em navegador permanece pendente. Nenhum commit, push ou deploy foi
realizado. As alterações locais preexistentes da Etapa 9.5 foram preservadas.


## Integração do Modelo 03 — Impacto — Etapa 10.7

Cadastro `impacto` (ID e slug), categoria `dark` com rótulo “Dark Premium”,
demonstração em https://landing-impacto-demo.web.app, capa e SVG abstrato em
`public/images/templates/impacto/`, copiados sem alteração do projeto de origem.
Não há alias: `bemviver` e `flowdesk` continuam como as únicas páginas de
compatibilidade. Rotas, metadados, catálogo e contato usam a mesma estrutura
genérica dos modelos anteriores, sem componentes ou condições específicas.

Validação local: lint, `next typegen`, TypeScript, dez testes de dados/componentes,
build Webpack (13 páginas), cinco testes de exportação e `check:export` aprovados.
Os arquivos de `out/` também foram servidos por HTTP local (rotas 200, slug
desconhecido 404). Os testes do formulário simulam hooks; não comprovam
hidratação. A interatividade do contato foi conferida manualmente em navegador
pelo desenvolvedor.


## Modelos 04 — Pessoal e 05 — Institucional — Etapa 11

Dois novos modelos voltados ao público: `pessoal` (página de um profissional) e
`institucional` (página de uma empresa), cada um com categoria própria
(“Página pessoal” e “Institucional para empresas”).

Assim como os modelos 01 a 03, cada demonstração é um projeto separado, em
repositório privado próprio e site Firebase próprio no projeto `landing-catalog`:
[landing-pessoal-demo](https://github.com/FranciscoSMWork/landing-pessoal-demo)
(https://landing-pessoal-demo.web.app) e
[landing-institucional-demo](https://github.com/FranciscoSMWork/landing-institucional-demo)
(https://landing-institucional-demo.web.app). Pessoas, empresa, números, contatos e
depoimentos são fictícios e sinalizados como tal na própria demonstração.

Capas (`cover.webp`, 1200×630) e SVGs abstratos ficam em
`public/images/templates/<slug>/`. As capas são composições demonstrativas, não
capturas de tela.

Validação: lint, TypeScript, 11 testes de dados/componentes, build Webpack,
`check:export` e 6 testes de exportação aprovados.


## Tema azul-marinho e imagem da tela inicial — Etapa 12

O tema azul e violeta deu lugar a `#121D34`, `#FFFFFF` e `#64748B`, aplicados pelos
tokens de `src/app/globals.css` em todas as páginas. As capas dos modelos mantêm as
cores próprias de cada demonstração.

A tela inicial usa uma ilustração 3D própria em `public/images/home/`:
`hero-desk.webp` (3840×1230, fundo a partir de 1024 px) e `hero-desk-mobile.webp`
(1280×800, recorte exibido abaixo do texto em telas menores). A página que aparece
no notebook e no celular é fictícia.


## Sistema contábil, carrossel e navegação

- **Página do sistema:** `/servicos/escritorio-contabil/` descreve o sistema para escritórios
  de contabilidade e abre a demonstração em nova aba. Os endereços ficam em
  `src/data/links.ts`. A demonstração é um site Firebase separado, publicado a partir da
  pasta `demonstracao` do repositório privado `escritorio-contabil`.
- **Serviços:** `FeaturedSolutions` traz dois itens, o sistema e os modelos de landing page.
  É o caminho para `/modelos`, que saiu do menu e do rodapé e continua no mesmo endereço.
- **Home:** `HeroCarousel` recebe `HeroSection` e `AccountingHeroSlide` como slides. Usa
  rolagem nativa com `scroll-snap`, sem biblioteca. A troca automática (7 s) para com o
  mouse, o toque ou o foco sobre os slides, tem botão de pausa e começa desligada para quem
  prefere menos movimento.
- **Contato:** `?servico=contabilidade` seleciona "Sistema para escritório de contabilidade".

As imagens em `public/images/sistemas/` (1600×1000 e 585×1200) são capturas reais da
demonstração, com dados fictícios. Se as telas mudarem, gerar novas.
