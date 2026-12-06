#!/usr/bin/env python3
"""
Aplica as migrações de supabase/ no banco do Neon.

    python3 scripts/neon_aplicar.py              # aplica tudo, em ordem
    python3 scripts/neon_aplicar.py 03           # só a 03
    python3 scripts/neon_aplicar.py --mostrar 01 # imprime o SQL traduzido
    python3 scripts/neon_aplicar.py --estado     # tabelas, políticas, usuários
    python3 scripts/neon_aplicar.py --admin voce@exemplo.com   # promove a admin

O painel trocou o Supabase pelo Neon (Postgres + Neon Auth + Data API),
e as migrações continuam UMA cópia só: os arquivos de `supabase/` são
lidos e traduzidos aqui, na hora. Duas cópias do esquema divergiriam na
primeira coluna nova, e o painel consultaria a que não foi aplicada.

O que muda de um para o outro:

| Supabase                         | Neon                                   |
|----------------------------------|----------------------------------------|
| `auth.users`                     | `neon_auth."user"` (Better Auth)       |
| `raw_user_meta_data->>'nome'`    | `name`, e `image` para o avatar        |
| papel `anon`                     | papel `anonymous`                      |
| privilégios padrão nas tabelas   | concedidos aqui, no fim (a RLS protege)|
| `pg_cron`/`pg_net` sempre ali    | tentados; se faltarem, o resto segue   |

`auth.uid()` existe no Neon com a mesma assinatura (uuid, lido do JWT),
e por isso nenhuma política de RLS precisa mudar.

A conexão vem de `DATABASE_URL_UNPOOLED` (ou `DATABASE_URL`) do ambiente
ou de `site/.env.local`, que é gitignored. Ela vai ao `psql` por
variáveis `PG*` e nunca por argumento: argv aparece em `ps`.
"""

import os
import re
import subprocess
import sys
from urllib.parse import unquote, urlparse, parse_qs

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)
# A saída desenha ✓ e ✗, e o cano do Windows (cp1252) não tem nenhum.
from dataforge import marca  # noqa: E402

marca.preparar_saida()

MIGRACOES = os.path.join(RAIZ, "supabase")
ENV_DO_SITE = os.path.join(RAIZ, "site", ".env.local")

VERDE, VERMELHO, AMARELO, CINZA, LIMPO = (
    "\033[1;32m", "\033[1;31m", "\033[1;33m", "\033[0;90m", "\033[0m")
if os.environ.get("NO_COLOR") or not sys.stdout.isatty():
    VERDE = VERMELHO = AMARELO = CINZA = LIMPO = ""

#: Antes de qualquer migração: o schema onde o Supabase guarda extensões.
PRELUDIO = """
create schema if not exists extensions;
grant usage on schema extensions to anonymous, authenticated;
create extension if not exists pgcrypto with schema extensions;
-- O 02 recria este gatilho DEPOIS do seed; sem tirá-lo antes, o seed
-- dispararia a versão antiga da sincronização num reaplicar.
do $$ begin
  if to_regclass('public.agendamentos') is not null then
    drop trigger if exists ao_mudar_agendamento on public.agendamentos;
  end if;
end $$;
"""

#: Depois de todas: o que o Supabase concede sozinho e o Neon não.
#: Conceder a tabela inteira é seguro porque TODA tabela tem RLS ligada
#: e negada por padrão — é a política que decide a linha, não o grant.
EPILOGO = """
grant usage on schema public to anonymous, authenticated;
grant select on all tables in schema public to anonymous;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
alter default privileges in schema public
  grant select on tables to anonymous;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to authenticated;
-- 'problemas' tem a solução: só a view sem a coluna fica aberta.
revoke select on public.problemas from anonymous;
"""

_PERFIL_SUPABASE = re.compile(
    r"coalesce\(new\.raw_user_meta_data->>'nome',.*?"
    r"new\.raw_user_meta_data->>'avatar_url'",
    re.S)

