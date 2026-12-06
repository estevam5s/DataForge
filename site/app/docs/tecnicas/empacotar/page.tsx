// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/empacotar_programa.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Um programa num arquivo",
  description: "dataforge empacotar põe o programa, a pasta dele e o interpretador num .pyz que roda com 'python app.pyz' — sem dependência nenhuma.",
};

const blocos: Bloco[] = [
  {"p": "Entregar um programa a quem não instalou o DataForge era entregar uma lista de passos. `dataforge empacotar` monta **um arquivo**: o interpretador, o programa, os módulos vizinhos, `forge_modules` e os dados da pasta — num *zipapp* (PEP 441), o formato que o próprio Python executa."},
  { code: `$ dataforge empacotar src/main.df
✓ main.pyz  (1735 KB, 3 arquivo(s) do programa)
  rode com: python3 main.pyz   (ou ./main.pyz no macOS e no Linux)
  ficaram de fora, por parecerem segredo: .env, chave.pem

$ ./main.pyz relatorio --mes=3`, lang: 'bash' },
  {"p": "Os argumentos depois do nome do arquivo chegam ao programa por `OS.argv()`, como chegariam com `dataforge run main.df -- relatorio --mes=3`."},
  {"h2": "O que vai, e o que fica"},
  {"table": {"head": ["Entra", "Fica de fora"], "rows": [["a pasta do programa — ou a do `forge.toml`, se houver um acima", "`.env`, `*.pem`, `*.key`, `*.keystore`, `*.p12` — e o comando diz quais"], ["os módulos `.df` vizinhos e `forge_modules/`", "`.git`, `__pycache__`, `.venv`, `node_modules`, `dist`, `build`"], ["os arquivos de dados", "outros `.pyz`, `.apk`, `.exe`"], ["o interpretador inteiro, com os catálogos de idioma e as pontes", "—"]]}},
  {"p": "O mesmo programa monta o **mesmo arquivo**, byte a byte (as datas dentro do zip são fixas): dá para conferir uma entrega pelo resumo."},
  {"h2": "Como ele roda"},
  {"p": "Na primeira execução, o conteúdo é extraído para `~/.dataforge/cache/pyz/<resumo>/` — o interpretador lê arquivos ao lado do próprio código, e `open()` não lê de dentro de um zip. A pasta é nomeada pelo resumo do conteúdo: rodar de novo não extrai de novo, e uma versão nova nunca reaproveita a velha. `parallel processos` e `map_processos` funcionam dentro do `.pyz`: os processos filhos recebem um lançador de verdade na pasta extraída."},
  {"h2": "O que ele não é"},
  {"list": ["**Não é código de máquina.** Precisa de um Python 3.10+ onde for rodar.", "**Não esconde o código.** Um zip se abre com qualquer descompactador.", "Para um executável que **não precisa nem do Python**, há `dataforge desktop empacotar app.df --terminal`, que chama o PyInstaller (e por isso exige que ele esteja instalado) — ver [Empacotar](/docs/desktop/empacotar)."]},
  {"table": {"head": ["Precisa", "Use"], "rows": [["entregar a quem tem Python", "`dataforge empacotar` — um arquivo, zero dependência"], ["entregar a quem não tem Python", "`dataforge desktop empacotar --terminal` (PyInstaller)"], ["um serviço num servidor", "`dataforge devops` — Dockerfile e compose"], ["o app no celular", "`dataforge mobile apk`"]]}},
];

const headings = [{ id: 'o-que-vai-e-o-que-fica', text: "O que vai, e o que fica", level: 2 as const }, { id: 'como-ele-roda', text: "Como ele roda", level: 2 as const }, { id: 'o-que-ele-nao-e', text: "O que ele não é", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Um programa num arquivo"}
      description={"dataforge empacotar põe o programa, a pasta dele e o interpretador num .pyz que roda com 'python app.pyz' — sem dependência nenhuma."}
      href={"/docs/tecnicas/empacotar"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
