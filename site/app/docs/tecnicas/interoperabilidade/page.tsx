// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/interoperabilidade.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Interoperabilidade",
  description: "Rust, Go, C, C++, Java, JavaScript, TypeScript e Python pelo mesmo adopt — compilados e chamados de verdade, sem reescrever nada.",
};

const blocos: Bloco[] = [
  {"p": "Um projeto real usa o que já existe. O `adopt` decide pela **extensão do arquivo**: um `.rs`, `.go`, `.c` ou `.cpp` é compilado como biblioteca dinâmica pelo compilador de verdade e chamado pela ABI do C; um `.js`, `.mjs` ou `.ts` vai a um processo do Node. Para pacotes, `JS.lodash` e `Python.numpy` são espaços de nomes reservados."},
  {"table": {"head": ["Linguagem", "Como se adota", "Precisa de", "O que atravessa"], "rows": [["Rust", "`adopt ./soma.rs as S`", "`rustc`", "número, `bool`, `*const c_char`"], ["Go", "`adopt ./fib.go as G`", "`go` (cgo)", "número, `bool`, `*C.char`"], ["C", "`adopt ./mat.c as M`", "`cc`/`clang`/`gcc`", "número, `bool`, `const char*`"], ["C++", "`adopt ./vet.cpp as V`", "`c++`", "o que está em `extern \"C\"`"], ["Java", "`adopt ./Juros.java as J`", "um JDK 8+ (`javac` e `java`)", "número, texto, booleano, array e `List`/`Map`; objeto por referência"], ["JavaScript", "`adopt ./calc.mjs as J` · `adopt JS.lodash as _`", "Node 22.6+", "valor JSON; função, classe e objeto por referência"], ["TypeScript", "`adopt ./tipos.ts as T`", "Node 23.6+", "o mesmo do JS — os tipos são apagados"], ["Python", "`adopt Python.numpy as np`", "o pacote instalado", "o objeto, sem cópia ([a ponte](/docs/tecnicas/ponte))"]]}},
  {"callout": {"tipo": "nota", "titulo": "Nada é simulado", "texto": "Cada bloco desta página roda no build com o compilador e o Node da máquina — o selo **testado** no topo do bloco diz isso. Onde a ferramenta falta, o `adopt` diz qual instalar; `Arcane.Interop.linguagens()` responde antes, sem levantar."}},
  {"h2": "Rust, Go, C e C++"},
  {"p": "As quatro falam a ABI do C, e é por ela que o DataForge as chama. A ponte compila na primeira vez, guarda a biblioteca em `~/.dataforge/cache/nativo/` com o nome tirado do **sha256 da fonte**, e na segunda vez abre direto — mudar uma vírgula recompila. As funções exportadas são lidas da fonte, com os tipos que o autor escreveu: um `i32` adivinhado como `i64` corromperia memória longe da linha que causou."},
  { code: `#[no_mangle]
pub extern "C" fn somar(a: i64, b: i64) -> i64 {
    a + b
}

#[no_mangle]
pub extern "C" fn media(a: f64, b: f64) -> f64 {
    (a + b) / 2.0
}
`, lang: 'rust', title: `soma.rs` },
  { code: `package main

import "C"

//export Fib
func Fib(n C.longlong) C.longlong {
	a, b := C.longlong(0), C.longlong(1)
	for i := C.longlong(0); i < n; i++ {
		a, b = b, a+b
	}
	return a
}

func main() {}
`, lang: 'go', title: `fib.go` },
  { code: `#include <stdint.h>

int64_t quadrado(int64_t x) { return x * x; }
`, lang: 'c', title: `mat.c` },
  { code: `#include <cstdint>
#include <numeric>
#include <vector>

extern "C" {
int64_t soma_ate(int64_t n) {
    std::vector<int64_t> v(n);
    std::iota(v.begin(), v.end(), 1);
    return std::accumulate(v.begin(), v.end(), (int64_t)0);
}
}
`, lang: 'cpp', title: `vet.cpp` },
  { code: `adopt ./soma.rs as R
adopt ./fib.go as G
adopt ./mat.c as M
adopt ./vet.cpp as V

out R.somar(40, 2), R.media(3.0, 4.0)
out G.Fib(50)
out M.quadrado(12)
out V.soma_ate(100)
assert G.Fib(10) is 55
`, lang: 'df', title: `main.df` },
  {"p": "O que a ponte reconhece numa assinatura: inteiros com e sem sinal de 8 a 64 bits, `f32`/`f64`, `bool`, `usize`/`size_t` e texto (`*const c_char`, `*C.char`, `const char*`). Uma `String` do Rust ou uma `string` do Go não são da ABI do C: a função fica **fora** do módulo, e `S.__ignoradas__` diz qual e por quê. Ela ainda pode ser declarada à mão pela biblioteca carregada — `S.__biblioteca__.funcao(\"nome\", [\"i64\"], \"i64\")`, com os tipos do [Arcane.C](/docs/ffi/c)."},
  {"p": "Um erro de compilação aparece com a mensagem **do próprio compilador**, na linha do `adopt`; a aridade é conferida antes de chamar (`'somar' recebe 2 argumento(s), e foram passados 1`)."},
  {"h2": "JavaScript e TypeScript"},
  {"p": "Um processo `node` por programa, subido no primeiro `adopt`. O que é valor simples (número, texto, booleano, `null`, lista, objeto literal) atravessa convertido; função, classe e instância ficam no Node e chegam como **referência** — pedir membro, chamar e construir funcionam como com um objeto daqui. Uma `Promise` é esperada antes de voltar, e o `console.log` do JS sai na ordem certa, intercalado com o `out`."},
  { code: `export function somar(a, b) {
  return a + b;
}

export class Conta {
  constructor(saldo) { this.saldo = saldo; }
  depositar(v) {
    this.saldo += v;
    console.log("depositou", v);
    return this.saldo;
  }
}

export async function devagar(x) {
  return new Promise((ok) => setTimeout(() => ok(x * 10), 10));
}
`, lang: 'javascript', title: `calc.mjs` },
  { code: `export interface Pessoa { nome: string; idade: number }

export function saudar(p: Pessoa): string {
  return "oi, " + p.nome + " (" + p.idade + ")";
}
`, lang: 'typescript', title: `tipos.ts` },
  { code: `adopt ./calc.mjs as Calc
adopt ./tipos.ts as Tipos
adopt JS.path as caminho
adopt Arcane.JS as JS

out Calc.somar(2, 3)
conta := Calc.Conta(100)        // classe: chamar constrói
out conta.depositar(50)
out Calc.devagar(4)             // a Promise é esperada
out Tipos.saudar({"nome": "Ana", "idade": 30})
out caminho.join("a", "b")
out JS.versao() is not void
`, lang: 'df', title: `web.df` },
  {"p": "O TypeScript roda pelo próprio Node, que apaga os tipos (*type stripping*): `interface`, anotações e genéricos passam; `enum` e `namespace` com código precisam de compilação e o Node recusa, com a mensagem dele. Pacotes do npm são procurados a partir da pasta de quem escreve o `adopt`, subindo até um `node_modules` — a mesma regra do Node."},
  {"callout": {"tipo": "atencao", "titulo": "Uma ação não atravessa para o JS", "texto": "`arr.map(lambda x: x * 2)` não funciona: o Node teria de chamar de volta um processo que está parado esperando a resposta. Traga o dado com `JS.valor(objeto)` e use o pipeline daqui. Um erro lançado no JS volta como erro do DataForge (`TypeError no JavaScript: …`) e é pego por `handle Error`."}},
  {"h2": "Java"},
  {"p": "O arquivo é compilado pelo `javac` da máquina — com cache pelo resumo da fonte em `~/.dataforge/cache/java/` — e um processo `java` sobe no primeiro `adopt`, falando JSON por linha, como a ponte do Node. A classe pública do arquivo vira o módulo: os métodos e campos **estáticos** viram nomes, e a própria classe, chamada, **constrói** o objeto."},
  { code: `import java.util.ArrayList;
import java.util.List;

public class Juros {
    public static final int CASAS = 2;

    public static double montante(double capital, double taxa, int meses) {
        return Math.round(capital * Math.pow(1 + taxa, meses) * 100.0) / 100.0;
    }

    public static List<Double> evolucao(double capital, double taxa, int meses) {
        List<Double> saida = new ArrayList<>();
        for (int m = 1; m <= meses; m++) saida.add(montante(capital, taxa, m));
        return saida;
    }

    public static int somar(int a, int b) { return a + b; }
    public static double somar(double a, double b) { return a + b; }

    private double saldo;
    public Juros(double inicial) { saldo = inicial; }
    public double depositar(double valor) {
        if (valor <= 0) throw new IllegalArgumentException("depósito precisa ser positivo");
        System.out.println("(Java) depositou " + valor);
        saldo += valor;
        return saldo;
    }
    public String toString() { return "Poupança(" + saldo + ")"; }
}
`, lang: 'java', title: `Juros.java` },
  { code: `adopt ./Juros.java as J

out J.CASAS
out J.montante(1000.0, 0.01, 12)
assert J.evolucao(100.0, 0.1, 3) is [110.0, 121.0, 133.1]
// sobrecarga: vence o método que converte menos
assert J.somar(2, 3) is 5
assert J.somar(2.5, 0.25) is 2.75

conta := J.Juros(500.0)
out conta.depositar(250.0)        // o System.out do Java sai na ordem
out conta
monitor:
    conta.depositar(-1.0)
handle Error as e:
    assert "IllegalArgumentException" in e.mensagem`, lang: 'df', title: `juros.df` },
  {"table": {"head": ["do DataForge", "no Java", "de volta"], "rows": [["Integer", "`int`, `long`, `short`, `byte` — o que couber", "Integer"], ["Float", "`double`, `float`", "Float"], ["String", "`String`, `char` (um caractere)", "String"], ["Cluster", "array do tipo do parâmetro", "Cluster — de array e de `List`"], ["—", "`Map`", "Vault"], ["objeto Java", "a mesma referência", "o objeto, que responde a métodos"]]}},
  {"p": "Um erro de compilação sai com a mensagem do `javac`, na linha do `adopt`; uma exceção do Java vira erro da linguagem com o nome da classe (`ArithmeticException no Java: / by zero`). A ponte procura o JDK em `JAVA_HOME`, no `PATH`, no `java_home` do macOS e no Homebrew — um `java` sem `javac` (só o JRE) não basta. O lado Java é Java 8 puro, sem um jar de JSON."},
  {"callout": {"tipo": "atencao", "titulo": "O que não atravessa", "texto": "Uma ação do DataForge não vira um `Function<>` do Java — a JVM teria de chamar de volta um processo parado esperando por ela. E um Vault não vai para o Java: não há um tipo de destino que o receba sem adivinhação. Passe os valores, ou um Cluster."}},
  {"h2": "Arcane.Interop"},
  { code: `adopt Arcane.Interop as I

disponiveis := I.linguagens()
cycle nome, ferramenta in disponiveis:
    out nome, (ferramenta is not void)
out I.extensoes()["nativo"]
`, lang: 'df' },
  {"table": {"head": ["Função", "Faz"], "rows": [["`linguagens()`", "o que esta máquina tem, e com qual ferramenta — `void` onde falta"], ["`compilar(caminho)`", "compila (ou acha no cache) e devolve o caminho da biblioteca"], ["`assinaturas(caminho)`", "as funções que a ponte leu da fonte, e as que deixou de fora com o motivo"], ["`carregar(caminho)`", "o mesmo que o `adopt` faz, como chamada"], ["`extensoes()`", "as extensões de cada ponte"]]}},
  {"h2": "Por que um processo, e não um motor embutido"},
  {"p": "A DataForge promete zero dependência no runtime. Um motor JavaScript embutido seria uma dependência binária enorme e, ainda assim, um JavaScript **diferente** do Node — sem `node:fs`, sem npm. A ponte usa o Node, a JVM e os compiladores que a máquina já tem, e diz quando não há. Java ainda não tem ponte: sem uma JVM para testar cada caso, uma ponte escrita aqui seria uma promessa sem prova."},
];

const headings = [{ id: 'rust-go-c-e-c', text: "Rust, Go, C e C++", level: 2 as const }, { id: 'javascript-e-typescript', text: "JavaScript e TypeScript", level: 2 as const }, { id: 'java', text: "Java", level: 2 as const }, { id: 'arcaneinterop', text: "Arcane.Interop", level: 2 as const }, { id: 'por-que-um-processo-e-nao-um-motor-embutido', text: "Por que um processo, e não um motor embutido", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Interoperabilidade"}
      description={"Rust, Go, C, C++, Java, JavaScript, TypeScript e Python pelo mesmo adopt — compilados e chamados de verdade, sem reescrever nada."}
      href={"/docs/tecnicas/interoperabilidade"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
