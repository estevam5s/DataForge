# SaaS completo (o que um produto sério tem)

## Conta e acesso
Cadastro com confirmação de e-mail · login com senha forte, bloqueio por tentativas, anti-bot · recuperar senha ·
2FA (TOTP) · login social opcional · sessões e aparelhos com "sair de todos" · convite de equipe com cargos e
permissões (RBAC) · multi-empresa/unidade se fizer sentido.

## Primeira experiência
Onboarding em checklist com progresso (dados do negócio, primeiro item, convidar equipe, integração) · dados de
exemplo opcionais e removíveis · tour curto só onde ajuda.

## Produto
Dashboard que responde "o que faço agora" · listas com busca, filtros, ordenação, seleção em lote, exportação ·
detalhe com histórico/atividade · formulários com validação e rascunho · estados vazio/carregando/erro em tudo ·
atalhos de teclado e ⌘K em sistemas grandes · notificações (sino, e-mail, push) com preferências.

## Dinheiro
Planos com teste grátis, mensal/anual · checkout (Stripe) · troca de plano com proração · cancelamento com
pesquisa e reativação · faturas em PDF · reembolso conforme a política · limites por plano com convite ao upgrade
(nunca bloqueio mudo) · webhooks idempotentes.

## Operação
Admin da plataforma (clientes, assinaturas, métricas MRR/churn, suporte) · trilha de auditoria · e-mails
transacionais com marca (boas-vindas, confirmação, senha, fatura, alerta) · central de ajuda e chamados ·
página de status · backups e retenção · rate limit, CORS, headers de segurança, segredos só no servidor ·
LGPD (exportar e excluir dados do titular).

## Qualidade
Testes de ponta a ponta dos fluxos de dinheiro e acesso · capturas visuais 375/1440 · auditor desta skill sem
sinais de alta gravidade · Lighthouse ≥ 90 nas páginas públicas.
