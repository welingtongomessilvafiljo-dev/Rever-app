# Rever · como rodar

## Rodar agora (sem banco de dados)

Dentro da sua pasta `rever-novo` (que já tem o projeto Expo funcionando):

1. Copie para ela, substituindo o que existir: `App.tsx`, `app.json`, `tsconfig.json`, `.env.example`, `SETUP.md` e as pastas `src` e `supabase`.
2. Instale **só duas dependências novas** (as outras você já tem):

   ```bash
   npx expo install @supabase/supabase-js react-native-url-polyfill
   ```

3. Rode:

   ```bash
   npx expo start -c
   ```

Na tela inicial use **"Entrar sem login"** para ver o app completo. Também dá para criar uma conta de teste (fica só no aparelho).

> Depois dessa instalação única, o dia a dia é só `npx expo start`.

## Quando criar o banco (Supabase)

1. Crie um projeto grátis em supabase.com.
2. Em **SQL Editor**, cole e execute o conteúdo de `supabase/schema.sql`.
3. Em **Project Settings > API**, copie a *Project URL* e a *anon public key*.
4. Copie `.env.example` para `.env` e cole os dois valores.
5. Reinicie com `npx expo start -c`.

Pronto: o login e os dados passam a usar o Supabase, sem mudar nenhuma tela.

Dica: por padrão o Supabase exige confirmar o e-mail no cadastro. Para testar mais rápido, desative em *Authentication > Providers > Email > Confirm email*.

## Antes de publicar o app

- Em `src/config.ts`, troque `ALLOW_GUEST` para `false` para remover o botão "Entrar sem login".

## Onde fica cada coisa

| Pasta/arquivo | O que faz |
|---|---|
| `App.tsx` | Decide entre login e app; monta a navegação por abas |
| `src/screens/` | Uma tela por arquivo (Login, Início, Analisar, Metas, Histórico, Mais) |
| `src/components/` | Botões, campos, toast, barra de abas |
| `src/context/` | Estado do login (`AuthContext`) e dos dados (`DataContext`) |
| `src/services/authService.ts` | Entrar, cadastrar, sair (Supabase ou local) |
| `src/services/dataService.ts` | Ler/gravar compras e metas (Supabase ou local) |
| `src/lib/supabase.ts` | Conexão com o Supabase |
| `supabase/schema.sql` | Tabelas e regras de segurança do banco |
