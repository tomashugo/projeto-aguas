# Adicionar Mensagem de Estado Vazio no Centro de Controle

## Resumo
Melhoria na página "Centro de Controle" para exibir uma mensagem informativa quando não houver cestas de serviço para o dia atual, em vez de mostrar uma tabela vazia.

## Funcionalidades Implementadas

### 1. Estado Vazio (Empty State)
- Exibição condicional: quando `dispatchedTodayBaskets.length === 0`
- Substitui a tabela vazia por uma mensagem informativa
- Inclui ícone visual (SVG de caixa/inbox)
- Título: "Nenhuma cesta de serviço encontrada"
- Descrição dinâmica: "Não há cestas de serviço para o dia [data]"

### 2. Tabela Condicional
- Tabela só é renderizada quando há cestas (`dispatchedTodayBaskets.length > 0`)
- Mantém toda funcionalidade existente quando há dados

### 3. Design e UX
- Layout centralizado e limpo
- Suporte completo a dark mode
- Estilo consistente com o restante da aplicação
- Ícone e texto com cores apropriadas para cada tema

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.html`

## Versão
1.12.2 (enhancement - melhoria na experiência do usuário)

