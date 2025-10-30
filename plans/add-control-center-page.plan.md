# Adicionar Página Centro de Controle

## Resumo
Implementação da página "Centro de Controle" para visualização em tempo real dos serviços do dia, com mapa interativo e tabela de equipes despachadas.

## Funcionalidades Implementadas

### 1. Nova Rota e Navegação
- Rota `/control-center` adicionada ao RouterModule
- Link no menu lateral abaixo de "Início" com ícone "activity"
- Navegação funcional com highlight de rota ativa

### 2. Componente ControlCenterComponent
- Componente standalone com Google Maps
- Carregamento assíncrono do Google Maps API via GoogleMapsLoaderService
- Integração com BravesService e TeamService para busca de dados

### 3. Layout e Design
- Header com título "Centro de Controle" e data do dia
- Legenda de status de serviços (Finalizado, Não Inspecionado, Aberta)
- Mapa ocupando 50% da altura da página
- Tabela abaixo do mapa com informações detalhadas

### 4. Tabela de Serviços
- Colunas: Operador, Equipe, Placa, Serviços
- Badges horizontais por ordem de serviço ocupando toda largura
- Exibe número da ordem (`order.number`) dentro de cada badge
- Ordenação de ordens por sequência (`seq`)
- Cores por status:
  - Verde: Finalizado
  - Laranja: Não Inspecionado  
  - Cinza: Aberta

### 5. Filtragem e Dados
- Filtra apenas cestas com `plannedDate` igual ao dia atual
- Filtra apenas cestas despachadas (com `accountId` ou `account.id`)
- Busca nome do operador via `account.name`
- Busca nome da equipe e placa via `TeamService` com fallback

### 6. Estilização
- Gradientes laranja/indigo no header e cabeçalho da tabela
- Cores laranja/vermelho em elementos de destaque
- Design responsivo com cards, sombras e bordas arredondadas
- Suporte a dark mode

## Arquivos Criados/Modificados
- `src/app/pages/control-center/control-center.component.ts`
- `src/app/pages/control-center/control-center.component.html`
- `src/app/app.module.ts` (rota adicionada)
- `src/app/ui/left-menu/left-menu.component.html` (link adicionado)

## Dependências
- GoogleMapsModule (já presente no projeto)
- ServiceBasketService (já existente)
-芭蕾Service (já existente)
- GoogleMapsLoaderService (já existente)

## Versão
1.12.0 (feature - nova página completa)

