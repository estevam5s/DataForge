# Exercicio 162 — Executando processos

## Enunciado

Rode comandos externos, trate a saída e os erros.

## Segurança primeiro

Por padrão, `Arcane.Process` **não passa pelo shell**:

```dataforge
Proc.run("echo ola")                    // sem shell
Proc.run(["echo", "texto com espacos"]) // lista: mais seguro ainda
Proc.run("...", shell := yes)           // shell, conscientemente
```

Sem shell, não há injeção: `rm -rf /` dentro de uma variável vira um argumento
literal, não um comando. Só ligue `shell := yes` quando precisar de pipes,
redirecionamentos ou expansão de `*` — e nunca com texto vindo do usuário.

## O resultado

`run` sempre devolve um `ProcessResult`, mesmo quando falha:

| Campo | Contém |
|-------|--------|
| `stdout` | a saída padrão |
| `stderr` | a saída de erro |
| `exit_code` | 0 = sucesso |
| `ok` | `yes` se o código foi 0 |
| `failed` | o oposto de `ok` |
| `lines` | `stdout` já separado em linhas |

Um comando inexistente devolve `exit_code` **127** em vez de derrubar o
programa. Isso é deliberado: falha de processo externo é um resultado esperado,
não uma exceção.

E é 127 nos três sistemas. O Windows não devolve código nenhum nesse caso — ele
levanta um erro de sistema —, e `Arcane.Process` traduz. Quem escreve não
precisa saber de qual lado está.

```dataforge
adopt Arcane.Process as Proc

r := Proc.run("comando_inexistente")
given r.failed:
    out $"nao rolou: {r.stderr}"
```

## Atalhos

```dataforge
Proc.capture("echo x")     // só o stdout, sem a quebra final
Proc.check("test -f x")    // só yes/no
Proc.exit_code("cmd")      // só o número
Proc.exists("git")         // o programa está instalado?
```

## Enviar entrada

```dataforge
adopt Arcane.Process as Proc

Proc.run("sort", input_text := "c\na\nb")
```

Útil para alimentar um filtro sem escrever arquivo temporário.

## Encadear

```dataforge
adopt Arcane.Process as Proc

Proc.pipeline(["echo zebra", "sort"])
```

A saída de cada comando vira a entrada do próximo, e a cadeia **para no primeiro
que falhar** — devolvendo o resultado daquele, não um sucesso enganoso.

## Tempo limite

```dataforge
adopt Arcane.Process as Proc

Proc.run("sleep 5", timeout := 1)     // ok = no, timed_out = yes
// (no Windows: "timeout 5")
```

Sempre ponha timeout em comando que fala com a rede. Sem ele, um servidor que
não responde trava seu programa indefinidamente.

## Processos em segundo plano

```dataforge
adopt Arcane.Process as Proc

p := Proc.spawn("sleep 30")
// ... o programa continua
out Proc.is_running(p)   // yes
Proc.terminate(p)      // pede para encerrar (SIGTERM)
r := Proc.wait(p)      // espera e colhe o resultado
out Proc.is_running(p)   // no
```

## O comando externo é onde o programa deixa de ser portátil

Tudo o mais em DataForge roda igual nos três sistemas. Chamar um programa de
fora é a fronteira: `echo` existe no Linux e no macOS como arquivo executável e
no Windows é embutido do interpretador de comandos, `cat` se chama `more`, e
`sleep` se chama `timeout` — e o `timeout` do Windows recusa entrada
redirecionada e sai na hora, então quem precisa de uma espera de verdade usa
`ping` para o próprio computador.

A resposta não é fingir que dá no mesmo. É decidir **uma vez**, no topo, e
escrever o resto igual:

```dataforge
adopt Arcane.OS as OS

steady WINDOWS := OS.is_windows()
steady ECO := "cmd /c echo" given WINDOWS otherwise "echo"
steady DEMORA := "ping -n 6 127.0.0.1" given WINDOWS otherwise "sleep 5"
```

`sort` é uma das poucas exceções: existe com o mesmo nome nos dois e lê da
entrada padrão. Por isso o exercício o usa para mostrar `input_text` e
`pipeline`.

E há um detalhe que a lista **não** resolve: no Windows, `cmd` reprocessa a
linha que recebe e devolve as aspas junto com o texto. Passar uma lista garante
que o argumento chega **inteiro** ao programa — não garante o que o programa do
outro lado faz com ele depois.

## Saída esperada

```
saida:  ola do processo
codigo: 0
ok:     yes

capture: 'direto'

inexistente -> codigo 127, ok=no

xyz existe?  no

lista: texto com espacos
stdin ordenado: [a, b, c]

pipeline: zebra

com timeout: ok=no
```

Idêntico nos três sistemas — e é por isso que o exercício decide os comandos
**uma vez**, no topo.

## Experimente

- Rode `git log --oneline -5` e mostre os commits formatados.
- Rode o exercício no outro sistema operacional e veja o que muda.
- Escreva `action tem_git()` usando `Proc.exists`.
- Compare `run` com `shell := yes` e sem, num comando com `*`.
