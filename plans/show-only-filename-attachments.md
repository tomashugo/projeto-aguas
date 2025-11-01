# Mostrar apenas nome do arquivo nos anexos

## Resumo
Modificar a exibição de anexos no modal "Detalhes da Nota de Serviço" para mostrar apenas o nome do arquivo ao invés do caminho completo.

## Problema
Os anexos eram exibidos com o caminho completo, tornando a interface visualmente poluída:
- **Antes:** `attachments/8862c448-f21a-4d83-b792-4564347b3018/photo_1762012188130-1762012208011-810799109.jpg`
- **Depois:** `photo_1762012188130-1762012208011-810799109.jpg`

## Solução Implementada

### 1. Método Helper
**Arquivo:** `src/app/pages/control-center/control-center.component.ts`

Adicionado método `getAttachmentFilename()` que:
- Recebe o caminho completo do arquivo
- Divide o caminho por `/`
- Retorna apenas o último segmento (nome do arquivo)
- Trata casos de caminho vazio

```typescript
getAttachmentFilename(attachmentPath: string): string {
  if (!attachmentPath) return '';
  const parts = attachmentPath.split('/');
  return parts[parts.length - 1];
}
```

### 2. Atualização do Template
**Arquivo:** `src/app/pages/control-center/control-center.component.html`

Alterado de:
```html
<span class="break-all">{{ attachment }}</span>
```

Para:
```html
<span class="break-all">{{ getAttachmentFilename(attachment) }}</span>
```

## Resultado
A interface agora exibe apenas o nome do arquivo, tornando a lista de anexos mais limpa e legível. O caminho completo continua sendo usado internamente para as requisições HTTP ao backend.

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts`
- `src/app/pages/control-center/control-center.component.html`

