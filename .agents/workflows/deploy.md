# Workflow de Deploy — O Pulo da Gata

## Contas Autorizadas
- **Email:** lmlucasgouvea@gmail.com
- **GitHub:** PandexBoladao/pulo-da-gata
- **Firebase:** pulo-da-gata → https://pulo-da-gata.web.app

---

## Passo 1 — Limpeza Profunda

Varredura obrigatória antes de qualquer push:

- [ ] Remover código duplicado (funções, CSS, HTML)
- [ ] Remover código morto (nunca chamado/usado)
- [ ] Remover `console.log` de debug desnecessários
- [ ] Remover blocos de código comentado obsoletos
- [ ] Remover arquivos lixo (`*_old`, `*_bak`, temporários)
- [ ] Verificar CSS não utilizado
- [ ] Verificar scripts/imports não utilizados
- [ ] Testar que nada quebrou após a limpeza

---

## Passo 2 — Confirmação de Conta (OBRIGATÓRIO)

**SEMPRE perguntar antes de executar:**
> "Confirme o deploy na conta lmlucasgouvea@gmail.com — GitHub: PandexBoladao/pulo-da-gata | Firebase: pulo-da-gata?"

Só executar com confirmação explícita.

---

## Passo 3 — Executar Deploy

```powershell
# GitHub
git add .
git commit -m "<descreva o que mudou>"
git push

# Firebase Hosting
powershell -ExecutionPolicy Bypass -Command "firebase deploy --only hosting"
```

---

## Passo 4 — Verificação

- [ ] GitHub push OK
- [ ] Firebase deploy OK
- [ ] https://pulo-da-gata.web.app carregando
- [ ] Nenhum arquivo do c:\MAQUINA incluído
