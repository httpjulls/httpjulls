# Doce Brownie · site

Site de página única com cardápio interativo e pedido pelo WhatsApp.

- `index.html` — site (hero animado, sobre, regras de encomenda, cardápio, convite, rodapé)
- `admin.html` — painel para editar produtos, categorias, regras e contato
- `data/menu.json` — o cardápio que o site exibe (o painel publica aqui)

## Como editar o cardápio
1. Acesse `admin.html` (link "Área administrativa" no rodapé). Senha inicial: `docebrownie` — troque em **Configurações**.
2. Edite à vontade. As mudanças ficam como rascunho no navegador (você já vê no site, nesse mesmo navegador).
3. Para publicar para todo mundo:
   - **Automático:** em Configurações, informe um token do GitHub (fine-grained, permissão *Contents: Read and write* só neste repositório) e clique em **Publicar**.
   - **Manual:** em Publicar, clique em **Baixar menu.json** e substitua `data/menu.json` no repositório.

## Rodar localmente
```
cd docebrownie && python3 -m http.server 8000
```
e abra http://localhost:8000
