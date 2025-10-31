# Adicionar Atualização Automática ao Centro de Controle

## Data
31/10/2025

## Descrição
Implementação de atualização automática das informações do Centro de Controle a cada 5 minutos, garantindo que os dados sejam mantidos sincronizados sem necessidade de recarregamento manual da página.

## Mudanças Implementadas

### Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts`

### Alterações

#### 1. Implementação de OnDestroy
- Adicionado import de `OnDestroy` do `@angular/core`
- Componente agora implementa a interface `OnDestroy`
- Criado método `ngOnDestroy()` para limpeza de recursos

#### 2. Configuração de Atualização Automática
- Adicionada propriedade privada `refreshInterval` para armazenar a referência do intervalo
- Configurado `setInterval` no `ngOnInit()` após o carregamento inicial
- Intervalo configurado para 5 minutos (300000 milissegundos)
- O método `load()` é chamado automaticamente a cada 5 minutos

#### 3. Limpeza de Recursos
- Implementado `ngOnDestroy()` para limpar o intervalo quando o componente for destruído
- Previne memory leaks garantindo que o intervalo seja removido ao sair da página

## Funcionamento

1. Quando o componente é inicializado e o Google Maps é carregado, o método `load()` é chamado pela primeira vez
2. Um intervalo é configurado para chamar `load()` automaticamente a cada 5 minutos
3. O método `load()` atualiza:
   - Lista de equipes
   - Cestas de serviço do dia atual
   - Dados de ordenação e filtragem
4. Quando o usuário navega para fora da página, o `ngOnDestroy()` é chamado e o intervalo é limpo

## Resultado
- Dados do Centro de Controle são atualizados automaticamente a cada 5 minutos
- Usuário não precisa recarregar a página manualmente para ver informações atualizadas
- Prevenção de memory leaks através da limpeza adequada do intervalo
- Melhor experiência do usuário com dados sempre atualizados

