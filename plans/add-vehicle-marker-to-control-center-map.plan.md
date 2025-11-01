# Adicionar marcador de veículo no mapa do control-center

## Resumo
Implementação de marcador visual do veículo no mapa do control-center para cestas de serviço que possuem operador vinculado. Como a informação de coordenada do veículo ainda não está disponível no backend, foi implementada uma solução mockada baseada na coordenada do primeiro serviço "Aberta" da cesta.

## Mudanças Implementadas

### 1. Coordenada Mockada do Veículo
- Criado método `findFirstOpenOrder()` que encontra o serviço com status "Aberta" que tem o menor número de seq na cesta
- Criado método `generateMockVehicleCoordinates()` que gera uma coordenada próxima (aproximadamente 80-100 metros) mas distinta da coordenada do serviço de referência para evitar sobreposição de ícones

### 2. Marcador no Mapa
- Modificado método `plotBasketOrders()` para adicionar marcador do veículo quando a cesta tiver operador vinculado
- O marcador só é adicionado se:
  - A cesta tiver operador vinculado (usando `isBasketAllocated()`)
  - Existir um serviço com status "Aberta" na cesta
  - O serviço tiver coordenadas válidas

### 3. Ícone do Veículo
- Utilizado ícone de caminhonete (pickup truck) do arquivo `pickup.png`
- Arquivo adicionado em `src/assets/images/pickup.png`
- Configurado com tamanho 48x48 pixels e anchor no ponto inferior central (tipo shield/marcador de mapa)

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts`
- `src/assets/images/pickup.png` (adicionado)

## Comportamento
Quando o usuário clicar em "Plotar no Mapa" para uma cesta que tem operador vinculado, o mapa exibirá:
- Marcadores dos serviços (como já fazia)
- Marcador adicional do veículo próximo ao primeiro serviço "Aberta", usando o ícone de caminhonete

A coordenada mockada garante que o ícone do veículo não sobreponha o ícone do serviço, mantendo-os próximos mas visíveis separadamente.

