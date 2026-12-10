# Convite de casamento — Vitória & Wagner

Convite web responsivo com envelope animado, contagem regressiva, mapa, RSVP por WhatsApp, trilha instrumental original gerada no navegador e lista de presentes compartilhada com reservas persistidas no Supabase Postgres.

## Publicação na Vercel

1. Crie um projeto no Supabase e copie o Project URL e a chave secreta (`sb_secret_...`). A chave secreta é usada somente pelas rotas protegidas no servidor.
2. No **SQL Editor** do Supabase, execute `db/schema.sql` uma vez. O script cria a tabela e cadastra os presentes, sem repetir itens.
3. Publique os arquivos deste pacote em um repositório GitHub e importe esse repositório na Vercel.
4. Em **Settings → Environment Variables** na Vercel, configure `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `ADMIN_PASSWORD` (senha forte dos noivos) e `SESSION_SECRET` (sequência aleatória longa). A chave secreta e as senhas nunca devem ir para o GitHub ou para o navegador.
5. Faça um novo deploy para ativar as variáveis.

O botão discreto de acesso administrativo no rodapé é revelado após três toques. O sistema protege as rotas administrativas com sessão assinada em cookie HttpOnly e permite adicionar, editar, liberar e remover presentes.

## Desenvolvimento local

Use Node.js 20 ou superior. Instale dependências com `npm install`, configure as quatro variáveis em `.env.local` e use um servidor compatível com Functions da Vercel. Não publique `.env.local`.


## Corrigir permissões do banco para a área administrativa

Depois de publicar este projeto, abra o Supabase do convite, entre em **SQL Editor**,
cole e execute todo o conteúdo de `db/fix-admin-permissions.sql`.
Isso concede ao papel `service_role` acesso à tabela `public.gifts` e à sequência
`public.gifts_id_seq`, necessária para inserir novos presentes. Sem essa permissão,
o Supabase retorna `permission denied for sequence gifts_id_seq`.

A exclusão agora pede confirmação, verifica se uma linha foi realmente removida e
mostra o erro retornado pela API quando a operação falha.
