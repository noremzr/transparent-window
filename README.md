# Transparent Window

Janela transparente flutuante para OBS — carrega URLs em uma janela redimensionável, sem moldura, sempre no topo.

## Funcionalidades

- Janela transparente e sem bordas
- Carrega qualquer URL em webview embutido
- Sempre no topo (toggleável)
- Redimensionável por bordas invisíveis
- Arrastável pela barra de título ou pelo modo mover
- 3 modos de exibição: Normal / Click-through / Interativo
- Proteção contra captura de tela (OBS, Print Screen, Discord)
- Controle de opacidade (slider + atalho de teclado)
- Minimizar para bandeja ao fechar
- Botões Voltar / Avançar na navegação
- Zoom do conteúdo (Ctrl+Scroll)
- Barra de progresso de carregamento
- Indicador visual de modo (badge)
- Atalhos globais de teclado
- Ícone na bandeja do sistema com menu contextual
- Persistência de posição, tamanho, URL e opacidade

## Modos de exibição

| Estado | Barra | Click-through | Bordas | Uso |
|--------|-------|---------------|--------|-----|
| **Normal** | Visível | ❌ | Oculta | Navegar, configurar |
| **Click-through** | Oculta | ✅ | Oculta | Overlay puro, cliques passam para trás |
| **Interativo** | Oculta | ❌ | Visíveis | Conteúdo + arrastar pelas bordas |

- `Ctrl+Shift+H` alterna entre Normal e Click-through
- `Ctrl+Shift+T` alterna entre Click-through e Interativo

## Atalhos de teclado

| Tecla | Ação |
|-------|------|
| `Ctrl+Shift+H` | Alternar barra de navegação |
| `Ctrl+Shift+T` | Alternar modo (click-through ↔ interativo) |
| `Ctrl+Shift+M` | Ativar/desativar modo mover |
| `Ctrl+Shift+C` | Proteção contra captura de tela |
| `Ctrl+Scroll` | Zoom do conteúdo |
| `Ctrl+Shift+Scroll` | Ajustar opacidade |
| `Ctrl+0` | Resetar zoom |
| `F12` | Abrir DevTools |
| `Escape` | Esconder janela (bandeja) |

## Como usar

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm start
```

## Build para Windows

Gera um executável portátil (.exe) em `dist/`.

```bash
npm run build
```

O aplicativo é auto-contido — basta copiar a pasta `dist/Transparent Window-win32-x64/` para qualquer lugar e executar.

## Ícone na bandeja

- Duplo clique no ícone reexibe a janela
- Menu contextual com:
  - Alternar barra de navegação
  - Alternar modo click-through/interativo
  - Controle de opacidade
  - Redimensionar para tamanhos predefinidos (1920×1080, 1280×720, 800×600)
  - Proteção de captura
  - Mostrar/Esconder janela
  - Sair

## Tecnologias

- [Electron](https://www.electronjs.org/) 28
- HTML / CSS / JavaScript puro
- [electron-packager](https://github.com/electron/packager)

## Licença

MIT
