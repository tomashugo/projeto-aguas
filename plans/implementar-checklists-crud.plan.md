---
name: Checklist CRUD Implementation
overview: Implementar as telas de gerenciamento de Templates de Checklist (CRUD completo) e visualização de Respostas de Checklists, seguindo os padrões existentes do projeto Angular com Tailwind CSS.
todos:
  - id: interfaces
    content: Criar interfaces ChecklistTemplate e ChecklistResponse em src/app/interfaces/
    status: completed
  - id: service
    content: Criar ChecklistService com metodos CRUD para templates e responses
    status: completed
  - id: templates-list
    content: Criar pagina checklist-templates (listagem com tabela e delete)
    status: completed
  - id: templates-create
    content: Criar pagina create-checklist-template com campos dinamicos
    status: completed
  - id: templates-edit
    content: Criar pagina edit-checklist-template
    status: completed
    dependencies:
      - templates-create
  - id: responses-list
    content: Criar pagina checklist-responses com filtros
    status: completed
  - id: responses-view
    content: Criar pagina view-checklist-response (detalhes formatados)
    status: completed
  - id: adm-tabs
    content: Adicionar tab Checklists no adm-tabs.component.ts
    status: completed
  - id: routes
    content: Adicionar rotas e icone no app.module.ts
    status: completed
---

# Implementacao de Checklists no Painel Administrativo

## Arquitetura

```mermaid
graph TB
    subgraph Pages [Paginas]
        CT[checklist-templates]
        CCT[create-checklist-template]
        ECT[edit-checklist-template]
        CR[checklist-responses]
        VCR[view-checklist-response]
    end
    
    subgraph Service [Servico]
        CS[ChecklistService]
    end
    
    subgraph UI [Componentes UI]
        AT[AdmTabs]
        TM[ToastMessage]
        MD[ModalDelete]
    end
    
    CT --> CS
    CCT --> CS
    ECT --> CS
    CR --> CS
    VCR --> CS
    
    CT --> AT
    CR --> AT
    CCT --> TM
    ECT --> TM
    CT --> MD
```

## Arquivos a Criar

### 1. Interfaces (TypeScript Models)

Criar [`src/app/interfaces/checklist-template-model.ts`](src/app/interfaces/checklist-template-model.ts):
- `ChecklistTemplate` com campos: id, name, triggerMoment, isRequired, contractId, fields[]
- `ChecklistTemplateField` com: id, label, fieldType, options[], order

Criar [`src/app/interfaces/checklist-response-model.ts`](src/app/interfaces/checklist-response-model.ts):
- `ChecklistResponse` com: template, account, order, serviceBasket, fieldResponses[]
- `ChecklistFieldResponse` com: value, checklistTemplateField

### 2. Service

Criar [`src/app/services/checklist/checklist.service.ts`](src/app/services/checklist/checklist.service.ts):
- `createTemplate()`, `listTemplates()`, `loadTemplate()`, `editTemplate()`, `deleteTemplate()`
- `listResponses()` com filtros (date range, templateId, accountId)
- `loadResponse()`

### 3. Paginas de Templates

**Lista** - [`src/app/pages/checklist-templates/`](src/app/pages/checklist-templates/):
- Tabela com: Nome, Momento de Ativacao, Obrigatorio (badge), Acoes (Editar/Deletar)
- Botao "Criar novo" para navegacao
- Empty state quando sem dados
- Modal de confirmacao para delete

**Criar** - [`src/app/pages/create-checklist-template/`](src/app/pages/create-checklist-template/):
- Formulario com campos: Nome, Momento de Ativacao (select), Obrigatorio (toggle)
- Secao dinamica de campos usando FormArray:
  - Botao "Adicionar Campo"
  - Cada campo: Label, Tipo (select), Opcoes (condicional para LIST)
  - Botao remover por campo
- Validacoes: nome obrigatorio, min 1 campo, LIST precisa de opcoes

**Editar** - [`src/app/pages/edit-checklist-template/`](src/app/pages/edit-checklist-template/):
- Mesmo layout do criar, carregando dados existentes
- Rota: `/checklist-templates/edit/:id`

### 4. Paginas de Respostas

**Lista** - [`src/app/pages/checklist-responses/`](src/app/pages/checklist-responses/):
- Filtros: Template (select), Data (date range), Operador
- Tabela com: Nome Checklist, Operador, Data, Vinculo (Turno/Servico), Acao (Visualizar)
- Empty state

**Visualizar** - [`src/app/pages/view-checklist-response/`](src/app/pages/view-checklist-response/):
- Pagina de detalhes (rota: `/checklist-responses/view/:id`)
- Card com informacoes do checklist e operador
- Lista de perguntas/respostas formatadas:
  - BOOLEAN: icone verde (check) ou vermelho (x) + "Sim"/"Nao"
  - LIST: texto da opcao selecionada
  - TEXT: texto digitado

### 5. Atualizacoes em Arquivos Existentes

**[`src/app/ui/adm-tabs/adm-tabs.component.ts`](src/app/ui/adm-tabs/adm-tabs.component.ts)**:
- Adicionar tab "Checklists" no array `allOptions` (icon: `clipboard-list`, requiresRoot: false)

**[`src/app/app.module.ts`](src/app/app.module.ts)**:
- Adicionar icone `ClipboardList` no LucideAngularModule
- Adicionar rotas:
  - `/checklist-templates`, `/checklist-templates/create`, `/checklist-templates/edit/:id`
  - `/checklist-responses`, `/checklist-responses/view/:id`

## Padroes a Seguir

- Componentes standalone com lazy loading (igual [`skills.component.ts`](src/app/pages/skills/skills.component.ts))
- Formularios com ngModel e template-driven forms (igual [`create-skill.component.ts`](src/app/pages/create-skill/create-skill.component.ts))
- Campos dinamicos usando FormArray + ReactiveFormsModule (igual [`base.component.ts`](src/app/pages/base/base.component.ts))
- Tailwind CSS com classes dark mode existentes
- Toast messages para feedback de sucesso/erro
- Modal de delete com confirmacao digitando nome do item

## Labels de Traducao

| Valor | Label PT-BR |
|-------|-------------|
| SHIFT_START | Inicio do Turno |
| BEFORE_SERVICE | Antes de Iniciar Servico |
| AFTER_SERVICE | Antes de Finalizar Servico |
| BOOLEAN | Sim/Nao |
| LIST | Lista de Opcoes |
| TEXT | Texto Livre |

