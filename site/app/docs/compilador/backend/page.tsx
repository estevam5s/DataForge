// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/compilador_backend.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "O backend, e o que ele não é",
  description: "Não há LLVM nem target triple. Há três degraus — fechamentos, bytecode do CPython e C para o que só faz conta — e o que cada um mede contra o Python.",
};

const blocos: Bloco[] = [
  {"p": "Esta página existe porque a pergunta aparece, e porque a resposta certa é um **não** com o motivo — não um silêncio."},
  {"h2": "O que não existe"},
  {"table": {"head": ["Pedido", "Resposta"], "rows": [["emitir LLVM IR", "**não existe**. O degrau nativo escreve **C** e usa o compilador que já estiver na máquina — quando houver; sem ele, o programa roda igual no degrau Python. Exigir `llc` faria a linguagem **depender** dele para rodar"], ["`llvmlite`, `cffi`, qualquer backend em pacote", "**recusado por regra**: `dataforge/` não tem dependência externa, e é isso que faz `pip install dataforge-lang` bastar"], ["passes LLVM em C++", "**não se aplica**: não há IR para um passe transformar"], ["target triple, cross compiler, RISC-V, WebAssembly, bare-metal", "**não existe**. O código nativo é só o da máquina que roda o programa, compilado nela; não há compilação cruzada nem executável sem o interpretador"], ["debug info (DWARF), intrinsics", "**não se aplica**. A informação de depuração existe, mas é a da linguagem: linha, coluna e o [DAP](/docs/tecnicas/editor)"]]}},
  {"h2": "Três degraus, e o código sempre volta ao interpretador"},
  {"p": "O programa começa no interpretador de árvore e sobe de degrau sozinho, conforme o que cada trecho faz. Nenhum degrau muda o resultado: o que um não sabe fazer, ele **devolve** ao de baixo, e o de baixo é a semântica de referência."},
  {"table": {"head": ["Degrau", "O que faz", "Quem sobe"], "rows": [["`compilador.py`", "a árvore vira fechamentos Python, uma vez (1,5× a 1,8×)", "todo corpo de ação e o programa inteiro"], ["`acelerador.py`", "gera **texto Python** — variável vira variável local do CPython, conta de dois inteiros vira uma instrução da máquina virtual dele — e o entrega ao `compile()`", "as ações **puras** chamadas mais de 8 vezes, os laços depois de 48 voltas e os pipelines com mais de 48 itens"], ["`nativo.py`", "escreve em **C** a mesma ação ou laço, especializado nos tipos que os valores têm (inteiro de 64 bits, real), compila com o `cc` da máquina e guarda no cache", "o que só faz conta: números, `given`, `cycle`, `persist`, chamadas entre ações assim"]]}},
  {"h3": "Por que o resultado não muda"},
  {"list": ["**Uma ação acelerada é pura**: não imprime, não escreve fora de si, não muta o que recebeu. Se o código gerado encontra algo que não sabe tratar — um tipo inesperado, uma divisão por zero —, ele **desiste**, e a ação roda de novo no interpretador, do começo. Como nada aconteceu fora dela, o erro sai com a linha, a pilha e a mensagem de sempre.", "**Um laço é acelerado por volta.** Cada volta guarda o estado do começo; a saída de `out` espera a volta terminar; cada escrita numa coleção deixa o caminho de volta. Uma volta que desiste é desfeita inteira, e o laço continua no interpretador a partir dela.", "**O C não é o Python**, e a diferença é tratada onde mora: toda soma, subtração, multiplicação e potência de inteiro confere estouro — e estourou, o nativo desiste e o Python faz a conta com o inteiro grande, exata. Resto e divisão inteira seguem a regra do Python (`-7 % 3` é 2), e comparar inteiro com real fica de fora.", "**Carregar uma biblioteca é executá-la**: o que vai para `~/.dataforge/cache/nativo/` é assinado com a chave do cache, e um arquivo trocado na pasta não é aberto."]},
  {"h3": "Medido contra o Python 3.13, na mesma máquina"},
  {"p": "Melhor de três execuções, contando a partida do processo, com o cache aquecido:"},
  {"table": {"head": ["Carga", "DataForge", "Python", ""], "rows": [["`fib(30)` recursivo", "0,05 s", "0,06 s", "**1,2× mais rápido**"], ["laço de 10 milhões com resto e soma", "0,06 s", "0,36 s", "**6× mais rápido**"], ["primos até 200 mil (laços aninhados)", "0,06 s", "0,29 s", "**4,8× mais rápido**"], ["vault com 1 milhão de escritas", "0,17 s", "0,08 s", "2,1× mais lento"], ["pipeline de 1 milhão (`sift`, `morph`, `distill`)", "0,13 s", "0,06 s", "2,2× mais lento"], ["300 mil textos interpolados", "0,09 s", "0,03 s", "3× mais lento"], ["200 mil chamadas de método num `blueprint`", "0,25 s", "0,02 s", "12× mais lento"], ["partida (`out 1`)", "0,04 s", "0,01 s", "4× mais lento"]]}},
  {"p": "A tabela inteira é o número: o que é **conta** passa do Python, porque sai dele; o que é texto, dicionário e objeto fica no degrau Python, e ali o melhor possível é chegar perto — o interpretador roda **em cima** do CPython, e não há como ser mais rápido que ele usando as estruturas dele. A chamada de método de um `blueprint` é o caso mais distante: ela carrega escopo, quadro de pilha e as conferências de OOP. O modo exato já pula o despacho para o método simples (sem extras, sem tipos, com a quantidade exata de argumentos), o que a levou de 0,44 s para 0,25 s; o que sobra é o escopo e o quadro de cada chamada, que a linguagem precisa para a pilha de erro e para as closures."},
  {"callout": {"tipo": "dica", "titulo": "As threads passam a rodar em paralelo", "texto": "A chamada a uma ação nativa **solta o GIL**. Numa ação só de números, `P.map(acao, blocos)` com threads comuns rodou 3,6× mais rápido que a série, com quatro blocos — o que no Python puro exige processos. Ver o [exercício 238](/docs/exercicios/35-paralelismo)."}},
  {"callout": {"tipo": "nota", "titulo": "Sem compilador C, nada quebra", "texto": "O degrau nativo usa o `cc`/`clang`/`gcc` que estiver no `PATH`. Sem ele, tudo continua no degrau Python — a linguagem não passou a **depender** de um compilador. A primeira compilação de um trecho leva ~0,5 s e roda num processo à parte; da segunda execução em diante, a biblioteca sai do cache em milissegundos. `DF_ACELERAR=0` desliga os dois degraus; `DF_NATIVO=0`, só o nativo."}},
  {"h2": "O que existe no lugar"},
  {"table": {"head": ["Em vez de", "O DataForge tem"], "rows": [["backend de código de máquina", "`compilador.py` (fechamentos), `acelerador.py` (texto Python para o bytecode do CPython) e `nativo.py` (C, para o que só faz conta) — ver a tabela acima"], ["passes customizados em C++", "[plugins do `check`](/docs/metaprogramacao/plugins) escritos **em DataForge**, que agora veem o MIR e o SSA por `Arcane.Compilador`"], ["calling convention e ABI lowering", "existem, e são de verdade — mas só na fronteira com o C: [`Arcane.C`](/docs/ffi/c) declara a assinatura e o `ctypes` aplica a ABI da plataforma"], ["cross compilation", "o **release** constrói nas quatro plataformas (Linux, macOS Intel, macOS ARM, Windows), com `.deb`, PKGBUILD e instalador do Windows; e `dataforge devops` gera Dockerfile e manifesto para outra arquitetura"], ["instrumentação", "o [MIR](/docs/compilador/mir) e o [SSA](/docs/compilador/ssa) como dado, e `Arcane.Macro` para reescrever corpo de ação"]]}},
  {"h2": "Um passe próprio, escrito na linguagem"},
  {"p": "É o análogo honesto de \"custom pass\": não um `.so` carregado no otimizador, mas uma regra que lê as mesmas representações e devolve diagnóstico."},
  { code: `adopt Arcane.Compilador as K

// A regra: acusar ramo que nunca roda, com o corpo e a linha.
action verificar(fonte):
    achados := []
    cycle morto in K.ramos_mortos(fonte):
        achados.append($"{morto["corpo"]}:{morto["linha"]} ramo {morto["rotulo"]} nao roda")
    yield achados

suspeito := "x := 1\\ngiven x bigger 5:\\n    out 1\\notherwise:\\n    out 2\\n"
assert len(verificar(suspeito)) bigger 0
assert len(verificar("given entrada:\\n    out 1\\n")) is 0`, lang: 'df' },
  {"p": "A diferença entre isso e um passe do LLVM é real e vale dizer: um passe do LLVM **transforma** o IR que vai gerar código; isto **relata**. Transformar a árvore também é possível — é o que os [passes de otimização](/docs/compilador/otimizacao) fazem —, mas o ganho medido ali é 1,01×, e essa é a razão pela qual a instrumentação é o uso que paga."},
];

const headings = [{ id: 'o-que-nao-existe', text: "O que não existe", level: 2 as const }, { id: 'tres-degraus-e-o-codigo-sempre-volta-ao-interpretador', text: "Três degraus, e o código sempre volta ao interpretador", level: 2 as const }, { id: 'por-que-o-resultado-nao-muda', text: "Por que o resultado não muda", level: 3 as const }, { id: 'medido-contra-o-python-313-na-mesma-maquina', text: "Medido contra o Python 3.13, na mesma máquina", level: 3 as const }, { id: 'o-que-existe-no-lugar', text: "O que existe no lugar", level: 2 as const }, { id: 'um-passe-proprio-escrito-na-linguagem', text: "Um passe próprio, escrito na linguagem", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"O backend, e o que ele não é"}
      description={"Não há LLVM nem target triple. Há três degraus — fechamentos, bytecode do CPython e C para o que só faz conta — e o que cada um mede contra o Python."}
      href={"/docs/compilador/backend"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
