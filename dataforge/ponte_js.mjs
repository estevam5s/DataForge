// A outra ponta da ponte para JavaScript e TypeScript.
//
// O interpretador sobe este arquivo com `node` e conversa por linhas de
// JSON na entrada e na saída padrão. Cada pedido tem um `id`; cada
// resposta devolve o mesmo `id`. A saída do programa JS (console.log,
// process.stdout.write) NÃO pode ir para o stdout, que é o canal do
// protocolo: ela vira um evento {"saida": "..."} e o interpretador a
// imprime na ordem certa, intercalada com a saída do DataForge.
//
// O que atravessa como VALOR: número, texto, booleano, null, lista e
// objeto simples. O resto — função, classe, instância, Map, Promise já
// resolvida em objeto — fica AQUI e atravessa como uma referência
// {"$ref": n}, que o lado DataForge usa para pedir membro, chamar ou
// construir. Converter tudo para JSON perderia os métodos; não
// converter nada obrigaria a pedir cada número.

import { createRequire, isBuiltin } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const escrever = process.stdout.write.bind(process.stdout);
const enviar = (obj) => escrever(JSON.stringify(obj) + '\n');

// A saída de quem roda aqui vira evento.
const desviar = (fluxo) => (pedaco, ...resto) => {
  enviar({ saida: String(pedaco), fluxo });
  const cb = resto.find((x) => typeof x === 'function');
  if (cb) cb();
  return true;
};
process.stdout.write = desviar('stdout');
process.stderr.write = desviar('stderr');

const refs = new Map();
let proxima = 1;

function guardar(valor) {
  const id = proxima++;
  refs.set(id, valor);
  let tipo = typeof valor;
  if (tipo === 'function') tipo = /^class[\s{]/.test(Function.prototype.toString.call(valor)) ? 'classe' : 'funcao';
  const nome = (valor && (valor.name || valor.constructor?.name)) || '';
  return { $ref: id, tipo, nome };
}

function simples(v) {
  if (v === null || ['string', 'number', 'boolean'].includes(typeof v)) return true;
  if (typeof v === 'bigint') return false;
  if (Array.isArray(v)) return v.every(simples);
  if (typeof v === 'object') {
    const proto = Object.getPrototypeOf(v);
    if (proto !== Object.prototype && proto !== null) return false;
    return Object.values(v).every(simples);
  }
  return false;
}

function paraFora(v) {
  if (v === undefined) return { $void: true };
  if (typeof v === 'number' && !Number.isFinite(v)) return { $numero: String(v) };
  if (typeof v === 'bigint') return { $inteiro: v.toString() };
  if (simples(v)) return { valor: v };
  return guardar(v);
}

function deFora(v) {
  if (v && typeof v === 'object') {
    if ('$ref' in v) {
      if (!refs.has(v.$ref)) throw new Error(`referência ${v.$ref} já foi solta`);
      return refs.get(v.$ref);
    }
    if ('$inteiro' in v) return BigInt(v.$inteiro);
    if (Array.isArray(v)) return v.map(deFora);
    const saida = {};
    for (const [k, x] of Object.entries(v)) saida[k] = deFora(x);
    return saida;
  }
  return v;
}

async function importar(especificador, base) {
  let alvo = especificador;
  if (isBuiltin(especificador) || isBuiltin(`node:${especificador}`)) {
    alvo = especificador.startsWith('node:') ? especificador : `node:${especificador}`;
    return import(alvo);
  }
  if (especificador.startsWith('.') || path.isAbsolute(especificador)) {
    const absoluto = path.resolve(base, especificador);
    if (!fs.existsSync(absoluto)) throw new Error(`arquivo não encontrado: ${absoluto}`);
    return import(pathToFileURL(absoluto).href);
  }
  // Pacote do npm: procurado a partir da pasta de quem importa, subindo
  // até achar um node_modules — a mesma regra do próprio Node.
  const req = createRequire(path.join(base, '__ponte__.js'));
  let resolvido;
  try {
    resolvido = req.resolve(especificador);
  } catch {
    throw new Error(`pacote '${especificador}' não encontrado a partir de ${base} — rode 'npm install ${especificador}' nessa pasta`);
  }
  return import(pathToFileURL(resolvido).href);
}

const operacoes = {
  async importar({ especificador, base }) {
    return guardar(await importar(especificador, base));
  },
  async ler({ ref, nome }) {
    const alvo = refs.get(ref);
    if (alvo === undefined || alvo === null) throw new Error('referência inválida');
    if (!(nome in Object(alvo))) {
      const chaves = Object.keys(alvo).slice(0, 12).join(', ');
      throw new Error(`'${nome}' não existe aqui. Há: ${chaves}`);
    }
    let v = alvo[nome];
    // Um método lido do objeto continua ligado a ele: 'arr.push' chamado
    // depois precisa do 'this' certo. Classe não é ligada (perderia os
    // membros estáticos).
    if (typeof v === 'function' && !/^class[\s{]/.test(Function.prototype.toString.call(v))) {
      const original = v;
      v = original.bind(alvo);
      Object.defineProperty(v, 'name', { value: original.name });
    }
    return paraFora(v);
  },
  async escrever({ ref, nome, valor }) {
    refs.get(ref)[nome] = deFora(valor);
    return { $void: true };
  },
  async chamar({ ref, args }) {
    const f = refs.get(ref);
    if (typeof f !== 'function') throw new Error('isto não é uma função');
    return paraFora(await f(...args.map(deFora)));
  },
  async construir({ ref, args }) {
    const C = refs.get(ref);
    return paraFora(new C(...args.map(deFora)));
  },
  async chaves({ ref }) {
    const alvo = refs.get(ref);
    const nomes = new Set(Object.keys(alvo));
    for (let p = Object.getPrototypeOf(alvo); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
      for (const k of Object.getOwnPropertyNames(p)) if (k !== 'constructor') nomes.add(k);
    }
    return { valor: [...nomes] };
  },
  async texto({ ref }) {
    const v = refs.get(ref);
    try { return { valor: typeof v === 'function' ? `[${guardar(v).tipo} ${v.name || 'anônima'}]` : String(v) }; }
    catch { return { valor: Object.prototype.toString.call(v) }; }
  },
  async valor({ ref }) {
    // Força a conversão para JSON (o 'Ponte.valor' do lado de lá).
    return { valor: JSON.parse(JSON.stringify(refs.get(ref), (_k, x) => (typeof x === 'bigint' ? x.toString() : x))) };
  },
  async soltar({ ref }) {
    refs.delete(ref);
    return { $void: true };
  },
  async versao() {
    return { valor: process.versions.node };
  },
};

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (pedaco) => {
  buffer += pedaco;
  let fim;
  while ((fim = buffer.indexOf('\n')) >= 0) {
    const linha = buffer.slice(0, fim);
    buffer = buffer.slice(fim + 1);
    if (!linha.trim()) continue;
    let pedido;
    try { pedido = JSON.parse(linha); } catch { continue; }
    const op = operacoes[pedido.op];
    Promise.resolve()
      .then(() => {
        if (!op) throw new Error(`operação desconhecida: ${pedido.op}`);
        return op(pedido);
      })
      .then((r) => enviar({ id: pedido.id, ok: true, ...r }))
      .catch((e) => enviar({
        id: pedido.id, ok: false,
        erro: e && e.message ? e.message : String(e),
        tipo: e && e.name ? e.name : 'Error',
        pilha: e && e.stack ? String(e.stack).split('\n').slice(1, 4).join('\n') : '',
      }));
  }
});
process.stdin.on('end', () => process.exit(0));
enviar({ pronto: true, node: process.versions.node });
