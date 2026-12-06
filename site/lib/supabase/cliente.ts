import { createClient } from '@neon/neon-js/supabase';

import { traduzirFalhaDeCaptcha } from '../turnstile';

/**
 * Cliente do banco do painel — Neon (Postgres + Neon Auth + Data API).
 *
 * O painel nasceu no Supabase, e o Neon oferece um cliente com a MESMA
 * forma (`@neon/neon-js/supabase`): `auth.signInWithPassword`,
 * `auth.onAuthStateChange`, `from('perfis').select(...)`, `rpc(...)`.
 * Por isso o resto do painel não mudou uma linha — só este arquivo.
 *
 * As duas URLs vêm do ambiente e são PÚBLICAS por natureza (o navegador
 * fala direto com elas). Quem protege os dados é a RLS no Postgres, que
 * lê o usuário do JWT emitido pelo Neon Auth (`auth.uid()`).
 *
 *     NEXT_PUBLIC_NEON_AUTH_URL=https://ep-….neonauth.….neon.tech/neondb/auth
 *     NEXT_PUBLIC_NEON_DATA_API_URL=https://ep-….apirest.….neon.tech/neondb/rest/v1
 *
 * `neon deploy` grava NEON_AUTH_BASE_URL e NEON_DATA_API_URL em
 * `site/.env.local`; o `next.config.mjs` os repassa com o prefixo
 * público. Sem elas, `obterCliente()` é null e o painel entra em modo
 * demonstração — mostra a interface com dados de exemplo em vez de
 * quebrar.
 *
 * A string de conexão do Postgres (`DATABASE_URL`) NUNCA entra aqui:
 * ela tem senha e ignora a RLS. Vive só em `scripts/neon_aplicar.py`.
 */

export const URL_AUTH = process.env.NEXT_PUBLIC_NEON_AUTH_URL ?? '';
export const URL_DADOS = process.env.NEXT_PUBLIC_NEON_DATA_API_URL ?? '';

/** O endereço que a página de configuração mostra. */
export const URL_BANCO = URL_DADOS.replace(/\/rest\/v1\/?$/, '');

/** Há credenciais configuradas? */
export const configurado = Boolean(URL_AUTH && URL_DADOS);

type Cliente = ReturnType<typeof criar>;

function criar() {
  return createClient({
    auth: { url: URL_AUTH },
    dataApi: { url: URL_DADOS },
  });
}

let instancia: Cliente | null = null;

/**
 * O cliente, ou null quando falta credencial.
 *
 * Criado sob demanda e uma vez só: o SDK mantém a sessão em memória e
 * sincroniza entre abas — duas instâncias brigariam pelo token.
 */
export function obterCliente(): Cliente | null {
  if (!configurado || typeof window === 'undefined') return null;
  if (instancia) return instancia;
  instancia = criar();
  return instancia;
}

/** Mensagem de erro do Neon Auth traduzida para o que fazer. */
export function traduzirErro(mensagem: string): string {
  const mapa: Record<string, string> = {
    'Invalid login credentials':
      'E-mail ou senha incorretos.',
    'Email not confirmed':
      'Confirme seu e-mail antes de entrar — veja a caixa de entrada.',
    'User already registered':
      'Já existe uma conta com este e-mail. Tente entrar.',
    'Password should be at least 6 characters':
      'A senha precisa de ao menos 6 caracteres.',
    'Unable to validate email address: invalid format':
      'Esse e-mail não parece válido.',
    'For security purposes, you can only request this after 60 seconds':
      'Aguarde um minuto antes de tentar de novo.',
    'Invalid email or password': 'E-mail ou senha incorretos.',
    'invalid_credentials': 'E-mail ou senha incorretos.',
    'User already exists': 'Já existe uma conta com este e-mail. Tente entrar.',
    'Password too short': 'A senha precisa de ao menos 8 caracteres.',
    'Password is too short': 'A senha precisa de ao menos 8 caracteres.',
    'Invalid email': 'Esse e-mail não parece válido.',
    'Email not verified': 'Confirme seu e-mail antes de entrar — veja a caixa de entrada.',
    'Too many requests': 'Muitas tentativas. Aguarde um minuto e tente de novo.',
    'Failed to fetch': 'Sem conexão com o servidor de autenticação. Tente de novo.',
  };
  for (const [ingles, portugues] of Object.entries(mapa)) {
    if (mensagem.includes(ingles)) return portugues;
  }
  // O recado do captcha vem quase cru do Supabase e fala de um serviço
  // que quem está entrando não sabe que existe:
  // "captcha protection: request disallowed (timeout-or-duplicate)".
  const captcha = traduzirFalhaDeCaptcha(mensagem);
  if (captcha) return captcha;
  return mensagem;
}