_GUARDAR = """do $guarda$ begin
  {sql}
exception when others then
  raise notice '{nome} indisponível neste banco: %', sqlerrm;
end $guarda$;"""


#: O Neon não deixa criar gatilho em `neon_auth."user"` (a tabela é do
#: papel `neon_auth`; o dono do banco só tem SELECT e REFERENCES). O
#: perfil nasce então por esta função, que o painel chama ao entrar —
#: idempotente, e só para quem está logado: ela lê o `auth.uid()`.
GARANTIR_PERFIL = """
create or replace function public.garantir_perfil()
returns public.perfis
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil public.perfis;
begin
  if auth.uid() is null then
    raise exception 'entre na sua conta primeiro';
  end if;
  insert into public.perfis (id, nome, avatar_url)
  select u.id,
         coalesce(nullif(btrim(u.name), ''), split_part(u.email, '@', 1)),
         u.image
    from neon_auth."user" u
   where u.id = auth.uid()
  on conflict (id) do nothing;
  select * into v_perfil from public.perfis where id = auth.uid();
  return v_perfil;
end;
$$;

revoke all on function public.garantir_perfil() from public;
grant execute on function public.garantir_perfil() to authenticated;
"""

_GATILHO = re.compile(
    r"drop trigger if exists ao_criar_usuario on auth\.users;\s*"
    r"create trigger ao_criar_usuario\s+after insert on auth\.users\s+"
    r"for each row execute function public\.ao_criar_usuario\(\);")


def traduzir(sql: str) -> str:
    """O SQL do Supabase, reescrito para o Neon."""
    sql, trocas = _GATILHO.subn(GARANTIR_PERFIL, sql)
    sql = _PERFIL_SUPABASE.sub(
        "coalesce(nullif(btrim(new.name), ''), split_part(new.email, '@', 1)),\n"
        "    new.image", sql)
    sql = sql.replace("auth.users", 'neon_auth."user"')
    sql = re.sub(r"\banon\b(?=\s*(,|;|\n))", "anonymous", sql)
    sql = sql.replace('create extension if not exists "pgcrypto";',
                      "create extension if not exists pgcrypto with schema extensions;")
    sql = sql.replace(
        "create extension if not exists pg_cron with schema extensions;",
        _GUARDAR.format(sql="create extension if not exists pg_cron;", nome="pg_cron"))
    sql = sql.replace(
        "create extension if not exists pg_net  with schema extensions;",
        "-- pg_net não existe no Neon: os envios ficam na fila 'envios'.")
    # Sem pg_cron (no Neon ele só existe no banco 'postgres'), sincronizar
    # é não fazer nada: a tabela de agendamentos continua editável pelo
    # painel, e um gatilho que falhasse travaria a própria edição.
    sql = sql.replace(
        "begin\n  for agenda in select * from public.agendamentos loop",
        "begin\n  if not exists (select 1 from pg_extension where extname = 'pg_cron') then\n"
        "    return 0;\n  end if;\n  for agenda in select * from public.agendamentos loop")
    sql = sql.replace(
        "select public.sincronizar_cron();",
        _GUARDAR.format(sql="perform public.sincronizar_cron();", nome="pg_cron"))
    return sql


def conexao():
    valores = dict(os.environ)
    if os.path.isfile(ENV_DO_SITE):
        with open(ENV_DO_SITE, encoding="utf-8") as f:
            for linha in f:
                linha = linha.strip()
                if linha and not linha.startswith("#") and "=" in linha:
                    k, _, v = linha.partition("=")
                    valores.setdefault(k.strip(), v.strip().strip('"'))
    url = valores.get("DATABASE_URL_UNPOOLED") or valores.get("DATABASE_URL")
    if not url:
        raise SystemExit(
            f"{VERMELHO}falta DATABASE_URL{LIMPO}: rode 'neon deploy' em site/ "
            "(ele grava site/.env.local) ou exporte a variável.")
    u = urlparse(url)
    env = dict(os.environ,
               PGHOST=u.hostname or "", PGPORT=str(u.port or 5432),
               PGUSER=unquote(u.username or ""),
               PGPASSWORD=unquote(u.password or ""),
               PGDATABASE=u.path.lstrip("/"),
               PGSSLMODE=parse_qs(u.query).get("sslmode", ["require"])[0],
               PGAPPNAME="dataforge-migracoes")
    return env


