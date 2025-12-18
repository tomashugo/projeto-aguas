---
name: Download Planilha Sumarização Materiais
overview: Implementar funcionalidade de download de planilha Excel contendo a sumarização de materiais utilizados, incluindo o período do filtro aplicado.
todos:
  - id: install-xlsx
    content: Instalar biblioteca xlsx e tipos TypeScript (@types/xlsx)
    status: completed
  - id: add-download-method
    content: Implementar método downloadSummaryExcel() no componente TypeScript para gerar e baixar planilha Excel
    status: completed
    dependencies:
      - install-xlsx
  - id: add-download-button
    content: Adicionar botão de download no template HTML da seção de sumarização
    status: completed
    dependencies:
      - add-download-method
---

# Implementação de Download de Planilha Excel - Sumarização de Materiais

## Objetivo

Adicionar funcionalidade para download de planilha Excel contendo a sumarização de materiais utilizados, incluindo o período utilizado no filtro.

## Estrutura da Planilha

A planilha Excel exportada deve conter:

1. **Cabeçalho com informações do período**: Data inicial e data final do filtro
2. **Tabela de sumarização**: Material e Quantidade Total

## Implementação

### 1. Instalação de Dependência

- Adicionar biblioteca `xlsx` ao projeto para geração de arquivos Excel
- Comando: `npm install xlsx`
- Adicionar tipos TypeScript: `npm install --save-dev @types/xlsx`

### 2. Modificações no Componente TypeScript

**Arquivo**: `src/app/pages/material-usage/material-usage.component.ts`

- Importar biblioteca `xlsx` e tipos necessários
- Criar método `downloadSummaryExcel()` que:
- Gera planilha Excel com estrutura:
    - Linha 1: Título "Sumarização de Materiais Utilizados"
    - Linha 2: Período formatado (ex: "Período: 01/11/2025 a 18/12/2025")
    - Linha 3: Vazia (espaçamento)
    - Linha 4: Cabeçalhos da tabela ("Material", "Quantidade Total")
    - Linhas seguintes: Dados da sumarização (`materialSummary`)
- Formata células apropriadamente (título em negrito, etc.)
- Gera arquivo com nome descritivo incluindo período (ex: `sumarizacao-materiais-01-11-2025-a-18-12-2025.xlsx`)
- Dispara download do arquivo

### 3. Modificações no Template HTML

**Arquivo**: `src/app/pages/material-usage/material-usage.component.html`

- Adicionar botão de download na seção de sumarização (ao lado do título)
- Botão deve seguir padrão visual do projeto:
- Estilo: `inline-flex items-center gap-x-1.5 rounded-md bg-indigo-600 px-2.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500`
- Incluir ícone de download (usar componente `svg-download` ou ícone do Lucide Angular)
- Texto: "Baixar Planilha" ou similar
- Posicionamento: ao lado direito do título "Sumarização de Materiais Utilizados"

### 4. Estrutura da Planilha Excel

```javascript
Linha 1: [Título] "Sumarização de Materiais Utilizados"
Linha 2: [Período] "Período: DD/MM/YYYY a DD/MM/YYYY"
Linha 3: [Vazia]
Linha 4: [Cabeçalho] Material | Quantidade Total
Linha 5+: [Dados] Nome do Material | Quantidade
```



## Arquivos a Modificar

1. `package.json` - Adicionar dependência `xlsx` e `@types/xlsx`
2. `src/app/pages/material-usage/material-usage.component.ts` - Adicionar método de exportação
3. `src/app/pages/material-usage/material-usage.component.html` - Adicionar botão de download

## Observações

- A formatação de datas deve seguir o padrão brasileiro (DD/MM/YYYY)
- O nome do arquivo deve ser descritivo e incluir o período
- Validar se há dados antes de permitir download (desabilitar botão se `materialSummary.length === 0`)

