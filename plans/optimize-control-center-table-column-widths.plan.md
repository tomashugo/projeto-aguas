# Otimizar Larguras das Colunas da Tabela do Centro de Controle

## Data
31/10/2025

## Descrição
Ajuste das larguras das colunas da tabela de serviço no Centro de Controle para melhor aproveitamento do espaço horizontal disponível, eliminando espaços vazios desnecessários, especialmente ao lado do botão "Plotar no Mapa".

## Mudanças Implementadas

### Arquivos Modificados
- `src/app/pages/control-center/control-center.component.html`

### Alterações
1. **Definição de larguras proporcionais para as colunas**:
   - **Operador**: 15% da largura total
   - **Equipe**: 12% da largura total
   - **Placa**: 12% da largura total
   - **Serviços**: 55% da largura total (maior parte para acomodar a timeline)
   - **Ações**: 6% da largura total (suficiente para o botão)

2. **Aplicação consistente**:
   - Larguras aplicadas tanto nos elementos `<th>` (cabeçalho) quanto nos elementos `<td>` (células)

## Resultado
- Melhor aproveitamento do espaço horizontal da tabela
- Eliminação de espaços vazios desnecessários ao lado do botão "Plotar no Mapa"
- Distribuição mais equilibrada do espaço, com prioridade para a coluna "Serviços" que contém a timeline

