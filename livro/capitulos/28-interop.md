# Conversando com outras linguagens

Nenhuma linguagem vive sozinha. O código que resolve o seu problema pode
já existir: uma biblioteca de aprendizado de máquina em Python, um pacote
do npm, uma rotina numérica rápida em C, um módulo em Rust. O DataForge
conversa com sete outras linguagens pelo mesmo `adopt`: Python,
JavaScript, TypeScript, Rust, Go, C e C++. Este capítulo mostra como cada
ponte funciona, o que atravessa de um lado para o outro, e os limites de
cada uma.

Os exemplos deste capítulo foram executados com os compiladores e o
Node instalados na máquina em que o livro foi composto. Na sua, cada
ponte precisa da ferramenta correspondente, e o `adopt` diz qual falta.

## Por que integrar

Três razões aparecem na prática:

1. **Reaproveitar.** Uma biblioteca madura em outra linguagem resolve em
   uma linha o que levaria meses para reescrever.
2. **Velocidade.** O DataForge é interpretado. Um laço numérico apertado
   pode rodar cem vezes mais rápido compilado em C ou Rust; com a ponte,
   só esse trecho sai do DataForge.
3. **Convivência.** Um sistema existente em JavaScript ou Python pode
   ganhar partes novas em DataForge sem reescrever o que já funciona.

## Python: a ponte mais próxima

O DataForge roda sobre o Python, e por isso a ponte para ele é a mais
direta: não há cópia nem conversão. Um objeto Python **continua sendo o
objeto Python**, e funciona por protocolo: seus métodos são chamados,
seus índices são lidos, seus operadores funcionam.

```dataforge
adopt Python.collections as col
adopt Python.fractions as fr
adopt Python.textwrap as tw

contagem := col.Counter("abracadabra")
out contagem.most_common(2)

meio := fr.Fraction(1, 3) + fr.Fraction(1, 6)
out meio, meio * 4

out tw.shorten("um texto comprido que precisa ser encurtado", 25)
```

Com as bibliotecas científicas instaladas no Python, a mesma forma traz
o ecossistema inteiro: `adopt Python.numpy as np` e `np.array([1, 2,
3]) * 2` fazem a multiplicação vetorizada do numpy, sem laço nenhum em
DataForge. Quando a biblioteca não está instalada, a mensagem diz o
comando `pip` exato, apontando para o Python que o DataForge usa.

## Rust, Go, C e C++: código nativo

As quatro linguagens compiladas falam uma língua comum: a **ABI do C**,
o padrão de como funções compiladas recebem argumentos e devolvem
resultados. O DataForge usa essa ABI. Ao adotar um arquivo `.rs`, `.go`,
`.c` ou `.cpp`, a ponte:

1. compila o arquivo como **biblioteca dinâmica**, com o compilador real
   (`rustc`, `go`, `cc`, `c++`);
2. guarda o resultado num cache, nomeado pelo resumo criptográfico do
   código-fonte, para não recompilar na próxima vez (e recompilar se uma
   vírgula mudar);
3. lê as **assinaturas** das funções exportadas diretamente da fonte,
   com os tipos que o autor escreveu;
4. oferece cada função como uma ação comum.

Os quatro arquivos a seguir são gravados lado a lado e adotados por um
programa DataForge.

```rust arquivo=soma.rs
#[no_mangle]
pub extern "C" fn somar(a: i64, b: i64) -> i64 {
    a + b
}

#[no_mangle]
pub extern "C" fn media(a: f64, b: f64) -> f64 {
    (a + b) / 2.0
}
```

Em Rust, `#[no_mangle]` e `extern "C"` dizem ao compilador para exportar
a função com o nome e a convenção da ABI do C.

```go arquivo=fib.go
package main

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
```

Em Go, o comentário `//export` e o `import "C"` fazem o mesmo papel, e a
função `main` vazia é exigida pelo modo de compilação como biblioteca.

```c arquivo=mat.c
#include <stdint.h>

int64_t quadrado(int64_t x) {
    return x * x;
}

double hipotenusa(double a, double b) {
    double s = a * a + b * b, r = s;
    for (int i = 0; i < 30; i++) r = 0.5 * (r + s / r);
    return r;
}
```

