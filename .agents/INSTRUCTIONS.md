# Instruções do Agente — O Pulo da Gata

---

## 🚨 ALERTA CRÍTICO — ISOLAMENTO TOTAL DE PROJETOS

Este projeto é **EXCLUSIVAMENTE** "O Pulo da Gata" (`c:\o pulo da gata`).

**PROIBIDO absolutamente:**

- Acessar, ler, referenciar ou misturar qualquer arquivo de `c:\MAQUINA`
- Usar qualquer código, lógica, componente ou padrão do Sistema de Máquinas (LM PASS)
- Cruzar dados, variáveis, funções ou configurações entre os dois projetos
- Fazer deploy do Pulo da Gata em projetos Firebase/GitHub do Sistema de Máquinas

Esses dois projetos são **100% independentes e não se comunicam de forma alguma**.

---

## 📁 Escopo do Projeto

- **Raiz:** `c:\o pulo da gata`
- **Arquivos principais:** `index.html`, `catalogo.html`, `contato.html`, `produto.html`
- **Subpastas:** `admin/`, `assets/`, `css/`, `js/`, `libs/`
- **GitHub:** <https://github.com/PandexBoladao/pulo-da-gata>
- **Firebase:** projeto `pulo-da-gata` → <https://pulo-da-gata.web.app>
- **Email da conta:** `lmlucasgouvea@gmail.com`

---

## 🚀 REGRAS DE DEPLOY — EXECUTAR SEMPRE NESTA ORDEM

Toda vez que o usuário solicitar um deploy (subir, publicar, atualizar no ar, etc), seguir **obrigatoriamente** os 3 passos abaixo:

---

### PASSO 1 — Debug e Limpeza Profunda (OBRIGATÓRIO antes de qualquer push)

Antes de subir qualquer coisa, executar uma varredura completa no projeto buscando e removendo:

- **Código duplicado:** funções, variáveis, blocos CSS ou HTML repetidos
- **Código morto:** funções declaradas mas nunca chamadas, variáveis declaradas mas nunca usadas
- **Console.logs de debug:** remover todos os `console.log`, `console.warn`, `console.error` que não sejam essenciais
- **Comentários inúteis:** blocos de código comentado que não servem mais
- **Arquivos lixo:** arquivos temporários, backups (`*.bak`, `*_old.*`, `*_copy.*`), arquivos de teste
- **CSS não utilizado:** classes definidas no CSS que não aparecem em nenhum HTML/JS
- **Imports/scripts não utilizados:** tags `<script>` ou `<link>` que não estão sendo usadas

> ⚠️ A limpeza NÃO pode quebrar nenhuma funcionalidade. Confirmar que tudo funciona antes de prosseguir.

---

### PASSO 2 — Confirmação Obrigatória de Conta (NUNCA pular esta etapa)

**SEMPRE** perguntar ao usuário antes de executar qualquer push ou deploy:

> "Confirme: o deploy será feito na conta **<lmlucasgouvea@gmail.com>**?
>
> - GitHub: `PandexBoladao/pulo-da-gata`
> - Firebase: projeto `pulo-da-gata`"

Só prosseguir com confirmação explícita do usuário.

**Se o usuário indicar outra conta → PARAR e alertar que isso foge do padrão do projeto.**

Sequência de deploy após confirmação:

```bash
# GitHub
git add .
git commit -m "mensagem descritiva do que foi alterado"
git push

# Firebase
powershell -ExecutionPolicy Bypass -Command "firebase deploy --only hosting"
```

---

### PASSO 3 — Verificação Pós-Deploy

Após o deploy, confirmar:

- ✅ GitHub push sem erros
- ✅ Firebase deploy completo
- ✅ URL <https://pulo-da-gata.web.app> acessível
- ✅ Nenhum arquivo do Sistema de Máquinas foi incluído

---

## 🗂️ Separação de Projetos

| Projeto | Diretório | GitHub | Firebase | Email |
| --- | --- | --- | --- | --- |
| **O Pulo da Gata** | `c:\o pulo da gata` | `PandexBoladao/pulo-da-gata` | `pulo-da-gata` | <lmlucasgouvea@gmail.com> |
| Sistema de Máquinas | `c:\MAQUINA` | separado | `sistema-de-maquina` | separado |

**Estes projetos NUNCA se cruzam.**