def psql(sql, env, *extra):
    return subprocess.run(
        ["psql", "-X", "-q", "-v", "ON_ERROR_STOP=1", *extra, "-f", "-"],
        input=sql, env=env, capture_output=True, text=True, encoding="utf-8")


def arquivos(filtro):
    nomes = sorted(n for n in os.listdir(MIGRACOES)
                   if re.match(r"\d\d_.*\.sql$", n))
    return [n for n in nomes if not filtro or n.startswith(tuple(filtro))]


def estado(env):
    r = psql("""
select 'tabelas', count(*) from pg_tables where schemaname = 'public';
select 'políticas', count(*) from pg_policies where schemaname = 'public';
select 'funções', count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public';
select 'usuários', count(*) from neon_auth."user";
select 'perfis', count(*) from public.perfis;
""", env, "-At", "-F", "\t")
    print(r.stdout or r.stderr)
    return 0 if r.returncode == 0 else 1


def main(argv):
    env = conexao()
    if "--estado" in argv:
        return estado(env)
    if "--admin" in argv:
        # O papel só muda pelo banco: nenhuma tela promove a si mesma.
        # A pessoa precisa ter entrado UMA vez (o perfil nasce no login).
        email = argv[argv.index("--admin") + 1] if argv.index("--admin") + 1 < len(argv) else ""
        if "@" not in email:
            print(f"{VERMELHO}use: --admin email@dominio{LIMPO}")
            return 2
        r = psql(
            "\\set email '" + email.replace("'", "''") + "'\n"
            "insert into public.perfis (id, nome)\n"
            "  select id, coalesce(nullif(btrim(name), ''), split_part(email, '@', 1))\n"
            "    from neon_auth.\"user\" where lower(email) = lower(:'email')\n"
            "  on conflict (id) do nothing;\n"
            "update public.perfis set papel = 'admin'\n"
            " where id = (select id from neon_auth.\"user\" where lower(email) = lower(:'email'))\n"
            " returning id;\n", env, "-At")
        if r.returncode or not r.stdout.strip():
            print(f"{VERMELHO}nenhuma conta com esse e-mail{LIMPO} — crie a conta no painel primeiro. {r.stderr.strip()}")
            return 1
        print(f"  {VERDE}✓{LIMPO} {email} agora é admin")
        return 0
    filtro = [a for a in argv if not a.startswith("-")]
    if "--mostrar" in argv:
        for nome in arquivos(filtro):
            print(traduzir(open(os.path.join(MIGRACOES, nome), encoding="utf-8").read()))
        return 0

    r = psql(PRELUDIO, env)
    if r.returncode:
        print(f"{VERMELHO}prelúdio falhou{LIMPO}: {r.stderr.strip()}")
        return 1
    for nome in arquivos(filtro):
        sql = traduzir(open(os.path.join(MIGRACOES, nome), encoding="utf-8").read())
        # Uma transação por arquivo: um erro no meio não deixa metade.
        r = psql(sql, env, "-1")
        if r.returncode:
            print(f"  {VERMELHO}✗{LIMPO} {nome}\n    {r.stderr.strip()}")
            return 1
        avisos = [l for l in r.stderr.splitlines() if "NOTICE" in l and "indisponível" in l]
        print(f"  {VERDE}✓{LIMPO} {nome}"
              + (f"  {AMARELO}{avisos[0].split('NOTICE:')[-1].strip()}{LIMPO}" if avisos else ""))
    r = psql(EPILOGO, env)
    if r.returncode:
        print(f"{VERMELHO}privilégios falharam{LIMPO}: {r.stderr.strip()}")
        return 1
    print(f"  {VERDE}✓{LIMPO} privilégios de anonymous/authenticated")
    return estado(env)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
