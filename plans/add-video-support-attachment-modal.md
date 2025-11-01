# Adicionar suporte a vídeo no modal de anexos

## Resumo
Estender o modal de visualização de anexos para suportar tanto imagens quanto vídeos, melhorando a experiência do usuário ao visualizar diferentes tipos de mídia nas notas de serviço.

## Mudanças Implementadas

### 1. Detecção de Tipo de Arquivo
**Arquivo:** `src/app/pages/control-center/control-center.component.ts`

Adicionados dois métodos helper para detectar o tipo do arquivo:

#### `isVideoFile(attachmentPath: string): boolean`
Detecta se o arquivo é um vídeo baseado na extensão:
- Suporta: `.mp4`, `.webm`, `.ogg`, `.mov`, `.avi`, `.mkv`, `.flv`, `.wmv`
- Verifica extensão em lowercase para maior robustez

#### `isImageFile(attachmentPath: string): boolean`
Detecta se o arquivo é uma imagem baseado na extensão:
- Suporta: `.jpg`, `.jpeg`, `.png`, `.gif`, `.bmp`, `.webp`, `.svg`
- Verifica extensão em lowercase para maior robustez

### 2. Renderização Condicional no Modal
**Arquivo:** `src/app/pages/control-center/control-center.component.html`

Implementada renderização condicional no conteúdo do modal:

```html
@if (isVideoFile(selectedAttachment!)) {
  <video controls>...</video>
} @else if (isImageFile(selectedAttachment!)) {
  <img>...</img>
} @else {
  <p>Tipo não suportado</p>
}
```

**Características do player de vídeo:**
- Tag `<video>` HTML5 nativo com controles
- Mesma URL blob usada para imagens
- Fallback de mensagem para navegadores sem suporte
- Classes de estilo consistentes com imagens

### 3. Mensagens de Erro Melhoradas
- Mensagem genérica "Tipo de arquivo não suportado" para outros tipos
- Mensagem "Erro ao carregar o anexo" em caso de falha na requisição

## Comportamento

Quando o usuário clicar em um anexo:
1. Sistema detecta automaticamente se é imagem ou vídeo pela extensão
2. Renderiza o elemento apropriado (`<img>` ou `<video>`)
3. Vídeos abrem com controles de reprodução nativos
4. Imagens exibem normalmente
5. Tipos não suportados mostram mensagem informativa

## Suporte de Formatos

### Vídeos
- MP4 (mais comum em dispositivos móveis)
- WebM
- OGG
- MOV (QuickTime)
- AVI
- MKV
- FLV
- WMV

### Imagens
- JPG/JPEG
- PNG
- GIF
- BMP
- WebP
- SVG

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts` - Métodos de detecção
- `src/app/pages/control-center/control-center.component.html` - Renderização condicional

## Notas Técnicas
- Reutiliza a mesma lógica de carregamento blob já implementada
- Detecção baseada em extensão é simples e eficiente
- Não requer mudanças no backend
- Player de vídeo nativo do navegador, sem dependências extras

