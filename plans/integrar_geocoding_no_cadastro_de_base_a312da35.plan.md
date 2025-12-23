---
name: Integrar geocoding no cadastro de base
overview: Implementar integração com o endpoint `/api/geocode-address` para preencher automaticamente latitude e longitude ao cadastrar uma nova base. Os campos de coordenadas devem estar desabilitados e o botão de salvar só será habilitado após o geocoding ser concluído com sucesso.
todos:
  - id: add-geocode-method
    content: Adicionar método geocodeAddress() no BaseService para chamar o endpoint /api/geocode-address
    status: completed
  - id: update-component-logic
    content: "Modificar BaseFormModalComponent: adicionar propriedades de controle (isLoadingGeocode, geocodeError, canSave), método geocodeAddress(), e lógica para chamar geocoding automaticamente"
    status: completed
    dependencies:
      - add-geocode-method
  - id: update-template
    content: "Atualizar template HTML: desabilitar campos latitude/longitude no modo criação, atualizar botão salvar com canSave, adicionar feedback visual (loading, erros, sucesso)"
    status: completed
    dependencies:
      - update-component-logic
---

# Integrar Geocoding no Cadastro de Base

## Objetivo

Ao cadastrar uma nova base dentro de contrato, usar o endpoint `/api/geocode-address` para preencher automaticamente latitude e longitude. Os campos de coordenadas devem estar desabilitados e o botão de salvar só será habilitado quando as coordenadas forem carregadas com sucesso.

## Arquivos a Modificar

### 1. `src/app/services/base/base.service.ts`

Adicionar método `geocodeAddress()` que chama o endpoint `/api/geocode-address`:

- Recebe os campos de endereço (logradouro, numero, complemento, bairro, cidade, estado, cep)

- Mapeia os campos do modelo para o formato esperado pelo endpoint

- Retorna Observable com `{ latitude, longitude }`

### 2. `src/app/ui/base-form-modal/base-form-modal.component.ts`

Modificações necessárias:

- Adicionar propriedades:

- `isLoadingGeocode: boolean` - indica se está carregando coordenadas

- `geocodeError: string | null` - mensagem de erro do geocoding

- `canSave: boolean` - controla habilitação do botão salvar

- Injetar `BaseService` no construtor
- Adicionar método `geocodeAddress()` que:
- Valida se todos os campos obrigatórios estão preenchidos (street, number, neighborhood, city, state, zipCode)

- Chama `baseService.geocodeAddress()` com os dados do endereço

- Atualiza `model.latitude` e `model.longitude` com os valores retornados

- Trata erros e atualiza `geocodeError`
- Atualiza `canSave` baseado no sucesso do geocoding
- Modificar `ngOnInit()` para:

- Chamar `geocodeAddress()` automaticamente quando não estiver em modo de edição e campos obrigatórios estiverem preenchidos

- Ou adicionar watchers/eventos nos campos de endereço para chamar geocoding quando preenchidos

- Modificar `validateForm()` para validar que latitude e longitude estão presentes quando não estiver em modo de edição
- Modificar `onSubmit()` para verificar `canSave` antes de emitir o evento

- Modificar `resetForm()` para resetar também as novas propriedades

### 3. `src/app/ui/base-form-modal/base-form-modal.component.html`

Modificações necessárias:

- Desabilitar campos de latitude e longitude:

- Adicionar `[disabled]="!isEditMode"` nos inputs de latitude e longitude

- Adicionar classe de estilo para campos desabilitados
- Modificar botão de salvar:

- Alterar `[disabled]` para usar `canSave` ao invés de apenas verificar nome

- Adicionar indicador de loading quando `isLoadingGeocode` for true

- Adicionar feedback visual:
- Mostrar mensagem de erro do geocoding (`geocodeError`) se houver
- Mostrar indicador de loading durante o geocoding

- Mostrar mensagem de sucesso quando coordenadas forem carregadas

## Fluxo de Funcionamento

1. **Modo de Criação (nova base)**:

- Campos de latitude/longitude estão desabilitados

- Botão "Salvar" está desabilitado inicialmente

- Quando campos obrigatórios de endereço são preenchidos, chama geocoding automaticamente

- Durante geocoding: mostra loading, botão continua desabilitado

- Após sucesso: preenche latitude/longitude, habilita botão salvar

- Após erro: mostra mensagem de erro, botão continua desabilitado

2. **Modo de Edição**:

- Campos de latitude/longitude permanecem habilitados (comportamento atual)

- Botão "Salvar" funciona normalmente (validação existente)

## Detalhes de Implementação

### Mapeamento de Campos

- `street` → `logradouro`

- `number` → `numero`

- `complement` → `complemento` (opcional, pode ser null)

- `neighborhood` → `bairro`
- `city` → `cidade`

- `state` → `estado`
- `zipCode` → `cep`

### Validação de Campos Obrigatórios

Antes de chamar geocoding, validar que estão preenchidos:

- `street` (logradouro)

- `number` (numero)

- `neighborhood` (bairro)
- `city` (cidade)
- `state` (estado)

- `zipCode` (cep)

### Tratamento de Erros

- 400 Bad Request: mostrar mensagem de validação

- 403 Forbidden: mostrar mensagem de acesso negado

- 404 Not Found: mostrar "Endereço não encontrado"

- 500 Internal Server Error: mostrar mensagem genérica de erro

### Estado do Botão Salvar

- `canSave = false` quando:

- Está carregando geocoding (`isLoadingGeocode === true`)

- Não está em modo de edição E (latitude ou longitude estão vazias)
- Nome está vazio

- `canSave = true` quando:
- Está em modo de edição E nome está preenchido