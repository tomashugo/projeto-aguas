# Regra de Resumo de Alterações

## 📋 Resumo ao Final de Cada Tarefa

**REGRA OBRIGATÓRIA**: Ao finalizar qualquer tarefa que envolva modificações no código, o agente DEVE fornecer um resumo completo das alterações realizadas.

### Formato obrigatório do resumo:

Ao concluir uma tarefa, o agente deve listar claramente:

1. **Arquivos Criados** (novos arquivos adicionados ao projeto):
   - Listar o caminho completo de cada arquivo criado
   - Exemplo: `app/api/novo-endpoint/route.ts`

2. **Arquivos Editados** (arquivos existentes que foram modificados):
   - Listar o caminho completo de cada arquivo editado
   - Exemplo: `lib/repository.ts`

3. **Arquivos Deletados** (arquivos removidos do projeto):
   - Listar o caminho completo de cada arquivo deletado
   - Exemplo: `app/components/ComponenteAntigo.tsx`

### Exemplo de formato esperado:

```
## Resumo das Alterações

### Arquivos Criados:
- app/api/novo-endpoint/route.ts
- lib/novoService.ts

### Arquivos Editados:
- lib/repository.ts
- app/components/Button.tsx

### Arquivos Deletados:
- app/components/ComponenteAntigo.tsx
```

### Observações:
- Se não houver arquivos em uma categoria, indicar "Nenhum arquivo [criado/editado/deletado]"
- O resumo deve ser fornecido mesmo que não tenha havido alterações
- O resumo deve aparecer ao final da resposta, após todas as explicações e código