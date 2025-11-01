# Adicionar modal de visualização de anexos no control-center

## Resumo
Implementação de modal para visualização de anexos (imagens) no modal de detalhes de nota de serviço. Os anexos agora podem ser clicados para abrir em um modal separado que exibe a imagem carregada do backend com autenticação adequada.

## Mudanças Implementadas

### 1. Modal de Visualização de Anexos
- Criado novo modal específico para visualização de imagens
- Modal possui z-index maior (2147483648) que o modal de detalhes para aparecer acima
- Implementado carregamento via HTTP com blob response e autenticação Bearer
- Adicionado estado de loading enquanto a imagem carrega

### 2. Integração com Backend
- Implementado método `getAttachmentUrl()` que constrói a URL do endpoint `/order-attachment/:path`
- Requisição HTTP autenticada usando token do usuário
- Conversão de blob response para URL local usando `window.URL.createObjectURL()`
- Limpeza adequada da URL ao fechar o modal para evitar memory leaks

### 3. Gerenciamento de Z-Index
- Modal de anexos é movido para o body (similar ao modal de detalhes)
- Implementado método `moveAttachmentModalToBody()` para controlar o posicionamento
- Implementado método `applyAttachmentModalStyles()` para aplicar z-index correto
- Adicionado ViewChild `attachmentModalContainer` para referência ao modal

### 4. UX Improvements
- Botões clicáveis nos anexos com ícone de attachment
- Estado de loading com spinner animado
- Mensagem de erro se a imagem não carregar
- Limpeza automática de recursos (blob URLs) no `ngOnDestroy`

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts` - Lógica completa do modal
- `src/app/pages/control-center/control-center.component.html` - Template do modal e botões
- `assets/images/pickup.png` - Ícone de caminhonete (do commit anterior)

## Comportamento
Quando o usuário abrir o modal de detalhes de uma nota de serviço:
1. Os anexos aparecem como botões clicáveis com ícone
2. Ao clicar em um anexo, abre um modal acima com a imagem
3. Enquanto carrega, exibe spinner de loading
4. Ao fechar, limpa automaticamente os recursos
5. Suporta fullscreen mode mantendo z-index correto

## Implementação Técnica
- HttpClient injetado para requisições HTTP
- HttpHeaders configurado com Authorization Bearer token
- responseType: 'blob' para receber dados binários
- window.URL.createObjectURL() para criar URL local do blob
- window.URL.revokeObjectURL() para limpar recursos
