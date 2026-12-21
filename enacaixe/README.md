# Encaixe — studio de quebra-cabeças

Site estático de quebra-cabeças para publicar no **GitHub Pages**. Não usa servidor, banco de dados, CNAME nem domínio personalizado.

## O que o site faz

- **Encaixe:** quebra-cabeça clássico. Arraste peças até o quadro ou una peças vizinhas; o grupo inteiro se move junto.
- **Deslize:** puzzle tipo 15, até 6×6, sempre em posição solucionável.
- Seis artes geradas no navegador e opção de usar **sua imagem**.
- Grades rápidas: 9, 16, 25 e 36 peças.
- Grades studio: **240** (20×12), **360** (24×15), **500** (25×20) e **1000** (40×25).
- Zoom (roda do mouse, pinça ou botões), pan ao arrastar o fundo, tempo, movimentos e recorde local.

## Publicar no GitHub Pages

1. Crie um repositório público, por exemplo `encaixe`.
2. Envie **todos** os arquivos desta pasta para a raiz do repositório (`index.html` precisa ficar na raiz).
3. No GitHub: **Settings → Pages**.
4. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
5. Branch `main` (ou `master`) e pasta `/ (root)`.
6. Salve e espere 1 a 2 minutos.

Endereço esperado:

`https://SEU-USUARIO.github.io/encaixe/`

### Não use domínio personalizado neste pacote

Não inclua arquivo `CNAME` e, em **Settings → Pages**, deixe **Custom domain** vazio.

## Testar no computador

```bash
python -m http.server 8080
```

Abra `http://localhost:8080`.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Página do jogo |
| `styles.css` | Visual |
| `app.js` | Lógica dos dois modos |
| `favicon.svg` | Ícone |
| `404.html` | Volta para o jogo |
| `.nojekyll` | Evita o Jekyll no GitHub Pages |

Não há dependências externas (sem CDNs, sem build).