```cpp arquivo=vet.cpp
#include <cstdint>
#include <numeric>
#include <vector>

extern "C" {
int64_t soma_ate(int64_t n) {
    std::vector<int64_t> v(n);
    std::iota(v.begin(), v.end(), 1);
    return std::accumulate(v.begin(), v.end(), (int64_t)0);
}
}
```

Em C++, as funções a exportar ficam dentro de `extern "C"`, que desliga
a decoração de nomes própria do C++.

```dataforge titulo=nativo.df
adopt ./soma.rs as R
adopt ./fib.go as G
adopt ./mat.c as M
adopt ./vet.cpp as V

out R.somar(40, 2), R.media(3.0, 4.0)
out G.Fib(50)
out M.quadrado(12), M.hipotenusa(3.0, 4.0)
out V.soma_ate(100)
```

### O que atravessa a fronteira

A ABI do C é estreita: ela conhece números, booleanos e ponteiros. A
ponte reconhece inteiros com e sem sinal de 8 a 64 bits, `f32` e `f64`,
`bool`, `size_t` e texto como `const char*` (`*const c_char` em Rust,
`*C.char` em Go). Uma `String` do Rust ou uma `string` do Go **não** são
da ABI do C, e uma função que as usa fica de fora do módulo, com o
motivo registrado. A aridade é conferida antes de chamar:

```dataforge
adopt ./soma.rs as R

monitor:
    R.somar(1)
handle Error as e:
    out e.mensagem
```

Um erro de compilação aparece com a mensagem do próprio compilador, na
linha do `adopt`.

### Quando vale a pena

Chamar uma função nativa custa uma passagem pela fronteira (converter os
argumentos, chamar, converter o resultado). Para uma soma, esse custo é
maior que a própria conta: não compensa. Compensa quando **cada chamada
faz muito trabalho**: processar um vetor inteiro, simular mil passos,
comprimir um arquivo. A regra é mandar para o lado nativo laços
inteiros, e não operações individuais.

## JavaScript e TypeScript

Para JavaScript e TypeScript, a ponte sobe um processo do **Node** no
primeiro `adopt` e conversa com ele por mensagens. Valores simples
(números, textos, booleanos, listas, objetos literais) atravessam
convertidos; funções, classes e instâncias ficam no Node e chegam como
**referências**, que podem ser chamadas e consultadas como objetos
daqui.

```javascript arquivo=calc.mjs
export function somar(a, b) {
  return a + b;
}

export class Conta {
  constructor(saldo) { this.saldo = saldo; }
  depositar(v) {
    this.saldo += v;
    console.log("  (JS) depositou", v);
    return this.saldo;
  }
}

export async function devagar(x) {
  return new Promise((ok) => setTimeout(() => ok(x * 10), 10));
}
```

```typescript arquivo=tipos.ts
export interface Pessoa { nome: string; idade: number }

export function saudar(p: Pessoa): string {
  return "oi, " + p.nome + " (" + p.idade + ")";
}
```

```dataforge titulo=web.df
adopt ./calc.mjs as Calc
adopt ./tipos.ts as Tipos
adopt JS.path as caminho

out Calc.somar(2, 3)
conta := Calc.Conta(100)
out conta.depositar(50)
out Calc.devagar(4)
out Tipos.saudar({"nome": "Ana", "idade": 30})
out caminho.join("pasta", "arquivo.txt")
```

Três detalhes: chamar uma **classe** constrói uma instância (como o `new`
do JavaScript); uma **Promise** é esperada antes de o resultado voltar;
e o `console.log` do JavaScript sai na ordem certa, intercalado com o
`out` do DataForge. `JS.nome` adota um módulo do Node ou um pacote do
npm instalado, procurado subindo as pastas até um `node_modules`.

