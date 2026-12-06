'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { tokenize, classePorTipo } from '@/lib/highlight';
import { chaveDoBloco, execucoesDaRota, MOTIVOS, type Execucao } from '@/lib/execucao';

type Props = {
  code: string;
  /** 'df' realça DataForge; 'bash'/'powershell', 'toml', 'json' e 'text' têm tratamento próprio. */
  lang?: 'df' | 'lavra' | 'bash' | 'powershell' | 'toml' | 'json' | 'text' | 'sql' | 'javascript' | 'typescript' | 'rust' | 'go' | 'c' | 'cpp' | 'java' | 'yaml';
  /** Rótulo exibido no topo do bloco — normalmente o nome do arquivo. */
  title?: string;
};

/** Realce leve para linguagens que não são DataForge. */
function realceSimples(code: string, lang: string) {
  if (lang === 'lavra') {
    // A linguagem de CONSULTA do Lavra. Ela é pequena o bastante para
    // caber aqui: três palavras de operação, o nome do campo, os
    // argumentos e as diretivas. Um destacador separado seria mais um
    // arquivo para envelhecer.
    const PALAVRA = /^(busca|mudanca|assinatura|trecho|em)$/;
    return code.split('\n').map((linha, i) => {
      const fim = i < code.split('\n').length - 1 ? '\n' : '';
      const comentario = linha.match(/(^|\s)(#.*|\/\/.*)$/);
      const corpo = comentario ? linha.slice(0, comentario.index! + comentario[1].length) : linha;
      const pedacos = corpo.split(/(\s+|[(),:@$]|"[^"]*")/).filter(Boolean);
      return (
        <span key={i}>
          {pedacos.map((p, k) => {
            let cls = '';
            if (PALAVRA.test(p)) cls = 'tk-keyword';
            else if (p.startsWith('"')) cls = 'tk-string';
            else if (/^(yes|no|void)$/.test(p)) cls = 'tk-literal';
            else if (/^-?\d/.test(p)) cls = 'tk-number';
            else if (/^[(),:]$/.test(p)) cls = 'tk-punct';
            else if (p === '@' || p === '$') cls = 'tk-operator';
            else if (/^[A-Za-z_][\w]*$/.test(p)) cls = 'tk-function';
            return cls ? <span key={k} className={cls}>{p}</span> : <span key={k}>{p}</span>;
          })}
          {comentario && <span className="tk-comment">{comentario[2]}</span>}
          {fim}
        </span>
      );
    });
  }
  if (lang === 'bash' || lang === 'powershell') {
    return code.split('\n').map((linha, i) => {
      const comentario = linha.match(/(^|\s)(#.*)$/);
      const corpo = comentario ? linha.slice(0, comentario.index! + comentario[1].length) : linha;
      const [cmd, ...resto] = corpo.split(' ');
      return (
        <span key={i}>
          {cmd && <span className="tk-function">{cmd}</span>}
          {resto.length > 0 && (
            <span>
              {' '}
              {resto.map((p, k) => (
                <span key={k} className={p.startsWith('-') ? 'tk-operator' : ''}>
                  {p}{k < resto.length - 1 ? ' ' : ''}
                </span>
              ))}
            </span>
          )}
          {comentario && <span className="tk-comment">{comentario[2]}</span>}
          {i < code.split('\n').length - 1 && '\n'}
        </span>
      );
    });
  }
  if (lang === 'toml') {
    return code.split('\n').map((linha, i) => {
      let el: React.ReactNode = linha;
      if (linha.trim().startsWith('[')) el = <span className="tk-declaration">{linha}</span>;
      else if (linha.includes('=')) {
        const [k, ...v] = linha.split('=');
        el = (
          <>
            <span className="tk-property">{k}</span>
            <span className="tk-operator">=</span>
            <span className="tk-string">{v.join('=')}</span>
          </>
        );
      } else if (linha.trim().startsWith('#')) el = <span className="tk-comment">{linha}</span>;
      return <span key={i}>{el}{'\n'}</span>;
    });
  }
  if (lang === 'sql') {
    // Só as palavras-chave e as strings. Um realce completo de SQL
    // seria um segundo destacador para manter em dia, e o que importa
    // num bloco de documentação é distinguir o comando do dado.
    const chaves = /\b(SELECT|FROM|WHERE|JOIN|LEFT|INNER|OUTER|ON|GROUP|ORDER|BY|HAVING|LIMIT|OFFSET|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|VIRTUAL|USING|DROP|ALTER|ADD|COLUMN|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|NOT|NULL|DEFAULT|CHECK|AND|OR|IN|LIKE|MATCH|AS|ASC|DESC|COALESCE|SUM|COUNT|AVG|MIN|MAX|CASE|WHEN|THEN|ELSE|END|PRAGMA|BEGIN|COMMIT|ROLLBACK|SAVEPOINT|CONFLICT|DO|NOTHING|EXCLUDED|RANK)\b/g;
    return code.split('\n').map((linha, i) => {
      const comentario = linha.indexOf('--');
      const corpo = comentario >= 0 ? linha.slice(0, comentario) : linha;
      const resto = comentario >= 0 ? linha.slice(comentario) : '';
      const html = corpo
        .replace(/'([^']*)'/g, '\u0001$1\u0002')
        .replace(chaves, '\u0003$&\u0004');
      return (
        <span key={i}>
          {html.split(/([\u0001-\u0004])/).reduce<React.ReactNode[]>((acc, p, k, todos) => {
            if (p === '\u0001' || p === '\u0003') return acc;
            if (p === '\u0002' || p === '\u0004') return acc;
            const antes = todos[k - 1];
            if (antes === '\u0001') acc.push(<span key={k} className="tk-string">{`'${p}'`}</span>);
            else if (antes === '\u0003') acc.push(<span key={k} className="tk-keyword">{p}</span>);
            else acc.push(p);
            return acc;
          }, [])}
          {resto && <span className="tk-comment">{resto}</span>}
          {'\n'}
        </span>
      );
    });
  }
  if (lang === 'javascript' || lang === 'typescript' || lang === 'rust' || lang === 'go' || lang === 'c' || lang === 'cpp' || lang === 'java') {
    // Um realce só de palavra-chave e comentário, compartilhado: as sete
    // linguagens da ponte aparecem em blocos curtos, e o que importa ali
    // é ver a assinatura exportada, não a gramática completa de cada uma.
    const chaves = /\b(const|let|var|function|return|if|else|for|while|new|await|async|class|import|export|from|interface|type|fn|pub|extern|use|mut|unsafe|impl|struct|package|func|int|int64_t|int32_t|double|float|bool|void|char|include|string|number|public|private|static|final|throw|throws|long|boolean|String|List|Map)\b/g;
    return code.split('\n').map((linha, i) => {
      const comentario = linha.indexOf('//');
      const corpo = comentario >= 0 ? linha.slice(0, comentario) : linha;
      const resto = comentario >= 0 ? linha.slice(comentario) : '';
      const partes = corpo.split(chaves);
      return (
        <span key={i}>
          {partes.map((p, k) =>
            chaves.test(p) && p.trim()
              ? <span key={k} className="tk-keyword">{p}</span>
              : <span key={k}>{p}</span>
          )}
          {resto && <span className="tk-comment">{resto}</span>}
          {'\n'}
        </span>
      );
    });
  }
  if (lang === 'yaml') {
    return code.split('\n').map((linha, i) => {
      if (linha.trim().startsWith('#')) {
        return <span key={i}><span className="tk-comment">{linha}</span>{'\n'}</span>;
      }
      const dois = linha.indexOf(':');
      if (dois < 0) return <span key={i}>{linha}{'\n'}</span>;
      return (
        <span key={i}>
          <span className="tk-property">{linha.slice(0, dois)}</span>
          <span className="tk-operator">:</span>
          <span className="tk-string">{linha.slice(dois + 1)}</span>
          {'\n'}
        </span>
      );
    });
  }
  return code;
}

export function CodeBlock({ code, lang = 'df', title }: Props) {
  const [copiado, setCopiado] = useState(false);
  const fonte = code.replace(/\n$/, '');
  const rota = usePathname() ?? '';
  const [execucao, setExecucao] = useState<Execucao | null>(null);
  const [painel, setPainel] = useState<'fechado' | 'verificada' | 'viva'>('fechado');
  const [viva, setViva] = useState<{ estado: 'carregando' | 'pronto'; etapa?: string; saida?: string; erro?: string; ms?: number } | null>(null);

  // Só a documentação tem relatório de execução; o painel e o resto
  // do site mostram o bloco como sempre.
  useEffect(() => {
    if (lang !== 'df' || !rota.startsWith('/docs')) return;
    let vivo = true;
    execucoesDaRota(rota).then((mapa) => {
      if (vivo) setExecucao(mapa[chaveDoBloco(fonte)] ?? null);
    });
    return () => { vivo = false; };
  }, [lang, rota, fonte]);

  const testado = execucao?.e.startsWith('ok') ?? false;

  const executar = async () => {
    setPainel('viva');
    setViva({ estado: 'carregando', etapa: 'Carregando o interpretador…' });
    try {
      const { prepararRuntime, rodar } = await import('@/lib/runtime');
      await prepararRuntime((etapa) => setViva({ estado: 'carregando', etapa }));
      const r = await rodar(execucao?.p ?? fonte);
      setViva({ estado: 'pronto', saida: r.saida, erro: r.ok ? undefined : r.erro, ms: r.duracaoMs });
    } catch (e) {
      setViva({ estado: 'pronto', erro: e instanceof Error ? e.message : String(e) });
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(fonte);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      /* clipboard indisponível (http, permissão) — silencioso */
    }
  };

  const conteudo =
    lang === 'df'
      ? tokenize(fonte).map((t, i) => {
          const cls = classePorTipo[t.kind];
          return cls ? (
            <span key={i} className={cls}>{t.text}</span>
          ) : (
            <span key={i}>{t.text}</span>
          );
        })
      : realceSimples(fonte, lang);

  const botao = 'inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium transition-colors hover:bg-white/10';

  return (
    <figure className="code-surface group my-6 overflow-hidden rounded-lg border border-line">
      <div className="flex h-9 items-center justify-between gap-2 border-b border-white/[0.07] pl-4 pr-1.5">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-mono text-[12px] text-white/45">
            {title ?? (lang === 'df' ? 'dataforge' : lang === 'lavra' ? 'consulta lavra' : lang)}
          </span>
          {execucao && (testado ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/12 px-2 py-px text-[10.5px] font-semibold text-emerald-300"
                  title={execucao.p ? 'Rodou no build com o contexto desta página' : 'Rodou no build com dataforge run'}>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M3 8.5l3 3 7-7" /></svg>
              testado
            </span>
          ) : execucao.e === 'pulado' ? (
            <span className="hidden shrink-0 rounded-full bg-white/[0.06] px-2 py-px text-[10.5px] text-white/45 sm:inline"
                  title={MOTIVOS[execucao.m ?? ''] ?? execucao.m}>
              não executado: {MOTIVOS[execucao.m ?? ''] ?? execucao.m}
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-red-400/12 px-2 py-px text-[10.5px] font-semibold text-red-300">falhou no build</span>
          ))}
        </span>
        <span className="flex shrink-0 items-center">
          {testado && execucao?.s !== undefined && (
            <button onClick={() => setPainel(painel === 'verificada' ? 'fechado' : 'verificada')}
                    className={`${botao} ${painel === 'verificada' ? 'text-white/85' : 'text-white/45 hover:text-white/85'}`}
                    aria-expanded={painel === 'verificada'}>
              Saída
            </button>
          )}
          {testado && execucao?.v && (
            <button onClick={executar} disabled={viva?.estado === 'carregando'}
                    className={`${botao} text-emerald-300/90 hover:text-emerald-200 disabled:opacity-60`}
                    aria-label="Executar este código no navegador">
              <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>
              {viva?.estado === 'carregando' ? 'Rodando…' : 'Executar'}
            </button>
          )}
          <button
            onClick={copiar}
            className={`${botao} ${copiado ? 'text-white/85' : 'text-white/45 hover:text-white/85'}`}
            aria-label={copiado ? 'Código copiado' : 'Copiar código'}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {copiado ? <path d="M3 8.5l3 3 7-7" /> : <path d="M5.5 5.5V3h7.5v7.5h-2.5M3 5.5h7.5V13H3z" />}
            </svg>
            {copiado ? 'Copiado' : 'Copiar'}
          </button>
        </span>
      </div>
      <pre className="code-texto overflow-x-auto px-4 py-3.5 text-[13.5px] leading-[22px]">
        <code className="font-mono">{conteudo}</code>
      </pre>
      {painel !== 'fechado' && (
        <div className="animate-fade-up border-t border-white/[0.07] bg-black/30" aria-live="polite">
          <div className="flex items-center justify-between px-4 pt-2.5 text-[11px] uppercase tracking-[0.1em] text-white/40">
            <span>
              {painel === 'verificada' ? 'saída verificada no build'
                : viva?.estado === 'carregando' ? (viva.etapa ?? 'carregando…')
                : `saída no seu navegador${viva?.ms !== undefined ? ` · ${viva.ms} ms` : ''}`}
            </span>
            <button onClick={() => setPainel('fechado')} className="normal-case tracking-normal text-white/40 hover:text-white/80">fechar</button>
          </div>
          <pre className="max-h-[320px] overflow-auto px-4 pb-3.5 pt-1.5 font-mono text-[12.5px] leading-[20px] text-white/80">
            {painel === 'verificada'
              ? (execucao?.s?.trim() || '(o programa não imprimiu nada)')
              : viva?.estado === 'carregando' ? '…'
              : <>
                  {viva?.saida?.trimEnd() || (!viva?.erro && '(o programa não imprimiu nada)')}
                  {viva?.erro && <span className="block whitespace-pre-wrap text-red-300">{viva.erro}</span>}
                  {viva?.saida !== undefined && execucao?.s !== undefined && !viva.erro && (
                    <span className="mt-2 block text-[11px] text-white/40">
                      {normalizar(viva.saida) === normalizar(execucao.s)
                        ? '✓ igual à saída verificada no build'
                        : 'diferente da saída do build (hora, sorteio ou caminho mudam a cada execução)'}
                    </span>
                  )}
                </>}
          </pre>
        </div>
      )}
    </figure>
  );
}

function normalizar(s: string): string {
  return s.replace(/\s+$/g, '').replace(/\r/g, '');
}
