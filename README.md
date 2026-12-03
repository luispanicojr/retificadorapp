# Checklist Baterias / Retificador — Web App

Web App responsivo passo a passo para preenchimento do checklist de baterias e retificador (`CGT -1`), com envio direto para o **Google Sheets**, histórico local e exportação em CSV.

## Estrutura do Projeto

- `index.html` — Interface do Web App (Wizard passo a passo, Histórico e Configurações)
- `styles.css` — Estilização responsiva para celular e computador
- `app.js` — Validação, fluxo passo a passo, sincronização com Google Sheets, fila offline e CSV
- `google-apps-script/Code.gs` — Script para colar na sua planilha do Google Sheets

## Campos do Checklist (6 Passos)

1. **Baterias**: Data e Turno (`A`, `B` ou `C`) — *equipamento padrão `CGT -1` (outros podem ser adicionados nas Configurações)*
2. **Alarme & Bateria**: Alarme (`SIM` / `NÃO`) e Bateria (`AHC %`)
3. **Retificador**: Tensão (`V`) e Corrente (`A`)
4. **Consumidor**: Tensão (`V`) e Corrente (`A`)
5. **Retificador AC**: AC (`V AC`) e Corrente (`A`)
6. **Responsável & Revisão**: Nome do operador, Hora e resumo completo antes do envio

## Como conectar ao Google Sheets (3 minutos)

1. Abra ou crie uma planilha no **Google Sheets**.
2. No menu superior, clique em **Extensões → Apps Script**.
3. Apague o código inicial e cole o conteúdo de `google-apps-script/Code.gs`.
4. Salve o projeto (`Ctrl + S`).
5. Clique em **Implantar → Nova implantação**.
6. Selecione o tipo **App da Web**:
   - **Executar como**: `Eu`
   - **Quem pode acessar**: `Qualquer pessoa`
7. Clique em **Implantar**, autorize o acesso à sua planilha e copie a **URL do app da Web**.
8. Abra o Web App (`index.html`), clique no ícone de **Configurações (⚙️)**, cole a URL, salve e clique em **Testar Conexão**.

No primeiro envio, o script cria automaticamente a aba `CGT -1` já formatada com o cabeçalho igual ao checklist!
