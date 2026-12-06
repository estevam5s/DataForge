// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/exercicios.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "63 · Processos e a ponte para Java",
  description: "2 exercícios: parallel processos, que usa os núcleos com a forma do parallel, e a ponte para Java.",
};

const blocos: Bloco[] = [
  {"p": "Nível: **Aplicações** · parallel processos, que usa os núcleos com a forma do parallel, e a ponte para Java · [todos os módulos](/docs/exercicios)"},
  { code: `python3 exercicios/run_all.py 63`, lang: 'bash' },
  {"h2": "Os exercícios"},
  {"table": {"head": ["#", "Título", "Enunciado"], "rows": [["[459](#459-parallel-processos-o-parallel-que-usa-os-nucleos)", "**'parallel processos:', o parallel que usa os núcleos**", "conte os números primos até 120 mil dividindo a faixa em"], ["[460](#460-a-ponte-para-java)", "**A ponte para Java**", "use uma classe Java (java/Juros.java) a partir do DataForge:"]]}},
  {"callout": {"tipo": "dica", "titulo": "Cada um traz a explicação junto", "texto": "Neste módulo, cada exercício vem com os conceitos, a saída esperada e sugestões para experimentar — tudo abaixo, e também em `.md` ao lado do `.df` no repositório."}},
  {"h2": "459 · 'parallel processos:', o parallel que usa os núcleos"},
  {"p": "**Enunciado.** conte os números primos até 120 mil dividindo a faixa em"},
  { code: `// quatro pedaços, cada um num processo, e confira que a soma dos pedaços
// é a mesma contagem feita de uma vez, em série.

action contar_primos(inicio, fim):
    total := 0
    cycle n from inicio to fim:
        given n smaller 2:
            skip
        primo := yes
        divisor := 2
        persist divisor * divisor smaller_eq n:
            given n % divisor is 0:
                primo := no
                halt
            divisor += 1
        given primo:
            total += 1
    yield total

// Cada linha é a CHAMADA de uma ação, e cada uma roda num processo
// próprio. Os argumentos são avaliados aqui, antes de começar; o bloco
// espera todas, e só então 'a', 'b', 'c' e 'd' passam a valer.
parallel processos:
    a := contar_primos(1, 30000)
    b := contar_primos(30001, 60000)
    c := contar_primos(60001, 90000)
    d := contar_primos(90001, 120000)

out $"por pedaço: {a}, {b}, {c}, {d}"
out $"no total:   {a + b + c + d}"

assert a is 3245, "há 3245 primos até 30 mil"
assert a + b + c + d is contar_primos(1, 120000)
assert a + b + c + d is 11301`, lang: 'df', title: `exercicios/63-processos-e-pontes/459_parallel_em_processos.df` },
  {"h3": "Por que existe"},
  {"p": "O `parallel:` comum roda cada instrução numa **thread**, e duas threads do Python não fazem conta ao mesmo tempo (o GIL; ver o exercício 238). Para usar os núcleos era preciso sair da sintaxe da linguagem e chamar `P.map_processos`. Agora a forma é a mesma do `parallel`, com uma palavra a mais:"},
  { code: `parallel processos:
    a := contar_primos(1, 30000)
    b := contar_primos(30001, 60000)`, lang: 'df' },
  {"h3": "As regras"},
  {"table": {"head": ["Regra", "Por quê"], "rows": [["cada linha é `nome := acao(args)` ou `acao(args)`", "o que atravessa para o outro processo é a **declaração** da ação e os argumentos (`travessia.py`); um `out` solto não tem declaração para enviar, e é recusado na leitura"], ["os argumentos são avaliados **antes**, em ordem", "um argumento com efeito não pode depender de qual processo chegou primeiro"], ["o bloco espera **todas**", "como o `parallel` comum: depois dele, os nomes valem"], ["um erro viaja até o `handle`, os demais em `e.outros`", "o mesmo contrato do `parallel` de threads"], ["`processos` é palavra **contextual**", "só conta entre `parallel` e `:`; `processos := 3` continua valendo"]]}},
  {"p": "Medido numa máquina de 10 núcleos, quatro faixas até 240 mil: **3,9 s** em processos contra **11,5 s** em série (2,9×). O ganho não chega a 4× porque cada processo começa do zero (importa o interpretador) e porque as faixas mais altas custam mais que as baixas."},
  {"h3": "Quando NÃO usar"},
  {"p": "Para trabalho que **espera** (rede, disco, banco), use o `parallel:` comum: threads esperam juntas sem pagar a partida de um processo."},
  {"h3": "Como rodar"},
  { code: `dataforge run exercicios/63-processos-e-pontes/459_parallel_em_processos.df`, lang: 'bash' },
  {"h2": "460 · A ponte para Java"},
  {"p": "**Enunciado.** use uma classe Java (java/Juros.java) a partir do DataForge:"},
  { code: `// chame os métodos estáticos, leia uma constante, construa um objeto, chame
// os métodos dele, e pegue com 'handle' uma exceção lançada no Java.
//
// A ponte precisa de um JDK (javac e java). Sem ele, o exercício diz isso e
// termina sem falhar — 'Arcane.Interop.linguagens()' responde sem levantar.

adopt Arcane.Interop as Interop

given Interop.linguagens()["java"] is void:
    out "sem JDK nesta máquina: a ponte para Java não tem como rodar aqui"
otherwise:
    J := adopt("./java/Juros.java")

    // métodos estáticos e uma constante pública
    out J.CASAS
    out J.montante(1000.0, 0.01, 12)
    assert J.montante(1000.0, 0.01, 12) is 1126.83
    // uma List<Double> do Java chega como Cluster
    meses := J.evolucao(100.0, 0.1, 3)
    out meses
    assert meses is [110.0, 121.0, 133.1]

    // a classe, chamada, constrói o objeto ('new Juros(500.0)')
    conta := J.Juros(500.0)
    conta.depositar(250.0)
    conta.render(0.02)
    out conta
    assert conta.getSaldo() is 765.0

    // a exceção do Java vira um erro da linguagem
    monitor:
        conta.depositar(-1.0)
        assert no, "não devia chegar aqui"
    handle Error as e:
        out "recusado:", e.mensagem
        assert "IllegalArgumentException" in e.mensagem`, lang: 'df', title: `exercicios/63-processos-e-pontes/460_ponte_para_java.df` },
  {"h3": "Como a ponte funciona"},
  { code: `adopt ./java/Juros.java as J
out J.montante(1000.0, 0.01, 12)      // método estático
conta := J.Juros(500.0)                // a classe, chamada, constrói
conta.depositar(250.0)                 // e o objeto responde`, lang: 'df' },
  {"p": "1. O arquivo é compilado com o `javac` da máquina para uma pasta de cache nomeada pelo **resumo do código** (`~/.dataforge/cache/java/`): mudou uma vírgula, compila de novo; não mudou, não compila. 2. Um processo `java` sobe no primeiro `adopt` e fica de pé até o programa terminar. Os dois lados conversam por linhas de JSON. 3. O `System.out.println` do Java sai **na ordem**, entre os `out` do DataForge."},
  {"h3": "O que atravessa"},
  {"table": {"head": ["do DataForge", "no Java", "de volta"], "rows": [["Integer", "`int`, `long`, `short`, `byte`", "Integer"], ["Float", "`double`, `float`", "Float"], ["String", "`String`, `char`", "String"], ["Boolean", "`boolean`", "Boolean"], ["Cluster", "array do tipo do parâmetro", "Cluster (de `List` e de array)"], ["—", "`Map`", "Vault"], ["objeto Java", "a mesma referência", "o objeto, que responde a métodos"]]}},
  {"p": "Com métodos sobrecarregados, vence o que **converte menos**: `somar(2, 3)` escolhe `somar(int, int)`, e `somar(2.5, 0.25)` escolhe `somar(double, double)`."},
  {"h3": "O que ela NÃO faz"},
  {"p": "Uma ação do DataForge não atravessa para o Java (um `Function<>` que chamasse de volta): o Java teria de chamar um processo que está parado esperando por ele. Um Vault também não, porque não há um tipo de destino que o receba sem adivinhação."},
  {"h3": "A capacidade"},
  {"p": "Num cofre do `Arcane.Capacidade`, `adopt ./x.java` exige a capacidade **`java`**: um processo da JVM tem disco, rede e reflexão."},
  {"h3": "Sem JDK"},
  {"p": "O exercício pergunta antes (`Arcane.Interop.linguagens()[\"java\"]`) e, sem JDK, diz isso e termina sem falhar. A ponte procura em `JAVA_HOME`, no `PATH`, no `java_home` do macOS e no Homebrew; um `java` sem `javac` (só o JRE) não basta."},
  {"h3": "Como rodar"},
  { code: `dataforge run exercicios/63-processos-e-pontes/460_ponte_para_java.df`, lang: 'bash' },
  {"hr": true},
  {"p": "Rode um isolado com `dataforge run exercicios/63-processos-e-pontes/459_parallel_em_processos.df`."},
];

const headings = [{ id: 'os-exercicios', text: "Os exercícios", level: 2 as const }, { id: '459-parallel-processos-o-parallel-que-usa-os-nucleos', text: "459 · 'parallel processos:', o parallel que usa os núcleos", level: 2 as const }, { id: 'por-que-existe', text: "Por que existe", level: 3 as const }, { id: 'as-regras', text: "As regras", level: 3 as const }, { id: 'quando-nao-usar', text: "Quando NÃO usar", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '460-a-ponte-para-java', text: "460 · A ponte para Java", level: 2 as const }, { id: 'como-a-ponte-funciona', text: "Como a ponte funciona", level: 3 as const }, { id: 'o-que-atravessa', text: "O que atravessa", level: 3 as const }, { id: 'o-que-ela-nao-faz', text: "O que ela NÃO faz", level: 3 as const }, { id: 'a-capacidade', text: "A capacidade", level: 3 as const }, { id: 'sem-jdk', text: "Sem JDK", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"63 · Processos e a ponte para Java"}
      description={"2 exercícios: parallel processos, que usa os núcleos com a forma do parallel, e a ponte para Java."}
      href={"/docs/exercicios/63-processos-e-pontes"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
