# Fix Modal Z-index Above Fullscreen Map

## Problema
Quando o mapa estava maximizado (em fullscreen) e o usuário clicava em uma nota de serviço para ver o modal com os detalhes, o modal aparecia por trás do mapa, tornando-o invisível.

## Solução Implementada

### 1. Movimento do Modal para o Body
- O modal é movido dinamicamente para o `body` do documento quando aberto
- Isso garante que ele esteja no nível mais alto da hierarquia do DOM

### 2. Controle de Fullscreen
- Quando o modal é aberto e há um elemento em fullscreen, o fullscreen é encerrado temporariamente
- Quando o modal é fechado, o fullscreen é restaurado automaticamente
- Isso resolve o problema de stacking context criado pelo fullscreen

### 3. Estilos Aplicados
- Z-index máximo (`2147483647`)
- Posicionamento fixo cobrindo toda a tela
- Estilos de visibilidade e opacidade garantidos
- Transform e will-change para criar novo stacking context quando necessário

### 4. Detecção e Movimento Automático
- Uso de `@ViewChild` com template reference para acesso direto ao elemento
- Fallback para `querySelector` caso o ViewChild não esteja disponível
- `AfterViewChecked` para garantir que o modal seja movido após renderização
- Múltiplas tentativas em diferentes momentos (0ms, 50ms, 150ms)

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts`
- `src/app/pages/control-center/control-center.component.html`

## Benefícios
- Modal aparece corretamente acima do mapa mesmo quando maximizado
- Experiência do usuário melhorada
- Pins do mapa continuam visíveis quando o mapa está maximizado
- Fullscreen é restaurado automaticamente após fechar o modal
