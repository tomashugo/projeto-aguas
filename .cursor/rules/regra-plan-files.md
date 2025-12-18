# Regra de Arquivos de Plano (.plan.md)

## 📝 Localização dos Arquivos de Plano

**REGRA OBRIGATÓRIA**: Quando o agente estiver operando no modo plan, todos os arquivos `.plan.md` gerados DEVEM ser salvos dentro do diretório `/plans` localizado no diretório raiz da aplicação.

### Regras específicas:

1. **Caminho obrigatório**:
   - Todos os arquivos `.plan.md` devem ser salvos em: `plans/[nome-do-arquivo].plan.md`
   - O diretório `plans/` está localizado no diretório raiz do projeto

2. **Nomenclatura**:
   - O nome do arquivo deve seguir o padrão: `[identificador-descritivo].plan.md`
   - Exemplos válidos:
     - `plans/implementar-nova-feature.plan.md`
     - `plans/refatorar-api-entregas.plan.md`
     - `plans/corrigir-filtragem-rotas.plan.md`

3. **Quando aplicar**:
   - A regra se aplica APENAS quando o agente está operando no modo plan
   - Arquivos de plano gerados automaticamente ou manualmente devem seguir esta regra

### Exemplo de estrutura:

```
/Users/tomas/Dev/rota-simples/
  ├── plans/
  │   ├── corrigir_filtragem_rotas_nova_ed7ca48b.plan.md
  │   ├── testes_isolamento_dados_8533ebea.plan.md
  │   └── [outros-planos].plan.md
  ├── app/
  ├── lib/
  └── ...
```

### Observações:

- O diretório `plans/` já existe no projeto e deve ser utilizado
- NÃO criar arquivos `.plan.md` em outros diretórios quando estiver no modo plan
- Se o diretório `plans/` não existir, ele deve ser criado antes de salvar o arquivo

