# Exercicio 460 — A ponte para Java

## Enunciado

Use uma classe Java (`java/Juros.java`) a partir do DataForge: chame os
métodos estáticos, leia uma constante, construa um objeto, chame os métodos
dele, e pegue com `handle` uma exceção lançada no Java.

## Como a ponte funciona

```dataforge
adopt ./java/Juros.java as J
out J.montante(1000.0, 0.01, 12)      // método estático
conta := J.Juros(500.0)                // a classe, chamada, constrói
conta.depositar(250.0)                 // e o objeto responde
```

1. O arquivo é compilado com o `javac` da máquina para uma pasta de cache
   nomeada pelo **resumo do código** (`~/.dataforge/cache/java/`): mudou uma
   vírgula, compila de novo; não mudou, não compila.
2. Um processo `java` sobe no primeiro `adopt` e fica de pé até o programa
   terminar. Os dois lados conversam por linhas de JSON.
3. O `System.out.println` do Java sai **na ordem**, entre os `out` do
   DataForge.

## O que atravessa

| do DataForge | no Java | de volta |
|---|---|---|
| Integer | `int`, `long`, `short`, `byte` | Integer |
| Float | `double`, `float` | Float |
| String | `String`, `char` | String |
| Boolean | `boolean` | Boolean |
| Cluster | array do tipo do parâmetro | Cluster (de `List` e de array) |
| — | `Map` | Vault |
| objeto Java | a mesma referência | o objeto, que responde a métodos |

Com métodos sobrecarregados, vence o que **converte menos**: `somar(2, 3)`
escolhe `somar(int, int)`, e `somar(2.5, 0.25)` escolhe
`somar(double, double)`.

## O que ela NÃO faz

Uma ação do DataForge não atravessa para o Java (um `Function<>` que
chamasse de volta): o Java teria de chamar um processo que está parado
esperando por ele. Um Vault também não, porque não há um tipo de destino que
o receba sem adivinhação.

## A capacidade

Num cofre do `Arcane.Capacidade`, `adopt ./x.java` exige a capacidade
**`java`**: um processo da JVM tem disco, rede e reflexão.

## Sem JDK

O exercício pergunta antes (`Arcane.Interop.linguagens()["java"]`) e, sem
JDK, diz isso e termina sem falhar. A ponte procura em `JAVA_HOME`, no
`PATH`, no `java_home` do macOS e no Homebrew; um `java` sem `javac` (só o
JRE) não basta.

## Como rodar

```bash
dataforge run exercicios/63-processos-e-pontes/460_ponte_para_java.df
```
