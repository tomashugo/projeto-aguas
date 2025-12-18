# Regras do Projeto Rota Simples

## 🧪 Regra de Testes: Testes Existentes São Imutáveis

**REGRA CRÍTICA**: Testes existentes NUNCA devem ser alterados quando novas funcionalidades são implementadas.

### Quando um teste antigo falhar após uma nova feature:
- ❌ NÃO altere o teste para "encaixar" no novo código
- ✅ Modifique o SISTEMA para manter o comportamento esperado pelo teste

### Estratégias permitidas para manter compatibilidade:
- Criar novos endpoints (ex: `/api/v2/...`) em vez de modificar existentes
- Adicionar flags ou parâmetros opcionais que mantêm o comportamento padrão
- Manter comportamento antigo como default
- Criar regras de negócio paralelas

### Exceção única:
- Apenas se o usuário EXPLICITAMENTE pedir para modificar um teste específico

O teste antigo representa um **contrato de comportamento** que deve ser preservado.

---

## 🔒 Regra de Segurança: Isolamento de Dados por Contrato

**REGRA CRÍTICA**: TODAS as queries de clientes, entregas, rotas e dados relacionados DEVEM SEMPRE filtrar por `contratoId` do usuário autenticado.

### Regras obrigatórias:
- O `contratoId` NUNCA deve vir do request body/params - sempre do token de sessão do usuário logado
- Usuários administrativos só podem ver dados do próprio contrato
- Apenas usuário root pode ver todos os dados
- Qualquer refatoração em repositórios ou APIs deve manter esse filtro obrigatoriamente
- O Supabase deve ter Row Level Security (RLS) como segunda camada de proteção

---

## 🚫 Regra de Git: Não Fazer Commits Automáticos

- Não faça commit antes do usuário revisar o código
- A menos que o usuário peça explicitamente para fazer o commit

---

## 🇧🇷 Idioma

- O projeto é em português brasileiro
- Comentários, mensagens de erro e documentação devem ser em português
- Nomes de variáveis e funções podem ser em inglês ou português, seguindo o padrão já existente no código

