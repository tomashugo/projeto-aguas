# Adicionar Barra de Progresso com Efeito Hachurado ao Centro de Controle

## Problema
Faltava uma visualização clara do progresso de execução das notas de serviço do dia no Centro de Controle.

## Solução Implementada

### 1. Barra de Progresso de Notas Executadas
- Barra horizontal posicionada entre o header e o mapa
- Altura fixa de `h-12` (48px) ocupando toda a largura
- Mostra percentual de notas com status "Finalizado"

### 2. Estrutura Visual da Barra
A barra é dividida em três segmentos visuais:
- **Verde**: Notas executadas (status "Finalizado") - parte preenchida
- **Cinza Hachurado**: Meta esperada até 75% (entre executadas e 75%) - mostra a meta de execução
- **Cinza Lisa**: Restante após 75% - área não planejada

### 3. Efeito Hachurado
- Efeito de hachura diagonal aparece apenas quando o percentual executado é menor que 75%
- Usa `repeating-linear-gradient` a 45 graus para criar padrão de linhas diagonais
- Desaparece automaticamente quando a meta de 75% é atingida
- Percentual esperado (75%) está parametrizado em constante para facilitar mudanças futuras

### 4. Métodos Implementados
- `getCompletedOrdersPercentage()`: Calcula e retorna o percentual de notas finalizadas
- `getHatchedPercentage()`: Calcula quanto de hachurado mostrar (do executado até 75%)
- `getRemainingPercentage()`: Calcula quanto de cinza liso mostrar (após 75%)

### 5. Estilização
- Cores consistentes com o design system (verde para sucesso, cinza para pendente)
- Suporte completo a dark mode
- Transições suaves para mudanças de percentual
- Texto do percentual centralizado sobre a barra

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts`
- `src/app/pages/control-center/control-center.component.html`

## Configurações Futuras
O percentual esperado está definido na constante `EXPECTED_PERCENTAGE = 75` e pode ser facilmente parametrizado no futuro para vir de configuração ou API.

## Benefícios
- Visualização clara e imediata do progresso de execução
- Indicação visual da meta esperada (75%) através do efeito hachurado
- Melhora a experiência do usuário ao monitorar o progresso do dia