O TypeScript roda pelo próprio Node, que apaga os tipos antes de
executar: `interface`, anotações e genéricos funcionam. O limite mais
importante da ponte: uma ação do DataForge não pode ser passada para o
JavaScript chamar de volta (`lista.map(lambda x: ...)` não funciona),
porque o Node teria de chamar um processo que está parado, esperando a
resposta dele.

## Descobrir o que a máquina tem

`Arcane.Interop` responde, sem levantar erros, quais pontes estão
disponíveis e com qual ferramenta:

```dataforge
adopt Arcane.Interop as I

cycle nome, ferramenta in I.linguagens():
    situacao := "disponível" given ferramenta isnt void otherwise "falta"
    out $"{nome:<12} {situacao}"
out I.extensoes()["nativo"]
```

## Segurança: pontes exigem permissão

Adotar código nativo ou JavaScript dá a esse código todo o poder do
sistema operacional: ele pode ler qualquer arquivo e abrir qualquer
conexão. Um programa que roda código de terceiros dentro do cofre de
capacidades (`Arcane.Capacidade`, capítulo {{cap:29-seguranca}}) não pode adotar `.c`,
`.rs` ou `JS.child_process` sem que a capacidade `nativo` ou
`javascript` tenha sido concedida explicitamente.

## Na prática: a biblioteca estatística do Python

A ponte com o Python não serve só para bibliotecas instaladas à parte. A
biblioteca padrão do Python, que está sempre disponível, tem módulos
maduros que complementam a do DataForge. O `statistics`, por exemplo,
tem regressão linear, correlação e a distribuição normal com a sua função
inversa, útil para calcular intervalos de confiança:

```dataforge
adopt Python.statistics as st

horas := [2.0, 3.5, 5.0, 6.0, 8.0, 9.5]
nota := [5.1, 6.0, 7.2, 7.4, 8.8, 9.1]

r := st.linear_regression(horas, nota)
out $"nota ≈ {r.intercept:.2f} + {r.slope:.2f} × horas"
out $"correlação: {st.correlation(horas, nota):.3f}"

normal := st.NormalDist(0.0, 1.0)
out $"z para 95% bicaudal: {normal.inv_cdf(0.975):.3f}"
out $"P(Z < 1.0) = {normal.cdf(1.0):.4f}"
```

O resultado da regressão é um objeto do Python, e os seus campos
(`intercept`, `slope`) são lidos como os de qualquer objeto do DataForge.
A ponte não converte nada: ela deixa o objeto ser o que é e o usa por
protocolo. É por isso que a mesma linha de `adopt` traz, numa máquina
com o numpy instalado, arrays com operações vetorizadas, sem uma linha de
código de adaptação.

## Resumo

- `adopt Python.x` usa qualquer biblioteca Python, sem cópia.
- `adopt ./arquivo.rs` (e `.go`, `.c`, `.cpp`) compila com o compilador
  real, guarda em cache e chama pela ABI do C; os tipos vêm da fonte.
- Atravessam números, booleanos e texto como `char*`; vale a pena quando
  cada chamada faz muito trabalho.
- `adopt ./x.mjs`, `./x.ts` e `JS.pacote` conversam com um processo do
  Node; funções e classes chegam por referência; Promises são esperadas.
- `Arcane.Interop.linguagens()` mostra o que a máquina tem.

## Para revisar

1. O que a ponte com o Python faz com um objeto que atravessa a fronteira?
2. Quando usar a ponte nativa (C, Rust) em vez da ponte com o Python?
3. Por que uma ação do DataForge não pode ser passada para o JavaScript chamar de volta?

## Exercícios

1. Escreva em C uma função que conte os números primos até `n` e compare
   o tempo com a mesma função escrita em DataForge.
2. Escreva em Rust uma função `fatorial(n: u64) -> u64` e chame-a para
   n de 1 a 20.
3. Use `adopt Python.statistics` para calcular a mediana e o desvio
   padrão de uma lista, e compare com `Arcane.Math`.
4. Escreva um módulo JavaScript com uma classe `Carrinho` e use-o a
   partir do DataForge.
5. Explique por que uma função Rust que recebe `String` não pode ser
   chamada pela ponte, e como reescrevê-la para que possa.
