---
name: Atualizar ServiceType com novos campos monetários
overview: Atualizar todas as interfaces, formulários e componentes do frontend que utilizam ServiceType para incluir os novos campos monetários `estimatedReturnSuccess` e `estimatedReturnFailure`.
todos:
  - id: update-interfaces
    content: Atualizar ServiceTypeModel e ServiceTypeData interfaces com os novos campos estimatedReturnSuccess e estimatedReturnFailure
    status: pending
  - id: update-create-component-ts
    content: Adicionar os novos campos ao model e onSubmit no componente de criação (create-service-type.component.ts)
    status: pending
  - id: update-create-component-html
    content: Adicionar inputs HTML para os novos campos monetários no formulário de criação
    status: pending
  - id: update-edit-component-ts
    content: Adicionar os novos campos ao model, ngOnInit (carregamento) e onSubmit no componente de edição (edit-service-type.component.ts)
    status: pending
  - id: update-edit-component-html
    content: Adicionar inputs HTML para os novos campos monetários no formulário de edição
    status: pending
  - id: optional-list-display
    content: "Opcional: Adicionar colunas na tabela de listagem para exibir os novos campos monetários"
    status: pending
---

# Atualizar Modelo ServiceType no Frontend - Novos Campos Monetários

## Objetivo
Adicionar os campos `estimatedReturnSuccess` e `estimatedReturnFailure` (ambos `number | null`) ao modelo ServiceType em todas as interfaces, formulários e componentes do frontend.

## Arquivos a Atualizar

### 1. Interfaces TypeScript

#### [src/app/interfaces/service-type-model.ts](src/app/interfaces/service-type-model.ts)
- Adicionar `estimatedReturnSuccess: number | null;` após `estimatedMaterial`
- Adicionar `estimatedReturnFailure: number | null;` após `estimatedReturnSuccess`

#### [src/app/interfaces/service-type-data.ts](src/app/interfaces/service-type-data.ts)
- Adicionar `estimatedReturnSuccess?: number | null;` (opcional para criação)
- Adicionar `estimatedReturnFailure?: number | null;` (opcional para criação)

### 2. Componente de Criação

#### [src/app/pages/create-service-type/create-service-type.component.ts](src/app/pages/create-service-type/create-service-type.component.ts)
- Adicionar `estimatedReturnSuccess: null as number | null` ao objeto `model` (linha ~52)
- Adicionar `estimatedReturnFailure: null as number | null` ao objeto `model` (linha ~53)
- Incluir os novos campos no objeto `serviceTypeData` no método `onSubmit` (linha ~328)

#### [src/app/pages/create-service-type/create-service-type.component.html](src/app/pages/create-service-type/create-service-type.component.html)
- Adicionar dois novos campos de input numérico após o campo "Custo Estimado" (após linha ~77)
- Campos devem seguir o mesmo padrão do `estimatedCost`:
  - Tipo: `number`
  - Step: `0.01` (para valores decimais)
  - Labels: "Retorno Estimado (Sucesso)" e "Retorno Estimado (Falha)"
  - Opcionais (sem `required`)

### 3. Componente de Edição

#### [src/app/pages/edit-service-type/edit-service-type.component.ts](src/app/pages/edit-service-type/edit-service-type.component.ts)
- Adicionar `estimatedReturnSuccess: null as number | null` ao objeto `model` (linha ~53)
- Adicionar `estimatedReturnFailure: null as number | null` ao objeto `model` (linha ~54)
- Carregar os novos campos no `ngOnInit` ao receber dados do backend (linha ~155)
- Incluir os novos campos no objeto `serviceTypeData` no método `onSubmit` (linha ~330)

#### [src/app/pages/edit-service-type/edit-service-type.component.html](src/app/pages/edit-service-type/edit-service-type.component.html)
- Adicionar dois novos campos de input numérico após o campo "Custo Estimado" (após linha ~77)
- Mesmo padrão do componente de criação

### 4. Componente de Listagem (Opcional)

#### [src/app/pages/service-types/service-types.component.html](src/app/pages/service-types/service-types.component.html)
- Considerar adicionar colunas na tabela para exibir os novos campos monetários
- Se adicionados, usar formatação monetária apropriada (ex: pipe de moeda ou formatação manual)
- Posicionar após a coluna "Custo Estimado"

## Padrões a Seguir

1. **Formatação Monetária**: Os campos devem usar `type="number"` com `step="0.01"` para permitir valores decimais
2. **Campos Opcionais**: Não adicionar `required` aos inputs, pois os campos são nullable
3. **Consistência**: Seguir o mesmo padrão visual e estrutural do campo `estimatedCost` existente
4. **Labels**: 
   - "Retorno Estimado (Sucesso)" para `estimatedReturnSuccess`
   - "Retorno Estimado (Falha)" para `estimatedReturnFailure`

## Observações

- O `ServiceTypeService` não precisa de alterações, pois já usa `ServiceTypeData` que será atualizado
- O `OrderModel` referencia `ServiceTypeModel`, mas não precisa de alterações (apenas a referência)
- Componentes que apenas leem ServiceType (como control-center) não precisam de alterações, pois os novos campos serão opcionais

## Regras do Projeto Aplicadas

- ✅ **Idioma**: Todo o código, comentários e mensagens em português brasileiro
- ✅ **Testes**: Não alterar testes existentes (não há testes para ServiceType neste momento)
- ✅ **Segurança**: Os novos campos seguem o mesmo padrão de isolamento por contrato já existente
- ✅ **Git**: Não fazer commits automáticos - aguardar revisão do usuário
- ✅ **Resumo**: Fornecer resumo completo das alterações ao final da implementação

