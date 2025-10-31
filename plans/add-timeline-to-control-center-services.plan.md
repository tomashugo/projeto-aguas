# Adicionar Timeline Horizontal na Coluna Serviços do Centro de Controle

## Resumo
Implementação de uma linha do tempo (timeline) horizontal na coluna "Serviços" do Centro de Controle, mostrando uma régua horária de 08:30h a 17:30h com marcadores distribuídos uniformemente baseado na sequência das ordens.

## Funcionalidades Implementadas

### 1. Timeline Horizontal
- Régua horária visual mostrando período de trabalho: 08:30h - 17:30h (9 horas)
- Marcações de hora principais: 08:30, 10:00, 12:00, 14:00, 16:00, 17:30
- Distribuição uniforme: primeira ordem às 08:30h, última às 17:30h
- Ordens intermediárias distribuídas linearmente baseado na sequência

### 2. Marcadores de Serviços
- Marcadores circulares coloridos baseados no status:
  - Verde: Finalizado
  - Laranja: Não Inspecionado
  - Cinza: Aberta
- Posicionamento preciso baseado na sequência das ordens
- Labels de número da ordem aparecem no hover

### 3. Alinhamento Visual
- Timeline alinhada verticalmente com o texto das outras colunas
- Altura de linha aumentada (h-20 / 80px) para acomodar labels de hora
- Padding vertical aumentado (py-3) no container da timeline
- Labels de hora posicionados acima da linha da timeline com espaçamento adequado
- Responsivo com scroll horizontal quando necessário

### 4. Linha do Horário Atual
- Linha vertical vermelha indica a posição temporal atual na timeline
- Visibilidade condicional: só aparece quando horário está entre 08:30h e 17:30h
- Label mostra a hora atual (formato HH:mm) acima da linha
- Posicionamento correto: linha aparece apenas nas células do tbody, não no header
- Z-index ajustado para garantir que header fique acima da linha

### 5. Interatividade
- Clique nos marcadores abre modal de detalhes da ordem
- Tooltip mostra número da ordem e horário calculado
- Efeitos de hover nos marcadores

## Métodos Adicionados
- `getTimelinePosition()`: Calcula posição percentual na timeline baseado na sequência
- `formatTimelineHour()`: Converte posição percentual para formato HH:mm
- `getTimelineMarkers()`: Gera array de marcadores com posição e hora
- `getTimelineHourMarkers()`: Retorna marcações da régua horária
- `getTimelineMarkerColorClass()`: Retorna classes de cor baseadas no status
- `getCurrentTimePosition()`: Calcula posição percentual do horário atual na timeline
- `getCurrentTimeLabel()`: Retorna a hora atual formatada (HH:mm)
- `shouldShowCurrentTimeMarker()`: Verifica se deve exibir a linha do horário atual

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts`
- `src/app/pages/control-center/control-center.component.html`

## Versão
1.12.3 - 1.12.5 (feature - nova funcionalidade de timeline com linha do horário atual)

