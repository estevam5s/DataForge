// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/exercicios.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "62 · Programas completos",
  description: "50 exercícios: cinquenta programas maiores — loja, banco, jogos, análise de log, DDD, painéis — que conferem o próprio resultado.",
};

const blocos: Bloco[] = [
  {"p": "Nível: **Aplicações** · cinquenta programas maiores — loja, banco, jogos, análise de log, DDD, painéis — que conferem o próprio resultado · [todos os módulos](/docs/exercicios)"},
  { code: `python3 exercicios/run_all.py 62`, lang: 'bash' },
  {"h2": "Os exercícios"},
  {"table": {"head": ["#", "Título", "Enunciado"], "rows": [["[409](#409-ola-mundo)", "**Olá, mundo**", "o menor programa DataForge. 'out' escreve uma linha na"], ["[410](#410-variaveis-e-tipos)", "**Variáveis e tipos**", "dê nomes a valores de cada tipo básico, declare constantes,"], ["[411](#411-decisoes)", "**Decisões**", "classifique uma idade em faixas com given/orif/otherwise,"], ["[412](#412-lacos)", "**Laços**", "conte com cycle from..to (com e sem step), percorra uma"], ["[413](#413-acoes)", "**Ações**", "declare ações com e sem retorno, com parâmetro padrão,"], ["[414](#414-blueprints-e-objetos)", "**Blueprints e objetos**", "crie objetos a partir de blueprints, guarde estado por"], ["[415](#415-tratar-erros)", "**Tratar erros**", "capture um erro com monitor/handle, garanta a limpeza com"], ["[416](#416-pipelines-de-dados)", "**Pipelines de dados**", "filtre com sift, transforme com morph e encadeie os dois"], ["[417](#417-demonstracao-completa)", "**Demonstração completa**", "um catálogo de produtos que usa trait e blueprint, regra"], ["[418](#418-matematica)", "**Matemática**", "use as constantes e as funções matemáticas embutidas,"], ["[419](#419-manipulacao-de-texto)", "**Manipulação de texto**", "separe e junte palavras, conte ocorrências, monte uma tabela"], ["[420](#420-colecoes-avancadas)", "**Coleções avançadas**", "combine listas com zip e enumerate, use uma lista como pilha"], ["[421](#421-recursao-e-algoritmos)", "**Recursão e algoritmos**", "escreva Fibonacci (recursivo e iterativo), fatorial, Torres"], ["[422](#422-tratamento-de-erros-avancado)", "**Tratamento de Erros Avançado**", "valide entradas com erros próprios, trate falhas em"], ["[423](#423-programacao-funcional)", "**Programação funcional**", "aplique funções a listas, componha funções, fabrique"], ["[424](#424-heranca-e-polimorfismo)", "**Herança e polimorfismo**", "monte uma hierarquia de formas (cada uma calcula a própria"], ["[425](#425-padroes-de-projeto)", "**Padrões de projeto**", "implemente seis padrões clássicos — configuração única,"], ["[426](#426-estruturas-de-dados)", "**Estruturas de dados**", "escreva à mão uma lista encadeada, uma pilha (e use-a para"], ["[427](#427-processamento-de-dados)", "**Processamento de dados**", "calcule a receita de cada venda, agrupe por produto, ache as"], ["[428](#428-match-e-controle-de-fluxo)", "**Match e controle de fluxo**", "use match para uma calculadora, um conversor de unidades e os"], ["[429](#429-constantes-e-utilitarios)", "**Constantes e utilitários**", "declare constantes, apague nomes, congele e descongele uma"], ["[430](#430-closures-avancadas)", "**Closures avançadas**", "crie contadores e acumuladores que guardam estado, fabrique"], ["[431](#431-sistema-de-notas)", "**Sistema de notas**", "um sistema de notas com alunos, disciplinas, notas e faltas;"], ["[432](#432-matematica-e-ciencia)", "**Matemática e ciência**", "ache primos, a sequência de Collatz, o triângulo de Pascal,"], ["[433](#433-jogos-e-simulacoes)", "**Jogos e simulações**", "simule o Jogo da Vida de Conway com um planador, lance um"], ["[434](#434-um-banco-de-dados-em-memoria)", "**Um banco de dados em memória**", "escreva um banco de dados mínimo com tabelas, inserção,"], ["[435](#435-loja-virtual)", "**Loja virtual**", "uma loja com produtos e estoque, carrinho, cupons de desconto"], ["[436](#436-gerenciador-de-tarefas)", "**Gerenciador de tarefas**", "tarefas com prioridade, prazo e subtarefas; acompanhe o"], ["[437](#437-calculadora-cientifica)", "**Calculadora científica**", "uma calculadora com primos, Collatz, conversões de"], ["[438](#438-sistema-bancario)", "**Sistema bancário**", "um banco com contas corrente e poupança, depósitos, saques"], ["[439](#439-uma-vitrine-de-recursos)", "**Uma vitrine de recursos**", "um programa que passa por quase toda a linguagem — tipos,"], ["[440](#440-metodos-de-texto)", "**Métodos de texto**", "use as funções e os métodos de texto da linguagem para"], ["[441](#441-expressoes-regulares)", "**Expressões regulares**", "valide e-mails, ache datas, limpe espaços, mascare telefones,"], ["[442](#442-erros-avancados)", "**Erros avançados**", "use guard e validate para sair cedo, retry para tentar de"], ["[443](#443-programacao-funcional-avancada)", "**Programação funcional avançada**", "componha funções (compose e pipe_fn), negue um predicado,"], ["[444](#444-matematica-e-estatistica)", "**Matemática e estatística**", "use as funções matemáticas embutidas (raízes, logaritmos,"], ["[445](#445-colecoes-e-tipos)", "**Coleções e tipos**", "use as funções e os métodos de lista e de vault (pegar"], ["[446](#446-eventos-e-estados)", "**Eventos e estados**", "observe uma coleção, encadeie etapas de pipeline, monte um"], ["[447](#447-testes-com-o-crucible)", "**Testes com o Crucible**", "escreva suítes de teste com as palavras da linguagem"], ["[448](#448-programacao-modular)", "**Programação modular**", "use um módulo da biblioteca (Arcane.Math), um módulo seu"], ["[449](#449-analise-de-um-log-de-servidor)", "**Análise de um log de servidor**", "um servidor escreveu um log de acesso. Extraia cada linha"], ["[450](#450-cofre-e-arquivos)", "**Cofre e arquivos**", ""], ["[451](#451-aprendizado-de-maquina-do-dado-ao-modelo-salvo)", "**Aprendizado de máquina, do dado ao modelo salvo**", ""], ["[452](#452-cenarios-de-teste-com-o-crucible)", "**Cenários de teste com o Crucible**", ""], ["[453](#453-arcanedominio-ddd-com-as-distincoes-cobradas)", "**Arcane.Dominio — DDD com as distincoes COBRADAS**", ""], ["[454](#454-arcaneestrutura-layout-binario-com-nome-e-o-ponteiro)", "**Arcane.Estrutura — layout binario com nome, e o ponteiro**", ""], ["[455](#455-arcanereativo-valores-que-avisam-quando-mudam)", "**Arcane.Reativo — valores que avisam quando mudam**", ""], ["[456](#456-arcanetelegram-um-bot-completo-testado-sem-token-e-sem-rede)", "**Arcane.Telegram — um bot completo, testado sem token e sem rede**", ""], ["[457](#457-vitrine-um-painel-de-vendas-completo)", "**Vitrine — um painel de vendas completo**", ""], ["[458](#458-vitrine-um-painel-financeiro-de-verdade)", "**Vitrine — um painel financeiro de verdade**", ""]]}},
  {"callout": {"tipo": "dica", "titulo": "Cada um traz a explicação junto", "texto": "Neste módulo, cada exercício vem com os conceitos, a saída esperada e sugestões para experimentar — tudo abaixo, e também em `.md` ao lado do `.df` no repositório."}},
  {"h2": "409 · Olá, mundo"},
  {"p": "**Enunciado.** o menor programa DataForge. 'out' escreve uma linha na"},
  { code: `// saída; um texto entre aspas é um valor do tipo String.

saudacao := "Olá, mundo!"
out saudacao
out "Bem-vindo à linguagem DataForge."

assert typeof saudacao is "String"
assert len(saudacao) is 11`, lang: 'df', title: `exercicios/62-programas-completos/409_ola_mundo.df` },
  {"p": "O menor programa DataForge. 'out' escreve uma linha na saída; um texto entre aspas é um valor do tipo String."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["o básico da linguagem"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert typeof saudacao is "String"
assert len(saudacao) is 11`, lang: 'df', title: `trecho de 409_ola_mundo.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 409_ola_mundo.df`, lang: 'bash' },
  {"h2": "410 · Variáveis e tipos"},
  {"p": "**Enunciado.** dê nomes a valores de cada tipo básico, declare constantes,"},
  { code: `// pergunte o tipo de cada um com 'typeof' e converta texto em número.

// Atribuição direta: sem let, var ou const
nome := "DataForge"
versao := 2
pi := 3.14159
e_otima := yes
nada := void

out "Linguagem: " + nome
out "Versão: " + versao
out "Pi: " + pi
out "Ótima? " + e_otima
// 'void' é o único valor que '+' não transforma em texto: um valor
// ausente imprimiria a palavra "void" onde devia estar o de verdade, e
// isso seria um defeito sem mensagem nenhuma. A interpolação mostra o
// que houver, de propósito:
out $"Nada: {nada}"
// ...ou dê um padrão:  "Nada: " + (nada ?? "-")

// Constantes (não podem receber outro valor)
steady MAX_USUARIOS := 1000
steady NOME_DO_APP := "MeuApp"
out "Máximo de usuários: " + MAX_USUARIOS
out "App: " + NOME_DO_APP

// Os tipos
out "tipo de nome: " + typeof nome
out "tipo de versao: " + typeof versao
out "tipo de pi: " + typeof pi
out "tipo de e_otima: " + typeof e_otima
out "tipo de nada: " + typeof nada

// Conversão
texto := "42"
numero := cast texto as int
out "texto convertido em inteiro: " + numero
out "tipo depois da conversão: " + typeof numero

// Clusters (listas)
frutas := ["maçã", "banana", "caju", "manga"]
out "Frutas: " + frutas
out "Primeira fruta: " + frutas[0]
out "Quantas: " + len(frutas)

// Vaults (dicionários)
pessoa := {"nome": "Ana", "idade": 30, "cidade": "Recife"}
out "Pessoa: " + pessoa

assert typeof versao is "Integer" and typeof pi is "Float"
assert typeof e_otima is "Boolean" and typeof nada is "Void"
assert numero + 1 is 43
assert frutas[-1] is "manga" and pessoa["cidade"] is "Recife"`, lang: 'df', title: `exercicios/62-programas-completos/410_variaveis_e_tipos.df` },
  {"p": "Dê nomes a valores de cada tipo básico, declare constantes, pergunte o tipo de cada um com 'typeof' e converta texto em número."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["constantes"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert typeof versao is "Integer" and typeof pi is "Float"
assert typeof e_otima is "Boolean" and typeof nada is "Void"
assert numero + 1 is 43
assert frutas[-1] is "manga" and pessoa["cidade"] is "Recife"`, lang: 'df', title: `trecho de 410_variaveis_e_tipos.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 410_variaveis_e_tipos.df`, lang: 'bash' },
  {"h2": "411 · Decisões"},
  {"p": "**Enunciado.** classifique uma idade em faixas com given/orif/otherwise,"},
  { code: `// combine condições com and/not, escolha pelo valor com match e dê uma
// nota a uma pontuação, guardando cada resposta para conferir no fim.

// ── given / orif / otherwise ──
idade := 25
faixa := ""
given idade smaller 13:
    faixa := "criança"
orif idade smaller 18:
    faixa := "adolescente"
orif idade smaller 65:
    faixa := "adulto"
otherwise:
    faixa := "idoso"
out "Faixa: " + faixa

// ── Comparações ──
x := 10
y := 20
given x is 10:
    out "x é exatamente 10"
given x isnt y:
    out "x é diferente de y"
given y bigger x:
    out "y é maior que x"
given x smaller y:
    out "x é menor que y"

// ── Operadores lógicos ──
tem_ingresso := yes
e_vip := no
acesso := ""
given tem_ingresso and e_vip:
    acesso := "VIP"
orif tem_ingresso and not e_vip:
    acesso := "comum"
otherwise:
    acesso := "negado"
out "Acesso: " + acesso

// ── match: escolher pelo valor ──
dia := "segunda"
mensagem := ""
match dia:
    point "segunda":
        mensagem := "Começo da semana de trabalho!"
    point "sexta":
        mensagem := "Quase fim de semana!"
    point "sábado":
        mensagem := "Fim de semana!"
    point "domingo":
        mensagem := "Dia de descanso"
    default:
        mensagem := "Dia comum: " + dia
out mensagem

// ── Condições aninhadas ──
pontos := 85
conceito := ""
given pontos bigger_eq 90:
    conceito := "A"
orif pontos bigger_eq 80:
    conceito := "B"
    given pontos bigger_eq 85:
        conceito := "B+"
orif pontos bigger_eq 70:
    conceito := "C"
otherwise:
    conceito := "F"
out "Conceito: " + conceito

assert faixa is "adulto"
assert acesso is "comum"
assert mensagem is "Começo da semana de trabalho!"
assert conceito is "B+"`, lang: 'df', title: `exercicios/62-programas-completos/411_decisoes.df` },
  {"p": "Classifique uma idade em faixas com given/orif/otherwise, combine condições com and/not, escolha pelo valor com match e dê uma nota a uma pontuação, guardando cada resposta para conferir no fim."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["casamento de padrões", "decisões"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert faixa is "adulto"
assert acesso is "comum"
assert mensagem is "Começo da semana de trabalho!"
assert conceito is "B+"`, lang: 'df', title: `trecho de 411_decisoes.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 411_decisoes.df`, lang: 'bash' },
  {"h2": "412 · Laços"},
  {"p": "**Enunciado.** conte com cycle from..to (com e sem step), percorra uma"},
  { code: `// lista, pare com halt, pule com skip, faça uma contagem regressiva com
// persist e escreva o FizzBuzz, guardando os resultados para conferir.

out "=== Contando de 1 a 5 ==="
contados := []
cycle i from 1 to 5:
    contados.append(i)
out contados

out "=== Pares de 2 a 10 ==="
pares := []
cycle i from 2 to 10 step 2:
    pares.append(i)
out pares

out "=== Percorrendo uma lista ==="
cores := ["vermelho", "verde", "azul", "amarelo"]
cycle cor in cores:
    out "  cor: " + cor

out "=== O primeiro número maior que 5 ==="
numeros := [2, 4, 6, 8, 10]
achado := void
cycle n in numeros:
    given n bigger 5:
        achado := n
        halt
out $"  achado: {achado}"

out "=== Só os ímpares (skip nos pares) ==="
impares := []
cycle i from 1 to 10:
    given i % 2 is 0:
        skip
    impares.append(i)
out impares

out "=== Contagem regressiva ==="
contagem := 5
regressiva := []
persist contagem bigger 0:
    regressiva.append(contagem)
    contagem := contagem - 1
out regressiva
out "  Decolar!"

out "=== Tabuada (3x3) ==="
cycle i from 1 to 3:
    cycle j from 1 to 3:
        out "  " + i + " x " + j + " = " + (i * j)

out "=== FizzBuzz (1 a 15) ==="
fizzbuzz := []
cycle i from 1 to 15:
    given i % 15 is 0:
        fizzbuzz.append("FizzBuzz")
    orif i % 3 is 0:
        fizzbuzz.append("Fizz")
    orif i % 5 is 0:
        fizzbuzz.append("Buzz")
    otherwise:
        fizzbuzz.append(str(i))
out ", ".join(fizzbuzz)

assert contados is [1, 2, 3, 4, 5]
assert pares is [2, 4, 6, 8, 10]
assert achado is 6
assert impares is [1, 3, 5, 7, 9]
assert regressiva is [5, 4, 3, 2, 1]
assert fizzbuzz[14] is "FizzBuzz" and fizzbuzz[2] is "Fizz" and fizzbuzz[4] is "Buzz"`, lang: 'df', title: `exercicios/62-programas-completos/412_lacos.df` },
  {"p": "Conte com cycle from..to (com e sem step), percorra uma lista, pare com halt, pule com skip, faça uma contagem regressiva com persist e escreva o FizzBuzz, guardando os resultados para conferir."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["decisões", "laços"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert contados is [1, 2, 3, 4, 5]
assert pares is [2, 4, 6, 8, 10]
assert achado is 6
assert impares is [1, 3, 5, 7, 9]
assert regressiva is [5, 4, 3, 2, 1]
assert fizzbuzz[14] is "FizzBuzz" and fizzbuzz[2] is "Fizz" and fizzbuzz[4] is "Buzz"`, lang: 'df', title: `trecho de 412_lacos.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 412_lacos.df`, lang: 'bash' },
  {"h2": "413 · Ações"},
  {"p": "**Enunciado.** declare ações com e sem retorno, com parâmetro padrão,"},
  { code: `// recursivas e passadas como valor, e confira cada resultado.

// ── Uma ação simples ──
action saudar(nome):
    out "Olá, " + nome + "!"

saudar("mundo")
saudar("DataForge")

// ── Com valor de retorno (yield) ──
action somar(a, b):
    yield a + b

resultado := somar(10, 20)
out "10 + 20 = " + resultado

// ── Com parâmetro padrão ──
action potencia(base, expoente := 2):
    yield base ** expoente

out "3^2 = " + potencia(3)
out "2^8 = " + potencia(2, 8)

// ── Recursiva ──
action fatorial(n):
    given n smaller_eq 1:
        yield 1
    yield n * fatorial(n - 1)

out "5! = " + fatorial(5)
out "10! = " + fatorial(10)

// ── Ações são valores ──
action aplicar(funcao, valor):
    yield funcao(valor)

action dobro(x):
    yield x * 2

action quadrado(x):
    yield x * x

out "dobro(5) = " + aplicar(dobro, 5)
out "quadrado(5) = " + aplicar(quadrado, 5)

// ── Fibonacci, com laço ──
action fibonacci(n):
    given n smaller_eq 0:
        yield 0
    given n is 1:
        yield 1
    a := 0
    b := 1
    cycle i from 2 to n:
        proximo := a + b
        a := b
        b := proximo
    yield b

out "fibonacci(10) = " + fibonacci(10)
out "fibonacci(20) = " + fibonacci(20)

// ── Várias contas de uma vez ──
action contas(x, y):
    yield {"soma": x + y, "diferenca": x - y, "produto": x * y,
        "divisao": x / y}

out "Contas com 15 e 4: " + contas(15, 4)

assert resultado is 30
assert potencia(3) is 9 and potencia(2, 8) is 256
assert fatorial(10) is 3628800
assert aplicar(dobro, 5) is 10 and aplicar(quadrado, 5) is 25
assert fibonacci(20) is 6765
assert contas(15, 4)["divisao"] is 3.75`, lang: 'df', title: `exercicios/62-programas-completos/413_acoes.df` },
  {"p": "Declare ações com e sem retorno, com parâmetro padrão, recursivas e passadas como valor, e confira cada resultado."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert resultado is 30
assert potencia(3) is 9 and potencia(2, 8) is 256
assert fatorial(10) is 3628800
assert aplicar(dobro, 5) is 10 and aplicar(quadrado, 5) is 25
assert fibonacci(20) is 6765
assert contas(15, 4)["divisao"] is 3.75`, lang: 'df', title: `trecho de 413_acoes.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 413_acoes.df`, lang: 'bash' },
  {"h2": "414 · Blueprints e objetos"},
  {"p": "**Enunciado.** crie objetos a partir de blueprints, guarde estado por"},
  { code: `// instância e por blueprint (static), use herança com 'extends' e monte
// uma lista de tarefas, conferindo o estado de cada objeto no fim.

// ── Um blueprint simples ──
blueprint Animal:
    action setup(nome, som):
        self.nome := nome
        self.som := som

    action falar():
        yield self.nome + " faz: " + self.som

gato := spawn Animal("Gato", "Miau!")
cachorro := spawn Animal("Cachorro", "Au au!")
out gato.falar()
out cachorro.falar()

// ── Estado por instância e por blueprint ──
blueprint Contador:
    static total := 0

    action setup(nome):
        self.nome := nome
        self.contagem := 0
        Contador.total := Contador.total + 1

    action incrementar():
        self.contagem := self.contagem + 1

a := spawn Contador("A")
b := spawn Contador("B")
a.incrementar()
a.incrementar()
a.incrementar()
b.incrementar()
out "Contador A: " + a.contagem
out "Contador B: " + b.contagem
out "Contadores criados: " + Contador.total

// ── Herança: 'extends' (a forma antiga, 'blueprint Circulo(Forma)', ainda
//    vale, mas se confunde com os parâmetros do construtor) ──
blueprint Forma:
    // Cada forma concreta troca esta ação pela sua; a mãe a declara para
    // que 'descrever' possa chamá-la — e o 'check' saber que ela existe.
    action area():
        yield 0

    action descrever():
        yield "uma forma de área " + round(self.area(), 2)

blueprint Circulo extends Forma:
    action setup(raio):
        self.raio := raio

    action area():
        yield 3.14159 * self.raio * self.raio

blueprint Retangulo extends Forma:
    action setup(largura, altura):
        self.largura := largura
        self.altura := altura

    action area():
        yield self.largura * self.altura

    action perimetro():
        yield 2 * (self.largura + self.altura)

circulo := spawn Circulo(5)
retangulo := spawn Retangulo(4, 6)
out "Círculo: " + circulo.descrever()
out "Retângulo: " + retangulo.descrever()
out "Perímetro do retângulo: " + retangulo.perimetro()

// ── Um objeto com comportamento ──
blueprint ListaDeTarefas:
    action setup(titulo):
        self.titulo := titulo
        self.pendentes := []
        self.feitas := []

    action adicionar(tarefa):
        self.pendentes.append(tarefa)

    action concluir(tarefa):
        given tarefa in self.pendentes:
            self.pendentes.remove(tarefa)
            self.feitas.append(tarefa)
            yield yes
        yield no

    action mostrar():
        out "── " + self.titulo + " ──"
        cycle t in self.pendentes:
            out "  [ ] " + t
        cycle t in self.feitas:
            out "  [x] " + t

tarefas := spawn ListaDeTarefas("Minhas tarefas")
tarefas.adicionar("Aprender DataForge")
tarefas.adicionar("Fazer um projeto")
tarefas.adicionar("Publicar")
concluiu := tarefas.concluir("Aprender DataForge")
nao_existe := tarefas.concluir("Tarefa que não existe")
tarefas.mostrar()

assert a.contagem is 3 and b.contagem is 1 and Contador.total is 2
assert instanceof(circulo, Forma) and instanceof(retangulo, Forma)
assert round(circulo.area(), 2) is 78.54 and retangulo.area() is 24
assert concluiu and not nao_existe
assert tarefas.feitas is ["Aprender DataForge"] and len(tarefas.pendentes) is 2`, lang: 'df', title: `exercicios/62-programas-completos/414_blueprints_e_objetos.df` },
  {"p": "Crie objetos a partir de blueprints, guarde estado por instância e por blueprint (static), use herança com 'extends' e monte uma lista de tarefas, conferindo o estado de cada objeto no fim."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "herança", "laços", "membros estáticos", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert a.contagem is 3 and b.contagem is 1 and Contador.total is 2
assert instanceof(circulo, Forma) and instanceof(retangulo, Forma)
assert round(circulo.area(), 2) is 78.54 and retangulo.area() is 24
assert concluiu and not nao_existe
assert tarefas.feitas is ["Aprender DataForge"] and len(tarefas.pendentes) is 2`, lang: 'df', title: `trecho de 414_blueprints_e_objetos.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 414_blueprints_e_objetos.df`, lang: 'bash' },
  {"h2": "415 · Tratar erros"},
  {"p": "**Enunciado.** capture um erro com monitor/handle, garanta a limpeza com"},
  { code: `// ensure, levante erros próprios com trigger, aninhe tratamentos e trate
// o erro de cada volta de um laço sem interromper as outras.

registro := []

out "=== monitor, handle e ensure ==="
monitor:
    resultado := 10 / 0
    registro.append("não chega aqui")
handle Error as e:
    out "capturado: " + e.mensagem
    registro.append("capturou a divisão")
ensure:
    registro.append("limpeza")

out "=== Erros próprios ==="
action validar_idade(idade):
    given idade smaller 0:
        trigger "a idade não pode ser negativa"
    given idade bigger 150:
        trigger "idade fora do plausível"
    yield idade

monitor:
    valida := validar_idade(25)
    out "idade válida: " + valida
    validar_idade(-5)
handle Error as e:
    out "validação falhou: " + e.mensagem
    registro.append("idade negativa")

out "=== Tratamento aninhado ==="
monitor:
    monitor:
        trigger "erro de dentro"
    handle Error as e:
        registro.append("dentro: " + e.mensagem)
    registro.append("fora continua")
handle Error as e:
    registro.append("fora não deveria capturar")

out "=== Um erro por volta ==="
itens := [10, 20, 0, 30, 40]
resultados := []
cycle item in itens:
    monitor:
        resultados.append(100 / item)
    handle Error:
        resultados.append(void)
out resultados
out registro

assert registro[0] is "capturou a divisão" and registro[1] is "limpeza"
assert "idade negativa" in registro
assert "dentro: erro de dentro" in registro and "fora continua" in registro
assert "fora não deveria capturar" not in registro
assert resultados[2] is void and resultados[0] is 10.0 and len(resultados) is 5`, lang: 'df', title: `exercicios/62-programas-completos/415_tratar_erros.df` },
  {"p": "Capture um erro com monitor/handle, garanta a limpeza com ensure, levante erros próprios com trigger, aninhe tratamentos e trate o erro de cada volta de um laço sem interromper as outras."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "laços", "tratamento de erros"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert registro[0] is "capturou a divisão" and registro[1] is "limpeza"
assert "idade negativa" in registro
assert "dentro: erro de dentro" in registro and "fora continua" in registro
assert "fora não deveria capturar" not in registro
assert resultados[2] is void and resultados[0] is 10.0 and len(resultados) is 5`, lang: 'df', title: `trecho de 415_tratar_erros.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 415_tratar_erros.df`, lang: 'bash' },
  {"h2": "416 · Pipelines de dados"},
  {"p": "**Enunciado.** filtre com sift, transforme com morph e encadeie os dois"},
  { code: `// com >>; use as embutidas de coleção (sum, min, max, sorted, unique,
// flatten) sobre números, palavras e notas de uma turma.

numeros := [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
pares := numeros >> sift n: n % 2 is 0
quadrados := numeros >> morph n: n * n
pares_dobrados := numeros >> sift n: n % 2 is 0 >> morph n: n * 2
out "Pares: " + pares
out "Quadrados: " + quadrados
out "Pares dobrados: " + pares_dobrados

palavras := ["olá", "mundo", "dataforge", "é", "ótima"]
maiusculas := palavras >> morph p: upper(p)
longas := palavras >> sift p: len(p) bigger 4
out "Maiúsculas: " + maiusculas
out "Longas: " + longas

dados := [23, 45, 12, 67, 34, 89, 56, 78, 91, 15]
out $"soma {sum(dados)}, mínimo {min(dados)}, máximo {max(dados)}"
out "Ordenados: " + sorted(dados)
altos := dados >> sift x: x bigger 50
out "Acima de 50: " + altos

notas := [85, 92, 78, 95, 88, 76, 91, 83, 97, 72]
aprovados := notas >> sift g: g bigger_eq 80
destaque := notas >> sift g: g bigger_eq 90
com_bonus := notas >> morph g: min(100, g + 5)
out "Aprovados: " + aprovados
out "Destaque: " + destaque
out "Com bônus: " + com_bonus

itens := [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]
aninhada := [[1, 2], [3, [4, 5]], [6]]
out "Sem repetição: " + sorted(unique(itens))
out "Achatada: " + flatten(aninhada)

assert pares is [2, 4, 6, 8, 10] and pares_dobrados is [4, 8, 12, 16, 20]
assert quadrados[-1] is 100
assert longas is ["mundo", "dataforge", "ótima"]
assert sum(dados) is 510 and altos is [67, 89, 56, 78, 91]
assert len(aprovados) is 7 and destaque is [92, 95, 91, 97]
assert max(com_bonus) is 100
assert sorted(unique(itens)) is [1, 2, 3, 4, 5, 6, 9]
assert flatten(aninhada) is [1, 2, 3, 4, 5, 6]`, lang: 'df', title: `exercicios/62-programas-completos/416_pipelines_de_dados.df` },
  {"p": "Filtre com sift, transforme com morph e encadeie os dois com >>; use as embutidas de coleção (sum, min, max, sorted, unique, flatten) sobre números, palavras e notas de uma turma."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["pipelines"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert pares is [2, 4, 6, 8, 10] and pares_dobrados is [4, 8, 12, 16, 20]
assert quadrados[-1] is 100
assert longas is ["mundo", "dataforge", "ótima"]
assert sum(dados) is 510 and altos is [67, 89, 56, 78, 91]
assert len(aprovados) is 7 and destaque is [92, 95, 91, 97]
assert max(com_bonus) is 100
assert sorted(unique(itens)) is [1, 2, 3, 4, 5, 6, 9]
assert flatten(aninhada) is [1, 2, 3, 4, 5, 6]`, lang: 'df', title: `trecho de 416_pipelines_de_dados.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 416_pipelines_de_dados.df`, lang: 'bash' },
  {"h2": "417 · Demonstração completa"},
  {"p": "**Enunciado.** um catálogo de produtos que usa trait e blueprint, regra"},
  { code: `// de negócio com erro próprio, análise de vendas com pipeline, um
// algoritmo de ordenação escrito à mão, texto, o triângulo de Pascal e
// uma ação que fabrica ações — e confira cada resultado.

// ── 1. Trait e blueprint ('with' adota o trait) ──
trait Exibivel:
    action exibir()

blueprint Produto(nome, preco, estoque) with Exibivel:
    action exibir():
        yield $"{self.nome} - R$ {self.preco:.2f} ({self.estoque} em estoque)"

    action aplicar_desconto(percentual):
        self.preco := round(self.preco * (1 - percentual / 100), 2)

    action disponivel():
        yield self.estoque bigger 0

notebook := Produto("Notebook Forja", 999.99, 50)
celular := Produto("DataFone", 699.99, 100)
tablet := Produto("ArcaneTab", 449.99, 0)
produtos := [notebook, celular, tablet]

cycle p in produtos:
    out "  " + p.exibir()

// ── 2. Regra de negócio ──
notebook.aplicar_desconto(10)
disponiveis := [p.nome cycle p in produtos given p.disponivel()]
out "Disponíveis: " + disponiveis

// ── 3. Erro próprio ──
action vender(produto, quantidade):
    given produto.estoque smaller quantidade:
        trigger "estoque insuficiente de " + produto.nome
    produto.estoque := produto.estoque - quantidade
    yield round(produto.preco * quantidade, 2)

vendido := []
falhou := ""
monitor:
    vendido.append(vender(notebook, 2))
    vendido.append(vender(celular, 5))
    vendido.append(vender(tablet, 1))
handle Error as e:
    falhou := e.mensagem
out "Vendido: " + vendido + " · falha: " + falhou

// ── 4. Análise de vendas ──
vendas := [120, 340, 89, 450, 210, 380, 95, 520, 175, 410]
bons_meses := vendas >> sift v: v bigger 200
out $"total {sum(vendas)}, média {sum(vendas) / len(vendas)}, melhor {max(vendas)}"
out "Meses acima de 200: " + bons_meses

// ── 5. Ordenação por bolha ──
action bolha(lista):
    v := [...lista]
    n := len(v)
    cycle i from 0 to n - 1:
        cycle j from 0 to n - i - 2:
            given v[j] bigger v[j + 1]:
                troca := v[j]
                v[j] := v[j + 1]
                v[j + 1] := troca
    yield v

desordenada := [64, 34, 25, 12, 22, 11, 90]
ordenada := bolha(desordenada)
out "Ordenada: " + ordenada

// ── 6. Texto ──
frase := "DataForge é o futuro da programação"
out upper(frase)
out "palavras: " + len(split(frase))

// ── 7. Triângulo de Pascal ──
action pascal(linhas):
    todas := []
    linha := [1]
    cycle i from 1 to linhas:
        todas.append(linha)
        nova := [1]
        cycle j from 0 to len(linha) - 2:
            nova.append(linha[j] + linha[j + 1])
        nova.append(1)
        linha := nova
    yield todas

cycle linha in pascal(6):
    out "  " + linha

// ── 8. Ações que fabricam ações ──
action multiplicador(fator):
    yield lambda x: x * fator

dobro := multiplicador(2)
triplo := multiplicador(3)
out $"dobro(5) = {dobro(5)}, triplo(5) = {triplo(5)}"

assert notebook.preco is 899.99
assert disponiveis is ["Notebook Forja", "DataFone"]
assert vendido is [1799.98, 3499.95]
assert falhou is "estoque insuficiente de ArcaneTab"
assert notebook.estoque is 48 and celular.estoque is 95
assert len(bons_meses) is 6
assert ordenada is [11, 12, 22, 25, 34, 64, 90]
assert desordenada[0] is 64
assert pascal(6)[5] is [1, 5, 10, 10, 5, 1]
assert dobro(5) is 10 and triplo(5) is 15`, lang: 'df', title: `exercicios/62-programas-completos/417_demonstracao_completa.df` },
  {"p": "Um catálogo de produtos que usa trait e blueprint, regra de negócio com erro próprio, análise de vendas com pipeline, um algoritmo de ordenação escrito à mão, texto, o triângulo de Pascal e uma ação que fabrica ações — e confira cada resultado."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "funções anônimas", "laços", "objetos (blueprints)", "pipelines", "traits", "tratamento de erros"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert notebook.preco is 899.99
assert disponiveis is ["Notebook Forja", "DataFone"]
assert vendido is [1799.98, 3499.95]
assert falhou is "estoque insuficiente de ArcaneTab"
assert notebook.estoque is 48 and celular.estoque is 95
assert len(bons_meses) is 6
assert ordenada is [11, 12, 22, 25, 34, 64, 90]
assert desordenada[0] is 64
assert pascal(6)[5] is [1, 5, 10, 10, 5, 1]
assert dobro(5) is 10 and triplo(5) is 15`, lang: 'df', title: `trecho de 417_demonstracao_completa.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 417_demonstracao_completa.df`, lang: 'bash' },
  {"h2": "418 · Matemática"},
  {"p": "**Enunciado.** use as constantes e as funções matemáticas embutidas,"},
  { code: `// sorteie com semente fixa (o mesmo resultado a cada execução), ache os
// primos até 50 e gere a sequência de Fibonacci.

adopt Arcane.Math as M

out $"PI = {PI:.5f}   E = {E:.5f}   TAU = {TAU:.5f}"
out $"raiz de 144 = {sqrt(144)}, 2^10 = {pow(2, 10)}, |-42| = {abs(-42)}"
out $"round(3.7) = {round(3.7)}, floor(3.7) = {floor(3.7)}, ceil(3.2) = {ceil(3.2)}"
out $"sen(0) = {sin(0)}, cos(0) = {cos(0)}"

// Sorteio reproduzível: a semente fixa a sequência
M.random.seed(42)
sorteados := [randint(1, 100) cycle i in range(5)]
cores := ["vermelho", "verde", "azul", "amarelo"]
cor := choice(cores)
out $"sorteados: {sorteados}, cor: {cor}"

action e_primo(n):
    given n smaller 2:
        yield no
    i := 2
    persist i * i smaller_eq n:
        given n % i is 0:
            yield no
        i += 1
    yield yes

primos := [n cycle n in range(2, 51) given e_primo(n)]
out "Primos até 50: " + primos

action fibonacci(quantos):
    seq := [0, 1]
    cycle i from 2 to quantos - 1:
        seq.append(seq[i - 1] + seq[i - 2])
    yield seq

fib := fibonacci(15)
out "15 primeiros de Fibonacci: " + fib

assert sqrt(144) is 12.0 and pow(2, 10) is 1024 and abs(-42) is 42
assert floor(3.7) is 3 and ceil(3.2) is 4
assert len(sorteados) is 5 and cor in cores
M.random.seed(42)
assert [randint(1, 100) cycle i in range(5)] is sorteados
assert len(primos) is 15 and primos[-1] is 47
assert fib[-1] is 377 and len(fib) is 15`, lang: 'df', title: `exercicios/62-programas-completos/418_matematica.df` },
  {"p": "Use as constantes e as funções matemáticas embutidas, sorteie com semente fixa (o mesmo resultado a cada execução), ache os primos até 50 e gere a sequência de Fibonacci."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços", "módulos"]},
  {"p": "Os módulos que ele adota: `Arcane.Math`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert sqrt(144) is 12.0 and pow(2, 10) is 1024 and abs(-42) is 42
assert floor(3.7) is 3 and ceil(3.2) is 4
assert len(sorteados) is 5 and cor in cores
assert [randint(1, 100) cycle i in range(5)] is sorteados
assert len(primos) is 15 and primos[-1] is 47
assert fib[-1] is 377 and len(fib) is 15`, lang: 'df', title: `trecho de 418_matematica.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 418_matematica.df`, lang: 'bash' },
  {"h2": "419 · Manipulação de texto"},
  {"p": "**Enunciado.** separe e junte palavras, conte ocorrências, monte uma tabela"},
  { code: `// alinhada em texto e cifre uma mensagem com a cifra de César.

out "═══ MANIPULAÇÃO DE STRINGS ═══"
out ""

// Operações básicas
texto := "DataForge Programming Language"
out "Original:", texto
out "Maiúsculo:", upper(texto)
out "Minúsculo:", lower(texto)
out "Comprimento:", len(texto)

out ""
out "--- Split e Join ---"
palavras := split(texto, " ")
out "Palavras:", palavras
out "Total de palavras:", len(palavras)
reunido := join(" | ", palavras)
out "Reunido:", reunido

out ""
out "--- Busca e Substituição ---"
frase := "O gato comeu o peixe e o gato dormiu"
out "Original:", frase
out "Substituído:", replace(frase, "gato", "cachorro")
out "Posição de 'peixe':", find(frase, "peixe")

out ""
out "--- Verificações ---"
url := "https://dataforge.dev/docs"
out "URL:", url
out "Começa com https?", startswith(url, "https")
out "Termina com .html?", endswith(url, ".html")
out "Termina com /docs?", endswith(url, "/docs")
out "Contém 'forge'?", contains(url, "forge")

out ""
out "--- Formatação ---"
nome := "DataForge"
versao := 2
msg := "Linguagem: " + nome + " v" + str(versao) + ".0"
out msg

out ""
out "--- Construtor de Strings ---"
action construir_tabela(headers, rows):
    // Calcular largura de cada coluna
    separador := "+"
    cycle h in headers:
        separador := separador + "----------+"

    out separador
    linha_header := "|"
    cycle h in headers:
        espacos := 10 - len(h)
        linha_header := linha_header + " " + h + "         |"
    out "| " + join(" | ", headers) + " |"
    out separador

    cycle row in rows:
        out "| " + join(" | ", row) + " |"

    out separador

headers := ["Nome", "Idade", "Cidade"]
rows := [
    ["Ana", "25", "SP"],
    ["Bruno", "30", "RJ"],
    ["Carlos", "28", "MG"]
]
construir_tabela(headers, rows)

out ""
out "--- Cifra de César ---"
action cifra_cesar(texto, deslocamento):
    resultado := []
    cycle c in texto:
        dado_ascii := find("abcdefghijklmnopqrstuvwxyz", lower(c))
        given dado_ascii bigger_eq 0:
            alfabeto := "abcdefghijklmnopqrstuvwxyz"
            nova_pos := (dado_ascii + deslocamento) % 26
            append(resultado, alfabeto[nova_pos])
        otherwise:
            append(resultado, c)
    yield join("", resultado)

mensagem := "dataforge"
cifrado := cifra_cesar(mensagem, 3)
decifrado := cifra_cesar(cifrado, -3)
out "Mensagem:", mensagem
out "Cifrado (+3):", cifrado
out "Decifrado:", decifrado

assert palavras is ["DataForge", "Programming", "Language"]
assert msg is "Linguagem: DataForge v2.0"
assert cifrado is "gdwdirujh" and decifrado is mensagem
assert cifra_cesar("xyz", 3) is "abc"`, lang: 'df', title: `exercicios/62-programas-completos/419_manipulacao_de_texto.df` },
  {"p": "Separe e junte palavras, conte ocorrências, monte uma tabela alinhada em texto e cifre uma mensagem com a cifra de César."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert palavras is ["DataForge", "Programming", "Language"]
assert msg is "Linguagem: DataForge v2.0"
assert cifrado is "gdwdirujh" and decifrado is mensagem
assert cifra_cesar("xyz", 3) is "abc"`, lang: 'df', title: `trecho de 419_manipulacao_de_texto.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 419_manipulacao_de_texto.df`, lang: 'bash' },
  {"h2": "420 · Coleções avançadas"},
  {"p": "**Enunciado.** combine listas com zip e enumerate, use uma lista como pilha"},
  { code: `// e como fila, conte frequências e monte uma matriz identidade.

out "═══ COLEÇÕES AVANÇADAS ═══"
out ""

// --- Clusters (Listas) ---
out "--- Operações com Clusters ---"
numeros := [5, 3, 8, 1, 9, 2, 7, 4, 6, 10]
out "Original:", numeros
out "Ordenado:", sorted(numeros)
out "Invertido:", reversed(numeros)
out "Único:", unique([1, 2, 2, 3, 3, 3, 4])
out "Achatado:", flatten([[1, 2], [3, [4, 5]], [6]])
out "Min:", min(numeros)
out "Max:", max(numeros)
out "Soma:", sum(numeros)

out ""
out "--- Slice ---"
letras := ["a", "b", "c", "d", "e", "f", "g"]
out "Lista:", letras
out "Fatia [1:4]:", slice(letras, 1, 4)
out "Fatia [0:3]:", slice(letras, 0, 3)
out "Fatia [4:]:", slice(letras, 4)

out ""
out "--- Zip e Enumerate ---"
nomes := ["Ana", "Bruno", "Carlos"]
idades := [25, 30, 28]
combinado := zip(nomes, idades)
out "Zip:", combinado

enumerado := enumerate(nomes)
out "Enumerate:", enumerado

out ""
out "--- Stack (Pilha) ---"
action criar_pilha():
    nova := []
    yield nova

action push(pilha, valor):
    append(pilha, valor)

action stack_pop(pilha):
    yield pop(pilha)

action stack_peek(pilha):
    yield pilha[len(pilha) - 1]

action stack_vazia(pilha):
    yield len(pilha) is 0

pilha := criar_pilha()
push(pilha, 10)
push(pilha, 20)
push(pilha, 30)
out "Pilha:", pilha
out "Topo:", stack_peek(pilha)
topo := stack_pop(pilha)
out "Pop:", topo
out "Pilha após pop:", pilha

out ""
out "--- Fila (Queue) ---"
fila := []
// Enqueue
append(fila, "Primeiro")
append(fila, "Segundo")
append(fila, "Terceiro")
out "Fila:", fila
// Dequeue
primeiro := pop(fila, 0)
out "Dequeue:", primeiro
out "Fila após dequeue:", fila

out ""
out "--- Vault (Dicionário) Avançado ---"
aluno := {
    "nome": "Maria Silva",
    "idade": 22,
    "curso": "Engenharia",
    "notas": [8.5, 9.0, 7.5, 8.0]
}

out "Nome:", aluno["nome"]
out "Curso:", aluno["curso"]
out "Notas:", aluno["notas"]
out "Média:", sum(aluno["notas"]) / len(aluno["notas"])
out "Chaves:", keys(aluno)
out "Valores:", values(aluno)

out ""
out "--- Tabela de Frequência ---"
action frequencia(lista):
    freq := {}
    cycle item in lista:
        chave := str(item)
        given contains(freq, chave):
            freq[chave] := freq[chave] + 1
        otherwise:
            freq[chave] := 1
    yield freq

dados := [1, 2, 3, 2, 1, 3, 3, 4, 4, 4, 4, 5]
out "Dados:", dados
out "Frequência:", frequencia(dados)

out ""
out "--- Matriz como Lista de Listas ---"
action criar_matriz(linhas, colunas, valor):
    matriz := []
    cycle i from 1 to linhas:
        row := []
        cycle j from 1 to colunas:
            append(row, valor)
        append(matriz, row)
    yield matriz

action exibir_matriz(m):
    cycle row in m:
        out "  ", row

m := criar_matriz(3, 3, 0)
m[0][0] := 1
m[1][1] := 1
m[2][2] := 1
out "Matriz Identidade:"
exibir_matriz(m)

assert combinado[0][0] is "Ana" and combinado[0][1] is 25
assert frequencia(dados)["4"] is 4
assert m[1][1] is 1 and m[0][1] is 0`, lang: 'df', title: `exercicios/62-programas-completos/420_colecoes_avancadas.df` },
  {"p": "Combine listas com zip e enumerate, use uma lista como pilha e como fila, conte frequências e monte uma matriz identidade."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert combinado[0][0] is "Ana" and combinado[0][1] is 25
assert frequencia(dados)["4"] is 4
assert m[1][1] is 1 and m[0][1] is 0`, lang: 'df', title: `trecho de 420_colecoes_avancadas.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 420_colecoes_avancadas.df`, lang: 'bash' },
  {"h2": "421 · Recursão e algoritmos"},
  {"p": "**Enunciado.** escreva Fibonacci (recursivo e iterativo), fatorial, Torres"},
  { code: `// de Hanói, busca binária, ordenação por bolha e quick sort, MDC e MMC.

out "═══ RECURSÃO E ALGORITMOS ═══"
out ""

// --- Fibonacci ---
out "--- Fibonacci ---"
action fibonacci(n):
    given n smaller_eq 0:
        yield 0
    given n is 1:
        yield 1
    yield fibonacci(n - 1) + fibonacci(n - 2)

cycle i from 0 to 12:
    out "fib(" + str(i) + ") =", fibonacci(i)

out ""
out "--- Fibonacci Iterativo (Otimizado) ---"
action fib_iterativo(n):
    given n smaller_eq 0:
        yield 0
    given n is 1:
        yield 1
    a := 0
    b := 1
    cycle i from 2 to n:
        temp := a + b
        a := b
        b := temp
    yield b

out "fib(20) =", fib_iterativo(20)
out "fib(30) =", fib_iterativo(30)

out ""
out "--- Fatorial ---"
action fatorial(n):
    given n smaller_eq 1:
        yield 1
    yield n * fatorial(n - 1)

cycle i from 0 to 10:
    out str(i) + "! =", fatorial(i)

out ""
out "--- Torre de Hanoi ---"
action hanoi(n, origem, destino, auxiliar):
    given n is 1:
        out "  Mover disco 1 de " + origem + " para " + destino
        yield void
    hanoi(n - 1, origem, auxiliar, destino)
    out "  Mover disco " + str(n) + " de " + origem + " para " + destino
    hanoi(n - 1, auxiliar, destino, origem)

out "Torre de Hanoi (3 discos):"
hanoi(3, "A", "C", "B")

out ""
out "--- Busca Binária ---"
action busca_binaria(lista, alvo):
    esq := 0
    dir := len(lista) - 1
    persist esq smaller_eq dir:
        meio := (esq + dir) ~/ 2
        given lista[meio] is alvo:
            yield meio
        orif lista[meio] smaller alvo:
            esq := meio + 1
        otherwise:
            dir := meio - 1
    yield -1

lista_ordenada := [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91]
out "Lista:", lista_ordenada
out "Busca 23:", busca_binaria(lista_ordenada, 23)
out "Busca 56:", busca_binaria(lista_ordenada, 56)
out "Busca 99:", busca_binaria(lista_ordenada, 99)

out ""
out "--- Bubble Sort ---"
action bubble_sort(lista):
    n := len(lista)
    copia := []
    cycle item in lista:
        append(copia, item)
    cycle i from 0 to n - 2:
        cycle j from 0 to n - 2 - i:
            given copia[j] bigger copia[j + 1]:
                temp := copia[j]
                copia[j] := copia[j + 1]
                copia[j + 1] := temp
    yield copia

desordenada := [64, 34, 25, 12, 22, 11, 90]
out "Desordenada:", desordenada
out "Ordenada:", bubble_sort(desordenada)

out ""
out "--- Quick Sort ---"
action quick_sort(lista):
    given len(lista) smaller_eq 1:
        yield lista
    pivo := lista[0]
    menores := lista >> sift n: n smaller pivo
    iguais := lista >> sift n: n is pivo
    maiores := lista >> sift n: n bigger pivo
    yield quick_sort(menores) + iguais + quick_sort(maiores)

desordenada2 := [38, 27, 43, 3, 9, 82, 10]
out "Desordenada:", desordenada2
out "Quick Sort:", quick_sort(desordenada2)

out ""
out "--- Máximo Divisor Comum (Euclides) ---"
action mdc(a, b):
    persist b isnt 0:
        temp := b
        b := a % b
        a := temp
    yield a

action mmc(a, b):
    yield(a * b) ~/ mdc(a, b)

out "MDC(48, 18) =", mdc(48, 18)
out "MDC(100, 75) =", mdc(100, 75)
out "MMC(12, 8) =", mmc(12, 8)
out "MMC(15, 20) =", mmc(15, 20)

assert fibonacci(10) is 55 and fib_iterativo(30) is 832040
assert fatorial(6) is 720
assert busca_binaria(lista_ordenada, 23) is 5 and busca_binaria(lista_ordenada, 7) is -1
assert quick_sort([38, 27, 43, 3, 9, 82, 10]) is [3, 9, 10, 27, 38, 43, 82]
assert mdc(48, 18) is 6 and mmc(15, 20) is 60`, lang: 'df', title: `exercicios/62-programas-completos/421_recursao_e_algoritmos.df` },
  {"p": "Escreva Fibonacci (recursivo e iterativo), fatorial, Torres de Hanói, busca binária, ordenação por bolha e quick sort, MDC e MMC."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços", "pipelines"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert fibonacci(10) is 55 and fib_iterativo(30) is 832040
assert fatorial(6) is 720
assert busca_binaria(lista_ordenada, 23) is 5 and busca_binaria(lista_ordenada, 7) is -1
assert quick_sort([38, 27, 43, 3, 9, 82, 10]) is [3, 9, 10, 27, 38, 43, 82]
assert mdc(48, 18) is 6 and mmc(15, 20) is 60`, lang: 'df', title: `trecho de 421_recursao_e_algoritmos.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 421_recursao_e_algoritmos.df`, lang: 'bash' },
  {"h2": "422 · Tratamento de Erros Avançado"},
  {"p": "**Enunciado.** valide entradas com erros próprios, trate falhas em"},
  { code: `// cascata, use ensure para liberar recursos e transforme exceções em
// valores de retorno quando faz sentido.
//
out "═══ TRATAMENTO DE ERROS AVANÇADO ═══"
out ""

// --- Monitor/Handle Básico ---
out "--- 1. Divisão Segura ---"
action divisao_segura(a, b):
    monitor:
        given b is 0:
            trigger "Divisão por zero"
        yield a / b
    handle erro:
        out "  ⚠ Erro:", erro
        yield 0

out "10 / 2 =", divisao_segura(10, 2)
out "10 / 0 =", divisao_segura(10, 0)
out "15 / 3 =", divisao_segura(15, 3)

out ""
out "--- 2. Validação de Dados ---"
action validar_idade(valor):
    given typeof valor isnt "Integer":
        trigger "Idade deve ser um número inteiro"
    given valor smaller 0:
        trigger "Idade não pode ser negativa"
    given valor bigger 150:
        trigger "Idade inválida (muito alta)"
    yield valor

testes := [25, -5, 200, 0, 42]
cycle t in testes:
    monitor:
        idade := validar_idade(t)
        out "  ✓ Idade", t, "é válida"
    handle erro:
        out "  ✗ Idade", t, "- Erro:", erro

out ""
out "--- 3. Cadeia de Erros ---"
action processar_pedido(item, qtd, estoque):
    given qtd smaller_eq 0:
        trigger "Quantidade deve ser positiva"
    given qtd bigger estoque:
        trigger "Estoque insuficiente (" + str(estoque) + " disponíveis)"
    yield item + " x" + str(qtd)

pedidos := [
    ["Notebook", 2, 10],
    ["Mouse", 5, 3],
    ["Teclado", -1, 20],
    ["Monitor", 1, 1]
]

cycle pedido in pedidos:
    monitor:
        resultado := processar_pedido(pedido[0], pedido[1], pedido[2])
        out "  ✓ Pedido:", resultado
    handle erro:
        out "  ✗ Pedido", pedido[0], "falhou:", erro

out ""
out "--- 4. Ensure (Finally) ---"
action operacao_com_recurso():
    out "  Abrindo recurso..."
    monitor:
        out "  Processando..."
        trigger "Erro durante processamento"
    handle erro:
        out "  Erro capturado:", erro
    ensure:
        out "  Fechando recurso (ensure)"

operacao_com_recurso()

out ""
out "--- 5. Retry Pattern ---"
action operacao_instavel(tentativa):
    given tentativa smaller 3:
        trigger "Falha na tentativa " + str(tentativa)
    yield "Sucesso na tentativa " + str(tentativa)

action com_retry(max_tentativas):
    tentativa := 1
    persist tentativa smaller_eq max_tentativas:
        monitor:
            resultado := operacao_instavel(tentativa)
            out "  ✓", resultado
            yield resultado
        handle erro:
            out "  ✗ Tentativa", tentativa, "-", erro
            tentativa := tentativa + 1
    trigger "Falhou após " + str(max_tentativas) + " tentativas"

monitor:
    com_retry(5)
handle erro:
    out "  Final:", erro

out ""
out "--- 6. Validador Completo ---"
action validar_email(email):
    given len(email) smaller 5:
        trigger "Email muito curto"
    given not contains(email, "@"):
        trigger "Email deve conter @"
    given not contains(email, "."):
        trigger "Email deve conter domínio"
    yield yes

emails := ["user@email.com", "abc", "user@", "a@b.c", "invalido"]
cycle e in emails:
    monitor:
        validar_email(e)
        out "  ✓", e, "é válido"
    handle erro:
        out "  ✗", e, "-", erro

out ""
out "--- 7. Assert com Mensagens ---"
action calcular_desconto(preco, percentual):
    assert preco bigger 0, "Preço deve ser positivo"
    assert percentual bigger_eq 0, "Percentual não pode ser negativo"
    assert percentual smaller_eq 100, "Percentual não pode exceder 100"
    yield preco * (1 - percentual / 100)

monitor:
    out "  Desconto 10% em 100:", calcular_desconto(100, 10)
    out "  Desconto 50% em 200:", calcular_desconto(200, 50)
    out "  Desconto 110% em 100:", calcular_desconto(100, 110)
handle erro:
    out "  ✗ Erro de assert:", erro`, lang: 'df', title: `exercicios/62-programas-completos/422_tratamento_de_erros_avancado.df` },
  {"p": "Valide entradas com erros próprios, trate falhas em cascata, use ensure para liberar recursos e transforme exceções em valores de retorno quando faz sentido."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "laços", "tratamento de erros"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert preco bigger 0, "Preço deve ser positivo"
assert percentual bigger_eq 0, "Percentual não pode ser negativo"
assert percentual smaller_eq 100, "Percentual não pode exceder 100"`, lang: 'df', title: `trecho de 422_tratamento_de_erros_avancado.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 422_tratamento_de_erros_avancado.df`, lang: 'bash' },
  {"h2": "423 · Programação funcional"},
  {"p": "**Enunciado.** aplique funções a listas, componha funções, fabrique"},
  { code: `// multiplicadores, memorize Fibonacci, reduza com distill e gere
// sequências aritméticas.

out "═══ PROGRAMAÇÃO FUNCIONAL ═══"
out ""

// --- Funções de Alta Ordem ---
out "--- 1. Funções como Parâmetros ---"
action aplicar_a_todos(lista, func):
    resultado := []
    cycle item in lista:
        append(resultado, func(item))
    yield resultado

action dobro(x):
    yield x * 2

action quadrado(x):
    yield x ** 2

action eh_positivo(x):
    yield x bigger 0

numeros := [1, -2, 3, -4, 5, -6]
out "Original:", numeros
out "Dobro:", aplicar_a_todos(numeros, dobro)
out "Quadrado:", aplicar_a_todos(numeros, quadrado)

out ""
out "--- 2. Pipelines Complexos ---"
dados := [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
out "Dados:", dados

// Filtrar pares e quadrar
resultado1 := dados >> sift n: n % 2 is 0 >> morph n: n ** 2
out "Pares ao quadrado:", resultado1

// Filtrar > 10 e dobrar
resultado2 := dados >> sift n: n bigger 10 >> morph n: n * 2
out "Maiores que 10 dobrados:", resultado2

// Soma dos ímpares
resultado3 := dados >> sift n: n % 2 isnt 0 >> distill acc, n: acc + n
out "Soma dos ímpares:", resultado3

out ""
out "--- 3. Composição de Funções ---"
action compor(f, g):
    action composta(x):
        yield f(g(x))
    yield composta

action incrementar(x):
    yield x + 1

action triplicar(x):
    yield x * 3

incrementar_e_triplicar := compor(triplicar, incrementar)
triplicar_e_incrementar := compor(incrementar, triplicar)

out "incrementar_e_triplicar(5) =", incrementar_e_triplicar(5)
out "triplicar_e_incrementar(5) =", triplicar_e_incrementar(5)

out ""
out "--- 4. Currying ---"
action multiplicador(fator):
    action multiplicar(x):
        yield x * fator
    yield multiplicar

dobrar := multiplicador(2)
triplicar2 := multiplicador(3)
decuplicar := multiplicador(10)

out "dobrar(7) =", dobrar(7)
out "triplicar(7) =", triplicar2(7)
out "decuplicar(7) =", decuplicar(7)

out ""
out "--- 5. Pipeline com Processamento de Texto ---"
textos := ["  Hello World  ", "  DATAFORGE  ", "  Python  ", "  programming  "]
out "Textos originais:", textos

// Limpar e padronizar
limpos := []
cycle t in textos:
    append(limpos, strip(t))
out "Sem espaços:", limpos

maiusculos := []
cycle t in limpos:
    append(maiusculos, upper(t))
out "Maiúsculos:", maiusculos

out ""
out "--- 6. Memoization ---"
action criar_memo():
    cache := {}
    yield cache

memo_cache := criar_memo()

action fib_memo(n, cache):
    chave := str(n)
    given contains(cache, chave):
        yield cache[chave]
    given n smaller_eq 1:
        cache[chave] := n
        yield n
    resultado := fib_memo(n - 1, cache) + fib_memo(n - 2, cache)
    cache[chave] := resultado
    yield resultado

out "Fibonacci com memoization:"
cycle i from 0 to 15:
    out "  fib(" + str(i) + ") =", fib_memo(i, memo_cache)

out ""
out "--- 7. Reduce Avançado ---"
numeros2 := [3, 5, 2, 8, 1, 9, 4, 7, 6]

action somar(acc, n):
    yield acc + n

action multiplicar(acc, n):
    yield acc * n

soma := numeros2 >> distill somar 0
out "Soma:", soma

produto := numeros2 >> distill multiplicar 1
out "Produto:", produto

// Usando max/min direto
out "Máximo:", max(numeros2)
out "Mínimo:", min(numeros2)

out ""
out "--- 8. Gerador de Sequência ---"
action gerar_sequencia(inicio, passo, quantidade):
    seq := []
    valor := inicio
    cycle i from 1 to quantidade:
        append(seq, valor)
        valor := valor + passo
    yield seq

out "Seq(1, 2, 8):", gerar_sequencia(1, 2, 8)
out "Seq(0, 5, 6):", gerar_sequencia(0, 5, 6)
out "Seq(100, -10, 5):", gerar_sequencia(100, -10, 5)

assert incrementar_e_triplicar(2) is 9 and triplicar_e_incrementar(2) is 7
assert dobrar(7) is 14 and decuplicar(7) is 70
assert soma is 45 and produto is 362880
assert gerar_sequencia(0, 5, 6) is [0, 5, 10, 15, 20, 25]`, lang: 'df', title: `exercicios/62-programas-completos/423_programacao_funcional.df` },
  {"p": "Aplique funções a listas, componha funções, fabrique multiplicadores, memorize Fibonacci, reduza com distill e gere sequências aritméticas."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços", "pipelines"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert incrementar_e_triplicar(2) is 9 and triplicar_e_incrementar(2) is 7
assert dobrar(7) is 14 and decuplicar(7) is 70
assert soma is 45 and produto is 362880
assert gerar_sequencia(0, 5, 6) is [0, 5, 10, 15, 20, 25]`, lang: 'df', title: `trecho de 423_programacao_funcional.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 423_programacao_funcional.df`, lang: 'bash' },
  {"h2": "424 · Herança e polimorfismo"},
  {"p": "**Enunciado.** monte uma hierarquia de formas (cada uma calcula a própria"},
  { code: `// área) e de funcionários (cada um calcula o próprio salário), percorra
// as listas sem saber o tipo de cada item, adote dois traits num mesmo
// blueprint e proteja o saldo de uma conta com métodos.

out "═══ HERANÇA E POLIMORFISMO ═══"
out ""

// --- Hierarquia de Formas ---
out "--- 1. Formas Geométricas ---"
blueprint Forma:
    action setup(nome):
        self.nome := nome

    action area():
        yield 0

    action descricao():
        out "  " + self.nome + " - Área: " + str(self.area())

blueprint Circulo extends Forma:
    action setup(raio):
        self.nome := "Círculo"
        self.raio := raio

    action area():
        yield PI * self.raio ** 2

    action perimetro():
        yield 2 * PI * self.raio

blueprint Retangulo extends Forma:
    action setup(largura, altura):
        self.nome := "Retângulo"
        self.largura := largura
        self.altura := altura

    action area():
        yield self.largura * self.altura

    action perimetro():
        yield 2 * (self.largura + self.altura)

blueprint Triangulo extends Forma:
    action setup(base, altura):
        self.nome := "Triângulo"
        self.base := base
        self.altura := altura

    action area():
        yield self.base * self.altura / 2

formas := [
    spawn Circulo(5),
    spawn Retangulo(4, 6),
    spawn Triangulo(3, 8),
    spawn Circulo(10),
    spawn Retangulo(7, 3)
]

cycle f in formas:
    f.descricao()

out ""
out "Área total:", sum(formas >> morph f: f.area())

out ""
out "--- 2. Sistema de Funcionários ---"
blueprint Funcionario:
    action setup(nome, salario_base):
        self.nome := nome
        self.salario_base := salario_base

    action salario():
        yield self.salario_base

    action info():
        out "  " + self.nome + " - R$" + str(self.salario())

blueprint Gerente extends Funcionario:
    action setup(nome, salario_base, bonus):
        self.nome := nome
        self.salario_base := salario_base
        self.bonus := bonus

    action salario():
        yield self.salario_base + self.bonus

blueprint Desenvolvedor extends Funcionario:
    action setup(nome, salario_base, horas_extra):
        self.nome := nome
        self.salario_base := salario_base
        self.horas_extra := horas_extra

    action salario():
        yield self.salario_base + (self.horas_extra * 50)

blueprint Estagiario extends Funcionario:
    action setup(nome):
        self.nome := nome
        self.salario_base := 1500

equipe := [
    spawn Gerente("Ana", 8000, 3000),
    spawn Desenvolvedor("Bruno", 6000, 20),
    spawn Desenvolvedor("Carlos", 5500, 10),
    spawn Estagiario("Diana"),
    spawn Gerente("Eduardo", 9000, 4000)
]

out "Equipe:"
cycle func in equipe:
    func.info()

total_folha := 0
cycle func in equipe:
    total_folha := total_folha + func.salario()
out ""
out "Total da folha: R$" + str(total_folha)

out ""
out "--- 3. Um blueprint com dois traits ---"

trait Nadador:
    action nadar()

trait Voador:
    action voar()

blueprint Pato with Nadador, Voador:
    action setup(nome):
        self.nome := nome

    action nadar():
        out "  " + self.nome + " está nadando! 🏊"

    action voar():
        out "  " + self.nome + " está voando! ✈"

    action quack():
        out "  " + self.nome + " diz: Quack!"

donald := spawn Pato("Donald")
donald.nadar()
donald.voar()
donald.quack()

out ""
out "--- 4. Blueprint com Encapsulamento ---"
blueprint ContaBancaria:
    action setup(titular, saldo_inicial):
        self.titular := titular
        self.saldo := saldo_inicial
        self.historico := []

    action depositar(valor):
        given valor smaller_eq 0:
            trigger "Valor de depósito inválido"
        self.saldo := self.saldo + valor
        append(self.historico, "+" + str(valor))
        out "  Depósito: R$" + str(valor)

    action sacar(valor):
        given valor smaller_eq 0:
            trigger "Valor de saque inválido"
        given valor bigger self.saldo:
            trigger "Saldo insuficiente"
        self.saldo := self.saldo - valor
        append(self.historico, "-" + str(valor))
        out "  Saque: R$" + str(valor)

    action ver_saldo():
        out "  Saldo de " + self.titular + ": R$" + str(self.saldo)

    action ver_historico():
        out "  Histórico:", self.historico

conta := spawn ContaBancaria("João", 1000)
conta.ver_saldo()
conta.depositar(500)
conta.sacar(200)
conta.depositar(1000)
monitor:
    conta.sacar(5000)
handle erro:
    out "  ⚠ Erro:", erro
conta.ver_saldo()
conta.ver_historico()

assert instanceof(formas[0], Forma) and instanceof(equipe[0], Funcionario)
assert instanceof(donald, Nadador) and instanceof(donald, Voador)
assert round(sum(formas >> morph f: f.area()), 1) is 449.7
assert total_folha is 38500
assert conta.saldo is 2300`, lang: 'df', title: `exercicios/62-programas-completos/424_heranca_e_polimorfismo.df` },
  {"p": "Monte uma hierarquia de formas (cada uma calcula a própria área) e de funcionários (cada um calcula o próprio salário), percorra as listas sem saber o tipo de cada item, adote dois traits num mesmo blueprint e proteja o saldo de uma conta com métodos."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "herança", "laços", "objetos (blueprints)", "pipelines", "traits", "tratamento de erros"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert instanceof(formas[0], Forma) and instanceof(equipe[0], Funcionario)
assert instanceof(donald, Nadador) and instanceof(donald, Voador)
assert round(sum(formas >> morph f: f.area()), 1) is 449.7
assert total_folha is 38500
assert conta.saldo is 2300`, lang: 'df', title: `trecho de 424_heranca_e_polimorfismo.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 424_heranca_e_polimorfismo.df`, lang: 'bash' },
  {"h2": "425 · Padrões de projeto"},
  {"p": "**Enunciado.** implemente seis padrões clássicos — configuração única,"},
  { code: `// construtor fluente de consultas, observador de eventos, estratégia de
// ordenação, fábrica de veículos e iterador de intervalo.

out "═══ PADRÕES DE DESIGN ═══"
out ""

// --- 1. Singleton Pattern ---
out "--- 1. Singleton ---"
blueprint Config:
    static instancia := void

    action setup():
        self.dados := {}

    action set(chave, valor):
        self.dados[chave] := valor

    action get_val(chave):
        given contains(self.dados, chave):
            yield self.dados[chave]
        yield void

action get_config():
    given Config.instancia is void:
        Config.instancia := spawn Config()
    yield Config.instancia

cfg1 := get_config()
cfg1.set("tema", "escuro")
cfg1.set("idioma", "pt-BR")

cfg2 := get_config()
out "Tema:", cfg2.get_val("tema")
out "Idioma:", cfg2.get_val("idioma")
out "Mesmo objeto?", id(cfg1) is id(cfg2)

out ""
out "--- 2. Builder Pattern ---"
blueprint QueryBuilder:
    action setup():
        self.tabela := ""
        self.colunas := "*"
        self.condicao := ""
        self.ordem := ""
        self.limite := 0

    action from_table(tabela):
        self.tabela := tabela
        yield self

    action select(colunas):
        self.colunas := colunas
        yield self

    action where(condicao):
        self.condicao := condicao
        yield self

    action order_by(campo):
        self.ordem := campo
        yield self

    action limit(n):
        self.limite := n
        yield self

    action build():
        consulta := "SELECT " + self.colunas + " FROM " + self.tabela
        given len(self.condicao) bigger 0:
            consulta := consulta + " WHERE " + self.condicao
        given len(self.ordem) bigger 0:
            consulta := consulta + " ORDER BY " + self.ordem
        given self.limite bigger 0:
            consulta := consulta + " LIMIT " + str(self.limite)
        yield consulta

query := spawn QueryBuilder()
sql := query.from_table("usuarios").select("nome, email").where("idade > 18").order_by("nome").limit(10).build()
out "SQL:", sql

query2 := spawn QueryBuilder()
sql2 := query2.from_table("produtos").select("*").where("preco < 100").build()
out "SQL:", sql2

out ""
out "--- 3. Observer Pattern ---"
blueprint EventEmitter:
    action setup():
        self.listeners := {}

    action on(evento, callback):
        given not contains(self.listeners, evento):
            self.listeners[evento] := []
        append(self.listeners[evento], callback)

    action emit_event(evento, dados):
        given contains(self.listeners, evento):
            cycle cb in self.listeners[evento]:
                cb(dados)

emitter := spawn EventEmitter()

action on_login(dados):
    out "  📧 Notificação: " + dados + " fez login"

action on_login_log(dados):
    out "  📋 Log: Login de " + dados

emitter.on("login", on_login)
emitter.on("login", on_login_log)
emitter.emit_event("login", "usuario@email.com")

out ""
out "--- 4. Strategy Pattern ---"
action bubble_strategy(lista):
    copia := []
    cycle item in lista:
        append(copia, item)
    n := len(copia)
    cycle i from 0 to n - 2:
        cycle j from 0 to n - 2 - i:
            given copia[j] bigger copia[j + 1]:
                temp := copia[j]
                copia[j] := copia[j + 1]
                copia[j + 1] := temp
    yield copia

action selection_strategy(lista):
    copia := []
    cycle item in lista:
        append(copia, item)
    n := len(copia)
    cycle i from 0 to n - 2:
        min_idx := i
        cycle j from i + 1 to n - 1:
            given copia[j] smaller copia[min_idx]:
                min_idx := j
        temp := copia[i]
        copia[i] := copia[min_idx]
        copia[min_idx] := temp
    yield copia

blueprint Sorter:
    action setup(strategy):
        self.strategy := strategy

    action sort(lista):
        yield self.strategy(lista)

dados := [64, 25, 12, 22, 11]
out "Dados:", dados

sorter1 := spawn Sorter(bubble_strategy)
out "Bubble Sort:", sorter1.sort(dados)

sorter2 := spawn Sorter(selection_strategy)
out "Selection Sort:", sorter2.sort(dados)

out ""
out "--- 5. Factory Pattern ---"
blueprint Carro:
    action setup(marca):
        self.tipo := "Carro"
        self.marca := marca
    action info():
        out "  🚗 " + self.tipo + ": " + self.marca

blueprint Moto:
    action setup(marca):
        self.tipo := "Moto"
        self.marca := marca
    action info():
        out "  🏍 " + self.tipo + ": " + self.marca

blueprint Caminhao:
    action setup(marca):
        self.tipo := "Caminhão"
        self.marca := marca
    action info():
        out "  🚛 " + self.tipo + ": " + self.marca

action criar_veiculo(tipo, marca):
    match tipo:
        point "carro":
            yield spawn Carro(marca)
        point "moto":
            yield spawn Moto(marca)
        point "caminhao":
            yield spawn Caminhao(marca)
        default:
            trigger "Tipo de veículo desconhecido: " + tipo

veiculos := [
    criar_veiculo("carro", "Toyota"),
    criar_veiculo("moto", "Honda"),
    criar_veiculo("caminhao", "Volvo"),
    criar_veiculo("carro", "BMW")
]

out "Frota:"
cycle v in veiculos:
    v.info()

out ""
out "--- 6. Iterator Pattern ---"
blueprint Intervalo:
    action setup(inicio, fim, passo):
        self.inicio := inicio
        self.fim := fim
        self.passo := passo

    action to_list():
        resultado := []
        atual := self.inicio
        persist atual smaller_eq self.fim:
            append(resultado, atual)
            atual := atual + self.passo
        yield resultado

    action soma():
        yield sum(self.to_list())

    action media():
        lista := self.to_list()
        yield sum(lista) / len(lista)

r := spawn Intervalo(1, 100, 1)
out "Intervalo 1-100:"
out "  Soma:", r.soma()
out "  Média:", r.media()
out "  Total:", len(r.to_list())

r2 := spawn Intervalo(0, 50, 5)
out "Intervalo 0-50 (step 5):", r2.to_list()

assert sql is "SELECT nome, email FROM usuarios WHERE idade > 18 ORDER BY nome LIMIT 10"
assert r.soma() is 5050 and len(r.to_list()) is 100`, lang: 'df', title: `exercicios/62-programas-completos/425_padroes_de_projeto.df` },
  {"p": "Implemente seis padrões clássicos — configuração única, construtor fluente de consultas, observador de eventos, estratégia de ordenação, fábrica de veículos e iterador de intervalo."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "casamento de padrões", "decisões", "erros próprios", "laços", "membros estáticos", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert sql is "SELECT nome, email FROM usuarios WHERE idade > 18 ORDER BY nome LIMIT 10"
assert r.soma() is 5050 and len(r.to_list()) is 100`, lang: 'df', title: `trecho de 425_padroes_de_projeto.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 425_padroes_de_projeto.df`, lang: 'bash' },
  {"h2": "426 · Estruturas de dados"},
  {"p": "**Enunciado.** escreva à mão uma lista encadeada, uma pilha (e use-a para"},
  { code: `// conferir parênteses), uma fila, uma tabela de espalhamento e uma árvore
// binária de busca.

out "═══ ESTRUTURAS DE DADOS ═══"
out ""

// --- 1. Linked List ---
out "--- 1. Lista Encadeada ---"
blueprint Node:
    action setup(valor):
        self.valor := valor
        self.proximo := void

blueprint LinkedList:
    action setup():
        self.cabeca := void
        self.tamanho := 0

    action adicionar(valor):
        novo := spawn Node(valor)
        given self.cabeca is void:
            self.cabeca := novo
        otherwise:
            atual := self.cabeca
            persist atual.proximo isnt void:
                atual := atual.proximo
            atual.proximo := novo
        self.tamanho := self.tamanho + 1

    action to_list():
        resultado := []
        atual := self.cabeca
        persist atual isnt void:
            append(resultado, atual.valor)
            atual := atual.proximo
        yield resultado

    action buscar(valor):
        atual := self.cabeca
        idx := 0
        persist atual isnt void:
            given atual.valor is valor:
                yield idx
            atual := atual.proximo
            idx := idx + 1
        yield -1

lista := spawn LinkedList()
lista.adicionar(10)
lista.adicionar(20)
lista.adicionar(30)
lista.adicionar(40)
lista.adicionar(50)

out "Lista:", lista.to_list()
out "Tamanho:", lista.tamanho
out "Buscar 30:", lista.buscar(30)
out "Buscar 99:", lista.buscar(99)

out ""
out "--- 2. Stack (Pilha) ---"
blueprint Stack:
    action setup():
        self.items := []

    action push(valor):
        append(self.items, valor)

    action stack_pop():
        given len(self.items) is 0:
            trigger "Stack vazia"
        yield pop(self.items)

    action peek():
        given len(self.items) is 0:
            trigger "Stack vazia"
        yield self.items[len(self.items) - 1]

    action vazia():
        yield len(self.items) is 0

    action tamanho():
        yield len(self.items)

    action mostrar():
        out "  Stack:", self.items

stack := spawn Stack()
stack.push(1)
stack.push(2)
stack.push(3)
stack.push(4)
stack.push(5)
stack.mostrar()
out "Topo:", stack.peek()
out "Pop:", stack.stack_pop()
out "Pop:", stack.stack_pop()
stack.mostrar()

// Verificar parênteses balanceados
out ""
out "Verificar parênteses:"
action verificar_parenteses(expressao):
    s := spawn Stack()
    cycle ch in expressao:
        given ch is "(":
            s.push(ch)
        orif ch is ")":
            given s.vazia():
                yield no
            s.stack_pop()
    yield s.vazia()

out "  '(())()':", verificar_parenteses("(())()")
out "  '(()':", verificar_parenteses("(()")
out "  ')(':", verificar_parenteses(")(")
out "  '(()())':", verificar_parenteses("(()())")

out ""
out "--- 3. Queue (Fila) ---"
blueprint Queue:
    action setup():
        self.items := []

    action enqueue(valor):
        append(self.items, valor)

    action dequeue():
        given len(self.items) is 0:
            trigger "Queue vazia"
        yield pop(self.items, 0)

    action frente():
        given len(self.items) is 0:
            trigger "Queue vazia"
        yield self.items[0]

    action vazia():
        yield len(self.items) is 0

    action tamanho():
        yield len(self.items)

    action mostrar():
        out "  Queue:", self.items

fila := spawn Queue()
fila.enqueue("Cliente 1")
fila.enqueue("Cliente 2")
fila.enqueue("Cliente 3")
fila.mostrar()
out "Atendendo:", fila.dequeue()
out "Atendendo:", fila.dequeue()
fila.enqueue("Cliente 4")
fila.mostrar()

out ""
out "--- 4. Hash Map Simples ---"
blueprint HashMap:
    action setup(tamanho):
        self.tamanho := tamanho
        self.buckets := []
        cycle i from 1 to tamanho:
            append(self.buckets, [])

    action hash_key(chave):
        yield hash(chave) % self.tamanho

    action put(chave, valor):
        idx := self.hash_key(chave)
        bucket := self.buckets[idx]
        // Verificar se chave já existe
        cycle i from 0 to len(bucket) - 1:
            given bucket[i][0] is chave:
                bucket[i] := [chave, valor]
                yield void
        append(bucket, [chave, valor])

    action get_val(chave):
        idx := self.hash_key(chave)
        bucket := self.buckets[idx]
        cycle par in bucket:
            given par[0] is chave:
                yield par[1]
        yield void

    action todas_chaves():
        resultado := []
        cycle bucket in self.buckets:
            cycle par in bucket:
                append(resultado, par[0])
        yield resultado

mapa := spawn HashMap(10)
mapa.put("nome", "DataForge")
mapa.put("versao", "2.0")
mapa.put("tipo", "linguagem")
mapa.put("autor", "Estevam")

out "nome:", mapa.get_val("nome")
out "versao:", mapa.get_val("versao")
out "tipo:", mapa.get_val("tipo")
out "autor:", mapa.get_val("autor")
out "inexistente:", mapa.get_val("xyz")
out "Chaves:", mapa.todas_chaves()

out ""
out "--- 5. Árvore Binária ---"
blueprint TreeNode:
    action setup(valor):
        self.valor := valor
        self.esquerda := void
        self.direita := void

blueprint BinaryTree:
    action setup():
        self.raiz := void

    action inserir(valor):
        given self.raiz is void:
            self.raiz := spawn TreeNode(valor)
        otherwise:
            self.inserir_no(self.raiz, valor)

    action inserir_no(node, valor):
        given valor smaller node.valor:
            given node.esquerda is void:
                node.esquerda := spawn TreeNode(valor)
            otherwise:
                self.inserir_no(node.esquerda, valor)
        otherwise:
            given node.direita is void:
                node.direita := spawn TreeNode(valor)
            otherwise:
                self.inserir_no(node.direita, valor)

    action em_ordem(node, resultado):
        given node isnt void:
            self.em_ordem(node.esquerda, resultado)
            append(resultado, node.valor)
            self.em_ordem(node.direita, resultado)

    action listar_ordenado():
        resultado := []
        self.em_ordem(self.raiz, resultado)
        yield resultado

    action buscar_no(node, valor):
        given node is void:
            yield node
        given valor is node.valor:
            yield yes
        given valor smaller node.valor:
            yield self.buscar_no(node.esquerda, valor)
        yield self.buscar_no(node.direita, valor)

    action buscar(valor):
        yield self.buscar_no(self.raiz, valor)

arvore := spawn BinaryTree()
valores := [50, 30, 70, 20, 40, 60, 80, 10, 25]
cycle v in valores:
    arvore.inserir(v)

out "Inseridos:", valores
out "Em ordem:", arvore.listar_ordenado()
out "Buscar 40:", arvore.buscar(40)
out "Buscar 99:", arvore.buscar(99)

assert lista.to_list() is [10, 20, 30, 40, 50] and lista.tamanho is 5
assert verificar_parenteses("(())()") and not verificar_parenteses("(()")
assert mapa.get_val("nome") is "DataForge" and mapa.get_val("xyz") is void
assert arvore.listar_ordenado() is sorted(valores)
assert arvore.buscar(40) and arvore.buscar(99) is void`, lang: 'df', title: `exercicios/62-programas-completos/426_estruturas_de_dados.df` },
  {"p": "Escreva à mão uma lista encadeada, uma pilha (e use-a para conferir parênteses), uma fila, uma tabela de espalhamento e uma árvore binária de busca."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "laços", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert lista.to_list() is [10, 20, 30, 40, 50] and lista.tamanho is 5
assert verificar_parenteses("(())()") and not verificar_parenteses("(()")
assert mapa.get_val("nome") is "DataForge" and mapa.get_val("xyz") is void
assert arvore.listar_ordenado() is sorted(valores)
assert arvore.buscar(40) and arvore.buscar(99) is void`, lang: 'df', title: `trecho de 426_estruturas_de_dados.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 426_estruturas_de_dados.df`, lang: 'bash' },
  {"h2": "427 · Processamento de dados"},
  {"p": "**Enunciado.** calcule a receita de cada venda, agrupe por produto, ache as"},
  { code: `// maiores, calcule média, mediana e desvio, e projete os próximos meses
// com crescimento de 5% ao mês.

out "═══ PROCESSAMENTO DE DADOS ═══"
out ""

// --- Dataset de Vendas ---
out "--- 1. Análise de Vendas ---"
vendas := [
    {"produto": "Notebook", "preco": 3500, "qtd": 15, "mes": "Jan"},
    {"produto": "Mouse", "preco": 80, "qtd": 120, "mes": "Jan"},
    {"produto": "Teclado", "preco": 150, "qtd": 80, "mes": "Jan"},
    {"produto": "Notebook", "preco": 3500, "qtd": 22, "mes": "Fev"},
    {"produto": "Mouse", "preco": 80, "qtd": 95, "mes": "Fev"},
    {"produto": "Monitor", "preco": 1200, "qtd": 30, "mes": "Fev"},
    {"produto": "Notebook", "preco": 3500, "qtd": 18, "mes": "Mar"},
    {"produto": "Teclado", "preco": 150, "qtd": 65, "mes": "Mar"},
    {"produto": "Monitor", "preco": 1200, "qtd": 25, "mes": "Mar"},
    {"produto": "Mouse", "preco": 80, "qtd": 110, "mes": "Mar"}
]

// Calcular receita por venda
out "Receita por registro:"
receitas := []
cycle v in vendas:
    receita := v["preco"] * v["qtd"]
    append(receitas, receita)
    out "  " + v["produto"] + " (" + v["mes"] + "): R$" + str(receita)

out ""
out "Receita total: R$" + str(sum(receitas))
out "Receita média: R$" + str(sum(receitas) / len(receitas))
out "Maior receita: R$" + str(max(receitas))
out "Menor receita: R$" + str(min(receitas))

// --- Agrupamento ---
out ""
out "--- 2. Agrupamento por Produto ---"
action agrupar_por(lista, campo):
    grupos := {}
    cycle item in lista:
        chave := item[campo]
        given not contains(grupos, chave):
            grupos[chave] := []
        append(grupos[chave], item)
    yield grupos

por_produto := agrupar_por(vendas, "produto")
cycle produto in keys(por_produto):
    total := 0
    qtd_total := 0
    cycle v in por_produto[produto]:
        total := total + v["preco"] * v["qtd"]
        qtd_total := qtd_total + v["qtd"]
    out "  " + produto + ": " + str(qtd_total) + " unidades, R$" + str(total)

out ""
out "--- 3. Top Vendas ---"
action calcular_receita(v):
    yield v["preco"] * v["qtd"]

// Bubble sort por receita (decrescente)
vendas_copy := []
cycle v in vendas:
    append(vendas_copy, v)

n := len(vendas_copy)
cycle i from 0 to n - 2:
    cycle j from 0 to n - 2 - i:
        rec_j := calcular_receita(vendas_copy[j])
        rec_j1 := calcular_receita(vendas_copy[j + 1])
        given rec_j smaller rec_j1:
            temp := vendas_copy[j]
            vendas_copy[j] := vendas_copy[j + 1]
            vendas_copy[j + 1] := temp

out "Top 5 vendas por receita:"
cycle i from 0 to 4:
    v := vendas_copy[i]
    out "  " + str(i + 1) + ". " + v["produto"] + " (" + v["mes"] + ") - R$" + str(calcular_receita(v))

// --- Estatísticas ---
out ""
out "--- 4. Estatísticas ---"
action media(lista):
    yield sum(lista) / len(lista)

action variancia(lista):
    m := media(lista)
    soma_sq := 0
    cycle x in lista:
        soma_sq := soma_sq + (x - m) ** 2
    yield soma_sq / len(lista)

action desvio_padrao(lista):
    yield sqrt(variancia(lista))

action mediana(lista):
    ord := sorted(lista)
    tamanho := len(ord)
    given tamanho % 2 is 0:
        yield(ord[tamanho ~/ 2 - 1] + ord[tamanho ~/ 2]) / 2
    otherwise:
        yield ord[tamanho ~/ 2]

out "Estatísticas das receitas:"
out "  Média: R$" + str(round(media(receitas), 2))
out "  Mediana: R$" + str(mediana(receitas))
out "  Variância: R$" + str(round(variancia(receitas), 2))
out "  Desvio Padrão: R$" + str(round(desvio_padrao(receitas), 2))

// --- Filtragem com Pipeline ---
out ""
out "--- 5. Pipeline de Análise ---"

// Quantidades vendidas
qtds := []
cycle v in vendas:
    append(qtds, v["qtd"])

grandes_vendas := qtds >> sift q: q bigger 50
out "Vendas > 50 unidades:", grandes_vendas
out "Total dessas vendas:", sum(grandes_vendas)

// --- Projeções ---
out ""
out "--- 6. Projeção de Crescimento ---"
vendas_mensais := [45000, 52000, 48000]
meses := ["Jan", "Fev", "Mar"]
taxa_crescimento := 0.05

out "Vendas realizadas:"
cycle i from 0 to len(meses) - 1:
    out "  " + meses[i] + ": R$" + str(vendas_mensais[i])

out ""
out "Projeção (5% crescimento mensal):"
ultimo := vendas_mensais[len(vendas_mensais) - 1]
projecao_meses := ["Abr", "Mai", "Jun", "Jul", "Ago", "Set"]
cycle m in projecao_meses:
    ultimo := round(ultimo * (1 + taxa_crescimento), 2)
    out "  " + m + ": R$" + str(ultimo)

assert sum(receitas) is 306250 and max(receitas) is 77000
assert len(grandes_vendas) bigger 0`, lang: 'df', title: `exercicios/62-programas-completos/427_processamento_de_dados.df` },
  {"p": "Calcule a receita de cada venda, agrupe por produto, ache as maiores, calcule média, mediana e desvio, e projete os próximos meses com crescimento de 5% ao mês."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços", "pipelines"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert sum(receitas) is 306250 and max(receitas) is 77000
assert len(grandes_vendas) bigger 0`, lang: 'df', title: `trecho de 427_processamento_de_dados.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 427_processamento_de_dados.df`, lang: 'bash' },
  {"h2": "428 · Match e controle de fluxo"},
  {"p": "**Enunciado.** use match para uma calculadora, um conversor de unidades e os"},
  { code: `// dias da semana; classifique o IMC com faixas; percorra uma máquina de
// estados; e adivinhe um número com perform … persist.

out "═══ MATCH E CONTROLE AVANÇADO ═══"
out ""

// --- 1. Match Básico ---
out "--- 1. Calculadora com Match ---"
action calcular(op, a, b):
    match op:
        point "+":
            yield a + b
        point "-":
            yield a - b
        point "*":
            yield a * b
        point "/":
            given b is 0:
                trigger "Divisão por zero"
            yield a / b
        point "**":
            yield a ** b
        point "%":
            yield a % b
        default:
            trigger "Operação desconhecida: " + op

operacoes := ["+", "-", "*", "/", "**", "%"]
cycle op in operacoes:
    out "  10 " + op + " 3 = " + str(calcular(op, 10, 3))

out ""
out "--- 2. Conversor de Unidades ---"
action converter(valor, de, para):
    // Converter tudo para metros primeiro
    em_metros := 0

    match de:
        point "km":
            em_metros := valor * 1000
        point "m":
            em_metros := valor
        point "cm":
            em_metros := valor / 100
        point "mm":
            em_metros := valor / 1000
        point "mi":
            em_metros := valor * 1609.34
        default:
            trigger "Unidade desconhecida: " + de

    match para:
        point "km":
            yield em_metros / 1000
        point "m":
            yield em_metros
        point "cm":
            yield em_metros * 100
        point "mm":
            yield em_metros * 1000
        point "mi":
            yield em_metros / 1609.34
        default:
            trigger "Unidade desconhecida: " + para

out "  1 km = " + str(converter(1, "km", "m")) + " m"
out "  100 cm = " + str(converter(100, "cm", "m")) + " m"
out "  1 mi = " + str(round(converter(1, "mi", "km"), 2)) + " km"
out "  5000 mm = " + str(converter(5000, "mm", "m")) + " m"
out "  42.195 km = " + str(round(converter(42.195, "km", "mi"), 2)) + " mi"

out ""
out "--- 3. Dia da Semana ---"
action dia_da_semana(num):
    match num:
        point 1:
            yield "Segunda-feira"
        point 2:
            yield "Terça-feira"
        point 3:
            yield "Quarta-feira"
        point 4:
            yield "Quinta-feira"
        point 5:
            yield "Sexta-feira"
        point 6:
            yield "Sábado"
        point 7:
            yield "Domingo"
        default:
            yield "Dia inválido"

cycle d from 1 to 7:
    out "  " + str(d) + " → " + dia_da_semana(d)

out ""
out "--- 4. Given Complexo ---"
action classificar_imc(peso, altura):
    imc := peso / (altura * altura)
    imc := round(imc, 1)

    categoria := ""
    given imc smaller 18.5:
        categoria := "Abaixo do peso"
    orif imc smaller 25:
        categoria := "Peso normal"
    orif imc smaller 30:
        categoria := "Sobrepeso"
    orif imc smaller 35:
        categoria := "Obesidade grau I"
    orif imc smaller 40:
        categoria := "Obesidade grau II"
    otherwise:
        categoria := "Obesidade grau III"

    yield {"imc": imc, "categoria": categoria}

pacientes := [
    {"nome": "Ana", "peso": 55, "altura": 1.65},
    {"nome": "Bruno", "peso": 90, "altura": 1.75},
    {"nome": "Carlos", "peso": 110, "altura": 1.8},
    {"nome": "Diana", "peso": 48, "altura": 1.7}
]

cycle p in pacientes:
    resultado := classificar_imc(p["peso"], p["altura"])
    out "  " + p["nome"] + ": IMC " + str(resultado["imc"]) + " - " + resultado["categoria"]

out ""
out "--- 5. State Machine ---"
blueprint StateMachine:
    action setup():
        self.estado := "idle"
        self.log := []

    action transicao(evento):
        novo := ""
        match self.estado:
            point "idle":
                match evento:
                    point "start":
                        novo := "running"
                    point "error":
                        novo := "error"
                    default:
                        novo := self.estado
            point "running":
                match evento:
                    point "pause":
                        novo := "paused"
                    point "complete":
                        novo := "completed"
                    point "error":
                        novo := "error"
                    default:
                        novo := self.estado
            point "paused":
                match evento:
                    point "resume":
                        novo := "running"
                    point "cancel":
                        novo := "idle"
                    default:
                        novo := self.estado
            point "error":
                match evento:
                    point "retry":
                        novo := "running"
                    point "reset":
                        novo := "idle"
                    default:
                        novo := self.estado
            default:
                novo := self.estado

        append(self.log, self.estado + " → " + novo + " (" + evento + ")")
        self.estado := novo

    action status():
        yield self.estado

sm := spawn StateMachine()
out "Estado inicial:", sm.status()

eventos := ["start", "pause", "resume", "error", "retry", "complete"]
cycle e in eventos:
    sm.transicao(e)
    out "  Evento '" + e + "' → Estado: " + sm.status()

out ""
out "Histórico de transições:"
cycle l in sm.log:
    out "  " + l

out ""
out "--- 6. Perform (Do-While) ---"
out "Adivinhe o número (simulado):"
secreto := 7
tentativa := 1
palpite := 0
perform:
    // Simular tentativas
    palpite := tentativa * 2 - 1
    given palpite smaller secreto:
        out "  Tentativa " + str(tentativa) + ": " + str(palpite) + " - Muito baixo!"
    orif palpite bigger secreto:
        out "  Tentativa " + str(tentativa) + ": " + str(palpite) + " - Muito alto!"
    otherwise:
        out "  Tentativa " + str(tentativa) + ": " + str(palpite) + " - Acertou! 🎉"
    tentativa := tentativa + 1
persist palpite isnt secreto and tentativa smaller_eq 10

assert calcular("**", 10, 3) is 1000 and calcular("%", 10, 3) is 1
assert converter(1, "km", "m") is 1000 and round(converter(1, "mi", "km"), 2) is 1.61
assert dia_da_semana(6) is "Sábado"
assert classificar_imc(80, 1.65)["categoria"] is "Sobrepeso"
assert palpite is secreto`, lang: 'df', title: `exercicios/62-programas-completos/428_match_e_controle.df` },
  {"p": "Use match para uma calculadora, um conversor de unidades e os dias da semana; classifique o IMC com faixas; percorra uma máquina de estados; e adivinhe um número com perform … persist."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "casamento de padrões", "decisões", "erros próprios", "laços", "nova tentativa (retry)", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert calcular("**", 10, 3) is 1000 and calcular("%", 10, 3) is 1
assert converter(1, "km", "m") is 1000 and round(converter(1, "mi", "km"), 2) is 1.61
assert dia_da_semana(6) is "Sábado"
assert classificar_imc(80, 1.65)["categoria"] is "Sobrepeso"
assert palpite is secreto`, lang: 'df', title: `trecho de 428_match_e_controle.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 428_match_e_controle.df`, lang: 'bash' },
  {"h2": "429 · Constantes e utilitários"},
  {"p": "**Enunciado.** declare constantes, apague nomes, congele e descongele uma"},
  { code: `// lista, converta valores entre tipos, use coalescência e inspecione
// valores com inspect.

out "═══ CONSTANTES E UTILITÁRIOS ═══"
out ""

// --- 1. Steady (Constantes) ---
out "--- 1. Constantes com Steady ---"
steady NOME_APP := "DataForge"
steady VERSAO := "2.0.0"
steady MAX_USUARIOS := 1000
steady TAXA := 0.15

out "App:", NOME_APP, "v" + VERSAO
out "Max usuários:", MAX_USUARIOS
out "Taxa:", TAXA

// Tentar modificar constante gera erro
monitor:
    NOME_APP := "Outro"
handle erro:
    out "⚠ Não pode modificar constante:", erro

out ""
out "--- 2. Constantes Matemáticas ---"
out "PI:", PI
out "E:", E
out "TAU:", TAU
out "Área do círculo (r=5):", PI * 5 ** 2
out "Circunferência (r=5):", TAU * 5

out ""
out "--- 3. Delete ---"
x := 42
out "x antes:", x
delete x
monitor:
    out x
handle erro:
    out "⚠ x foi deletado:", erro

lista := [1, 2, 3, 4, 5]
out "Lista antes:", lista
delete lista[2]
out "Lista depois (sem índice 2):", lista

dicionario := {"a": 1, "b": 2, "c": 3}
out "Dict antes:", dicionario
delete dicionario["b"]
out "Dict depois (sem 'b'):", dicionario

out ""
out "--- 4. Freeze e Thaw ---"
numeros := [1, 2, 3, 4, 5]
out "Lista original:", numeros

congelada := freeze(numeros)
out "Congelada:", congelada
out "Tipo congelada:", type(congelada)

descongelada := thaw(congelada)
out "Descongelada:", descongelada
out "Tipo descongelada:", type(descongelada)

out ""
out "--- 5. Typeof ---"
valores := [42, 3.14, "texto", yes, no, void, [1, 2], {"a":1}]
nomes := ["42", "3.14", "texto", "yes", "no", "void", "[1,2]", "{a:1}"]

cycle i from 0 to len(valores) - 1:
    out "  " + nomes[i] + " → " + typeof valores[i]

out ""
out "--- 6. Exists ---"
a := 42
b := void

out "exists(42):", exists(a)
out "exists(void):", exists(b)
out "exists('hello'):", exists("hello")
out "exists(0):", exists(0)

out ""
out "--- 7. Hash e ID ---"
out "hash('DataForge'):", hash("DataForge")
out "hash(42):", hash(42)

obj1 := [1, 2, 3]
obj2 := [1, 2, 3]
out "id(obj1):", id(obj1)
out "id(obj2):", id(obj2)
out "Mesmo objeto?", id(obj1) is id(obj2)

out ""
out "--- 8. Inspect ---"
inspect 42
inspect "DataForge"
inspect [1, 2, 3]
inspect {"chave": "valor"}
inspect yes

assert NOME_APP is "DataForge" and MAX_USUARIOS is 1000
assert thaw(congelada) is [1, 2, 3, 4, 5]
assert(b ?? "padrão") is "padrão"`, lang: 'df', title: `exercicios/62-programas-completos/429_constantes_e_utilitarios.df` },
  {"p": "Declare constantes, apague nomes, congele e descongele uma lista, converta valores entre tipos, use coalescência e inspecione valores com inspect."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["constantes", "inspeção", "laços", "tratamento de erros"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert NOME_APP is "DataForge" and MAX_USUARIOS is 1000
assert thaw(congelada) is [1, 2, 3, 4, 5]
assert (b ?? "padrão") is "padrão"`, lang: 'df', title: `trecho de 429_constantes_e_utilitarios.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 429_constantes_e_utilitarios.df`, lang: 'bash' },
  {"h2": "430 · Closures avançadas"},
  {"p": "**Enunciado.** crie contadores e acumuladores que guardam estado, fabrique"},
  { code: `// potências, saudações e operações, envolva uma ação com um registrador,
// monte um pipeline de etapas e um cache genérico.

out "═══ CLOSURES E FUNÇÕES AVANÇADAS ═══"
out ""

// --- 1. Closure Básico ---
out "--- 1. Contador com Closure ---"
action criar_contador(inicio):
    contagem := inicio
    action incrementar():
        contagem := contagem + 1
        yield contagem
    yield incrementar

contador := criar_contador(0)
out "Contagem:", contador()
out "Contagem:", contador()
out "Contagem:", contador()

contador2 := criar_contador(100)
out "Contagem2:", contador2()
out "Contagem2:", contador2()

out ""
out "--- 2. Acumulador ---"
action criar_acumulador():
    total := 0
    action adicionar(valor):
        total := total + valor
        yield total
    yield adicionar

acc := criar_acumulador()
out "Adicionar 10:", acc(10)
out "Adicionar 20:", acc(20)
out "Adicionar 5:", acc(5)
out "Total:", acc(0)

out ""
out "--- 3. Função de Potência ---"
action potencia_de(base):
    action elevar(expoente):
        yield base ** expoente
    yield elevar

potencias_de_2 := potencia_de(2)
potencias_de_3 := potencia_de(3)

out "2^1:", potencias_de_2(1)
out "2^5:", potencias_de_2(5)
out "2^10:", potencias_de_2(10)
out "3^3:", potencias_de_3(3)
out "3^4:", potencias_de_3(4)

out ""
out "--- 4. Gerador de Saudações ---"
action saudacao(prefixo):
    action saudar(nome):
        yield prefixo + ", " + nome + "!"
    yield saudar

bom_dia := saudacao("Bom dia")
boa_noite := saudacao("Boa noite")
ola := saudacao("Olá")

out bom_dia("Ana")
out boa_noite("Bruno")
out ola("Carlos")

out ""
out "--- 5. Funções Aninhadas ---"
action operacao_matematica(tipo):
    action soma(a, b):
        yield a + b
    action sub(a, b):
        yield a - b
    action mult(a, b):
        yield a * b
    action div(a, b):
        given b is 0:
            yield 0
        yield a / b

    match tipo:
        point "soma":
            yield soma
        point "sub":
            yield sub
        point "mult":
            yield mult
        point "div":
            yield div
        default:
            yield soma

op_soma := operacao_matematica("soma")
op_mult := operacao_matematica("mult")

out "soma(5, 3) =", op_soma(5, 3)
out "mult(5, 3) =", op_mult(5, 3)

out ""
out "--- 6. Decorator Pattern ---"
action logger(func):
    action wrapper(args):
        out "  📋 Chamando função com argumento:", args
        resultado := func(args)
        out "  📋 Resultado:", resultado
        yield resultado
    yield wrapper

action calcular_quadrado(n):
    yield n * n

calc_log := logger(calcular_quadrado)
calc_log(5)
calc_log(12)

out ""
out "--- 7. Pipeline Builder ---"
action criar_pipeline():
    steps := []

    action add_step(func):
        append(steps, func)

    action executar(valor):
        resultado := valor
        cycle fn in steps:
            resultado := fn(resultado)
        yield resultado

    yield {"add": add_step, "run": executar}

action step_dobrar(x):
    yield x * 2

action step_incrementar(x):
    yield x + 1

action step_quadrar(x):
    yield x * x

pipe := criar_pipeline()
pipe["add"](step_incrementar)
pipe["add"](step_dobrar)
pipe["add"](step_quadrar)

out "Pipeline (incrementar → dobrar → quadrar):"
out "  Input 3:", pipe["run"](3)
out "  Input 5:", pipe["run"](5)
out "  Input 10:", pipe["run"](10)

out ""
out "--- 8. Memoize Genérico ---"
action criar_cache():
    cache := {}

    action cached(chave, func):
        given contains(cache, chave):
            yield cache[chave]
        resultado := func()
        cache[chave] := resultado
        yield resultado

    action size():
        yield len(keys(cache))

    yield {"get": cached, "size": size}

mem := criar_cache()

action calcular_pesado():
    // Simula cálculo pesado
    resultado := 0
    cycle i from 1 to 1000:
        resultado := resultado + i
    yield resultado

cache_get := mem["get"]
cache_size := mem["size"]
out "Primeira chamada (calcula):", cache_get("soma_1000", calcular_pesado)
out "Segunda chamada (cache):", cache_get("soma_1000", calcular_pesado)
out "Cache size:", cache_size()

outro := criar_contador(10)
assert outro() is 11 and outro() is 12
assert potencias_de_2(9) is 512 and potencias_de_3(3) is 27
assert op_soma(2, 3) is 5 and op_mult(4, 5) is 20`, lang: 'df', title: `exercicios/62-programas-completos/430_closures_avancadas.df` },
  {"p": "Crie contadores e acumuladores que guardam estado, fabrique potências, saudações e operações, envolva uma ação com um registrador, monte um pipeline de etapas e um cache genérico."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "casamento de padrões", "decisões", "laços"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert outro() is 11 and outro() is 12
assert potencias_de_2(9) is 512 and potencias_de_3(3) is 27
assert op_soma(2, 3) is 5 and op_mult(4, 5) is 20`, lang: 'df', title: `trecho de 430_closures_avancadas.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 430_closures_avancadas.df`, lang: 'bash' },
  {"h2": "431 · Sistema de notas"},
  {"p": "**Enunciado.** um sistema de notas com alunos, disciplinas, notas e faltas;"},
  { code: `// calcule a média e a situação de cada disciplina e monte o ranking da
// turma.

out "═══ MINI PROJETO: SISTEMA DE NOTAS ═══"
out ""

// --- Blueprint do Aluno ---
blueprint Aluno:
    action setup(nome, matricula):
        self.nome := nome
        self.matricula := matricula
        self.disciplinas := {}

    action adicionar_disciplina(nome):
        self.disciplinas[nome] := {"notas": [], "faltas": 0}

    action adicionar_nota(disciplina, nota):
        given not contains(self.disciplinas, disciplina):
            trigger "Disciplina '" + disciplina + "' não encontrada"
        given nota smaller 0 or nota bigger 10:
            trigger "Nota deve estar entre 0 e 10"
        append(self.disciplinas[disciplina]["notas"], nota)

    action registrar_falta(disciplina):
        given not contains(self.disciplinas, disciplina):
            trigger "Disciplina '" + disciplina + "' não encontrada"
        self.disciplinas[disciplina]["faltas"] := self.disciplinas[disciplina]["faltas"] + 1

    action media_disciplina(disciplina):
        given not contains(self.disciplinas, disciplina):
            trigger "Disciplina não encontrada"
        notas := self.disciplinas[disciplina]["notas"]
        given len(notas) is 0:
            yield 0
        yield sum(notas) / len(notas)

    action situacao_disciplina(disciplina):
        media := self.media_disciplina(disciplina)
        faltas := self.disciplinas[disciplina]["faltas"]
        given faltas bigger 5:
            yield "REPROVADO POR FALTA"
        given media bigger_eq 7:
            yield "APROVADO"
        given media bigger_eq 5:
            yield "RECUPERAÇÃO"
        yield "REPROVADO"

    action boletim():
        out "╔════════════════════════════════════════╗"
        out "║  BOLETIM ESCOLAR                       ║"
        out "╠════════════════════════════════════════╣"
        out "║  Aluno: " + self.nome
        out "║  Matrícula: " + self.matricula
        out "╠════════════════════════════════════════╣"

        cycle disc in keys(self.disciplinas):
            media := round(self.media_disciplina(disc), 1)
            faltas := self.disciplinas[disc]["faltas"]
            situacao := self.situacao_disciplina(disc)
            notas := self.disciplinas[disc]["notas"]
            out "║  " + disc
            out "║    Notas: " + str(notas)
            out "║    Média: " + str(media) + " | Faltas: " + str(faltas)
            out "║    Situação: " + situacao
            out "║"

        out "╚════════════════════════════════════════╝"

// --- Sistema de Turma ---
blueprint Turma:
    action setup(nome):
        self.nome := nome
        self.alunos := []

    action adicionar_aluno(aluno):
        append(self.alunos, aluno)

    action ranking():
        // Calcular média geral de cada aluno
        medias := []
        cycle aluno in self.alunos:
            total := 0
            n_disc := 0
            cycle disc in keys(aluno.disciplinas):
                total := total + aluno.media_disciplina(disc)
                n_disc := n_disc + 1
            given n_disc bigger 0:
                media_geral := total / n_disc
                append(medias, {"nome": aluno.nome, "media": round(media_geral, 2)})

        // Ordenar (bubble sort por média decrescente)
        n := len(medias)
        cycle i from 0 to n - 2:
            cycle j from 0 to n - 2 - i:
                given medias[j]["media"] smaller medias[j + 1]["media"]:
                    temp := medias[j]
                    medias[j] := medias[j + 1]
                    medias[j + 1] := temp

        yield medias

    action relatorio():
        out "╔════════════════════════════════════════╗"
        out "║  RELATÓRIO DA TURMA: " + self.nome
        out "╠════════════════════════════════════════╣"
        classificacao := self.ranking()
        pos := 1
        cycle r in classificacao:
            medalha := ""
            given pos is 1:
                medalha := " 🥇"
            orif pos is 2:
                medalha := " 🥈"
            orif pos is 3:
                medalha := " 🥉"
            out "║  " + str(pos) + "º " + r["nome"] + " - Média: " + str(r["media"]) + medalha
            pos := pos + 1
        out "╚════════════════════════════════════════╝"

// --- Criar alunos e adicionar dados ---
aluno1 := spawn Aluno("Maria Silva", "2024001")
aluno1.adicionar_disciplina("Matemática")
aluno1.adicionar_disciplina("Português")
aluno1.adicionar_disciplina("Ciências")
aluno1.adicionar_nota("Matemática", 8.5)
aluno1.adicionar_nota("Matemática", 9.0)
aluno1.adicionar_nota("Matemática", 7.5)
aluno1.adicionar_nota("Português", 7.0)
aluno1.adicionar_nota("Português", 8.0)
aluno1.adicionar_nota("Português", 6.5)
aluno1.adicionar_nota("Ciências", 9.5)
aluno1.adicionar_nota("Ciências", 8.0)
aluno1.adicionar_nota("Ciências", 9.0)
aluno1.registrar_falta("Português")
aluno1.registrar_falta("Português")

aluno2 := spawn Aluno("João Santos", "2024002")
aluno2.adicionar_disciplina("Matemática")
aluno2.adicionar_disciplina("Português")
aluno2.adicionar_disciplina("Ciências")
aluno2.adicionar_nota("Matemática", 6.0)
aluno2.adicionar_nota("Matemática", 5.5)
aluno2.adicionar_nota("Matemática", 4.0)
aluno2.adicionar_nota("Português", 8.0)
aluno2.adicionar_nota("Português", 7.5)
aluno2.adicionar_nota("Português", 8.5)
aluno2.adicionar_nota("Ciências", 7.0)
aluno2.adicionar_nota("Ciências", 6.5)
aluno2.adicionar_nota("Ciências", 7.5)

aluno3 := spawn Aluno("Ana Costa", "2024003")
aluno3.adicionar_disciplina("Matemática")
aluno3.adicionar_disciplina("Português")
aluno3.adicionar_disciplina("Ciências")
aluno3.adicionar_nota("Matemática", 10.0)
aluno3.adicionar_nota("Matemática", 9.5)
aluno3.adicionar_nota("Matemática", 9.0)
aluno3.adicionar_nota("Português", 9.0)
aluno3.adicionar_nota("Português", 9.5)
aluno3.adicionar_nota("Português", 10.0)
aluno3.adicionar_nota("Ciências", 8.5)
aluno3.adicionar_nota("Ciências", 9.0)
aluno3.adicionar_nota("Ciências", 8.0)

// --- Exibir boletins ---
aluno1.boletim()
out ""
aluno2.boletim()
out ""
aluno3.boletim()

// --- Relatório da turma ---
out ""
turma := spawn Turma("3A - Manhã")
turma.adicionar_aluno(aluno1)
turma.adicionar_aluno(aluno2)
turma.adicionar_aluno(aluno3)
turma.relatorio()

ranking := turma.ranking()
assert ranking[0]["nome"] is "Ana Costa" and ranking[0]["media"] is 9.17
assert len(ranking) is 3`, lang: 'df', title: `exercicios/62-programas-completos/431_sistema_de_notas.df` },
  {"p": "Um sistema de notas com alunos, disciplinas, notas e faltas; calcule a média e a situação de cada disciplina e monte o ranking da turma."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "laços", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert ranking[0]["nome"] is "Ana Costa" and ranking[0]["media"] is 9.17
assert len(ranking) is 3`, lang: 'df', title: `trecho de 431_sistema_de_notas.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 431_sistema_de_notas.df`, lang: 'bash' },
  {"h2": "432 · Matemática e ciência"},
  {"p": "**Enunciado.** ache primos, a sequência de Collatz, o triângulo de Pascal,"},
  { code: `// estatísticas de uma amostra, conversões de base, a série harmônica e a
// aproximação de π pela série de Leibniz.

out "═══ MATEMÁTICA E CIÊNCIA ═══"
out ""

// --- 1. Números Primos ---
out "--- 1. Números Primos ---"
action eh_primo(n):
    given n smaller_eq 1:
        yield no
    given n smaller_eq 3:
        yield yes
    given n % 2 is 0 or n % 3 is 0:
        yield no
    i := 5
    persist i * i smaller_eq n:
        given n % i is 0 or n % (i + 2) is 0:
            yield no
        i := i + 6
    yield yes

primos := []
cycle n from 2 to 100:
    given eh_primo(n):
        append(primos, n)
out "Primos até 100:", primos
out "Total:", len(primos)

out ""
out "--- 2. Sequência de Collatz ---"
action collatz(n):
    seq := [n]
    persist n isnt 1:
        given n % 2 is 0:
            n := n ~/ 2
        otherwise:
            n := 3 * n + 1
        append(seq, n)
    yield seq

out "Collatz(27):", collatz(27)
out "Comprimento:", len(collatz(27))

out ""
out "--- 3. Triângulo de Pascal ---"
action pascal(n_rows):
    triangulo := []
    cycle i from 0 to n_rows - 1:
        row := [1]
        given i bigger 0:
            prev := triangulo[i - 1]
            cycle j from 1 to i - 1:
                append(row, prev[j - 1] + prev[j])
            append(row, 1)
        append(triangulo, row)
    yield triangulo

tri := pascal(8)
out "Triângulo de Pascal (8 linhas):"
cycle row in tri:
    out "  ", row

out ""
out "--- 4. Estatísticas Completas ---"
action estatisticas(dados):
    n := len(dados)
    ord := sorted(dados)

    // Média
    med := sum(dados) / n

    // Mediana
    dado_mediana := 0
    given n % 2 is 0:
        dado_mediana := (ord[n ~/ 2 - 1] + ord[n ~/ 2]) / 2
    otherwise:
        dado_mediana := ord[n ~/ 2]

    // Variância e desvio padrão
    soma_sq := 0
    cycle x in dados:
        soma_sq := soma_sq + (x - med) ** 2
    var := soma_sq / n
    dp := sqrt(var)

    // Moda (mais frequente)
    freq := {}
    cycle x in dados:
        chave := str(x)
        given contains(freq, chave):
            freq[chave] := freq[chave] + 1
        otherwise:
            freq[chave] := 1

    max_freq := 0
    moda_val := dados[0]
    cycle k in keys(freq):
        given freq[k] bigger max_freq:
            max_freq := freq[k]
            moda_val := k

    yield {
        "n": n,
        "media": round(med, 4),
        "mediana": dado_mediana,
        "moda": moda_val,
        "min": min(dados),
        "max": max(dados),
        "amplitude": max(dados) - min(dados),
        "variancia": round(var, 4),
        "desvio_padrao": round(dp, 4)
    }

dados := [23, 45, 12, 67, 34, 45, 89, 23, 45, 56, 12, 78, 34, 45, 67]
stats := estatisticas(dados)
out "Dados:", dados
out "Estatísticas:"
cycle k in keys(stats):
    out "  " + k + ": " + str(stats[k])

out ""
out "--- 5. Conversões Numéricas ---"
action dec_para_bin(n):
    given n is 0:
        yield "0"
    resultado := ""
    persist n bigger 0:
        resultado := str(n % 2) + resultado
        n := n ~/ 2
    yield resultado

action dec_para_hex(n):
    given n is 0:
        yield "0"
    hex_chars := "0123456789ABCDEF"
    resultado := ""
    persist n bigger 0:
        resultado := str(hex_chars[n % 16]) + resultado
        n := n ~/ 16
    yield resultado

numeros := [0, 10, 42, 100, 255, 1024]
out "Conversões:"
cycle n in numeros:
    out "  " + str(n) + " → bin: " + dec_para_bin(n) + " | hex: " + dec_para_hex(n)

out ""
out "--- 6. Séries Matemáticas ---"

// Série harmônica
action serie_harmonica(n):
    soma := 0.0
    cycle i from 1 to n:
        soma := soma + 1.0 / i
    yield soma

out "Série Harmônica:"
termos := [1, 5, 10, 50, 100]
cycle t in termos:
    out "  H(" + str(t) + ") = " + str(round(serie_harmonica(t), 6))

out ""
// Aproximação de PI (Leibniz)
action pi_leibniz(termos):
    soma := 0.0
    cycle i from 0 to termos - 1:
        given i % 2 is 0:
            soma := soma + 1.0 / (2 * i + 1)
        otherwise:
            soma := soma - 1.0 / (2 * i + 1)
    yield soma * 4

out "Aproximação de PI (Leibniz):"
precisoes := [10, 100, 1000, 10000]
cycle p in precisoes:
    approx := pi_leibniz(p)
    erro := abs(approx - PI)
    out "  " + str(p) + " termos: " + str(round(approx, 8)) + " (erro: " + str(round(erro, 8)) + ")"

assert len(primos) is 25 and primos[-1] is 97
assert len(collatz(27)) is 112
assert tri[7] is [1, 7, 21, 35, 35, 21, 7, 1]
assert stats["mediana"] is 45 and str(stats["moda"]) is "45"
assert dec_para_bin(42) is "101010" and dec_para_hex(255) is "FF"`, lang: 'df', title: `exercicios/62-programas-completos/432_matematica_e_ciencia.df` },
  {"p": "Ache primos, a sequência de Collatz, o triângulo de Pascal, estatísticas de uma amostra, conversões de base, a série harmônica e a aproximação de π pela série de Leibniz."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert len(primos) is 25 and primos[-1] is 97
assert len(collatz(27)) is 112
assert tri[7] is [1, 7, 21, 35, 35, 21, 7, 1]
assert stats["mediana"] is 45 and str(stats["moda"]) is "45"
assert dec_para_bin(42) is "101010" and dec_para_hex(255) is "FF"`, lang: 'df', title: `trecho de 432_matematica_e_ciencia.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 432_matematica_e_ciencia.df`, lang: 'bash' },
  {"h2": "433 · Jogos e simulações"},
  {"p": "**Enunciado.** simule o Jogo da Vida de Conway com um planador, lance um"},
  { code: `// dado mil vezes, jogue pedra-papel-tesoura e resolva um labirinto com
// retrocesso. Os sorteios usam semente fixa: a mesma execução dá sempre
// o mesmo resultado, e por isso ele pode ser conferido no fim.

adopt Arcane.Math as M
M.random.seed(2026)

out "═══ JOGOS E SIMULAÇÕES ═══"
out ""

// --- 1. Jogo da Vida de Conway (Simplificado) ---
out "--- 1. Jogo da Vida (5 gerações) ---"

action criar_grid(linhas, colunas):
    grade := []
    cycle i from 1 to linhas:
        row := []
        cycle j from 1 to colunas:
            append(row, 0)
        append(grade, row)
    yield grade

action vizinhos_vivos(grid, r, c, linhas, colunas):
    contagem := 0
    cycle dr from -1 to 1:
        cycle dc from -1 to 1:
            given dr is 0 and dc is 0:
                skip
            nr := r + dr
            nc := c + dc
            given nr bigger_eq 0 and nr smaller linhas and nc bigger_eq 0 and nc smaller colunas:
                contagem := contagem + grid[nr][nc]
    yield contagem

action proxima_geracao(grid, linhas, colunas):
    novo := criar_grid(linhas, colunas)
    cycle r from 0 to linhas - 1:
        cycle c from 0 to colunas - 1:
            vivos := vizinhos_vivos(grid, r, c, linhas, colunas)
            given grid[r][c] is 1:
                given vivos is 2 or vivos is 3:
                    novo[r][c] := 1
            otherwise:
                given vivos is 3:
                    novo[r][c] := 1
    yield novo

action exibir_grid(grid):
    cycle row in grid:
        linha := ""
        cycle cell in row:
            given cell is 1:
                linha := linha + "█ "
            otherwise:
                linha := linha + "· "
        out "  " + linha

// Configurar grid 8x8 com glider
rows := 8
cols := 8
grid := criar_grid(rows, cols)
// Glider pattern
grid[1][2] := 1
grid[2][3] := 1
grid[3][1] := 1
grid[3][2] := 1
grid[3][3] := 1

cycle gen from 0 to 4:
    out "Geração " + str(gen) + ":"
    exibir_grid(grid)
    out ""
    grid := proxima_geracao(grid, rows, cols)

// --- 2. Simulação de Dados ---
out "--- 2. Simulação de Dados ---"
action rolar_dado():
    yield randint(1, 6)

action simular_dados(n_lancamentos):
    frequencia := {}
    cycle i from 1 to 6:
        frequencia[str(i)] := 0

    cycle i from 1 to n_lancamentos:
        resultado := rolar_dado()
        chave := str(resultado)
        frequencia[chave] := frequencia[chave] + 1

    yield frequencia

freq := simular_dados(1000)
out "1000 lançamentos de dado:"
cycle face from 1 to 6:
    qtd := freq[str(face)]
    percentual := round(qtd * 100.0 / 1000, 1)
    barra := ""
    cycle i from 1 to qtd ~/ 20:
        barra := barra + "▓"
    out "  Face " + str(face) + ": " + str(qtd) + " (" + str(percentual) + "%) " + barra

// --- 3. Jogo de Pedra Papel Tesoura ---
out ""
out "--- 3. Pedra Papel Tesoura (Simulação) ---"
action resultado_ppt(jogador, computador):
    given jogador is computador:
        yield "Empate"
    given jogador is "pedra" and computador is "tesoura":
        yield "Jogador vence"
    given jogador is "papel" and computador is "pedra":
        yield "Jogador vence"
    given jogador is "tesoura" and computador is "papel":
        yield "Jogador vence"
    yield "Computador vence"

opcoes := ["pedra", "papel", "tesoura"]
vitorias := 0
derrotas := 0
empates := 0

cycle i from 1 to 10:
    jogador := choice(opcoes)
    computador := choice(opcoes)
    res := resultado_ppt(jogador, computador)
    out "  Rodada " + str(i) + ": " + jogador + " vs " + computador + " → " + res
    given res is "Jogador vence":
        vitorias := vitorias + 1
    orif res is "Computador vence":
        derrotas := derrotas + 1
    otherwise:
        empates := empates + 1

out ""
out "Resultado: " + str(vitorias) + "V / " + str(derrotas) + "D / " + str(empates) + "E"

// --- 4. Labirinto ---
out ""
out "--- 4. Resolver Labirinto ---"
// 0 = caminho, 1 = parede, 2 = visitado, 3 = solução
labirinto := [
    [0, 1, 0, 0, 0],
    [0, 1, 0, 1, 0],
    [0, 0, 0, 1, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 0, 0, 0]
]

action resolver_labirinto(lab, r, c, fim_r, fim_c):
    given r smaller 0 or r bigger_eq len(lab):
        yield no
    given c smaller 0 or c bigger_eq len(lab[0]):
        yield no
    given lab[r][c] isnt 0:
        yield no

    lab[r][c] := 3  // marcar como caminho

    given r is fim_r and c is fim_c:
        yield yes

    // Tentar direções: direita, baixo, esquerda, cima
    given resolver_labirinto(lab, r, c + 1, fim_r, fim_c):
        yield yes
    given resolver_labirinto(lab, r + 1, c, fim_r, fim_c):
        yield yes
    given resolver_labirinto(lab, r, c - 1, fim_r, fim_c):
        yield yes
    given resolver_labirinto(lab, r - 1, c, fim_r, fim_c):
        yield yes

    lab[r][c] := 2  // backtrack
    yield no

out "Labirinto original:"
cycle row in labirinto:
    linha := "  "
    cycle cell in row:
        given cell is 1:
            linha := linha + "██"
        otherwise:
            linha := linha + "  "
    out linha

resolvido := resolver_labirinto(labirinto, 0, 0, 4, 4)
out ""
given resolvido:
    out "Solução encontrada!"
    cycle row in labirinto:
        linha := "  "
        cycle cell in row:
            given cell is 1:
                linha := linha + "██"
            orif cell is 3:
                linha := linha + "◆ "
            orif cell is 2:
                linha := linha + "· "
            otherwise:
                linha := linha + "  "
        out linha
otherwise:
    out "Sem solução!"

// O planador anda uma casa na diagonal a cada 4 gerações: depois de 5
// gerações ele continua com 5 células vivas.
vivas := sum([sum(linha) cycle linha in grid])
assert vivas is 5
assert sum(values(freq)) is 1000
assert vitorias + derrotas + empates is 10
assert resolvido and labirinto[4][4] is 3`, lang: 'df', title: `exercicios/62-programas-completos/433_jogos_e_simulacoes.df` },
  {"p": "Simule o Jogo da Vida de Conway com um planador, lance um dado mil vezes, jogue pedra-papel-tesoura e resolva um labirinto com retrocesso. Os sorteios usam semente fixa: a mesma execução dá sempre o mesmo resultado, e por isso ele pode ser conferido no fim."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços", "módulos"]},
  {"p": "Os módulos que ele adota: `Arcane.Math`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert vivas is 5
assert sum(values(freq)) is 1000
assert vitorias + derrotas + empates is 10
assert resolvido and labirinto[4][4] is 3`, lang: 'df', title: `trecho de 433_jogos_e_simulacoes.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 433_jogos_e_simulacoes.df`, lang: 'bash' },
  {"h2": "434 · Um banco de dados em memória"},
  {"p": "**Enunciado.** escreva um banco de dados mínimo com tabelas, inserção,"},
  { code: `// seleção por condição, atualização e remoção — e confira o estado final.

out "═══ MINI BANCO DE DADOS ═══"
out ""

// --- Database Engine ---
blueprint Database:
    action setup(nome):
        self.nome := nome
        self.tabelas := {}

    action criar_tabela(nome, colunas):
        self.tabelas[nome] := {
            "colunas": colunas,
            "registros": [],
            "auto_id": 1
        }
        out "  ✓ Tabela '" + nome + "' criada"

    action inserir(tabela, dados):
        given not contains(self.tabelas, tabela):
            trigger "Tabela '" + tabela + "' não existe"

        tab := self.tabelas[tabela]
        dados["id"] := tab["auto_id"]
        tab["auto_id"] := tab["auto_id"] + 1
        append(tab["registros"], dados)
        yield dados["id"]

    action selecionar(tabela, condicao):
        given not contains(self.tabelas, tabela):
            trigger "Tabela '" + tabela + "' não existe"

        tab := self.tabelas[tabela]
        given condicao is void:
            yield tab["registros"]

        achados := []
        cycle reg in tab["registros"]:
            // Verificar todas as condições
            match_all := yes
            cycle chave in keys(condicao):
                given contains(reg, chave):
                    given reg[chave] isnt condicao[chave]:
                        match_all := no
                otherwise:
                    match_all := no
            given match_all:
                append(achados, reg)
        yield achados

    action atualizar(tabela, condicao, novos_dados):
        given not contains(self.tabelas, tabela):
            trigger "Tabela '" + tabela + "' não existe"

        tab := self.tabelas[tabela]
        count := 0
        cycle reg in tab["registros"]:
            match_all := yes
            cycle chave in keys(condicao):
                given contains(reg, chave):
                    given reg[chave] isnt condicao[chave]:
                        match_all := no
            given match_all:
                cycle chave in keys(novos_dados):
                    reg[chave] := novos_dados[chave]
                count := count + 1
        yield count

    action deletar(tabela, condicao):
        given not contains(self.tabelas, tabela):
            trigger "Tabela '" + tabela + "' não existe"

        tab := self.tabelas[tabela]
        novos := []
        count := 0
        cycle reg in tab["registros"]:
            match_all := yes
            cycle chave in keys(condicao):
                given contains(reg, chave):
                    given reg[chave] isnt condicao[chave]:
                        match_all := no
            given match_all:
                count := count + 1
            otherwise:
                append(novos, reg)
        tab["registros"] := novos
        yield count

    action contar(tabela):
        given not contains(self.tabelas, tabela):
            yield 0
        yield len(self.tabelas[tabela]["registros"])

    action exibir(tabela):
        given not contains(self.tabelas, tabela):
            out "  Tabela não encontrada"
            yield void

        tab := self.tabelas[tabela]
        out "  ┌─ " + tabela + " (" + str(len(tab["registros"])) + " registros) ─┐"
        cycle reg in tab["registros"]:
            campos := []
            cycle k in keys(reg):
                append(campos, k + "=" + str(reg[k]))
            out "  │ " + join(", ", campos)
        out "  └─────────────────────┘"

// --- Uso do Banco ---
out "--- Criando Banco de Dados ---"
db := spawn Database("DataForgeDB")

db.criar_tabela("usuarios", ["nome", "email", "idade"])
db.criar_tabela("produtos", ["nome", "preco", "estoque"])
db.criar_tabela("pedidos", ["usuario_id", "produto_id", "quantidade"])

out ""
out "--- Inserindo Dados ---"
db.inserir("usuarios", {"nome": "Ana Silva", "email": "ana@email.com", "idade": 28})
db.inserir("usuarios", {"nome": "Bruno Santos", "email": "bruno@email.com", "idade": 35})
db.inserir("usuarios", {"nome": "Carlos Lima", "email": "carlos@email.com", "idade": 22})
db.inserir("usuarios", {"nome": "Diana Costa", "email": "diana@email.com", "idade": 30})

db.inserir("produtos", {"nome": "Notebook", "preco": 3500, "estoque": 10})
db.inserir("produtos", {"nome": "Mouse", "preco": 80, "estoque": 50})
db.inserir("produtos", {"nome": "Teclado", "preco": 150, "estoque": 30})

db.inserir("pedidos", {"usuario_id": 1, "produto_id": 1, "quantidade": 1})
db.inserir("pedidos", {"usuario_id": 2, "produto_id": 2, "quantidade": 3})
db.inserir("pedidos", {"usuario_id": 1, "produto_id": 3, "quantidade": 2})
db.inserir("pedidos", {"usuario_id": 3, "produto_id": 1, "quantidade": 1})

out ""
out "--- Exibindo Tabelas ---"
db.exibir("usuarios")
out ""
db.exibir("produtos")
out ""
db.exibir("pedidos")

out ""
out "--- SELECT com Condição ---"
out "Usuários com idade 28:"
resultados := db.selecionar("usuarios", {"idade": 28})
cycle r in resultados:
    out "  →", r["nome"], "-", r["email"]

out ""
out "--- UPDATE ---"
atualizado := db.atualizar("usuarios", {"nome": "Ana Silva"}, {"idade": 29})
out "Registros atualizados:", atualizado
resultados2 := db.selecionar("usuarios", {"nome": "Ana Silva"})
cycle r in resultados2:
    out "  Ana agora tem", r["idade"], "anos"

out ""
out "--- DELETE ---"
deletado := db.deletar("usuarios", {"nome": "Carlos Lima"})
out "Registros deletados:", deletado
out "Total de usuários:", db.contar("usuarios")

out ""
out "--- Estado Final ---"
db.exibir("usuarios")

final := db.selecionar("usuarios", {})
assert len(final) is 3
assert db.selecionar("usuarios", {"nome": "Ana Silva"})[0]["idade"] is 29
assert len(db.selecionar("usuarios", {"nome": "Carlos Lima"})) is 0`, lang: 'df', title: `exercicios/62-programas-completos/434_banco_em_memoria.df` },
  {"p": "Escreva um banco de dados mínimo com tabelas, inserção, seleção por condição, atualização e remoção — e confira o estado final."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "laços", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert len(final) is 3
assert db.selecionar("usuarios", {"nome": "Ana Silva"})[0]["idade"] is 29
assert len(db.selecionar("usuarios", {"nome": "Carlos Lima"})) is 0`, lang: 'df', title: `trecho de 434_banco_em_memoria.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 434_banco_em_memoria.df`, lang: 'bash' },
  {"h2": "435 · Loja virtual"},
  {"p": "**Enunciado.** uma loja com produtos e estoque, carrinho, cupons de desconto"},
  { code: `// com valor mínimo e pedidos que baixam o estoque e emitem recibo.

out "═══════════════════════════════════════════"
out "       🛒 DATAFORGE SHOP v1.0"
out "═══════════════════════════════════════════"
out ""

// --- Produto ---
blueprint Produto:
    action setup(nome, preco, estoque, categoria):
        self.nome := nome
        self.preco := preco
        self.estoque := estoque
        self.categoria := categoria

    action disponivel():
        yield self.estoque bigger 0

    action descricao():
        status := "✓"
        given not self.disponivel():
            status := "✗ ESGOTADO"
        yield self.nome + " | R$" + str(self.preco) + " | Estoque: " + str(self.estoque) + " " + status

// --- Carrinho ---
blueprint Carrinho:
    action setup():
        self.items := []

    action adicionar(produto, quantidade):
        given quantidade smaller_eq 0:
            trigger "Quantidade inválida"
        given quantidade bigger produto.estoque:
            trigger "Estoque insuficiente para " + produto.nome
        append(self.items, {"produto": produto, "qtd": quantidade})
        out "  ✓ " + produto.nome + " x" + str(quantidade) + " adicionado"

    action remover(indice):
        given indice smaller 0 or indice bigger_eq len(self.items):
            trigger "Índice inválido"
        item := self.items[indice]
        out "  ✓ " + item["produto"].nome + " removido"
        delete self.items[indice]

    action subtotal():
        total := 0
        cycle item in self.items:
            total := total + item["produto"].preco * item["qtd"]
        yield total

    action exibir():
        given len(self.items) is 0:
            out "  Carrinho vazio!"
            yield void
        out "  ┌───────────────────────────────────┐"
        out "  │        CARRINHO DE COMPRAS          │"
        out "  ├───────────────────────────────────┤"
        posicao := 0
        cycle item in self.items:
            p := item["produto"]
            total_item := p.preco * item["qtd"]
            out "  │ " + str(posicao + 1) + ". " + p.nome + " x" + str(item["qtd"]) + " = R$" + str(total_item)
            posicao := posicao + 1
        out "  ├───────────────────────────────────┤"
        out "  │ SUBTOTAL: R$" + str(self.subtotal())
        out "  └───────────────────────────────────┘"

    action total_items():
        yield len(self.items)

// --- Cupom de Desconto ---
blueprint Cupom:
    action setup(codigo, percentual, minimo):
        self.codigo := codigo
        self.percentual := percentual
        self.minimo := minimo

    action aplicar(subtotal):
        given subtotal smaller self.minimo:
            trigger "Valor mínimo de R$" + str(self.minimo) + " não atingido"
        desconto := subtotal * self.percentual / 100
        yield desconto

// --- Pedido ---
blueprint Pedido:
    static contador := 0

    action setup(carrinho, cupom):
        Pedido.contador := Pedido.contador + 1
        self.numero := Pedido.contador
        self.items := carrinho.items
        self.subtotal := carrinho.subtotal()
        self.desconto := 0
        self.cupom := cupom

        given cupom isnt void:
            monitor:
                self.desconto := cupom.aplicar(self.subtotal)
            handle erro:
                out "  ⚠ Cupom:", erro

    action total():
        yield self.subtotal - self.desconto

    action processar():
        // Atualizar estoque
        cycle item in self.items:
            p := item["produto"]
            p.estoque := p.estoque - item["qtd"]

    action recibo():
        out "╔═══════════════════════════════════════╗"
        out "║          RECIBO DE COMPRA              ║"
        out "║          Pedido #" + str(self.numero)
        out "╠═══════════════════════════════════════╣"
        cycle item in self.items:
            p := item["produto"]
            total_item := p.preco * item["qtd"]
            out "║  " + p.nome + " x" + str(item["qtd"])
            out "║    R$" + str(p.preco) + " un. = R$" + str(total_item)
        out "╠═══════════════════════════════════════╣"
        out "║  Subtotal:  R$" + str(self.subtotal)
        given self.desconto bigger 0:
            out "║  Desconto:  -R$" + str(round(self.desconto, 2))
            out "║  Cupom:     " + self.cupom.codigo
        out "║  ─────────────────────"
        out "║  TOTAL:     R$" + str(round(self.total(), 2))
        out "╚═══════════════════════════════════════╝"

// ═══ Simulação da Loja ═══

// Criar catálogo
out "📦 CATÁLOGO:"
out "─────────────────────────────────────"
produtos := [
    spawn Produto("MacBook Pro", 12999, 5, "Eletrônicos"),
    spawn Produto("iPhone 15", 7999, 10, "Eletrônicos"),
    spawn Produto("AirPods Pro", 1899, 20, "Acessórios"),
    spawn Produto("iPad Air", 5499, 8, "Eletrônicos"),
    spawn Produto("Apple Watch", 3299, 15, "Acessórios"),
    spawn Produto("Magic Mouse", 699, 30, "Acessórios")
]

idx := 1
cycle p in produtos:
    out "  " + str(idx) + ". " + p.descricao()
    idx := idx + 1

// Criar cupons
cupom10 := spawn Cupom("FORGE10", 10, 1000)
cupom20 := spawn Cupom("MEGA20", 20, 5000)

// Compra 1
out ""
out "🛒 COMPRA #1:"
out "─────────────────────────────────────"
c1 := spawn Carrinho()
c1.adicionar(produtos[0], 1)  // MacBook
c1.adicionar(produtos[2], 2)  // AirPods x2
c1.adicionar(produtos[5], 1)  // Magic Mouse
c1.exibir()

out ""
pedido1 := spawn Pedido(c1, cupom20)
pedido1.processar()
pedido1.recibo()

// Compra 2
out ""
out "🛒 COMPRA #2:"
out "─────────────────────────────────────"
c2 := spawn Carrinho()
c2.adicionar(produtos[1], 1)  // iPhone
c2.adicionar(produtos[4], 1)  // Apple Watch
c2.exibir()

out ""
pedido2 := spawn Pedido(c2, cupom10)
pedido2.processar()
pedido2.recibo()

// Estoque atualizado
out ""
out "📊 ESTOQUE ATUALIZADO:"
out "─────────────────────────────────────"
cycle p in produtos:
    out "  " + p.descricao()

assert c1.subtotal() is 17496 and pedido1.total() is 13996.8
assert c2.subtotal() is 11298 and pedido2.total() is 10168.2
recusou := no
monitor:
    cupom20.aplicar(100)
handle Error:
    recusou := yes
assert recusou  // o cupom de 20% exige compra mínima de R$ 5000`, lang: 'df', title: `exercicios/62-programas-completos/435_loja_virtual.df` },
  {"p": "Uma loja com produtos e estoque, carrinho, cupons de desconto com valor mínimo e pedidos que baixam o estoque e emitem recibo."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "laços", "membros estáticos", "objetos (blueprints)", "tratamento de erros"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert c1.subtotal() is 17496 and pedido1.total() is 13996.8
assert c2.subtotal() is 11298 and pedido2.total() is 10168.2
assert recusou       // o cupom de 20% exige compra mínima de R$ 5000`, lang: 'df', title: `trecho de 435_loja_virtual.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 435_loja_virtual.df`, lang: 'bash' },
  {"h2": "436 · Gerenciador de tarefas"},
  {"p": "**Enunciado.** tarefas com prioridade, prazo e subtarefas; acompanhe o"},
  { code: `// progresso de cada uma e liste as pendentes por prioridade.

out "═══════════════════════════════════════════"
out "       📋 TASK MANAGER v1.0"
out "═══════════════════════════════════════════"
out ""

// --- Prioridade ---
action prioridade_texto(p):
    match p:
        point 1:
            yield "🔴 URGENTE"
        point 2:
            yield "🟡 ALTA"
        point 3:
            yield "🔵 MÉDIA"
        point 4:
            yield "🟢 BAIXA"
        default:
            yield "⚪ SEM PRIORIDADE"

// --- Task ---
blueprint Task:
    static id_counter := 0

    action setup(titulo, descricao, prioridade, categoria):
        Task.id_counter := Task.id_counter + 1
        self.id := Task.id_counter
        self.titulo := titulo
        self.descricao := descricao
        self.prioridade := prioridade
        self.categoria := categoria
        self.concluida := no
        self.subtasks := []

    action concluir():
        self.concluida := yes

    action adicionar_subtask(titulo):
        append(self.subtasks, {"titulo": titulo, "feita": no})

    action concluir_subtask(idx):
        given idx bigger_eq 0 and idx smaller len(self.subtasks):
            self.subtasks[idx]["feita"] := yes

    action progresso():
        given len(self.subtasks) is 0:
            given self.concluida:
                yield 100
            yield 0
        feitas := 0
        cycle st in self.subtasks:
            given st["feita"]:
                feitas := feitas + 1
        yield round(feitas * 100 / len(self.subtasks), 0)

    action exibir():
        status := "☐"
        given self.concluida:
            status := "☑"
        prog := self.progresso()
        barra := ""
        cycle i from 1 to 10:
            given i * 10 smaller_eq prog:
                barra := barra + "█"
            otherwise:
                barra := barra + "░"

        out "  " + status + " [#" + str(self.id) + "] " + self.titulo
        out "    " + self.descricao
        out "    " + prioridade_texto(self.prioridade) + " | " + self.categoria
        out "    Progresso: [" + barra + "] " + str(prog) + "%"

        given len(self.subtasks) bigger 0:
            cycle i from 0 to len(self.subtasks) - 1:
                st := self.subtasks[i]
                st_status := "  ☐"
                given st["feita"]:
                    st_status := "  ☑"
                out "     " + st_status + " " + st["titulo"]

// --- TaskManager ---
blueprint TaskManager:
    action setup():
        self.tasks := []

    action adicionar(task):
        append(self.tasks, task)

    action por_prioridade():
        // Ordenar por prioridade (1 = mais urgente)
        copia := []
        cycle t in self.tasks:
            append(copia, t)

        n := len(copia)
        cycle i from 0 to n - 2:
            cycle j from 0 to n - 2 - i:
                given copia[j].prioridade bigger copia[j + 1].prioridade:
                    temp := copia[j]
                    copia[j] := copia[j + 1]
                    copia[j + 1] := temp
        yield copia

    action por_categoria():
        categorias := {}
        cycle t in self.tasks:
            given not contains(categorias, t.categoria):
                categorias[t.categoria] := []
            append(categorias[t.categoria], t)
        yield categorias

    action pendentes():
        resultado := []
        cycle t in self.tasks:
            given not t.concluida:
                append(resultado, t)
        yield resultado

    action concluidas():
        resultado := []
        cycle t in self.tasks:
            given t.concluida:
                append(resultado, t)
        yield resultado

    action estatisticas():
        total := len(self.tasks)
        done := len(self.concluidas())
        pending := len(self.pendentes())

        urgentes := 0
        cycle t in self.pendentes():
            given t.prioridade is 1:
                urgentes := urgentes + 1

        out "╔═══════════════════════════════════╗"
        out "║       📊 ESTATÍSTICAS             ║"
        out "╠═══════════════════════════════════╣"
        out "║  Total de tarefas:   " + str(total)
        out "║  Concluídas:         " + str(done)
        out "║  Pendentes:          " + str(pending)
        out "║  Urgentes pendentes: " + str(urgentes)
        given total bigger 0:
            out "║  Progresso geral:   " + str(round(done * 100 / total, 0)) + "%"
        out "╚═══════════════════════════════════╝"

    action dashboard():
        out "╔═══════════════════════════════════════════╗"
        out "║           TASK DASHBOARD                  ║"
        out "╚═══════════════════════════════════════════╝"
        out ""

        por_cat := self.por_categoria()
        cycle cat in keys(por_cat):
            out "📁 " + cat + ":"
            out "─────────────────────────────────────────"
            cycle t in por_cat[cat]:
                t.exibir()
                out ""

// ═══ Simulação ═══

tm := spawn TaskManager()

// Criar tasks do projeto DataForge
t1 := spawn Task("Implementar Parser v3", "Adicionar suporte a decorators avançados", 1, "Desenvolvimento")
t1.adicionar_subtask("Definir gramática")
t1.adicionar_subtask("Implementar tokenizer")
t1.adicionar_subtask("Implementar parser")
t1.adicionar_subtask("Testes unitários")
t1.concluir_subtask(0)
t1.concluir_subtask(1)
tm.adicionar(t1)

t2 := spawn Task("Escrever Documentação", "Documentação completa da linguagem", 2, "Documentação")
t2.adicionar_subtask("Guia de instalação")
t2.adicionar_subtask("Tutorial básico")
t2.adicionar_subtask("Referência da API")
t2.concluir_subtask(0)
t2.concluir_subtask(1)
t2.concluir_subtask(2)
t2.concluir()
tm.adicionar(t2)

t3 := spawn Task("Setup CI/CD", "Configurar pipeline de integração", 3, "DevOps")
t3.adicionar_subtask("GitHub Actions")
t3.adicionar_subtask("Testes automatizados")
t3.adicionar_subtask("Deploy automático")
tm.adicionar(t3)

t4 := spawn Task("Corrigir bug no lexer", "Tab handling incorreto em strings", 1, "Bug Fix")
t4.concluir()
tm.adicionar(t4)

t5 := spawn Task("Adicionar exemplos", "Criar 20 novos exemplos", 2, "Documentação")
t5.adicionar_subtask("Exemplos básicos (5)")
t5.adicionar_subtask("Exemplos intermediários (5)")
t5.adicionar_subtask("Exemplos avançados (5)")
t5.adicionar_subtask("Mini projetos (5)")
t5.concluir_subtask(0)
t5.concluir_subtask(1)
tm.adicionar(t5)

t6 := spawn Task("Otimizar interpreter", "Melhorar performance de loops", 3, "Desenvolvimento")
tm.adicionar(t6)

// Exibir dashboard
tm.dashboard()
tm.estatisticas()

// Tarefas por prioridade
out ""
out "🔥 TAREFAS PENDENTES POR PRIORIDADE:"
out "═══════════════════════════════════════"
cycle t in tm.por_prioridade():
    given not t.concluida:
        out "  " + prioridade_texto(t.prioridade) + " - " + t.titulo + " (" + str(t.progresso()) + "%)"

assert len(tm.concluidas()) bigger_eq 0
assert t1.progresso() is 50.0
assert prioridade_texto(1) isnt prioridade_texto(4)`, lang: 'df', title: `exercicios/62-programas-completos/436_gerenciador_de_tarefas.df` },
  {"p": "Tarefas com prioridade, prazo e subtarefas; acompanhe o progresso de cada uma e liste as pendentes por prioridade."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "casamento de padrões", "decisões", "laços", "membros estáticos", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert len(tm.concluidas()) bigger_eq 0
assert t1.progresso() is 50.0
assert prioridade_texto(1) isnt prioridade_texto(4)`, lang: 'df', title: `trecho de 436_gerenciador_de_tarefas.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 436_gerenciador_de_tarefas.df`, lang: 'bash' },
  {"h2": "437 · Calculadora científica"},
  {"p": "**Enunciado.** uma calculadora com primos, Collatz, conversões de"},
  { code: `// temperatura e de ângulo, estatística, triângulo de Pascal e Fibonacci.

out "═══════════════════════════════════════════"
out "       🧮 CALCULADORA CIENTÍFICA v1.0"
out "═══════════════════════════════════════════"
out ""

// --- Funções Matemáticas ---
out "--- 1. Constantes ---"
out "  π = " + str(PI)
out "  e = " + str(E)
out "  τ = " + str(TAU)
out "  ∞ = " + str(INF)

out ""
out "--- 2. Potências e Raízes ---"
out "  2¹⁰ = " + str(2 ** 10)
out "  √144 = " + str(sqrt(144))
out "  ∛27 = " + str(round(27 ** (1.0 / 3), 4))
out "  ⁴√16 = " + str(round(16 ** (1.0 / 4), 4))

out ""
out "--- 3. Logaritmos ---"
out "  ln(e) = " + str(log(E))
out "  ln(1) = " + str(log(1))
out "  log₂(8) = " + str(round(log(8) / log(2), 4))
out "  log₁₀(100) = " + str(round(log(100) / log(10), 4))

out ""
out "--- 4. Trigonometria ---"
out "  sin(0) = " + str(sin(0))
out "  sin(π/2) = " + str(round(sin(PI / 2), 4))
out "  cos(0) = " + str(cos(0))
out "  cos(π) = " + str(round(cos(PI), 4))
out "  tan(0) = " + str(tan(0))
out "  tan(π/4) = " + str(round(tan(PI / 4), 4))

out ""
out "--- 5. Números Primos ---"
action eh_primo(n):
    given n smaller 2:
        yield no
    given n is 2:
        yield yes
    given n % 2 is 0:
        yield no
    i := 3
    persist i * i smaller_eq n:
        given n % i is 0:
            yield no
        i := i + 2
    yield yes

action primos_ate(n):
    resultado := []
    cycle i from 2 to n:
        given eh_primo(i):
            append(resultado, i)
    yield resultado

out "Primos até 50:", primos_ate(50)
out "É primo 97?", eh_primo(97)
out "É primo 100?", eh_primo(100)

out ""
out "--- 6. Sequência de Collatz ---"
action collatz(n):
    seq := [n]
    persist n isnt 1:
        given n % 2 is 0:
            n := n ~/ 2
        otherwise:
            n := 3 * n + 1
        append(seq, n)
    yield seq

seq27 := collatz(27)
out "Collatz(27): " + str(len(seq27)) + " passos"
out "  Início:", slice(seq27, 0, 10)
out "  Máximo:", max(seq27)

out ""
out "--- 7. Conversões ---"
action celsius_para_fahrenheit(c):
    yield c * 9 / 5 + 32

action fahrenheit_para_celsius(f):
    yield(f - 32) * 5 / 9

action graus_para_radianos(g):
    yield g * PI / 180

action radianos_para_graus(r):
    yield r * 180 / PI

out "  0°C = " + str(celsius_para_fahrenheit(0)) + "°F"
out "  100°C = " + str(celsius_para_fahrenheit(100)) + "°F"
out "  32°F = " + str(fahrenheit_para_celsius(32)) + "°C"
out "  212°F = " + str(fahrenheit_para_celsius(212)) + "°C"
out ""
out "  90° = " + str(round(graus_para_radianos(90), 4)) + " rad"
out "  180° = " + str(round(graus_para_radianos(180), 4)) + " rad"
out "  π rad = " + str(round(radianos_para_graus(PI), 4)) + "°"

out ""
out "--- 8. Estatísticas ---"
action media_lista(dados):
    yield sum(dados) / len(dados)

action variancia_lista(dados):
    m := media_lista(dados)
    soma := 0
    cycle x in dados:
        soma := soma + (x - m) ** 2
    yield soma / len(dados)

action desvio_padrao_lista(dados):
    yield sqrt(variancia_lista(dados))

action mediana_lista(dados):
    s := sorted(dados)
    n := len(s)
    given n % 2 is 0:
        yield(s[n ~/ 2 - 1] + s[n ~/ 2]) / 2
    yield s[n ~/ 2]

action moda_lista(dados):
    freq := {}
    cycle x in dados:
        chave := str(x)
        given contains(freq, chave):
            freq[chave] := freq[chave] + 1
        otherwise:
            freq[chave] := 1
    max_freq := 0
    moda := dados[0]
    cycle k in keys(freq):
        given freq[k] bigger max_freq:
            max_freq := freq[k]
            moda := k
    yield moda

dados := [23, 45, 12, 67, 34, 89, 12, 56, 23, 45, 12, 78, 23, 90, 34]
out "Dados:", dados
out "  Média:", round(media_lista(dados), 2)
out "  Mediana:", mediana_lista(dados)
out "  Moda:", moda_lista(dados)
out "  Variância:", round(variancia_lista(dados), 2)
out "  Desvio Padrão:", round(desvio_padrao_lista(dados), 2)
out "  Min:", min(dados)
out "  Max:", max(dados)
out "  Amplitude:", max(dados) - min(dados)

out ""
out "--- 9. Triângulo de Pascal ---"
action pascal(linhas):
    triangulo := [[1]]
    cycle i from 1 to linhas - 1:
        anterior := triangulo[i - 1]
        nova_linha := [1]
        cycle j from 1 to len(anterior) - 1:
            append(nova_linha, anterior[j - 1] + anterior[j])
        append(nova_linha, 1)
        append(triangulo, nova_linha)
    yield triangulo

tri := pascal(8)
out "Triângulo de Pascal (8 linhas):"
cycle row in tri:
    // Centralizar
    espacos := ""
    cycle s from 1 to 8 - len(row):
        espacos := espacos + "  "
    out espacos + str(row)

out ""
out "--- 10. Números de Fibonacci até N ---"
action fibonacci_ate(limite):
    resultado := []
    a := 0
    b := 1
    persist a smaller_eq limite:
        append(resultado, a)
        temp := a + b
        a := b
        b := temp
    yield resultado

out "Fibonacci até 1000:", fibonacci_ate(1000)
out "Fibonacci até 100:", fibonacci_ate(100)

assert len(seq27) is 112
assert celsius_para_fahrenheit(100) is 212.0 and fahrenheit_para_celsius(32) is 0.0
assert fibonacci_ate(100)[-1] is 89
assert tri[7] is [1, 7, 21, 35, 35, 21, 7, 1]`, lang: 'df', title: `exercicios/62-programas-completos/437_calculadora_cientifica.df` },
  {"p": "Uma calculadora com primos, Collatz, conversões de temperatura e de ângulo, estatística, triângulo de Pascal e Fibonacci."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert len(seq27) is 112
assert celsius_para_fahrenheit(100) is 212.0 and fahrenheit_para_celsius(32) is 0.0
assert fibonacci_ate(100)[-1] is 89
assert tri[7] is [1, 7, 21, 35, 35, 21, 7, 1]`, lang: 'df', title: `trecho de 437_calculadora_cientifica.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 437_calculadora_cientifica.df`, lang: 'bash' },
  {"h2": "438 · Sistema bancário"},
  {"p": "**Enunciado.** um banco com contas corrente e poupança, depósitos, saques"},
  { code: `// com limite, transferências entre contas, extrato e relatório geral.

out "═══════════════════════════════════════════"
out "       🏦 SISTEMA BANCÁRIO v1.0"
out "═══════════════════════════════════════════"
out ""

// --- Modelo de Conta Bancária ---
blueprint ContaBancaria(titular, tipo, saldo_inicial):

    this.numero := str(randint(10000, 99999))
    this.saldo := saldo_inicial
    this.extrato_lista := []
    this.ativa := yes
    this.limite := 0.0

    given tipo is "corrente":
        this.limite := 500.0

    action depositar(valor):
        given not this.ativa:
            out "  ⚠️ Conta inativa!"
            yield no
        given valor smaller_eq 0:
            out "  ⚠️ Valor inválido!"
            yield no
        this.saldo := this.saldo + valor
        append(this.extrato_lista, {"tipo": "deposito", "valor": valor, "saldo": this.saldo})
        out "  ✅ Depósito de R$" + str(valor) + " realizado"
        yield yes

    action sacar(valor):
        given not this.ativa:
            out "  ⚠️ Conta inativa!"
            yield no
        given valor smaller_eq 0:
            out "  ⚠️ Valor inválido!"
            yield no
        given this.saldo + this.limite smaller valor:
            out "  ⚠️ Saldo insuficiente! Disponível: R$" + str(this.saldo + this.limite)
            yield no
        this.saldo := this.saldo - valor
        append(this.extrato_lista, {"tipo": "saque", "valor": valor, "saldo": this.saldo})
        out "  ✅ Saque de R$" + str(valor) + " realizado"
        yield yes

    action transferir(destino, valor):
        given not this.ativa:
            out "  ⚠️ Conta origem inativa!"
            yield no
        given not destino.ativa:
            out "  ⚠️ Conta destino inativa!"
            yield no
        given this.saldo + this.limite smaller valor:
            out "  ⚠️ Saldo insuficiente para transferência!"
            yield no
        this.saldo := this.saldo - valor
        destino.saldo := destino.saldo + valor
        append(this.extrato_lista, {"tipo": "transf_env", "valor": valor, "saldo": this.saldo, "destino": destino.numero})
        append(destino.extrato_lista, {"tipo": "transf_rec", "valor": valor, "saldo": destino.saldo, "origem": this.numero})
        out "  ✅ Transferência de R$" + str(valor) + " realizada"
        yield yes

    action ver_saldo():
        out "  Conta: " + this.numero + " | Titular: " + this.titular
        out "  Saldo: R$" + str(this.saldo)
        given this.tipo is "corrente":
            out "  Limite: R$" + str(this.limite)
            out "  Disponível: R$" + str(this.saldo + this.limite)

    action ver_extrato():
        out "  ╔═══════════════════════════════════════╗"
        out "  ║        EXTRATO BANCÁRIO               ║"
        out "  ╠═══════════════════════════════════════╣"
        out "  ║ Conta: " + this.numero + " | " + this.titular
        out "  ║ Tipo: " + this.tipo
        out "  ╠═══════════════════════════════════════╣"
        cycle mov in this.extrato_lista:
            given mov["tipo"] is "deposito":
                out "  ║ + DEP  R$" + str(mov["valor"]) + " → Saldo: R$" + str(mov["saldo"])
            given mov["tipo"] is "saque":
                out "  ║ - SAQ  R$" + str(mov["valor"]) + " → Saldo: R$" + str(mov["saldo"])
            given mov["tipo"] is "transf_env":
                out "  ║ - TRF  R$" + str(mov["valor"]) + " → p/" + str(mov["destino"]) + " Saldo: R$" + str(mov["saldo"])
            given mov["tipo"] is "transf_rec":
                out "  ║ + TRF  R$" + str(mov["valor"]) + " ← de/" + str(mov["origem"]) + " Saldo: R$" + str(mov["saldo"])
        out "  ╠═══════════════════════════════════════╣"
        out "  ║ SALDO FINAL: R$" + str(this.saldo)
        out "  ╚═══════════════════════════════════════╝"

// --- Banco ---
blueprint Banco(nome):
    this.contas := {}
    this.total_contas := 0

    action abrir_conta(titular, tipo, deposito_inicial):
        conta := forge ContaBancaria(titular, tipo, deposito_inicial)
        this.contas[conta.numero] := conta
        this.total_contas := this.total_contas + 1
        out "  🆕 Conta " + conta.numero + " aberta para " + titular
        yield conta

    action buscar_conta(numero):
        given contains(this.contas, numero):
            yield this.contas[numero]
        yield void

    action listar_contas():
        out ""
        out "  📋 CONTAS DO BANCO " + this.nome
        out "  ─────────────────────────────────"
        cycle num in keys(this.contas):
            c := this.contas[num]
            status := "✅"
            given not c.ativa:
                status := "❌"
            out "  " + status + " [" + c.numero + "] " + c.titular + " | " + c.tipo + " | R$" + str(c.saldo)
        out "  ─────────────────────────────────"
        out "  Total: " + str(this.total_contas) + " contas"

    action relatorio():
        saldo_total := 0.0
        contas_ativas := 0
        contas_corrente := 0
        contas_poupanca := 0

        cycle num in keys(this.contas):
            c := this.contas[num]
            saldo_total := saldo_total + c.saldo
            given c.ativa:
                contas_ativas := contas_ativas + 1
            given c.tipo is "corrente":
                contas_corrente := contas_corrente + 1
            given c.tipo is "poupanca":
                contas_poupanca := contas_poupanca + 1

        out ""
        out "  📊 RELATÓRIO - " + this.nome
        out "  ═══════════════════════════════"
        out "  Total de contas: " + str(this.total_contas)
        out "  Contas ativas: " + str(contas_ativas)
        out "  Contas corrente: " + str(contas_corrente)
        out "  Contas poupança: " + str(contas_poupanca)
        out "  Saldo total: R$" + str(round(saldo_total, 2))
        out "  ═══════════════════════════════"

// ─── Simulação ───
out "=== CRIANDO BANCO ==="
banco := forge Banco("DataForge Bank")

out ""
out "=== ABRINDO CONTAS ==="
conta_joao := banco.abrir_conta("João Silva", "corrente", 1000.0)
conta_maria := banco.abrir_conta("Maria Santos", "poupanca", 2000.0)
conta_pedro := banco.abrir_conta("Pedro Costa", "corrente", 500.0)
conta_ana := banco.abrir_conta("Ana Oliveira", "poupanca", 3000.0)

banco.listar_contas()

out ""
out "=== OPERAÇÕES ==="

out ""
out "--- Depósitos ---"
conta_joao.depositar(500.0)
conta_maria.depositar(1000.0)

out ""
out "--- Saques ---"
conta_joao.sacar(200.0)
conta_pedro.sacar(100.0)

out ""
out "--- Transferências ---"
conta_joao.transferir(conta_maria, 300.0)
conta_ana.transferir(conta_pedro, 500.0)

out ""
out "--- Tentativa de saque acima do limite ---"
conta_pedro.sacar(2000.0)

out ""
out "=== EXTRATOS ==="
conta_joao.ver_extrato()
out ""
conta_maria.ver_extrato()

out ""
out "=== SALDOS FINAIS ==="
conta_joao.ver_saldo()
out ""
conta_maria.ver_saldo()
out ""
conta_pedro.ver_saldo()
out ""
conta_ana.ver_saldo()

banco.relatorio()

contas := values(banco.contas)
total := sum([c.saldo cycle c in contas])
assert len(contas) is 4
assert total is 7700.0`, lang: 'df', title: `exercicios/62-programas-completos/438_sistema_bancario.df` },
  {"p": "Um banco com contas corrente e poupança, depósitos, saques com limite, transferências entre contas, extrato e relatório geral."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "laços", "objetos (blueprints)"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert len(contas) is 4
assert total is 7700.0`, lang: 'df', title: `trecho de 438_sistema_bancario.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 438_sistema_bancario.df`, lang: 'bash' },
  {"h2": "439 · Uma vitrine de recursos"},
  {"p": "**Enunciado.** um programa que passa por quase toda a linguagem — tipos,"},
  { code: `// decisões, laços, ações com padrão, closures, blueprints com herança e
// traits, pipelines, texto, coleções e uma lista de compras — e confere
// os resultados no fim. Repare no total da lista: dinheiro sai sempre
// formatado (:.2f), porque 3 × 4,79 em Float é 14,370000000000001.

out "═══════════════════════════════════════════"
out "    🏆 SHOWCASE TOTAL - DataForge v2.0"
out "═══════════════════════════════════════════"
out ""

// ─── 1. VARIÁVEIS E TIPOS ───
out "=== 1. VARIÁVEIS E TIPOS ==="
nome := "DataForge"
versao := 2.0
ativo := yes
nulo := void
lista := [1, 2, 3, 4, 5]
dicionario := {"lang": "DataForge", "year": 2025}

out "  String:", nome
out "  Float:", versao
out "  Boolean:", ativo
out "  Null:", nulo
out "  List:", lista
out "  Dict:", dicionario
out ""

// ─── 2. CONSTANTES (STEADY) ───
out "=== 2. CONSTANTES ==="
steady MAX_VALUE := 9999
steady APP_NAME := "ShowcaseApp"
out "  MAX_VALUE:", MAX_VALUE
out "  APP_NAME:", APP_NAME
out ""

// ─── 3. OPERADORES ───
out "=== 3. OPERADORES ==="
out "  2 + 3 =", 2 + 3
out "  10 - 4 =", 10 - 4
out "  6 * 7 =", 6 * 7
out "  15 / 4 =", 15 / 4
out "  15 // 4 =", 15 ~/ 4
out "  17 % 5 =", 17 % 5
out "  2 ** 10 =", 2 ** 10
out "  5 bigger 3:", 5 bigger 3
out "  5 smaller 3:", 5 smaller 3
out "  5 is 5:", 5 is 5
out "  5 isnt 3:", 5 isnt 3
out "  yes and yes:", yes and yes
out "  yes or no:", yes or no
out "  not no:", not no
out ""

// ─── 4. CONTROLE DE FLUXO ───
out "=== 4. CONTROLE DE FLUXO ==="
x := 42
out "  x =", x

given x bigger 100:
    out "  → x > 100"
orif x bigger 50:
    out "  → x > 50"
orif x bigger 40:
    out "  → x > 40"
otherwise:
    out "  → x <= 40"

// Match/sift
sinal := "verde"
out "  Sinal:", sinal
match sinal:
    point "verde":
        out "  → Pode seguir!"
    point "amarelo":
        out "  → Atenção!"
    point "vermelho":
        out "  → Pare!"
    default:
        out "  → Sinal desconhecido"
out ""

// ─── 5. LOOPS ───
out "=== 5. LOOPS ==="

// cycle from...to
out "  cycle from 1 to 5:"
cycle i from 1 to 5:
    out "    i =", i

// cycle in
out "  cycle in lista:"
frutas := ["maçã", "banana", "uva"]
cycle f in frutas:
    out "   ", f

// persist (while)
out "  persist (countdown):"
cnt := 5
persist cnt bigger 0:
    out "   ", cnt
    cnt := cnt - 1

// perform (do-while)
out "  perform (pelo menos 1x):"
val := 10
perform:
    out "    val =", val
    val := val + 10
persist val smaller 10

// skip e halt
out "  skip e halt:"
cycle i from 1 to 10:
    given i is 3:
        skip
    given i is 7:
        halt
    out "    i =", i
out ""

// ─── 6. FUNÇÕES (ACTIONS) ───
out "=== 6. FUNÇÕES ==="

action saudacao(nome, titulo := "Sr."):
    yield "Olá, " + titulo + " " + nome + "!"

out " ", saudacao("João")
out " ", saudacao("Maria", "Dra.")

// Recursão
action fatorial(n):
    given n smaller_eq 1:
        yield 1
    yield n * fatorial(n - 1)

out "  5! =", fatorial(5)
out "  10! =", fatorial(10)

// Múltiplos retornos via lista
action min_max(lista):
    yield [min(lista), max(lista)]

resultado := min_max([3, 1, 4, 1, 5, 9])
out "  min_max:", resultado
out ""

// ─── 7. CLOSURES E LAMBDA ───
out "=== 7. CLOSURES E LAMBDA ==="

action criar_contador(inicio):
    valor := inicio
    action incrementar():
        valor := valor + 1
        yield valor
    yield incrementar

cnt := criar_contador(0)
out "  Contador:", cnt(), cnt(), cnt()

action aplicar(fn, x):
    yield fn(x)

action dobro(x):
    yield x * 2

out "  aplicar(dobro, 5):", aplicar(dobro, 5)
out ""

// ─── 8. BLUEPRINTS (CLASSES) ───
out "=== 8. BLUEPRINTS ==="

blueprint Animal(nome, som):
    this.energia := 100

    action falar():
        out "    " + this.nome + " diz: " + this.som + "!"

    action info():
        yield this.nome + " [Energia: " + str(this.energia) + "]"

dog := forge Animal("Rex", "Au au")
cat := forge Animal("Mimi", "Miau")
dog.falar()
cat.falar()
out "  Info:", dog.info()
out ""

// ─── 9. HERANÇA ───
out "=== 9. HERANÇA ==="

blueprint Forma():
    this.tipo := "forma"

    action descricao():
        yield "Forma: " + this.tipo

blueprint Circulo(raio) extends Forma:
    this.tipo := "círculo"

    action area():
        yield PI * this.raio ** 2

blueprint Retangulo(largura, altura) extends Forma:
    this.tipo := "retângulo"

    action area():
        yield this.largura * this.altura

c := forge Circulo(5)
r := forge Retangulo(4, 6)
out " ", c.descricao(), "| Área:", round(c.area(), 2)
out " ", r.descricao(), "| Área:", r.area()
out ""

// ─── 10. TRAITS ───
out "=== 10. TRAITS ==="

trait Serializable:
    action serializar()

blueprint Config(nome, valor) with Serializable:

    action serializar():
        yield "{nome: " + this.nome + ", valor: " + str(this.valor) + "}"

cfg := forge Config("tema", "escuro")
out "  Serializado:", cfg.serializar()
out ""

// ─── 11. ERROR HANDLING ───
out "=== 11. ERROR HANDLING ==="

monitor:
    out "  Tentando divisão por zero..."
    resultado := 10 / 0
handle e:
    out "  ⚠️ Erro capturado:", e
ensure:
    out "  ✅ Bloco ensure executado"

out ""

// ─── 12. PIPELINES ───
out "=== 12. PIPELINES ==="

numeros := [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

action eh_par(x):
    yield x % 2 is 0

action triplicar(x):
    yield x * 3

action somar(acc, x):
    yield acc + x

// Pipeline: filtrar pares, triplicar, somar
resultado := numeros >> sift eh_par >> morph triplicar >> distill somar 0
out "  [1..10] >> pares >> *3 >> soma =", resultado

// Outro pipeline
palavras := ["hello", "WORLD", "DataForge", "test"]
action eh_longa(s):
    yield len(s) bigger 4

longas := palavras >> sift eh_longa
out "  Palavras longas:", longas
out ""

// ─── 13. BUILT-IN FUNCTIONS ───
out "=== 13. BUILT-INS ==="
out "  len([1,2,3]):", len([1, 2, 3])
out "  type(42):", type(42)
out "  type('abc'):", type("abc")
out "  type([]):", type([])
out "  str(123):", str(123)
out "  int('42'):", int("42")
out "  float('3.14'):", float("3.14")
out "  abs(-10):", abs(-10)
out "  round(3.7):", round(3.7)
out "  min(5,2,8):", min(5, 2, 8)
out "  max(5,2,8):", max(5, 2, 8)
out "  sum([1,2,3]):", sum([1, 2, 3])
out "  sorted([3,1,2]):", sorted([3, 1, 2])
out "  reversed([1,2,3]):", reversed([1, 2, 3])
out "  upper('hello'):", upper("hello")
out "  lower('HELLO'):", lower("HELLO")
out "  replace('abc','b','x'):", replace("abc", "b", "x")
out "  split('a,b,c', ','):", split("a,b,c", ",")
out "  join('-', ['x','y']):", join("-", ["x", "y"])
out "  contains([1,2,3], 2):", contains([1, 2, 3], 2)
// range is a keyword, use manual list
range_list := []
cycle ri from 0 to 4:
    append(range_list, ri)
out "  range(0..4):", range_list
out "  enumerate(['a','b']):", enumerate(["a", "b"])
out "  zip([1,2],[3,4]):", zip([1, 2], [3, 4])
out "  typeof(yes):", typeof(yes)
out ""

// ─── 14. MATH FUNCTIONS ───
out "=== 14. MATH ==="
out "  sqrt(25):", sqrt(25)
out "  pow(2, 8):", pow(2, 8)
out "  sin(0):", sin(0)
out "  cos(0):", cos(0)
out "  tan(0):", tan(0)
out "  log(E):", log(E)
out "  log10(100):", round(log(100) / log(10), 4)
out "  ceil(3.2):", ceil(3.2)
out "  floor(3.8):", floor(3.8)
out "  PI:", PI
out "  E:", E
out ""

// ─── 15. STRING AVANÇADO ───
out "=== 15. STRINGS ==="
texto := "  Hello DataForge  "
out "  strip:", "'" + strip(texto) + "'"
out "  startswith:", startswith("DataForge", "Data")
out "  endswith:", endswith("DataForge", "Forge")
out "  find:", find("DataForge", "Forge")
out "  count:", count("banana", "a")
out "  repeat:", "abc" * 3
out "  slice:", slice("DataForge", 0, 4)
out ""

// ─── 16. LISTAS AVANÇADAS ───
out "=== 16. LISTAS ==="
nums := [5, 3, 8, 1, 9, 2, 7]
out "  Original:", nums
out "  Sorted:", sorted(nums)
out "  Reversed:", reversed(nums)
out "  Slice [1:4]:", slice(nums, 1, 4)
out "  Index of 8:", index(nums, 8)
out "  Flatten:", flatten([[1, 2], [3, 4], [5]])
out "  Unique:", unique([1, 2, 2, 3, 3, 3])
out ""

// ─── 17. DICTS ───
out "=== 17. DICTS ==="
dados := {"nome": "DataForge", "versao": 2, "tipo": "linguagem"}
out "  Dict:", dados
out "  Keys:", keys(dados)
out "  Values:", values(dados)
out "  Has 'nome':", contains(dados, "nome")
out "  Has 'xyz':", contains(dados, "xyz")
out ""

// ─── 18. SISTEMA COMPLETO - Lista de Compras ---
out "=== 18. MINI SISTEMA - Lista de Compras ==="

blueprint ListaCompras(nome):
    this.itens := []
    this.total := 0.0

    action adicionar(item, preco, qtd):
        append(this.itens, {"item": item, "preco": preco, "qtd": qtd, "subtotal": preco * qtd})
        this.total := this.total + preco * qtd
        out $"  + {item} (x{qtd}) = R$ {preco * qtd:.2f}"

    action resumo():
        out "  ┌──── Lista: " + this.nome + " ────"
        cycle it in this.itens:
            out $"  │ {it["item"]} x{it["qtd"]} = R$ {it["subtotal"]:.2f}"
        out "  ├────────────────"
        out $"  │ TOTAL: R$ {this.total:.2f}"
        out "  └────────────────"

lista_mercado := forge ListaCompras("Mercado Semanal")
lista_mercado.adicionar("Arroz", 5.99, 2)
lista_mercado.adicionar("Feijão", 8.5, 1)
lista_mercado.adicionar("Leite", 4.79, 3)
lista_mercado.adicionar("Pão", 7.0, 1)
lista_mercado.adicionar("Ovos", 12.9, 1)
out ""
lista_mercado.resumo()

out ""
out "═══════════════════════════════════════════"
out "    ✅ SHOWCASE COMPLETO!"
out "    Todas as features da linguagem testadas"
out "═══════════════════════════════════════════"

assert fatorial(6) is 720
assert resultado is 90
assert longas is ["hello", "WORLD", "DataForge"]
assert round(lista_mercado.total, 2) is 54.75`, lang: 'df', title: `exercicios/62-programas-completos/439_vitrine_de_recursos.df` },
  {"p": "Um programa que passa por quase toda a linguagem — tipos, decisões, laços, ações com padrão, closures, blueprints com herança e traits, pipelines, texto, coleções e uma lista de compras — e confere os resultados no fim. Repare no total da lista: dinheiro sai sempre formatado (:.2f), porque 3 × 4,79 em Float é 14,370000000000001."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "casamento de padrões", "constantes", "decisões", "herança", "laços", "objetos (blueprints)", "pipelines", "traits", "tratamento de erros"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert fatorial(6) is 720
assert resultado is 90
assert longas is ["hello", "WORLD", "DataForge"]
assert round(lista_mercado.total, 2) is 54.75`, lang: 'df', title: `trecho de 439_vitrine_de_recursos.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 439_vitrine_de_recursos.df`, lang: 'bash' },
  {"h2": "440 · Métodos de texto"},
  {"p": "**Enunciado.** use as funções e os métodos de texto da linguagem para"},
  { code: `// aparar, mudar a caixa, alinhar, procurar, trocar, testar o conteúdo,
// separar e juntar — e confira cada resultado.

texto := "  Olá, mundo DataForge!  "
out $"aparado: '{strip(texto)}'  à esquerda: '{lstrip(texto)}'"

nome := "linguagem dataForge"
out $"{upper(nome)} | {lower(nome)} | {title(nome)} | {capitalize(nome)}"

palavra := "forja"
out $"'{center(palavra, 15, "-")}' '{ljust(palavra, 10, ".")}' '{rjust(palavra, 10, ".")}'"
out $"zfill: {zfill("42", 6)}"

frase := "o rato roeu a roupa do rei de roma"
out $"'rato' em {find(frase, "rato")}, último 'r' em {rfind(frase, "r")}"
out $"'ro' aparece {count_str(frase, "ro")} vezes"
out $"começa com 'o rato': {startswith(frase, "o rato")}, termina com 'roma': {endswith(frase, "roma")}"

msg := "Olá mundo, olá DataForge"
out replace(msg, "olá", "oi")
out $"{removeprefix("TesteUnitario", "Teste")} {removesuffix("ArquivoLeitor", "Leitor")}"
out $"{reverse_str("DataForge")} {repeat("na", 4)}"

out $"isalpha('abc') {isalpha("abc")}, isdigit('123') {isdigit("123")}, isspace('  ') {isspace("  ")}"

linha := "maçã,banana,caju,manga"
partes := split(linha, ",")
out partes
out join(" | ", partes)
out splitlines("linha 1\\nlinha 2\\nlinha 3")

saudacao := "olá, mundo"
out saudacao.upper(), saudacao.replace("mundo", "DataForge")
out saudacao.length(), saudacao.substring(0, 3), saudacao.char_at(0)
out $"char(65) = {char(65)}, ord('A') = {ord("A")}"
out template("Olá, {nome}!", {"nome": "Ana"})

assert strip(texto) is "Olá, mundo DataForge!"
assert title(nome) is "Linguagem Dataforge"
assert center(palavra, 9, "-") is "--forja--" and zfill("42", 6) is "000042"
assert find(frase, "rato") is 2 and count_str(frase, "ro") is 3
assert removeprefix("TesteUnitario", "Teste") is "Unitario"
assert reverse_str("abc") is "cba" and repeat("na", 2) is "nana"
assert partes is ["maçã", "banana", "caju", "manga"]
assert join("-", ["a", "b"]) is "a-b"
assert saudacao.length() is 10 and saudacao.substring(0, 3) is "olá"
assert char(65) is "A" and ord("A") is 65`, lang: 'df', title: `exercicios/62-programas-completos/440_metodos_de_texto.df` },
  {"p": "Use as funções e os métodos de texto da linguagem para aparar, mudar a caixa, alinhar, procurar, trocar, testar o conteúdo, separar e juntar — e confira cada resultado."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["o básico da linguagem"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert strip(texto) is "Olá, mundo DataForge!"
assert title(nome) is "Linguagem Dataforge"
assert center(palavra, 9, "-") is "--forja--" and zfill("42", 6) is "000042"
assert find(frase, "rato") is 2 and count_str(frase, "ro") is 3
assert removeprefix("TesteUnitario", "Teste") is "Unitario"
assert reverse_str("abc") is "cba" and repeat("na", 2) is "nana"
assert partes is ["maçã", "banana", "caju", "manga"]
assert join("-", ["a", "b"]) is "a-b"
assert saudacao.length() is 10 and saudacao.substring(0, 3) is "olá"
assert char(65) is "A" and ord("A") is 65`, lang: 'df', title: `trecho de 440_metodos_de_texto.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 440_metodos_de_texto.df`, lang: 'bash' },
  {"h2": "441 · Expressões regulares"},
  {"p": "**Enunciado.** valide e-mails, ache datas, limpe espaços, mascare telefones,"},
  { code: `// separe por vários delimitadores e extraia números, palavras, tags e
// pares chave=valor de um texto.

email := "ana@exemplo.com.br"
out $"e-mail válido: {regex_test("[\\\\w.+-]+@[\\\\w-]+\\\\.\\\\w+", email)}"

texto := "Hoje é 2026-01-15 e amanhã é 2026-01-16"
datas := regex_findall("\\\\d{4}-\\\\d{2}-\\\\d{2}", texto)
out "datas: " + datas

limpo := regex_sub("\\\\s+", " ", "Olá    mundo     DataForge")
mascarado := regex_sub("\\\\d{4}-\\\\d{4}", "****-****", "Ligue 3456-7890 ou 9876-5432")
out limpo
out mascarado

partes := regex_split("[;,|]", "maçã;banana,caju|manga")
out "partes: " + partes

relatorio := "Vendemos 150 itens a R$ 25.99 cada, total R$ 3898.50"
numeros := regex_findall("\\\\d+\\\\.?\\\\d*", relatorio)
out "números: " + numeros + " (" + regex_count("\\\\d+", relatorio) + " grupos de dígitos)"

validacao := {}
cycle e in ["ana@teste.com", "ruim@", "bia@mundo.org", "nao-e-email"]:
    validacao[e] := regex_test("^[\\\\w.+-]+@[\\\\w-]+\\\\.[a-zA-Z]{2,}$", e)
out validacao

palavras := regex_findall("[a-zA-Z]+", "O rato123 roeu42 a roupa")
tags := regex_findall("<(\\\\w+)>", "<h1>Título</h1><p>Texto com <b>negrito</b></p>")
config := "nome=DataForge, versao=1, idioma=pt"
chaves := regex_findall("(\\\\w+)=", config)
valores := regex_findall("=(\\\\w+)", config)
out palavras
out tags
out chaves, valores

assert datas is ["2026-01-15", "2026-01-16"]
assert limpo is "Olá mundo DataForge"
assert mascarado is "Ligue ****-**** ou ****-****"
assert partes is ["maçã", "banana", "caju", "manga"]
assert numeros is ["150", "25.99", "3898.50"]
assert validacao["ana@teste.com"] and not validacao["ruim@"]
assert tags is ["h1", "p", "b"]
assert chaves is ["nome", "versao", "idioma"] and valores[0] is "DataForge"`, lang: 'df', title: `exercicios/62-programas-completos/441_expressoes_regulares.df` },
  {"p": "Valide e-mails, ache datas, limpe espaços, mascare telefones, separe por vários delimitadores e extraia números, palavras, tags e pares chave=valor de um texto."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["laços"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert datas is ["2026-01-15", "2026-01-16"]
assert limpo is "Olá mundo DataForge"
assert mascarado is "Ligue ****-**** ou ****-****"
assert partes is ["maçã", "banana", "caju", "manga"]
assert numeros is ["150", "25.99", "3898.50"]
assert validacao["ana@teste.com"] and not validacao["ruim@"]
assert tags is ["h1", "p", "b"]
assert chaves is ["nome", "versao", "idioma"] and valores[0] is "DataForge"`, lang: 'df', title: `trecho de 441_expressoes_regulares.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 441_expressoes_regulares.df`, lang: 'bash' },
  {"h2": "442 · Erros avançados"},
  {"p": "**Enunciado.** use guard e validate para sair cedo, retry para tentar de"},
  { code: `// novo, defer para limpar na saída, propagate para repassar um erro, e
// ensure em cada nível de um tratamento.

eventos := []

// guard: se a condição falha, roda o bloco e SAI da ação
action conferir_idade(idade):
    guard idade bigger_eq 0 otherwise:
        eventos.append("idade negativa")
    guard idade smaller_eq 150 otherwise:
        eventos.append("idade alta demais")
    yield idade

out conferir_idade(25), conferir_idade(-5), conferir_idade(200)

// validate: a mesma forma, para regras de entrada
action pedido(item, qtd, preco):
    validate qtd bigger 0 otherwise:
        eventos.append("quantidade inválida")
    validate preco bigger_eq 0 otherwise:
        eventos.append("preço inválido")
    yield $"{qtd}x {item} = R$ {qtd * preco:.2f}"

out pedido("caneta", 5, 2.5), pedido("lápis", 0, 1.0), pedido("borracha", 3, -1.0)

// retry: tenta de novo até dar certo (ou até acabarem as tentativas)
tentativas := 0
retry 3:
    tentativas += 1
    given tentativas smaller 3:
        trigger "falha simulada"
recover err:
    eventos.append("todas as tentativas falharam")
out $"deu certo na tentativa {tentativas}"

// defer: roda na saída da ação, aconteça o que acontecer
action usar_recurso():
    eventos.append("abriu")
    defer:
        eventos.append("fechou")
    eventos.append("usou")

usar_recurso()

// propagate: tratar em parte e repassar o mesmo erro
action interna():
    monitor:
        trigger "erro profundo"
    handle err:
        eventos.append("interna viu")
        propagate err

action externa():
    monitor:
        interna()
    handle err:
        yield "externa pegou: " + err.mensagem

out externa()

// ensure em cada nível
action operacao(nivel):
    monitor:
        given nivel bigger 2:
            trigger $"nível {nivel} profundo demais"
        eventos.append($"nível {nivel} ok")
    handle err:
        eventos.append("tratado: " + err.mensagem)
    ensure:
        eventos.append($"limpeza {nivel}")

operacao(1)
operacao(3)
out eventos

assert conferir_idade(25) is 25 and conferir_idade(-5) is void
assert pedido("caneta", 5, 2.5) is "5x caneta = R$ 12.50"
assert pedido("lápis", 0, 1.0) is void
assert tentativas is 3 and "todas as tentativas falharam" not in eventos
assert eventos.index("abriu") smaller eventos.index("usou")
assert eventos.index("usou") smaller eventos.index("fechou")
assert externa() is "externa pegou: erro profundo"
assert "tratado: nível 3 profundo demais" in eventos and "limpeza 3" in eventos`, lang: 'df', title: `exercicios/62-programas-completos/442_erros_avancados.df` },
  {"p": "Use guard e validate para sair cedo, retry para tentar de novo, defer para limpar na saída, propagate para repassar um erro, e ensure em cada nível de um tratamento."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "erros próprios", "guardas", "limpeza na saída (defer)", "nova tentativa (retry)", "repassar erros", "tratamento de erros", "validação"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert conferir_idade(25) is 25 and conferir_idade(-5) is void
assert pedido("caneta", 5, 2.5) is "5x caneta = R$ 12.50"
assert pedido("lápis", 0, 1.0) is void
assert tentativas is 3 and "todas as tentativas falharam" not in eventos
assert eventos.index("abriu") smaller eventos.index("usou")
assert eventos.index("usou") smaller eventos.index("fechou")
assert externa() is "externa pegou: erro profundo"
assert "tratado: nível 3 profundo demais" in eventos and "limpeza 3" in eventos`, lang: 'df', title: `trecho de 442_erros_avancados.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 442_erros_avancados.df`, lang: 'bash' },
  {"h2": "443 · Programação funcional avançada"},
  {"p": "**Enunciado.** componha funções (compose e pipe_fn), negue um predicado,"},
  { code: `// teste todos/algum, achate com flat_map, acumule com scan, procure o
// primeiro e o último, memorize uma ação cara, rode uma só vez (once) e
// observe um valor no meio de um pipeline (tap).

action dobro(x):
    yield x * 2

action mais_um(x):
    yield x + 1

action quadrado(x):
    yield x * x

// compose aplica da direita para a esquerda; pipe_fn, da esquerda para a direita
composta := compose(quadrado, mais_um, dobro)
encanada := pipe_fn(dobro, mais_um, quadrado)
out $"compose(...)(3) = {composta(3)}   pipe_fn(...)(3) = {encanada(3)}"

action e_par(n):
    yield n % 2 is 0

e_impar := complement(e_par)
out $"identidade(42) = {identity(42)}, e_impar(3) = {e_impar(3)}"
out $"todos pares: {every(e_par, [2, 4, 6])}, algum par: {some(e_par, [1, 3, 4])}"

action expandir(x):
    yield [x, x * 10]
achatado := flat_map(expandir, [1, 2, 3])
out "flat_map: " + achatado

action somar(a, b):
    yield a + b
corrida := scan(somar, [1, 2, 3, 4, 5], 0)
out "scan: " + corrida

dados := [1, 4, 7, 12, 15, 20]
primeiro := find_first(lambda x: x bigger 10, dados)
ultimo := find_last(lambda x: x bigger 10, dados)
out $"primeiro > 10: {primeiro}, último > 10: {ultimo}"

// memoize: a mesma entrada não roda a ação de novo
chamadas := {"n": 0}
action cara(n):
    chamadas["n"] += 1
    yield n * n * n

em_cache := memoize(cara)
resultados := [em_cache(5), em_cache(5), em_cache(3), em_cache(5)]
out $"resultados {resultados}, chamadas de verdade: {chamadas["n"]}"

// once: só a primeira chamada roda
inicios := {"n": 0}
action iniciar():
    inicios["n"] += 1
    yield $"iniciado #{inicios["n"]}"

iniciar_uma_vez := once(iniciar)
respostas := [iniciar_uma_vez(), iniciar_uma_vez(), iniciar_uma_vez()]
out respostas

// tap: olha o valor sem mudá-lo
vistos := []
devolvido := tap(lambda x: vistos.append(x), 42)
out $"tap devolveu {devolvido}, viu {vistos}"

notas := [85, 92, 78, 95, 88, 72, 91, 68, 97, 83]
reforcadas := notas >> sift x: x bigger_eq 80 >> morph x: round(x * 1.1, 1)
out $"notas reforçadas: {reforcadas}, média {round(sum(reforcadas) / len(reforcadas), 1)}"

assert composta(3) is 49 and encanada(3) is 49
assert e_impar(3) and not e_impar(4)
assert every(e_par, [2, 4, 6]) and not every(e_par, [2, 3, 6])
assert achatado is [1, 10, 2, 20, 3, 30]
assert corrida[-1] is 15
assert primeiro is 12 and ultimo is 20
assert resultados is [125, 125, 27, 125] and chamadas["n"] is 2
assert respostas is ["iniciado #1", "iniciado #1", "iniciado #1"]
assert devolvido is 42 and vistos is [42]
assert len(reforcadas) is 7`, lang: 'df', title: `exercicios/62-programas-completos/443_funcional_avancado.df` },
  {"p": "Componha funções (compose e pipe_fn), negue um predicado, teste todos/algum, achate com flat_map, acumule com scan, procure o primeiro e o último, memorize uma ação cara, rode uma só vez (once) e observe um valor no meio de um pipeline (tap)."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "funções anônimas", "pipelines"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert composta(3) is 49 and encanada(3) is 49
assert e_impar(3) and not e_impar(4)
assert every(e_par, [2, 4, 6]) and not every(e_par, [2, 3, 6])
assert achatado is [1, 10, 2, 20, 3, 30]
assert corrida[-1] is 15
assert primeiro is 12 and ultimo is 20
assert resultados is [125, 125, 27, 125] and chamadas["n"] is 2
assert respostas is ["iniciado #1", "iniciado #1", "iniciado #1"]
assert devolvido is 42 and vistos is [42]
assert len(reforcadas) is 7`, lang: 'df', title: `trecho de 443_funcional_avancado.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 443_funcional_avancado.df`, lang: 'bash' },
  {"h2": "444 · Matemática e estatística"},
  {"p": "**Enunciado.** use as funções matemáticas embutidas (raízes, logaritmos,"},
  { code: `// trigonometria, combinatória, limites), analise as notas de uma turma
// e calcule o movimento de um projétil.

out $"cbrt(27) = {cbrt(27)}, log2(1024) = {log2(1024)}, log10(10000) = {log10(10000)}"
out $"exp(1) = {round(exp(1), 5)}, graus(PI) = {degrees(PI)}, hypot(3, 4) = {hypot(3, 4)}"
out $"asen(1) = {round(asin(1), 5)}, atan2(1, 1) = {round(atan2(1, 1), 5)}"
out $"10! = {factorial(10)}, mdc(48, 18) = {gcd(48, 18)}, mmc(12, 8) = {lcm(12, 8)}"
out $"C(10, 3) = {comb(10, 3)}, P(5, 3) = {perm(5, 3)}"
out $"clamp(15, 0, 10) = {clamp(15, 0, 10)}, lerp(0, 100, 0.75) = {lerp(0, 100, 0.75)}"
out $"sinal: {sign(-42)} {sign(0)} {sign(7)}"
out $"finito(INF) = {is_finite(INF)}, nan(NAN) = {is_nan(NAN)}"

// ── Notas de uma turma ──
notas := [85, 92, 78, 95, 88, 72, 91, 68, 97, 83]
out $"média {round(mean(notas), 1)}, mediana {median(notas)}, desvio {round(stdev(notas), 2)}"
out $"maior {max(notas)}, menor {min(notas)}, amplitude {max(notas) - min(notas)}"

conceitos := {"A": 0, "B": 0, "C": 0, "D": 0, "F": 0}
cycle nota in notas:
    given nota bigger_eq 90:
        conceitos["A"] += 1
    orif nota bigger_eq 80:
        conceitos["B"] += 1
    orif nota bigger_eq 70:
        conceitos["C"] += 1
    orif nota bigger_eq 60:
        conceitos["D"] += 1
    otherwise:
        conceitos["F"] += 1
out "Distribuição: " + conceitos

// ── Física: lançamento oblíquo ──
v0 := 50.0
angulo := radians(45.0)
g := 9.81
vx := v0 * cos(angulo)
vy := v0 * sin(angulo)
tempo_de_voo := 2 * vy / g
altura_maxima := vy * vy / (2 * g)
alcance := vx * tempo_de_voo
out $"tempo de voo {tempo_de_voo:.2f} s, altura máxima {altura_maxima:.2f} m, alcance {alcance:.2f} m"

assert cbrt(27) is 3.0 and log2(1024) is 10.0
assert factorial(10) is 3628800 and gcd(48, 18) is 6 and lcm(12, 8) is 24
assert comb(10, 3) is 120 and perm(5, 3) is 60
assert clamp(15, 0, 10) is 10 and lerp(0, 100, 0.75) is 75.0
assert median(notas) is 86.5
assert conceitos is {"A": 4, "B": 3, "C": 2, "D": 1, "F": 0}
assert round(alcance, 1) is 254.8`, lang: 'df', title: `exercicios/62-programas-completos/444_matematica_e_estatistica.df` },
  {"p": "Use as funções matemáticas embutidas (raízes, logaritmos, trigonometria, combinatória, limites), analise as notas de uma turma e calcule o movimento de um projétil."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["decisões", "laços"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert cbrt(27) is 3.0 and log2(1024) is 10.0
assert factorial(10) is 3628800 and gcd(48, 18) is 6 and lcm(12, 8) is 24
assert comb(10, 3) is 120 and perm(5, 3) is 60
assert clamp(15, 0, 10) is 10 and lerp(0, 100, 0.75) is 75.0
assert median(notas) is 86.5
assert conceitos is {"A": 4, "B": 3, "C": 2, "D": 1, "F": 0}
assert round(alcance, 1) is 254.8`, lang: 'df', title: `trecho de 444_matematica_e_estatistica.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 444_matematica_e_estatistica.df`, lang: 'bash' },
  {"h2": "445 · Coleções e tipos"},
  {"p": "**Enunciado.** use as funções e os métodos de lista e de vault (pegar"},
  { code: `// partes, fatiar, girar, intercalar, escolher e omitir chaves, mesclar,
// contar frequências) e os testes de tipo, conferindo cada resultado.

nums := [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
out $"primeiro {first(nums)}, último {last(nums)}, take 3 {take(nums, 3)}, drop 7 {drop(nums, 7)}"
out "chunk(3): " + chunk(nums, 3)

frutas := ["maçã", "banana", "caju", "manga", "pitanga"]
out $"fatia(1, 3) {frutas.slice(1, 3)}, tem caju: {frutas.contains("caju")}, índice de manga: {frutas.index_of("manga")}"
out "invertida: " + frutas.reversed()
out "juntas: " + frutas.join(", ")

dados := [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]
out $"ordenados {sorted(dados)}, sem repetição {unique(dados)}"
letras := ["a", "b", "c", "d", "e"]
out $"girar 2: {rotate(letras, 2)}, girar -1: {rotate(letras, -1)}"
out "intercalar: " + interleave([2, 4, 6], [1, 3, 5])

pessoa := {"nome": "Ana", "idade": 30, "cidade": "Recife", "cargo": "Dev"}
out $"chaves {keys(pessoa)}, tem e-mail: {pessoa.has("email")}"
out "escolher: " + pick(pessoa, ["nome", "cidade"])
out "omitir: " + omit(pessoa, ["idade", "cargo"])

padrao := {"tema": "escuro", "idioma": "pt", "fonte": 14}
escolhas := {"tema": "claro", "fonte": 16}
mesclado := merge_dicts(padrao, escolhas)
out "mesclado: " + mesclado

votos := ["azul", "verde", "azul", "vermelho", "verde", "azul"]
out "frequência: " + frequencies(votos)

out $"is_string: {is_string("olá")}, is_integer: {is_integer(42)}, is_float: {is_float(3.14)}"
out $"is_list: {is_list([1])}, is_dict: {is_dict({"a": 1})}, is_void: {is_void(void)}"
out $"vazios: {is_empty("")} {is_empty([])} {is_empty({"a": 1})}"
out $"coalesce: {coalesce(void, void, 42)}, padrão: {default_val(void, "reserva")}"

assert take(nums, 3) is [1, 2, 3] and drop(nums, 7) is [8, 9, 10]
assert chunk(nums, 3)[-1] is [10]
assert frutas.slice(1, 3) is ["banana", "caju"] and frutas.index_of("manga") is 3
assert unique(dados) is [3, 1, 4, 5, 9, 2, 6]
assert rotate(letras, 2) is ["c", "d", "e", "a", "b"]
assert interleave([2, 4, 6], [1, 3, 5]) is [2, 1, 4, 3, 6, 5]
assert omit(pessoa, ["idade", "cargo"]) is {"nome": "Ana", "cidade": "Recife"}
assert mesclado is {"tema": "claro", "idioma": "pt", "fonte": 16}
assert frequencies(votos)["azul"] is 3
assert coalesce(void, void, 42) is 42 and default_val("x", "y") is "x"`, lang: 'df', title: `exercicios/62-programas-completos/445_colecoes_e_tipos.df` },
  {"p": "Use as funções e os métodos de lista e de vault (pegar partes, fatiar, girar, intercalar, escolher e omitir chaves, mesclar, contar frequências) e os testes de tipo, conferindo cada resultado."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["o básico da linguagem"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert take(nums, 3) is [1, 2, 3] and drop(nums, 7) is [8, 9, 10]
assert chunk(nums, 3)[-1] is [10]
assert frutas.slice(1, 3) is ["banana", "caju"] and frutas.index_of("manga") is 3
assert unique(dados) is [3, 1, 4, 5, 9, 2, 6]
assert rotate(letras, 2) is ["c", "d", "e", "a", "b"]
assert interleave([2, 4, 6], [1, 3, 5]) is [2, 1, 4, 3, 6, 5]
assert omit(pessoa, ["idade", "cargo"]) is {"nome": "Ana", "cidade": "Recife"}
assert mesclado is {"tema": "claro", "idioma": "pt", "fonte": 16}
assert frequencies(votos)["azul"] is 3
assert coalesce(void, void, 42) is 42 and default_val("x", "y") is "x"`, lang: 'df', title: `trecho de 445_colecoes_e_tipos.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 445_colecoes_e_tipos.df`, lang: 'bash' },
  {"h2": "446 · Eventos e estados"},
  {"p": "**Enunciado.** observe uma coleção, encadeie etapas de pipeline, monte um"},
  { code: `// barramento de eventos com ações registradas por nome, uma máquina de
// estados de semáforo e uma agregação de vendas por produto.

vistos := []
observe item in [10, 20, 30]:
    vistos.append(item)
out "observados: " + vistos

numeros := [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
quadrados_pares := numeros >> sift x: x % 2 is 0 >> morph x: x * x
out "quadrados dos pares: " + quadrados_pares

// ── Barramento de eventos ──
blueprint Barramento:
    action setup():
        self.tratadores := {}
        self.historico := []

    action ao(evento, tratador):
        self.tratadores[evento] := tratador

    action publicar(evento, dado):
        given evento in self.tratadores:
            self.historico.append(self.tratadores[evento](dado))

barramento := spawn Barramento()
barramento.ao("login", lambda nome: $"{nome} entrou")
barramento.ao("compra", lambda valor: $"compra de R$ {valor}")
barramento.publicar("login", "Ana")
barramento.publicar("compra", 49.9)
barramento.publicar("logout", "Ana")
out barramento.historico

// ── Máquina de estados ──
blueprint Maquina:
    action setup(inicial):
        self.estado := inicial
        self.transicoes := {}
        self.historico := [inicial]

    action permitir(de, evento, para):
        self.transicoes[de + ":" + evento] := para

    action enviar(evento):
        chave := self.estado + ":" + evento
        given chave in self.transicoes:
            self.estado := self.transicoes[chave]
            self.historico.append(self.estado)
            yield yes
        yield no

semaforo := spawn Maquina("vermelho")
semaforo.permitir("vermelho", "proximo", "verde")
semaforo.permitir("verde", "proximo", "amarelo")
semaforo.permitir("amarelo", "proximo", "vermelho")
cycle i from 1 to 3:
    semaforo.enviar("proximo")
recusado := semaforo.enviar("quebrar")
out "estados: " + semaforo.historico

// ── Vendas por produto ──
vendas := [
    {"produto": "caneta", "qtd": 5, "preco": 10.0},
    {"produto": "caderno", "qtd": 3, "preco": 25.0},
    {"produto": "caneta", "qtd": 8, "preco": 10.0},
    {"produto": "mochila", "qtd": 2, "preco": 50.0},
    {"produto": "caderno", "qtd": 6, "preco": 25.0},
]
por_produto := {}
cycle v in vendas:
    por_produto[v["produto"]] := (por_produto[v["produto"]] ?? 0.0) + v["qtd"] * v["preco"]
total := sum(values(por_produto))
out $"por produto {por_produto}, total R$ {total}"

assert vistos is [10, 20, 30]
assert quadrados_pares is [4, 16, 36, 64, 100]
assert barramento.historico is ["Ana entrou", "compra de R$ 49.9"]
assert semaforo.historico is ["vermelho", "verde", "amarelo", "vermelho"]
assert not recusado
assert por_produto is {"caneta": 130.0, "caderno": 225.0, "mochila": 100.0}
assert total is 455.0`, lang: 'df', title: `exercicios/62-programas-completos/446_eventos_e_estados.df` },
  {"p": "Observe uma coleção, encadeie etapas de pipeline, monte um barramento de eventos com ações registradas por nome, uma máquina de estados de semáforo e uma agregação de vendas por produto."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "decisões", "funções anônimas", "laços", "objetos (blueprints)", "observação de coleções", "pipelines"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert vistos is [10, 20, 30]
assert quadrados_pares is [4, 16, 36, 64, 100]
assert barramento.historico is ["Ana entrou", "compra de R$ 49.9"]
assert semaforo.historico is ["vermelho", "verde", "amarelo", "vermelho"]
assert not recusado
assert por_produto is {"caneta": 130.0, "caderno": 225.0, "mochila": 100.0}
assert total is 455.0`, lang: 'df', title: `trecho de 446_eventos_e_estados.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 446_eventos_e_estados.df`, lang: 'bash' },
  {"h2": "447 · Testes com o Crucible"},
  {"p": "**Enunciado.** escreva suítes de teste com as palavras da linguagem"},
  { code: `// (crucible, trial, expect) para funções de texto, de matemática, de
// coleções e de validação de tipos, e rode todas com Crucible.run().
// O run() DEVOLVE o resumo, e não imprime nem encerra: quem decide o que
// fazer com uma falha é o programa (aqui, um 'assert'). Para o relatório
// pronto e o código de saída do CI, use 'dataforge test' ou
// 'dataforge crucible' sobre este arquivo.

adopt Arcane.Crucible as C

action normalizar_nome(nome):
    yield title(strip(nome))

crucible "texto":
    trial "upper e lower":
        expect upper("olá") is "OLÁ"
        expect lower("MUNDO") is "mundo"
    trial "normalizar nome apara e capitaliza":
        expect normalizar_nome("  ana lima ") is "Ana Lima"
    trial "substituir":
        expect replace("abc", "b", "x") is "axc"

crucible "matemática":
    trial "arredondamentos":
        expect floor(3.7) is 3
        expect ceil(3.2) is 4
    trial "combinatória":
        expect factorial(5) is 120
        expect gcd(48, 18) is 6

crucible "coleções":
    trial "soma, primeiro e último":
        expect sum([1, 2, 3, 4]) is 10
        expect first([10, 20, 30]) is 10
        expect last([10, 20, 30]) is 30
    trial "pertinência":
        expect 2 in [1, 2, 3]
        expect "c" not in {"a": 1, "b": 2}

crucible "tipos":
    trial "testes de tipo":
        expect is_string("olá")
        expect is_number(42)
        expect is_void(void)
        expect is_empty([])

resultado := C.run()
out C.report(no)
assert resultado["verde"], "alguma suíte falhou"
assert resultado["total"] is 8 and resultado["falhou"] is 0`, lang: 'df', title: `exercicios/62-programas-completos/447_testes_com_crucible.df` },
  {"p": "Escreva suítes de teste com as palavras da linguagem (crucible, trial, expect) para funções de texto, de matemática, de coleções e de validação de tipos, e rode todas com Crucible.run(). O run() DEVOLVE o resumo, e não imprime nem encerra: quem decide o que fazer com uma falha é o programa (aqui, um 'assert'). Para o relatório pronto e o código de saída do CI, use 'dataforge test' ou 'dataforge crucible' sobre este arquivo."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "módulos"]},
  {"p": "Os módulos que ele adota: `Arcane.Crucible`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert resultado["verde"], "alguma suíte falhou"
assert resultado["total"] is 8 and resultado["falhou"] is 0`, lang: 'df', title: `trecho de 447_testes_com_crucible.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 447_testes_com_crucible.df`, lang: 'bash' },
  {"h2": "448 · Programação modular"},
  {"p": "**Enunciado.** use um módulo da biblioteca (Arcane.Math), um módulo seu"},
  { code: `// (./textos_util, com relay) e composição de objetos (um repositório que
// recebe um registrador), e confira o que cada peça fez.

adopt Arcane.Math as M
adopt ./textos_util as T

out $"10! = {M.factorial(10)}, fibonacci(10) = {M.fibonacci(10)}, 17 é primo: {M.is_prime(17)}"

out $"'arara' é palíndromo: {T.e_palindromo("arara")}"
out $"'Socorram me subi no onibus em Marrocos': {T.e_palindromo("Socorram me subi no onibus em Marrocos")}"
out T.encurtar("Olá, mundo DataForge!", 10)
out $"e-mail: {T.e_email("ana@teste.com")}, no intervalo: {T.no_intervalo(42, 1, 100)}"

// ── Composição: o repositório TEM um registrador ──
blueprint Registrador:
    action setup(prefixo):
        self.prefixo := prefixo
        self.linhas := []

    action registrar(mensagem):
        self.linhas.append($"[{self.prefixo}] {mensagem}")

blueprint Repositorio:
    action setup(registrador):
        self.dados := {}
        self.registro := registrador

    action guardar(chave, valor):
        self.dados[chave] := valor
        self.registro.registrar($"guardou {chave}")

    action buscar(chave):
        self.registro.registrar($"buscou {chave}")
        yield self.dados[chave] ?? void

log := spawn Registrador("BANCO")
repo := spawn Repositorio(log)
repo.guardar("usuario:1", {"nome": "Ana", "papel": "admin"})
repo.guardar("usuario:2", {"nome": "Bia", "papel": "usuario"})
ana := repo.buscar("usuario:1")
ninguem := repo.buscar("usuario:9")
cycle linha in log.linhas:
    out "  " + linha

assert M.factorial(10) is 3628800 and M.is_prime(17)
assert T.e_palindromo("arara") and not T.e_palindromo("olá")
assert T.encurtar("Olá, mundo DataForge!", 10) is "Olá, mundo..."
assert T.e_email("ana@teste.com") and not T.e_email("ana@teste")
assert ana["nome"] is "Ana" and ninguem is void
assert len(log.linhas) is 4 and log.linhas[0] is "[BANCO] guardou usuario:1"`, lang: 'df', title: `exercicios/62-programas-completos/448_programacao_modular.df` },
  {"p": "Use um módulo da biblioteca (Arcane.Math), um módulo seu (./textos_util, com relay) e composição de objetos (um repositório que recebe um registrador), e confira o que cada peça fez."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "laços", "módulos", "objetos (blueprints)"]},
  {"p": "Os módulos que ele adota: `./textos_util`, `Arcane.Math`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert M.factorial(10) is 3628800 and M.is_prime(17)
assert T.e_palindromo("arara") and not T.e_palindromo("olá")
assert T.encurtar("Olá, mundo DataForge!", 10) is "Olá, mundo..."
assert T.e_email("ana@teste.com") and not T.e_email("ana@teste")
assert ana["nome"] is "Ana" and ninguem is void
assert len(log.linhas) is 4 and log.linhas[0] is "[BANCO] guardou usuario:1"`, lang: 'df', title: `trecho de 448_programacao_modular.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 448_programacao_modular.df`, lang: 'bash' },
  {"h2": "449 · Análise de um log de servidor"},
  {"p": "**Enunciado.** um servidor escreveu um log de acesso. Extraia cada linha"},
  { code: `// com uma expressão regular, separe as linhas malformadas sem derrubar a
// análise, e responda: quantas requisições por código de status, qual a
// taxa de erro, quais os caminhos mais pedidos, e a média, a mediana e o
// percentil 90 do tempo de resposta.

log := """2026-03-01 10:23:45 GET /produtos 200 120ms
2026-03-01 10:23:46 GET /produtos/7 200 85ms
2026-03-01 10:23:48 POST /pedidos 201 310ms
2026-03-01 10:23:50 GET /produtos 200 95ms
linha truncada pelo rodízio do log
2026-03-01 10:24:02 GET /carrinho 500 1840ms
2026-03-01 10:24:05 GET /produtos 200 110ms
2026-03-01 10:24:09 GET /admin 403 12ms
2026-03-01 10:24:15 GET /produtos/9 404 18ms
2026-03-01 10:24:20 POST /pedidos 201 290ms
2026-03-01 10:24:31 GET /carrinho 200 140ms"""

steady PADRAO := "^(\\\\d{4}-\\\\d{2}-\\\\d{2}) (\\\\d{2}:\\\\d{2}:\\\\d{2}) (GET|POST|PUT|DELETE) (\\\\S+) (\\\\d{3}) (\\\\d+)ms$"

action ler(linha):
    partes := regex_findall(PADRAO, linha)
    guard len(partes) is 1 otherwise:
        trigger $"linha fora do formato: '{linha}'"
    p := partes[0]
    yield {"hora": p[1], "metodo": p[2], "caminho": p[3],
        "status": int(p[4]), "ms": int(p[5])}

requisicoes := []
rejeitadas := []
cycle linha in splitlines(log):
    monitor:
        requisicoes.append(ler(linha))
    handle Error as e:
        rejeitadas.append(e.mensagem)

out $"{len(requisicoes)} requisições lidas, {len(rejeitadas)} rejeitada(s)"
cycle r in rejeitadas:
    out "  " + r

// ── Por status ──
por_status := frequencies([r["status"] cycle r in requisicoes])
erros := [r cycle r in requisicoes given r["status"] bigger_eq 500]
taxa_de_erro := len(erros) / len(requisicoes)
out $"por status: {por_status}"
out $"taxa de erro (5xx): {taxa_de_erro:.1%}"

// ── Caminhos mais pedidos ──
contagem := frequencies([r["caminho"] cycle r in requisicoes])
ranking := sorted(items(contagem), lambda par: -par[1])
out "mais pedidos:"
cycle par in ranking[:3]:
    out $"  {par[0]:<14} {par[1]}"

// ── Tempo de resposta ──
tempos := [r["ms"] cycle r in requisicoes]
out $"média {mean(tempos):.0f} ms, mediana {median(tempos)} ms, P90 {percentile(tempos, 90):.0f} ms"
lentas := [r["caminho"] cycle r in requisicoes given r["ms"] bigger 1000]
out $"lentas (> 1 s): {lentas}"

assert len(requisicoes) is 10 and len(rejeitadas) is 1
assert por_status[200] is 5 and por_status[201] is 2
assert round(taxa_de_erro, 2) is 0.1
assert ranking[0][0] is "/produtos" and ranking[0][1] is 3
assert median(tempos) is 115.0
assert lentas is ["/carrinho"]`, lang: 'df', title: `exercicios/62-programas-completos/449_analise_de_log.df` },
  {"p": "Um servidor escreveu um log de acesso. Extraia cada linha com uma expressão regular, separe as linhas malformadas sem derrubar a análise, e responda: quantas requisições por código de status, qual a taxa de erro, quais os caminhos mais pedidos, e a média, a mediana e o percentil 90 do tempo de resposta."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "constantes", "decisões", "erros próprios", "funções anônimas", "guardas", "laços", "tratamento de erros"]},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert len(requisicoes) is 10 and len(rejeitadas) is 1
assert por_status[200] is 5 and por_status[201] is 2
assert round(taxa_de_erro, 2) is 0.1
assert ranking[0][0] is "/produtos" and ranking[0][1] is 3
assert median(tempos) is 115.0
assert lentas is ["/carrinho"]`, lang: 'df', title: `trecho de 449_analise_de_log.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 449_analise_de_log.df`, lang: 'bash' },
  {"h2": "450 · Cofre e arquivos"},
  { code: `// Cifrar um arquivo com senha (ChaCha20-Poly1305), compactar
// uma pasta e extrair um zip sem cair nas duas armadilhas
// classicas: Zip Slip e zip bomb.
//
// Ele cria arquivos, entao trabalha dentro de uma pasta nova
// no diretorio temporario do sistema — nunca na sua.

adopt Arcane.Crypto as Cofre
adopt Arcane.Archive as Zip
adopt Arcane.IO as IO
adopt Arcane.OS as OS

oficina := IO.join(OS.temp_dir(), $"dataforge-cofre-{OS.pid()}")
IO.mkdir(oficina)
OS.chdir(oficina)

out "═══ 1. Cifrar um arquivo ═══"

IO.write_file("contrato.txt", "clausula 7: o pagamento vence em 30 dias")

// As iteracoes baixas sao so para o exemplo rodar depressa.
// O padrao (600 mil) e o que se usa de verdade.
r := Cofre.cifrar_arquivo("contrato.txt", "contrato.dfv", "abre-te sesamo", 20000)
out $"  {r["original"]} bytes de texto viraram {r["cifrado"]} bytes de cofre"

// O cabecalho e legivel sem a senha: ele diz COMO decifrar.
info := Cofre.informacao_do_cofre("contrato.dfv")
out $"  algoritmo: {info["algoritmo"]}"
out $"  iteracoes: {info["iteracoes"]}"

// O arquivo se identifica pela marca, e o conteudo e binario:
// 'read_file' nem consegue le-lo como texto, que e o esperado.
assert Cofre.e_cifrado("contrato.dfv")

out ""
out "═══ 2. A senha errada e recusada ═══"

monitor:
    Cofre.decifrar_arquivo("contrato.dfv", "vazado.txt", "chute")
    assert no  // nao chega aqui
handle Error as e:
    out $"  {e.message}"

// A mensagem nao diz se foi a senha ou o conteudo — de proposito.
// Distinguir os dois deixaria testar senha mais depressa.

Cofre.decifrar_arquivo("contrato.dfv", "de-volta.txt", "abre-te sesamo")
assert IO.read_file("de-volta.txt") is "clausula 7: o pagamento vence em 30 dias"
out "  com a senha certa, o texto volta identico"

out ""
out "═══ 3. Compactar uma pasta ═══"

IO.mkdir("relatorios")
IO.write_file("relatorios/jan.csv", "mes,total\\n01,1500")
IO.write_file("relatorios/fev.csv", "mes,total\\n02,1800")

pacote := Zip.compactar("relatorios", "backup.zip")
out $"  {pacote["itens"]} arquivos em {pacote["bytes"]} bytes"

cycle item in Zip.listar("backup.zip"):
    out $"    {item["nome"]} — {item["bytes"]} bytes"

// Ler UM arquivo de dentro, sem extrair o resto.
assert contains(Zip.ler_de("backup.zip", "relatorios/fev.csv"), "1800")
assert Zip.conferir("backup.zip")["integro"]

Zip.extrair("backup.zip", "restaurado")
assert len(IO.list_dir("restaurado/relatorios")) is 2
out "  extraido e conferido"

out ""
out "═══ 4. A pasta inteira, cifrada num passo ═══"

feito := Cofre.cifrar_pasta("relatorios", "relatorios.dfv", "outra senha")
assert Cofre.e_cifrado(feito["arquivo"])
out $"  {feito["arquivo"]}: {feito["cifrado"]} bytes"

out ""
out "═══ 5. O que a extracao recusa ═══"

// Uma entrada chamada '../../.ssh/authorized_keys' escreveria FORA da
// pasta de destino. O ataque tem nome — Zip Slip — por ter funcionado
// em dezenas de bibliotecas.
out "  Zip Slip:  entrada com '..' escapa do destino → recusada"
out "  zip bomb:  1 KB que vira 10 GB enche o disco → recusada"
out "  link:      dentro de um tar, aponta para onde quiser → recusado"

out ""
out "✓ tudo conferido"
out $"  (os arquivos ficaram em {oficina})"`, lang: 'df', title: `exercicios/62-programas-completos/450_cofre_e_arquivos.df` },
  {"p": "Cifrar um arquivo com senha (ChaCha20-Poly1305), compactar uma pasta e extrair um zip sem cair nas duas armadilhas classicas: Zip Slip e zip bomb."},
  {"p": "Ele cria arquivos, entao trabalha dentro de uma pasta nova no diretorio temporario do sistema — nunca na sua."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["laços", "módulos", "tratamento de erros"]},
  {"p": "Os módulos que ele adota: `Arcane.Archive`, `Arcane.Crypto`, `Arcane.IO`, `Arcane.OS`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert Cofre.e_cifrado("contrato.dfv")
assert no  // nao chega aqui
assert IO.read_file("de-volta.txt") is "clausula 7: o pagamento vence em 30 dias"
assert contains(Zip.ler_de("backup.zip", "relatorios/fev.csv"), "1800")
assert Zip.conferir("backup.zip")["integro"]
assert len(IO.list_dir("restaurado/relatorios")) is 2
assert Cofre.e_cifrado(feito["arquivo"])`, lang: 'df', title: `trecho de 450_cofre_e_arquivos.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 450_cofre_e_arquivos.df`, lang: 'bash' },
  {"h2": "451 · Aprendizado de máquina, do dado ao modelo salvo"},
  { code: `// Treinar é a parte fácil. O que separa um modelo útil de um
// número bonito é dividir antes de olhar, medir no que não foi
// visto, e desconfiar da acurácia.

adopt Arcane.Cortex as ML
adopt Arcane.OS as OS
adopt Arcane.IO as IO

// ── os dados: quem compra é quem visita muito e tem renda ──
steady SEMENTE := 7
clientes := []
cycle i from 1 to 400:
    idade := 18 + (i * 7) % 50
    renda := 1000 + (i * 137) % 9000
    visitas := (i * 13) % 30
    pontos := (renda / 1000) + visitas - (idade / 20)
    comprou := "sim" given pontos bigger 12 otherwise "nao"
    clientes := [...clientes, {"idade":idade, "renda":renda,
            "visitas": visitas, "comprou": comprou}]

COLUNAS := ["idade", "renda", "visitas"]

out "═══ 1. dividir ANTES de olhar ═══"
treino, teste := ML.dividir(clientes, 0.25, SEMENTE, "comprou")
out $"  treino: {len(treino)}   teste: {len(teste)}"
out "  (estratificado: a proporção das classes é a mesma nos dois)"

out ""
out "═══ 2. treinar três, comparar ═══"
// 'given' tem escopo próprio: o nome precisa existir antes.
m := void
cycle especie in ["arvore", "vizinhos", "floresta"]:
    given especie is "arvore":
        m := ML.arvore(treino, "comprou", COLUNAS)
    orif especie is "vizinhos":
        m := ML.vizinhos(treino, "comprou", COLUNAS, 5)
    otherwise:
        m := ML.floresta(treino, "comprou", COLUNAS, 25)
    r := ML.avaliar(m, teste)
    out $"  {especie:<10} acurácia {r["acuracia"]}   F1 {r["f1"]}"

out ""
out "═══ 3. a floresta, em detalhe ═══"
modelo := ML.floresta(treino, "comprou", COLUNAS, 25)
r := ML.avaliar(modelo, teste)
out $"  acurácia {r["acuracia"]}  precisão {r["precisao"]}  revocação {r["revocacao"]}  F1 {r["f1"]}"
out ""
out ML.matriz(modelo, teste)

out ""
out "═══ 4. quais colunas decidem ═══"
pesos := ML.importancia(modelo)
cycle coluna in pesos:
    out $"  {coluna:<10} {pesos[coluna]}"

out ""
out "═══ 5. uma divisão mede um sorteio ═══"
vc := ML.validacao_cruzada(clientes, "comprou", COLUNAS, "floresta", 5)
out $"  média {vc["media"]}  desvio {vc["desvio"]}"
out $"  por dobra: {vc["por_dobra"]}"

out ""
out "═══ 6. prever um caso novo ═══"
novo := {"idade": 30, "renda": 8000, "visitas": 25}
out $"  {novo}"
out $"  → {ML.prever_um(modelo, novo)}   confiança {ML.probabilidade(modelo, novo)}"

out ""
out "═══ 7. guardar (JSON, não pickle) ═══"
arquivo := IO.join(OS.temp_dir(), $"modelo-{OS.pid()}.json")
info := ML.salvar(modelo, arquivo)
out $"  {info["bytes"]} bytes"
devolta := ML.carregar(arquivo)
assert ML.prever(devolta, teste) is ML.prever(modelo, teste)
out "  o modelo carregado prevê idêntico ✓"

out ""
out "═══ 8. texto: Naive Bayes ═══"
avaliacoes := [
    {"t": "adorei otimo excelente recomendo", "s": "bom"},
    {"t": "excelente produto muito bom", "s": "bom"},
    {"t": "otimo atendimento adorei tudo", "s": "bom"},
    {"t": "pessimo horrivel nao recomendo", "s": "ruim"},
    {"t": "horrivel demorou quebrou logo", "s": "ruim"},
    {"t": "pessimo produto quebrou tudo", "s": "ruim"},
]
b := ML.bayes_texto(avaliacoes, "s", "t")
cycle frase in ["produto excelente adorei muito", "quebrou logo, horrivel"]:
    out $"  {frase:<34} → {ML.prever_um(b, {"t": frase})}"

assert ML.prever_um(b, {"t": "excelente adorei"}) is "bom"
assert ML.prever_um(b, {"t": "horrivel quebrou"}) is "ruim"

out ""
out "✓ do dado ao modelo salvo"`, lang: 'df', title: `exercicios/62-programas-completos/451_aprendizado.df` },
  {"p": "Treinar é a parte fácil. O que separa um modelo útil de um número bonito é dividir antes de olhar, medir no que não foi visto, e desconfiar da acurácia."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["constantes", "decisões", "laços", "módulos"]},
  {"p": "Os módulos que ele adota: `Arcane.Cortex`, `Arcane.IO`, `Arcane.OS`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert ML.prever(devolta, teste) is ML.prever(modelo, teste)
assert ML.prever_um(b, {"t": "excelente adorei"}) is "bom"
assert ML.prever_um(b, {"t": "horrivel quebrou"}) is "ruim"`, lang: 'df', title: `trecho de 451_aprendizado.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 451_aprendizado.df`, lang: 'bash' },
  {"h2": "452 · Cenários de teste com o Crucible"},
  { code: `//  Os matchers respondem "o valor e o esperado?". Este arquivo
//  demonstra as quatro ferramentas que respondem uma pergunta
//  anterior: EM QUE MUNDO o codigo esta rodando?
//
//      corrida          duas threads na mesma variavel
//      relogio          o tempo que anda quando voce manda
//      servidor_falso   um HTTP que voce controla
//      contrato         o mesmo teste valendo para duas implementacoes
//      mutar            e o teste, testa mesmo?
//
//      dataforge run exercicios/62-programas-completos/452_cenarios_de_teste.df

adopt Arcane.Crucible as Crucible
adopt Arcane.Time as Tempo
adopt Arcane.Web as Web
adopt Arcane.Concurrent as Conc
adopt Arcane.IO as IO
adopt Arcane.OS as OS

steady expect := Crucible.expect

// As threads e as voltas da corrida. Nomeados porque o lint tem
// razao: um 4 solto em cinco lugares e cinco decisoes que se
// perdem de vista.
steady THREADS := 4
steady VOLTAS := 4000
steady LIMITE_DE_MUTANTES := 4

// ── 1. Concorrencia ─────────────────────────────────────────
//
// A linguagem NAO sincroniza sozinha, e isso esta documentado: duas
// threads escrevendo no mesmo nome perdem atualizacoes, em silencio.
// O 'check' avisa sobre o padrao — mas avisar nao e provar.

blueprint Contador:
    total := 0

    action somar():
        // Ler-modificar-escrever: e exatamente o padrao que perde.
        atual := self.total
        self.total := atual + 1

blueprint ContadorProtegido:
    total := 0

    action setup():
        self.trava := Conc.mutex()

    action somar():
        self.trava.acquire()
        self.total := self.total + 1
        self.trava.release()

action provar_a_corrida():
    solto := spawn Contador()
    r := Crucible.corrida(lambda => solto.somar(),
        threads := THREADS, voltas := VOLTAS,
        leitor := lambda => solto.total)
    out $"  sem mutex:  {r.obtido} de {r.esperado} — perdeu {r.perdidas()}"

    protegido := spawn ContadorProtegido()
    p := Crucible.corrida(lambda => protegido.somar(),
        threads := THREADS, voltas := VOLTAS,
        leitor := lambda => protegido.total)
    out $"  com mutex:  {p.obtido} de {p.esperado} — perdeu {p.perdidas()}"
    expect(p.perdeu()).to_be_false()

// ── 2. O relogio que anda ───────────────────────────────────
//
// 'freeze_time' congela; este ANDA. A diferenca importa para testar o
// que depende de INTERVALO: congelado, um cache nunca vence; com o
// relogio de verdade, o teste precisa dormir.

blueprint CacheComValidade:
    action setup():
        self.itens := {}
        self.validade := 1800.0

    action guardar(chave, valor):
        self.itens[chave] := {"valor": valor, "em": Tempo.timestamp()}

    action obter(chave):
        // A forma invertida e de proposito: com 'given item is void:
        // yield void' no topo, o analisador continua achando que
        // 'item' pode ser void nas linhas de baixo, e acusa o indice.
        // Ele esta certo em nao concluir — quem sabe e quem escreveu.
        item := self.itens[chave] ?? void
        given item is not void:
            idade := Tempo.timestamp() - item["em"]
            given idade smaller_eq self.validade:
                yield item["valor"]
        yield void

action conferir_validade(r):
    cache := spawn CacheComValidade()
    cache.guardar("cotacao", 5.42)

    r.avancar(minutos := 29)
    expect(cache.obter("cotacao")).to_be(5.42)

    r.avancar(minutos := 2)
    expect(cache.obter("cotacao")).to_be_void()
    out "  o cache venceu aos 31 minutos, sem o teste dormir"

// ── 3. Um HTTP que voce controla ────────────────────────────
//
// Um duble prova que o codigo chamou um metodo. Isto sobe um socket
// de verdade e prova que ele fala HTTP direito — e o que ele faz com
// um 503. E a segunda pergunta que quebra em producao.

action cliente_com_recuo(url, tentativas):
    """Insiste enquanto o servidor devolver 5xx. E o padrao que o
    'vezes' do servidor falso existe para testar."""
    cycle i from 1 to tentativas:
        monitor:
            resposta := Web.get(url)
            given resposta["status"] smaller 500:
                yield resposta["body"]
        handle Error:
            skip
    yield void

action provar_o_recuo():
    s := Crucible.servidor_falso()
    s.falhar("/precos", 503, vezes := 2)
    s.responder("/precos", {"dolar": 5.42})

    corpo := cliente_com_recuo(s.url("/precos"), 5)

    expect(corpo).to_contain_text("5.42")
    expect(s.quantos("/precos")).to_be(3)
    quantas := s.quantos("/precos")
    out $"  o cliente insistiu {quantas} vezes e conseguiu"
    s.parar()

// ── 4. Contrato: um trait, duas implementacoes ──────────────
//
// Duas implementacoes do mesmo trait costumam ter DOIS conjuntos de
// teste, e a segunda quebra no uso — porque o que ela nao cumpre e
// justamente o que so o teste da primeira cobria.

trait Armazem:
    action guardar(chave, valor)
    action ler(chave)
    action apagar(chave)

blueprint EmMemoria with Armazem:
    action setup():
        self.dados := {}

    action guardar(chave, valor):
        self.dados[chave] := valor

    action ler(chave):
        yield self.dados[chave] ?? void

    action apagar(chave):
        remove(self.dados, chave)

blueprint EmMemoriaFurada with Armazem:
    action setup():
        self.dados := {}

    action guardar(chave, valor):
        self.dados[chave] := valor

    action ler(chave):
        yield self.dados[chave] ?? void

    action apagar(_chave):
        // Nao apaga nada. O teste dela, escrito depois, nunca conferiu.
        yield void

action prova_guarda_e_le(a):
    a.guardar("x", 1)
    expect(a.ler("x")).to_be(1)

action prova_apaga(a):
    a.guardar("x", 1)
    a.apagar("x")
    expect(a.ler("x")).to_be_void()

action provar_o_contrato():
    provas := Crucible.contrato("Armazem", [
            {"nome": "guarda e le", "prova": prova_guarda_e_le},
            {"nome": "apaga", "prova": prova_apaga}
        ])
    provas.para("em memoria", lambda => spawn EmMemoria())
    provas.para("furada", lambda => spawn EmMemoriaFurada())

    resumo := provas.resumo()
    expect(resumo["casos"]).to_be(len(provas.provas) * 2)
    expect(len(provas.falhas())).to_be(1)
    falha := provas.falhas()[0]
    quem := falha["implementacao"]
    qual := falha["caso"]
    out $"  o contrato pegou: {quem} nao cumpre o caso {qual}"

// ── 5. Mutacao: o teste testa mesmo? ────────────────────────
//
// Cobertura responde "esta linha rodou?". Ela nao responde "se esta
// linha estivesse errada, alguem reclamaria?" — e as duas divergem
// justamente onde importa.

action provar_a_mutacao():
    pasta := $"{OS.temp_dir()}/df-mutacao-{randint(100000, 999999)}"
    IO.mkdir(pasta)
    alvo := $"{pasta}/regra.df"
    corpo := "action maior_de_idade(idade):" + char(10)
    corpo := corpo + "    yield idade bigger_eq 18" + char(10)
    IO.write(alvo, corpo)

    // Uma "suite" que nunca acusa nada: ela nao testa o limite.
    fraca := Crucible.mutar(alvo, lambda => no, limite := LIMITE_DE_MUTANTES)

    // Uma que confere o codigo de verdade.
    boa := Crucible.mutar(alvo, lambda => "bigger_eq 18" not in IO.read(alvo),
        limite := LIMITE_DE_MUTANTES)

    sobreviventes := len(fraca["sobreviventes"])
    out $"  suite fraca: {fraca['pegos']}/{fraca['mutantes']} — {sobreviventes} sobreviveram"
    expect(fraca["placar"]).to_be(0.0)
    expect(boa["placar"]).to_be(1.0)

    // O arquivo volta ao original: um codigo-fonte silenciosamente
    // alterado e o pior desfecho de uma ferramenta de teste.
    expect(IO.read(alvo)).to_contain_text("bigger_eq 18")
    IO.remove_tree(pasta)

// ── Rodar ───────────────────────────────────────────────────

out "Crucible — as ferramentas de cenario"
out ""
out "1. concorrencia"
provar_a_corrida()
out ""
out "2. o relogio"
Crucible.com_relogio(conferir_validade, "2026-09-20 10:00:00")
out ""
out "3. o servidor falso"
provar_o_recuo()
out ""
out "4. contrato"
provar_o_contrato()
out ""
out "5. mutacao"
provar_a_mutacao()
out ""
out "cenarios ok"`, lang: 'df', title: `exercicios/62-programas-completos/452_cenarios_de_teste.df` },
  {"p": "Os matchers respondem \"o valor e o esperado?\". Este arquivo demonstra as quatro ferramentas que respondem uma pergunta anterior: EM QUE MUNDO o codigo esta rodando?"},
  {"p": "corrida          duas threads na mesma variavel relogio          o tempo que anda quando voce manda servidor_falso   um HTTP que voce controla contrato         o mesmo teste valendo para duas implementacoes mutar            e o teste, testa mesmo?"},
  {"p": "dataforge run exercicios/62-programas-completos/452_cenarios_de_teste.df"},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "constantes", "decisões", "funções anônimas", "laços", "módulos", "objetos (blueprints)", "traits", "tratamento de erros"]},
  {"p": "Os módulos que ele adota: `Arcane.Concurrent`, `Arcane.Crucible`, `Arcane.IO`, `Arcane.OS`, `Arcane.Time`, `Arcane.Web`."},
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 452_cenarios_de_teste.df`, lang: 'bash' },
  {"h2": "453 · Arcane.Dominio — DDD com as distincoes COBRADAS"},
  { code: `//  Um blueprint chamado 'Pedido' com um comentario "// agregado"
//  nao impede ninguem de mexer nos itens por fora. O valor das
//  distincoes de DDD esta em serem cobradas, e nao nomeadas.
//
//      dataforge run exercicios/62-programas-completos/453_dominio_ddd.df

adopt Arcane.Dominio as D

out "Arcane.Dominio — o modelo que se sustenta"
out ""

// ── 1. Objeto de valor ──────────────────────────────────────
//
// Igualdade por CONTEUDO, imutavel, e com a regra cobrada na
// criacao — o unico ponto em que ela pode impedir o valor errado
// de existir.

steady Dinheiro := D.valor("Dinheiro", ["quantia", "moeda"],
    regra := lambda v => v["quantia"] bigger_eq 0,
    motivo := "dinheiro nao e negativo")

dez := Dinheiro(10, "BRL")
outro := Dinheiro(10, "BRL")

out "1. objeto de valor"
out $"   {dez} e {outro} sao o mesmo valor: {dez is outro}"

// Trocar um campo e criar OUTRO valor. O original nao muda.
vinte := dez.com(quantia := 20)
assert dez.quantia is 10
assert vinte.quantia is 20

// E a regra vale em toda fronteira, inclusive no 'com'.
recusou := no
monitor:
    Dinheiro(-5, "BRL")
handle Error as e:
    recusou := yes
    out $"   recusado na criacao: {e.message}"
assert recusou

out ""

// ── 2. Entidade ─────────────────────────────────────────────
//
// O que separa uma entidade de um valor nao e a mutabilidade —
// e a CONTINUIDADE. A mesma pessoa com outro nome continua sendo ela.

ana := D.entidade("Pessoa", "1", nome := "Ana")
ana_maria := D.entidade("Pessoa", "1", nome := "Ana Maria")
homonima := D.entidade("Pessoa", "2", nome := "Ana")

out "2. entidade"
out $"   mesma id, outro nome  -> igual:  {ana is ana_maria}"
out $"   mesmo nome, outra id  -> igual:  {ana is homonima}"
assert ana is ana_maria
assert ana isnt homonima

out ""

// ── 3. Agregado: a unica porta de escrita ───────────────────

pedido := D.agregado("Pedido", "PED-7", total := 0, itens := 0)

pedido.invariante("o total nunca e negativo",
    lambda p => p.ler("total", 0) bigger_eq 0)
pedido.invariante("um pedido tem no maximo 3 itens",
    lambda p => p.ler("itens", 0) smaller_eq 3)

mark @pedido.comando("acrescentar")
action acrescentar(p, nome, preco):
    p.mudar(total := p.ler("total", 0) + preco,
        itens := p.ler("itens", 0) + 1)
    p.aconteceu("ItemAcrescentado", {"item": nome, "preco": preco})

mark @pedido.comando("descontar")
action descontar(p, quanto):
    p.mudar(total := p.ler("total", 0) - quanto)

out "3. agregado"

// Escrever por fora e recusado: se qualquer um escreve, a
// invariante nao vale nada — nao ha onde cobra-la.
por_fora := no
monitor:
    pedido.mudar(total := 999999)
handle Error as e:
    por_fora := yes
    out $"   escrita por fora: {e.message}"
assert por_fora
assert pedido.ler("total") is 0

pedido.acrescentar("cafe", 32)
pedido.acrescentar("filtro", 18)
out $"   dois itens -> total {pedido.ler('total')}, versao {pedido.versao()}"
assert pedido.ler("total") is 50
assert pedido.versao() is 2

// O comando que viola a invariante e DESFEITO por inteiro: sem
// isso, a proxima leitura ve um estado que nunca deveria existir.
monitor:
    pedido.descontar(999)
handle Error as e:
    out $"   recusado: {e.message}"

assert pedido.ler("total") is 50
assert pedido.versao() is 2
out "   o estado voltou ao que era, e a versao nao avancou"

out ""

// ── 4. Regra de negocio, como objeto ────────────────────────
//
// Um 'given' dentro do servico nao pode ser combinado, nem
// reaproveitado na consulta, nem explicado ao usuario.

steady grande := D.regra("o pedido passa de R$ 100",
    lambda p => p.ler("total", 0) bigger 100)
steady cheio := D.regra("o pedido tem ao menos 3 itens",
    lambda p => p.ler("itens", 0) bigger_eq 3)
steady vale_frete := grande.e(cheio)

out "4. regra"
out $"   {vale_frete.descricao}"
// A parte QUE FALHOU, e nao a frase inteira: a frase nao diz o que
// a pessoa precisa resolver.
out $"   por que nao: {vale_frete.por_que_nao(pedido)}"
assert vale_frete.por_que_nao(pedido) is "o pedido passa de R$ 100"
assert not vale_frete.vale(pedido)

out ""

// ── 5. Repositorio ──────────────────────────────────────────
//
// Ele guarda AGREGADOS INTEIROS. Um repositorio que devolve meio
// agregado devolve um objeto cujas invariantes ninguem garante.

pedidos := D.repositorio("Pedido")

action pedido_de(id, total, itens):
    a := D.agregado("Pedido", id, total := total, itens := itens)
    yield a

pedidos.guardar(pedido_de("PED-1", 40, 1))
pedidos.guardar(pedido_de("PED-2", 250, 4))
pedidos.guardar(pedido_de("PED-3", 900, 5))

out "5. repositorio"
out $"   guardados: {pedidos.quantos()}"

// A MESMA regra da decisao serve de consulta.
com_frete := pedidos.que(vale_frete)
out $"   com frete gratis: {len(com_frete)}"
assert len(com_frete) is 2

// 'por_id' devolve void; 'exigir' levanta. As duas perguntas existem.
assert pedidos.por_id("PED-404") is void
sumiu := no
monitor:
    pedidos.exigir("PED-404")
handle Error:
    sumiu := yes
assert sumiu

out ""

// ── 6. Unidade de trabalho: o evento espera a confirmacao ───
//
// Publicar na hora faz o mundo reagir a um fato que a transacao
// ainda pode desfazer: o e-mail sai, e o pedido nao existe.

publicados := []

action anotar(fato):
    publicados.append(fato.nome)

out "6. unidade de trabalho"
out $"   eventos pendentes no agregado: {len(pedido.eventos())}"
assert len(pedido.eventos()) is 2

u := D.unidade(publicar := anotar)
u.registrar(pedido, pedidos)
out $"   depois de registrar, publicados: {len(publicados)}"
assert len(publicados) is 0

saindo := u.confirmar()
out $"   depois de confirmar:  {publicados}"
assert len(saindo) is 2
assert publicados is ["ItemAcrescentado", "ItemAcrescentado"]
assert pedidos.quantos() is 4

// E a que e desfeita nao deixa fato nenhum para tras.
outro_pedido := D.agregado("Pedido", "PED-9", total := 0)
outro_pedido.comando("marcar", lambda p => p.aconteceu("PedidoCriado"))
outro_pedido.marcar()

descartada := D.unidade(publicar := anotar)
descartada.registrar(outro_pedido)
descartada.desfazer()
assert len(publicados) is 2
assert len(outro_pedido.eventos()) is 0
out "   a unidade desfeita nao publicou nada"

out ""

// ── 7. Contexto delimitado, e a fronteira ───────────────────
//
// O "Cliente" de Vendas tem limite de credito; o de Suporte tem
// plano e chamados. Passar o objeto inteiro de um lado ao outro e
// o que faz dois modelos virarem um so — e o unico nao serve a ninguem.

vendas := D.contexto("Vendas")
suporte := D.contexto("Suporte")

atendidos := []

mark @suporte.ao_acontecer("PedidoPago")
action abrir_acompanhamento(fato):
    atendidos.append(fato.dados["pedido"])

out "7. contexto delimitado"

sem_traducao := no
monitor:
    suporte.receber("Vendas", "Cliente", {"nome": "Ana", "credito": 5000})
handle Error as e:
    sem_traducao := yes
    out $"   sem traducao: {e.message}"
assert sem_traducao

suporte.traduzir_de("Vendas", "Cliente",
    lambda c => {"nome": c["nome"], "plano": "basico", "chamados": 0})

aqui := suporte.receber("Vendas", "Cliente", {"nome": "Ana", "credito": 5000})
out $"   traduzido: {aqui}"
assert aqui["plano"] is "basico"
assert "credito" not in aqui

suporte.publicar(D.evento("PedidoPago", {"pedido": "PED-7"}))
assert atendidos is ["PED-7"]
out $"   o suporte reagiu ao fato: {atendidos}"

// O ouvinte que estoura nao impede os outros: eles reagem a um fato
// que JA aconteceu, e derrubar os demais deixaria o mundo
// parcialmente atualizado sem ninguem saber.
mark @vendas.ao_acontecer("PedidoPago")
action explodir(_fato):
    trigger "este ouvinte esta quebrado"

vistos := []

mark @vendas.ao_acontecer("PedidoPago")
action tambem_anotar(fato):
    vistos.append(fato.dados["pedido"])

falhas := vendas.publicar(D.evento("PedidoPago", {"pedido": "PED-7"}))
out $"   um ouvinte falhou ({len(falhas)}), o outro rodou: {vistos}"
assert len(falhas) is 1
assert vistos is ["PED-7"]

out ""
out "dominio ok"`, lang: 'df', title: `exercicios/62-programas-completos/453_dominio_ddd.df` },
  {"p": "Um blueprint chamado 'Pedido' com um comentario \"// agregado\" nao impede ninguem de mexer nos itens por fora. O valor das distincoes de DDD esta em serem cobradas, e nao nomeadas."},
  {"p": "dataforge run exercicios/62-programas-completos/453_dominio_ddd.df"},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "constantes", "erros próprios", "funções anônimas", "módulos", "tratamento de erros"]},
  {"p": "Os módulos que ele adota: `Arcane.Dominio`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert dez.quantia is 10
assert vinte.quantia is 20
assert recusou
assert ana is ana_maria
assert ana isnt homonima
assert por_fora
assert pedido.ler("total") is 0
assert pedido.ler("total") is 50
assert pedido.versao() is 2
assert pedido.ler("total") is 50
assert pedido.versao() is 2
assert vale_frete.por_que_nao(pedido) is "o pedido passa de R$ 100"`, lang: 'df', title: `trecho de 453_dominio_ddd.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 453_dominio_ddd.df`, lang: 'bash' },
  {"h2": "454 · Arcane.Estrutura — layout binario com nome, e o ponteiro"},
  { code: `//  Ler um cabecalho de arquivo em DataForge ja era possivel com
//  'Arcane.Bytes': ele empacota por FORMATO. O que faltava era o
//  NOME — 'dados[3]' tres meses depois nao diz nada — e o
//  alinhamento, que e o que faz o mesmo registro ter 12 bytes de
//  um lado e 16 do outro.
//
//      dataforge run exercicios/62-programas-completos/454_estrutura_binaria.df

adopt Arcane.Estrutura as Est
adopt Arcane.Bytes as By

out "Arcane.Estrutura — o layout que tem nome"
out ""

// ── 1. Um molde, e o que ele sabe dizer ─────────────────────
//
// A ordem dos bytes e OBRIGATORIA: sem ela, o mesmo arquivo lido em
// duas maquinas da dois valores, e nenhuma das duas falha.

steady Cabecalho := Est.definir("Cabecalho", [
        ["magia", "u32"],
        ["versao", "u16"],
        ["registros", "u16"]
    ], ordem := "rede")

out "1. o molde"
out $"   {Cabecalho.nome}: {Cabecalho.tamanho} bytes"
cycle campo in Cabecalho.mapa():
    nome := campo["campo"]
    tipo := campo["tipo"]
    onde := campo["deslocamento"]
    out $"     +{onde}  {nome} ({tipo})"

assert Cabecalho.tamanho is 8
assert Cabecalho.deslocamento("registros") is 6

out ""

// ── 2. O alinhamento e declarado, e conferido ───────────────
//
// Um u32 comeca num multiplo de 4. Ignorar isso e o que faz o mesmo
// .struct sair com tamanhos diferentes de cada lado.

steady Alinhado := Est.definir("Pacote", [["a", "u8"], ["b", "u32"]])
steady Junto := Est.definir("Pacote", [["a", "u8"], ["b", "u32"]],
    empacotado := yes)

out "2. alinhamento"
out $"   alinhado:    b em +{Alinhado.deslocamento('b')}, {Alinhado.tamanho} bytes ({Alinhado.enchimento()} de enchimento)"
out $"   empacotado:  b em +{Junto.deslocamento('b')}, {Junto.tamanho} bytes ({Junto.enchimento()} de enchimento)"

assert Alinhado.deslocamento("b") is 4
assert Junto.deslocamento("b") is 1
assert Alinhado.tamanho is 8
assert Junto.tamanho is 5

out ""

// ── 3. Escrever e ler um arquivo de registros ───────────────

steady Registro := Est.definir("Registro", [
        ["id", "u32"],
        ["preco", "f32"],
        ["quantidade", "u16"],
        ["ativo", "bool"]
    ], ordem := "rede")

steady QUANTOS := 3

// O bloco inteiro: cabecalho + os registros.
arquivo := Est.bloco(Cabecalho.tamanho + Registro.tamanho * QUANTOS)

Cabecalho.escrever(arquivo, {
        "magia": 1146241364,
        "versao": 2,
        "registros": QUANTOS
    })

steady CATALOGO := [
    {"id": 101, "preco": 32.5, "quantidade": 4, "ativo": yes},
    {"id": 102, "preco": 9.0, "quantidade": 12, "ativo": yes},
    {"id": 103, "preco": 240.0, "quantidade": 0, "ativo": no}
]

cycle i from 0 to QUANTOS - 1:
    Registro.escrever(arquivo, CATALOGO[i],
        Cabecalho.tamanho + i * Registro.tamanho)

out "3. o arquivo montado"
out $"   {len(arquivo)} bytes: {By.hex(arquivo.bytes()[0:8])}…"

// Reler do zero, como quem recebeu o arquivo.
lido := Cabecalho.ler(arquivo)
out $"   cabecalho: versao {lido['versao']}, {lido['registros']} registro(s)"
assert lido["registros"] is QUANTOS

out ""

// ── 4. A janela nao copia ───────────────────────────────────
//
// Copiar um registro de 4 KB para ler um campo de 2 bytes e o que faz
// um parser de arquivo grande levar minutos.

linhas := Est.janelas(arquivo, Registro, deslocamento := Cabecalho.tamanho)

out "4. janelas"
cycle linha in linhas:
    id := linha.ler("id")
    preco := linha.ler("preco")
    qtd := linha.ler("quantidade")
    out $"   #{id}  R$ {preco}  x{qtd}"

assert len(linhas) is QUANTOS

// Escrever na janela muda O BLOCO — e e isso que se quer.
linhas[2].escrever("quantidade", 7)
linhas[2].escrever("ativo", yes)

// A prova: reler do bloco, por outro caminho.
conferindo := Registro.ler(arquivo,
    Cabecalho.tamanho + 2 * Registro.tamanho)
assert conferindo["quantidade"] is 7
assert conferindo["ativo"] is yes
out "   a escrita na janela chegou ao bloco"

out ""

// ── 5. O ponteiro anda por ELEMENTO ─────────────────────────
//
// 'p + 1' num u32* anda QUATRO bytes. Andar um byte e um indice, e
// nao um ponteiro — e e a conta que quem escreve C faz o tempo todo.

numeros := Est.bloco(16)
p := Est.ponteiro(numeros, "u32")

cycle i from 0 to 3:
    p.mais(i).escrever((i + 1) * 100)

out "5. ponteiro"
out $"   por elemento: {p.cluster(4)}"
out $"   p.mais(2) esta no byte {p.mais(2).endereco()}"
assert p.cluster(4) is [100, 200, 300, 400]
assert p.mais(2).endereco() is 8
assert p.mais(3).distancia(p) is 3

// Reinterpretar o mesmo endereco — o cast.
bytes_de := p.como("u8")
out $"   os mesmos bytes como u8: {bytes_de.cluster(4)}"
assert bytes_de.cluster(4) is [0, 0, 0, 100]

out ""

// ── 6. O que o modulo RECUSA ────────────────────────────────
//
// Cada recusa existe porque a alternativa e um numero plausivel, e um
// defeito que aparece tres camadas adiante.

out "6. as recusas"

action recusou(acao):
    monitor:
        acao()
    handle LayoutError as e:
        out $"   {e.message}"
        yield yes
    yield no

// Ler alem do fim.
assert recusou(lambda => Cabecalho.ler(Est.bloco(4)))

// Um valor que nao cabe no tipo.
assert recusou(lambda => Est.definir("P", [["n", "u8"]]).empacotar({"n": 300}))

// Um campo que nao existe — com sugestao.
assert recusou(lambda => Est.janela(arquivo, Cabecalho).ler("verso"))

// Um bloco liberado: o endereco continua na mao de alguem.
morto := Est.bloco(8)
ponteiro_orfao := Est.ponteiro(morto, "u32")
morto.liberar()
assert ponteiro_orfao.e_nulo()
assert recusou(lambda => ponteiro_orfao.ler())

// O ponteiro nulo — que nao e o 'void' da linguagem.
assert recusou(lambda => Est.nulo().ler())

out ""

// ── 7. Uniao: os mesmos bytes, dois nomes ───────────────────

steady Valor := Est.uniao("Valor", [
        ["inteiro", "u32"],
        ["flutuante", "f32"]
    ], ordem := "rede")

caixa := Est.bloco(4)
Valor.escrever(caixa, {"flutuante": 1.0})

out "7. uniao"
como_int := Valor.ler(caixa)["inteiro"]
out $"   1.0 em f32, lido como u32: {como_int} (0x{By.hex(caixa.bytes())})"
assert como_int is 1065353216  // o IEEE 754 de 1.0

out ""
out "estrutura ok"`, lang: 'df', title: `exercicios/62-programas-completos/454_estrutura_binaria.df` },
  {"p": "Ler um cabecalho de arquivo em DataForge ja era possivel com 'Arcane.Bytes': ele empacota por FORMATO. O que faltava era o NOME — 'dados[3]' tres meses depois nao diz nada — e o alinhamento, que e o que faz o mesmo registro ter 12 bytes de um lado e 16 do outro."},
  {"p": "dataforge run exercicios/62-programas-completos/454_estrutura_binaria.df"},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "constantes", "funções anônimas", "laços", "módulos", "tratamento de erros"]},
  {"p": "Os módulos que ele adota: `Arcane.Bytes`, `Arcane.Estrutura`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert Cabecalho.tamanho is 8
assert Cabecalho.deslocamento("registros") is 6
assert Alinhado.deslocamento("b") is 4
assert Junto.deslocamento("b") is 1
assert Alinhado.tamanho is 8
assert Junto.tamanho is 5
assert lido["registros"] is QUANTOS
assert len(linhas) is QUANTOS
assert conferindo["quantidade"] is 7
assert conferindo["ativo"] is yes
assert p.cluster(4) is [100, 200, 300, 400]
assert p.mais(2).endereco() is 8`, lang: 'df', title: `trecho de 454_estrutura_binaria.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 454_estrutura_binaria.df`, lang: 'bash' },
  {"h2": "455 · Arcane.Reativo — valores que avisam quando mudam"},
  { code: `//  Um carrinho de compras: mexer no cupom recalcula o total, e o
//  total sozinho reescreve a linha do frete. Nenhuma dessas
//  ligacoes esta escrita em lugar nenhum — elas sao DESCOBERTAS
//  na execucao, olhando quem cada formula leu.
//
//      dataforge run exercicios/62-programas-completos/455_reativo_carrinho.df

adopt Arcane.Reativo as R

out "Arcane.Reativo — o carrinho que se recalcula"
out ""

// ── 1. Sinal: um valor com estado ───────────────────────────

steady itens := R.sinal([], nome := "itens")
steady cupom := R.sinal(0.0, nome := "cupom")

// Contar as vezes que cada formula roda e o unico jeito de PROVAR
// a preguica: um derivado que recalculasse na escrita faria uma
// cadeia de dez rodar dez vezes por mudanca, e a maioria nunca e lida.
contas := {"subtotal": 0, "frete": 0, "total": 0}

action calcular_subtotal():
    contas["subtotal"] := contas["subtotal"] + 1
    yield sum([i["preco"] * i["qtd"] cycle i in itens.ler()])

steady subtotal := R.derivado(calcular_subtotal)

out "1. sinal e derivado"
out $"   carrinho vazio -> subtotal {subtotal.ler()}"
assert subtotal.ler() is 0
assert contas["subtotal"] is 1

// Ler de novo NAO recalcula: o valor esta memorizado.
subtotal.ler()
subtotal.ler()
assert contas["subtotal"] is 1
out "   tres leituras, uma conta so"

itens.escrever([
        {"nome": "cafe", "preco": 32.0, "qtd": 2},
        {"nome": "filtro", "preco": 9.0, "qtd": 1}
    ])
out $"   dois produtos   -> subtotal {subtotal.ler()}"
assert subtotal.ler() is 73.0
assert contas["subtotal"] is 2

// Escrever o MESMO valor nao notifica: senao a cadeia recalcula por
// nada, e um efeito de rede dispara duas vezes pelo mesmo estado.
itens.escrever(itens.ler())
subtotal.ler()
assert contas["subtotal"] is 2
out "   escrever o mesmo valor nao recalculou nada"

out ""

// ── 2. A dependencia e DESCOBERTA, nao declarada ────────────
//
// 'frete' so le 'cupom' quando o subtotal nao passa de 100. Uma
// lista de dependencias escrita a mao envelheceria na primeira
// condicao nova — e o sintoma seria um valor que para de atualizar.

action calcular_frete():
    contas["frete"] := contas["frete"] + 1
    given subtotal.ler() bigger 100.0:
        yield 0.0
    yield 20.0 - cupom.ler()

steady frete := R.derivado(calcular_frete)

action calcular_total():
    contas["total"] := contas["total"] + 1
    yield subtotal.ler() + frete.ler()

steady total := R.derivado(calcular_total)

out "2. dependencia descoberta na execucao"
out $"   subtotal {subtotal.ler()} -> frete {frete.ler()}, total {total.ler()}"
assert frete.ler() is 20.0
assert total.ler() is 93.0

// Aqui o frete LEU o cupom, entao mexer no cupom o invalida.
antes := contas["frete"]
cupom.escrever(5.0)
assert frete.ler() is 15.0
assert contas["frete"] is antes + 1
out $"   cupom de 5 -> frete {frete.ler()} (o frete tinha lido o cupom)"

// Passando de 100, a formula toma o outro ramo e NAO le mais o
// cupom. A partir daqui, mexer no cupom nao mexe em nada.
itens.escrever([{"nome":"moedor", "preco":240.0, "qtd":1}])
assert frete.ler() is 0.0

antes := contas["frete"]
cupom.escrever(7.0)
frete.ler()
assert contas["frete"] is antes
out "   acima de 100 o frete deixa de ler o cupom — e para de reagir a ele"

out ""

// ── 3. Efeito: o que acontece quando muda ───────────────────
//
// Ele roda UMA VEZ na criacao: sem isso, a tela nasce sem o estado
// inicial desenhado, e quem escreve tem de chama-lo a mao — o que
// se esquece exatamente uma vez.

linhas := []

action mostrar_total():
    linhas.append($"total R$ {total.ler()}")

steady vigia_do_total := R.efeito(mostrar_total)

out "3. efeito"
out $"   na criacao:      {linhas[-1]}"
assert len(linhas) is 1

itens.escrever([{"nome":"moedor", "preco":240.0, "qtd":2}])
out $"   depois de mudar: {linhas[-1]}"
assert len(linhas) is 2

vigia_do_total.parar()
itens.escrever([{"nome":"prensa", "preco":80.0, "qtd":1}])
assert len(linhas) is 2
out "   depois de parar, o efeito nao roda mais"

out ""

// ── 4. Lote: uma notificacao para varias escritas ───────────

do_lote := []

action anotar_subtotal():
    do_lote.append(subtotal.ler())

action tres_escritas():
    itens.escrever([{"nome":"a", "preco":1.0, "qtd":1}])
    cupom.escrever(0.0)
    itens.escrever([{"nome":"b", "preco":2.0, "qtd":1}])

steady vigia_do_lote := R.efeito(anotar_subtotal)
assert len(do_lote) is 1

R.lote(tres_escritas)

out "4. lote"
out $"   tres escritas, {len(do_lote) - 1} notificacao(oes)"
assert len(do_lote) is 2
vigia_do_lote.parar()

out ""

// ── 5. Observavel: um fluxo no tempo ────────────────────────
//
// Sinal e valor, observavel e fluxo. Um clique e fluxo — perguntar
// "qual o valor do clique agora?" nao tem resposta. Um saldo e
// valor. Chamar os dois de "stream" apaga a diferenca.

cliques := R.observavel("cliques")
recebidos := []

compras := cliques.sift(lambda v => v["botao"] is "comprar")
produtos := compras.morph(lambda v => v["produto"])
inscricao := produtos.distintos().inscrever(lambda p => recebidos.append(p))

cliques.emitir({"botao": "ver", "produto": "cafe"})
cliques.emitir({"botao": "comprar", "produto": "cafe"})
cliques.emitir({"botao": "comprar", "produto": "cafe"})
cliques.emitir({"botao": "comprar", "produto": "moedor"})

out "5. observavel"
out $"   quatro cliques -> {recebidos}"
assert recebidos is ["cafe", "moedor"]

inscricao.cancelar()
cliques.emitir({"botao": "comprar", "produto": "prensa"})
assert len(recebidos) is 2
out "   cancelada a inscricao, o fluxo para de chegar"

// Uma fonte FRIA so comeca quando alguem escuta. O operador liga
// preguicoso por isso: ligando na construcao, os valores sairiam
// antes de o assinante final existir — e o resultado seria uma
// lista vazia, sem erro nenhum.
dobrados := []
pares := R.de_cluster([1, 2, 3, 4]).sift(lambda n => n % 2 is 0)
pares.morph(lambda n => n * 10).inscrever(lambda n => dobrados.append(n))
out $"   fonte fria: {dobrados}"
assert dobrados is [20, 40]

// E um fluxo vira valor quando a pergunta muda.
ultimo := cliques.para_sinal({"produto": "nenhum"})
cliques.emitir({"botao": "comprar", "produto": "coador"})
assert ultimo.ler()["produto"] is "coador"
out $"   o fluxo virou valor: {ultimo.ler()['produto']}"

out ""
out "reativo ok"`, lang: 'df', title: `exercicios/62-programas-completos/455_reativo_carrinho.df` },
  {"p": "Um carrinho de compras: mexer no cupom recalcula o total, e o total sozinho reescreve a linha do frete. Nenhuma dessas ligacoes esta escrita em lugar nenhum — elas sao DESCOBERTAS na execucao, olhando quem cada formula leu."},
  {"p": "dataforge run exercicios/62-programas-completos/455_reativo_carrinho.df"},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "constantes", "decisões", "funções anônimas", "laços", "módulos", "pipelines"]},
  {"p": "Os módulos que ele adota: `Arcane.Reativo`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert subtotal.ler() is 0
assert contas["subtotal"] is 1
assert contas["subtotal"] is 1
assert subtotal.ler() is 73.0
assert contas["subtotal"] is 2
assert contas["subtotal"] is 2
assert frete.ler() is 20.0
assert total.ler() is 93.0
assert frete.ler() is 15.0
assert contas["frete"] is antes + 1
assert frete.ler() is 0.0
assert contas["frete"] is antes`, lang: 'df', title: `trecho de 455_reativo_carrinho.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 455_reativo_carrinho.df`, lang: 'bash' },
  {"h2": "456 · Arcane.Telegram — um bot completo, testado sem token e sem rede"},
  { code: `//  Este arquivo responde a uma pergunta concreta: da para escrever um
//  bot de Telegram de verdade em DataForge — comandos, botoes,
//  conversa com estado, midia, middleware e tratamento de erro — e
//  ainda ter teste automatizado dele?
//
//  Da, e o teste e a parte mais importante: um bot que so pode ser
//  testado conversando com ele no celular nao tem teste nenhum.
//
//  Para conversar com ele de verdade:
//      export TELEGRAM_TOKEN="123456:AAH..."   # do @BotFather
//      dataforge telegram run exercicios/62-programas-completos/456_telegram_bot.df
//
//  Sem o token ele roda os proprios testes e termina — que e o que faz
//  este arquivo entrar na suite junto com os outros.

adopt Arcane.Telegram as Tg

// ── O "banco" deste exemplo ─────────────────────────────────

steady CARDAPIO := [
    {"nome": "Café", "preco": 6.5},
    {"nome": "Pão de queijo", "preco": 5.0},
    {"nome": "Bolo de fubá", "preco": 8.0}
]

action preco_de(nome):
    achados := CARDAPIO >> sift i: i["nome"] is nome
    yield achados[0]["preco"] given len(achados) bigger 0 otherwise void

action total_do_carrinho(carrinho):
    yield carrinho >> morph i: i["preco"] >> distill a, v: a + v 0.0

// ── O bot ───────────────────────────────────────────────────

action registrar_comandos(app):
    "Os cinco comandos do bot."

    mark @app.comando("start", ajuda := "Comeca a conversa")
    action comecar(ctx):
        linhas := CARDAPIO >> morph i: [Tg.botao(i["nome"],
                dados := $"add:{i['nome']}")]
        linhas.append([Tg.botao("Ver o carrinho", dados := "carrinho")])
        ctx.responder($"Ola, {ctx.nome()}! O que voce quer pedir?",
            teclado := Tg.botoes(linhas))

    mark @app.comando("cardapio", ajuda := "Mostra o cardapio")
    action cardapio(ctx):
        // Tudo o que vai para MarkdownV2 passa por 'escapar': o ponto e
        // o hifen estao entre os dezoito reservados, e um preco sem
        // escape derruba a mensagem INTEIRA com 400.
        linhas := CARDAPIO >> morph i: Tg.escapar($"{i['nome']} — R$ {i['preco']}")
        ctx.responder(Tg.negrito("Cardapio") + char(10) + join(char(10), linhas),
            marcacao := "MarkdownV2")

    mark @app.comando("carrinho", ajuda := "Mostra o seu carrinho")
    action ver_carrinho(ctx):
        carrinho := ctx.lembrar("carrinho", [])
        given len(carrinho) is 0:
            ctx.responder("Seu carrinho esta vazio. Mande /start.")
            yield void
        nomes := carrinho >> morph i: i["nome"]
        ctx.responder($"No carrinho: {join(", ", nomes)}" +char(10) +
            $"Total: R$ {total_do_carrinho(carrinho)}")

    mark @app.comando("limpar", ajuda := "Esvazia o carrinho")
    action limpar(ctx):
        ctx.esquecer("carrinho")
        ctx.responder("Carrinho esvaziado.")

action registrar_botoes(app):
    """Os botoes embutidos.

    'ctx.avisar()' e obrigatorio: sem ele o Telegram deixa o botao com
    o relogio girando por ate um minuto, e quem clicou acha que o bot
    travou.
    """

    mark @app.botao("^add:")
    action adicionar(ctx):
        nome := ctx.dados[4:]
        preco := preco_de(nome)
        given preco is void:
            ctx.avisar("Nao achei esse item.", alerta := yes)
            yield void
        carrinho := ctx.lembrar("carrinho", [])
        carrinho.append({"nome": nome, "preco": preco})
        ctx.guardar("carrinho", carrinho)
        ctx.avisar($"{nome} adicionado!")

    mark @app.botao("^carrinho$")
    action botao_carrinho(ctx):
        ctx.avisar()
        carrinho := ctx.lembrar("carrinho", [])
        ctx.editar($"Voce tem {len(carrinho)} item(ns). " +
            $"Total: R$ {total_do_carrinho(carrinho)}")

action registrar_entrega(app):
    """A conversa que fecha o pedido.

    O estado e POR CHAT: duas pessoas pedindo ao mesmo tempo nao se
    atrapalham, que e o defeito de guardar 'o passo atual' num lugar
    so. E um comando SEMPRE escapa da conversa — sem isso, quem se
    perde no meio nao consegue nem mandar /limpar.
    """

    action tem_numero(texto):
        yield len(texto >> sift c: c in "0123456789") bigger 0

    entrega := app.conversa("entrega", [
            {"pergunta": "Qual o endereco de entrega?", "guarda": "endereco",
                "valida": tem_numero, "erro": "Preciso do numero tambem."},
            {"pergunta": "Algum ponto de referencia?", "guarda": "referencia"}
        ])

    mark @entrega.ao_terminar()
    action fechou(ctx, respostas):
        carrinho := ctx.lembrar("carrinho", [])
        ctx.responder($"Pedido confirmado! {len(carrinho)} item(ns), " +
            $"R$ {total_do_carrinho(carrinho)}, para " +
            $"{respostas['endereco']}.")
        ctx.esquecer("carrinho")

    mark @app.comando("fechar", ajuda := "Fecha o pedido")
    action fechar(ctx):
        given len(ctx.lembrar("carrinho", [])) is 0:
            ctx.responder("Seu carrinho esta vazio.")
            yield void
        entrega.comecar(ctx)

action montar_bot(token):
    "Monta o bot inteiro, na ordem que o despacho respeita."
    app := Tg.app(token)
    registrar_comandos(app)
    registrar_botoes(app)
    registrar_entrega(app)

    // ── Midia ───────────────────────────────────────────────

    mark @app.midia("foto")
    action recebeu_foto(ctx):
        ctx.responder("Recebi a foto, mas ainda nao sei ler cardapio. 🙂")

    // ── Middleware ──────────────────────────────────────────

    mark @app.antes_de_cada()
    action contar(ctx):
        ctx.guardar("mensagens", ctx.lembrar("mensagens", 0) + 1)

    // ── O ultimo recurso ────────────────────────────────────
    //
    // 'qualquer' casa com tudo, entao vai por ULTIMO. Registrar uma
    // rota depois dela e recusado na partida: ela nunca seria
    // alcancada, e o bot responderia "nao entendi" a um comando que
    // existe.

    mark @app.qualquer()
    action nao_entendi(ctx):
        ctx.responder("Nao entendi. Mande /cardapio ou /start.")

    mark @app.ao_falhar()
    action deu_errado(ctx, erro):
        out $"[bot] falhou: {erro}"
        ctx.responder("Alguma coisa quebrou aqui. Ja anotei.")

    yield app

// ── Os testes deste arquivo ─────────────────────────────────

action conferir():
    t := Tg.testar(montar_bot("123456:AAHexemplo"))

    // O /start oferece o cardapio em botoes
    t.comando("start")
    assert "Ola, Ana" in t.ultima()
    teclado := t.ultimo_teclado()
    assert len(teclado["inline_keyboard"]) is 4

    // Clicar adiciona ao carrinho, e o aviso fecha o relogio do botao
    t.clicar("add:Café")
    t.clicar("add:Bolo de fubá")
    assert t.quantas("answerCallbackQuery") is 2
    assert len(t.estado("carrinho")) is 2

    t.comando("carrinho")
    assert "14.5" in t.ultima()

    // O cardapio vai em MarkdownV2, e o preco passou por 'escapar'
    t.comando("cardapio")
    // O '$' NAO esta entre os dezoito reservados do MarkdownV2;
    // o ponto esta, e e ele que derrubaria a mensagem.
    assert "R$ 6\\\\.5" in t.ultima()

    // A conversa valida o endereco antes de aceitar
    t.comando("fechar")
    assert "endereco" in t.ultima()
    t.mandar("Rua sem numero")
    assert "numero" in t.ultima()
    t.mandar("Rua das Flores, 42")
    assert "referencia" in t.ultima()
    t.mandar("perto da praca")
    assert "Pedido confirmado" in t.ultima()
    assert t.estado("__conversa__") is void
    // 'esquecer' TIRA a chave: ela volta como void, e nao como
    // cluster vazio. A diferenca importa — um cluster vazio diria
    // "ja perguntei e nao ha nada", e void diz "nunca houve".
    assert t.estado("carrinho") is void

    // Um comando escapa da conversa aberta
    t.comando("fechar")
    t.comando("limpar")
    assert t.ultima() is "Carrinho esvaziado."

    // O que nao casa cai no ultimo recurso, e nada quebrou
    t.mandar("bom dia")
    assert "Nao entendi" in t.ultima()
    t.enviar_foto()
    assert "foto" in t.ultima()
    assert not t.falhou()

    out $"bot ok — {t.quantas()} chamadas, {len(t.respostas())} respostas"

given Tg.modo_servidor():
    app := montar_bot(Tg.segredo_do_ambiente())
    app.publicar_comandos()
    app.rodar()
otherwise:
    conferir()`, lang: 'df', title: `exercicios/62-programas-completos/456_telegram_bot.df` },
  {"p": "Este arquivo responde a uma pergunta concreta: da para escrever um bot de Telegram de verdade em DataForge — comandos, botoes, conversa com estado, midia, middleware e tratamento de erro — e ainda ter teste automatizado dele?"},
  {"p": "Da, e o teste e a parte mais importante: um bot que so pode ser testado conversando com ele no celular nao tem teste nenhum."},
  {"p": "Para conversar com ele de verdade: export TELEGRAM_TOKEN=\"123456:AAH...\"   # do @BotFather dataforge telegram run exercicios/62-programas-completos/456_telegram_bot.df"},
  {"p": "Sem o token ele roda os proprios testes e termina — que e o que faz este arquivo entrar na suite junto com os outros."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "constantes", "decisões", "módulos", "pipelines"]},
  {"p": "Os módulos que ele adota: `Arcane.Telegram`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert "Ola, Ana" in t.ultima()
assert len(teclado["inline_keyboard"]) is 4
assert t.quantas("answerCallbackQuery") is 2
assert len(t.estado("carrinho")) is 2
assert "14.5" in t.ultima()
assert "R$ 6\\\\.5" in t.ultima()
assert "endereco" in t.ultima()
assert "numero" in t.ultima()
assert "referencia" in t.ultima()
assert "Pedido confirmado" in t.ultima()
assert t.estado("__conversa__") is void
assert t.estado("carrinho") is void`, lang: 'df', title: `trecho de 456_telegram_bot.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 456_telegram_bot.df`, lang: 'bash' },
  {"h2": "457 · Vitrine — um painel de vendas completo"},
  { code: `//  O programa roda de cima para baixo e vira uma página web. A cada
//  clique ele roda DE NOVO, inteiro, e o estado da sessão sobrevive —
//  é o que permite escrever sem callback e sem pensar em qual pedaço
//  da tela atualizar.
//
//  Para ver no navegador:
//      dataforge vitrine dev exercicios/62-programas-completos/457_vitrine_dashboard.df
//
//  ou, sem o comando do framework (o '--' separa o que e do programa
//  do que e do 'dataforge'):
//      dataforge run exercicios/62-programas-completos/457_vitrine_dashboard.df -- --servir
//
//  Sem esse argumento, ele roda os proprios testes e termina, que e o
//  que faz este arquivo entrar na suite.

adopt Arcane.Vitrine as V

V.app("Business Intelligence",
    icone := "📊",
    descricao := "Painel de vendas da Forja Ltda.",
    modo_tema := "automatico")

// ── Os dados ────────────────────────────────────────────────
//
// O 'mark @V.cache' faz a leitura acontecer UMA vez, e nao a cada
// clique. Num painel que le do banco, e a diferenca entre uma pagina
// que responde e uma que nao.

steady MESES := ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"]

mark @V.cache
action vendas_de(regiao):
    base := {"Sul": 120, "Sudeste": 260, "Norte": 80, "Nordeste": 140}
    peso := base[regiao] ?? 100
    linhas := []
    cycle i from 0 to 5:
        // Um serrilhado deterministico: o mesmo mes da sempre o mesmo
        // numero, senao o grafico dancaria a cada clique.
        variacao := ((i * 37) % 23) - 8
        linhas.append({
                "mes": MESES[i],
                "receita": peso + variacao * 4,
                "meta": peso + 6
            })
    yield linhas

action total_de(linhas, campo):
    yield linhas >> morph l: l[campo] >> distill a, v: a + v 0

// ── A pagina ────────────────────────────────────────────────

action painel():
    lado := V.lateral()
    lado.cabecalho("Filtros", 4)
    regiao := lado.escolha("Região", ["Sudeste", "Sul", "Nordeste", "Norte"])
    detalhar := lado.interruptor("Mostrar a tabela", yes)
    lado.divisor()
    lado.texto($"Atualizado a cada visita · sessão {V.sessoes()}")

    V.titulo("Dashboard de Vendas", icone := "📊")
    V.texto($"Região: {regiao} · primeiro semestre")

    linhas := vendas_de(regiao)
    receita := total_de(linhas, "receita")
    meta := total_de(linhas, "meta")
    conversao := round(receita / meta * 100, 1)

    // Quatro metricas, lado a lado
    colunas := V.colunas(4)
    colunas[0].metrica("Receita", $"R$ {receita} mil", variacao := 18.0)
    colunas[1].metrica("Clientes", "12.450", variacao := 8.0)
    colunas[2].metrica("Pedidos", "32.500", variacao := 14.0)
    colunas[3].metrica("Conversão", $"{conversao}%",
        variacao := round(conversao - 100, 1),
        ajuda := "receita sobre meta")

    V.cabecalho("Evolução das vendas")
    g := V.grafico("linha", linhas)
    g.eixo_x("mes")
    g.eixo_y(["receita", "meta"])
    g.suavizar(yes)
    V.desenhar(g)

    duas := V.colunas(2)
    caixa := duas[0].cartao("Participação por mês")
    caixa.grafico_pizza(linhas, x := "mes", y := "receita", altura := 240)

    barras := duas[1].cartao("Receita contra meta")
    barras.grafico_barras(linhas, x := "mes", y := ["receita", "meta"],
        altura := 240)

    given detalhar:
        V.cabecalho("Dados")
        V.frame(linhas)
        V.exportar_csv(linhas, nome := $"vendas-{regiao}.csv")

    abas := V.abas(["Resumo", "Distribuição", "Sobre"])
    abas[0].texto($"{len(linhas)} meses, receita total de R$ {receita} mil.")
    abas[0].progresso(min(1.0, receita / meta), $"{conversao}% da meta")
    abas[1].histograma(linhas, campo := "receita", faixas := 4)
    abas[2].markdown("Feito com **Arcane.Vitrine** — sem HTML, sem JavaScript.")

    V.divisor()
    given V.botao("Esquecer o cache", tipo := "secundario"):
        V.cache.invalidar()
        V.sucesso("Cache esvaziado — os dados serão lidos de novo.")

V.pagina("/", painel, titulo := "Painel")

// ── Sobe, ou se confere ─────────────────────────────────────

given V.modo_servidor():
    V.rodar(porta := 8501)
otherwise:
    t := V.testar(painel)

    assert t.existe("titulo")
    assert t.quantos("metrica") is 4
    assert "Dashboard de Vendas" in t.texto()

    // Os tres graficos desenharam SVG de verdade
    assert t.quantos("grafico") is 4
    assert "<svg" in t.html()
    assert "<path" in t.html()

    // Trocar a regiao troca os numeros
    antes := t.metrica("Receita")
    t.selecionar("Região", "Norte")
    assert t.metrica("Receita") is not antes

    // O interruptor esconde a tabela
    assert t.quantos("frame") is 1
    t.marcar("Mostrar a tabela", no)
    assert t.quantos("frame") is 0

    // A aba escondida foi montada assim mesmo — um erro atras de um
    // clique seria um erro que so aparece em producao
    escondidas := t.achar("aba") >> sift a: not a.props["visivel"]
    assert len(escondidas) is 2

    // Nada quebrou no caminho
    assert not t.falhou()

    out "  ✓ o painel monta, desenha e responde"
    out $"  ✓ {len(t.achar())} componentes na arvore"`, lang: 'df', title: `exercicios/62-programas-completos/457_vitrine_dashboard.df` },
  {"p": "O programa roda de cima para baixo e vira uma página web. A cada clique ele roda DE NOVO, inteiro, e o estado da sessão sobrevive — é o que permite escrever sem callback e sem pensar em qual pedaço da tela atualizar."},
  {"p": "Para ver no navegador: dataforge vitrine dev exercicios/62-programas-completos/457_vitrine_dashboard.df"},
  {"p": "ou, sem o comando do framework (o '--' separa o que e do programa do que e do 'dataforge'): dataforge run exercicios/62-programas-completos/457_vitrine_dashboard.df -- --servir"},
  {"p": "Sem esse argumento, ele roda os proprios testes e termina, que e o que faz este arquivo entrar na suite."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "constantes", "decisões", "laços", "módulos", "pipelines"]},
  {"p": "Os módulos que ele adota: `Arcane.Vitrine`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert t.existe("titulo")
assert t.quantos("metrica") is 4
assert "Dashboard de Vendas" in t.texto()
assert t.quantos("grafico") is 4
assert "<svg" in t.html()
assert "<path" in t.html()
assert t.metrica("Receita") is not antes
assert t.quantos("frame") is 1
assert t.quantos("frame") is 0
assert len(escondidas) is 2
assert not t.falhou()`, lang: 'df', title: `trecho de 457_vitrine_dashboard.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 457_vitrine_dashboard.df`, lang: 'bash' },
  {"h2": "458 · Vitrine — um painel financeiro de verdade"},
  { code: `//  Este arquivo existe para responder uma pergunta concreta: dá para
//  montar, em DataForge, o painel denso que hoje se monta em
//  Streamlit ou numa planilha — barra de navegação no topo, coluna de
//  indicadores, rosca com o total no meio, barras deitadas de
//  planejado contra realizado, linha do acumulado contra o previsto e
//  barras empilhadas por grupo?
//
//  Dá, e sem nenhuma dependência: todo gráfico aqui é SVG escrito no
//  servidor, e o cliente inteiro são uns poucos kilobytes.
//
//  Para ver no navegador:
//      dataforge vitrine dev exercicios/62-programas-completos/458_vitrine_painel_financeiro.df
//
//  ou, sem o comando do framework (o '--' separa o que é do programa
//  do que é do 'dataforge'):
//      dataforge run exercicios/62-programas-completos/458_vitrine_painel_financeiro.df -- --servir
//
//  Sem esse argumento ele roda os próprios testes e termina — que é o
//  que faz este arquivo entrar na suíte.

adopt Arcane.Vitrine as V

V.app("Gestão financeira",
    icone := "💰",
    descricao := "Patrimônio, fluxo e planejamento",
    tema := "meia-noite",
    densidade := "compacta")

steady MESES := ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago",
    "Set", "Out", "Nov", "Dez"]

// Oito meses de realizado; o resto do ano ainda não aconteceu, e
// inventar número para ele seria mentir no gráfico.
steady FECHADOS := 8

// ── Os dados ────────────────────────────────────────────────
//
// O 'mark @V.cache' faz a leitura acontecer UMA vez por argumento, e
// não a cada clique. Num painel que lê de um banco, é a diferença
// entre uma página que responde e uma que trava.

mark @V.cache
action movimento_do_ano(ano):
    // O ano entra na conta, e nao so na chave do cache: um seletor que
    // nao muda nada na tela e pior que nenhum seletor — quem clica
    // conclui que o painel travou.
    base := 30000 + (int(ano) - 2026) * 1800
    linhas := []
    cycle i from 0 to 11:
        fechado := i < FECHADOS given ano is "2026" otherwise yes
        // Um serrilhado determinístico: o mesmo mês dá sempre o mesmo
        // número, senão o gráfico dançaria a cada clique e ninguém
        // conseguiria comparar duas telas.
        onda := ((i * 37) % 23) - 8
        receitas := base + onda * 420
        despesas := 20000 + ((i * 53) % 17) * 260
        linhas.append({
                "mes": MESES[i],
                "receitas": receitas given fechado otherwise 0,
                "despesas": despesas given fechado otherwise 0,
                "investimentos": (receitas - despesas) given fechado otherwise 0,
                "fechado": fechado
            })
    yield linhas

mark @V.cache
action carteira_de(ano):
    peso := 1.0 + (int(ano) - 2026) * 0.12
    yield [
        {"classe": "Ações Brasil", "valor": 303561.0 * peso, "ideal": 30.0},
        {"classe": "Reserva de emergência", "valor": 306937.0 * peso, "ideal": 20.0},
        {"classe": "Fundos imobiliários", "valor": 377733.0 * peso, "ideal": 30.0},
        {"classe": "Renda fixa e liquidez", "valor": 115439.0 * peso, "ideal": 10.0},
        {"classe": "Criptomoedas", "valor": 15287.0 * peso, "ideal": 5.0},
        {"classe": "Fundos diversos", "valor": 7644.0 * peso, "ideal": 5.0}
    ]

mark @V.cache
action orcamento_de(ano):
    reajuste := 1.0 + (int(ano) - 2026) * 0.07
    yield [
        {"grupo": "Habitação", "planejado": 9000.0 * reajuste,
            "realizado": 8620.0 * reajuste},
        {"grupo": "Saúde", "planejado": 4200.0 * reajuste,
            "realizado": 5310.0 * reajuste},
        {"grupo": "Transporte", "planejado": 3100.0 * reajuste,
            "realizado": 2740.0 * reajuste},
        {"grupo": "Pessoais", "planejado": 2600.0 * reajuste,
            "realizado": 3180.0 * reajuste},
        {"grupo": "Lazer", "planejado": 1800.0 * reajuste,
            "realizado": 1120.0 * reajuste},
        {"grupo": "Financeiras", "planejado": 6400.0 * reajuste,
            "realizado": 6650.0 * reajuste}
    ]

action soma_de(linhas, campo):
    yield linhas >> morph l: l[campo] >> distill a, v: a + v 0

action fechados_de(linhas):
    yield linhas >> sift l: l["fechado"]

// ── O painel ────────────────────────────────────────────────

action barra_do_topo():
    """Desenha o topo e devolve o ano escolhido.

    O seletor e lido AQUI e devolvido para quem chamou: e assim que o
    modelo do framework funciona — o programa roda de cima para baixo,
    e a linha seguinte ja usa o valor. Nao ha retorno de chamada.
    """
    topo := V.barra_superior("Gestão financeira",
        subtitulo := "Cliente",
        itens := ["Dados", "Fluxo de caixa", "Carteira", "Balanceamento",
            "Patrimônio", "Painel"],
        ativo := "Painel")
    topo.segmentado("", ["Ano", "Mês"], chave := "recorte")
    yield topo.escolha("Período", ["2026", "2025", "2024"], chave := "ano")

action coluna_de_indicadores(lado, ano, carteira, ate_agora):
    """Os cinco cartoes da esquerda.

    Cada um leva a faixa de cor, a nota embaixo e a serie miuda ao
    fundo: e o bloco de que um painel e feito, e por isso ele e um
    componente, e nao seis linhas de layout.
    """
    patrimonio := soma_de(carteira, "valor")
    meses := len(ate_agora)

    lado.indicador("Patrimônio líquido", patrimonio,
        formato := "moeda", cor := "aviso",
        nota := $"Total em ago/{ano[2:]} · aba Patrimônio",
        variacao := 4.2)
    lado.indicador("Renda média", soma_de(ate_agora, "receitas") / meses,
        formato := "moeda", cor := "sucesso",
        nota := $"Receitas / {meses} meses",
        mini := ate_agora >> morph l: l["receitas"])
    lado.indicador("Custo médio", soma_de(ate_agora, "despesas") / meses,
        formato := "moeda", cor := "erro",
        nota := "Fixo + variável / mês",
        mini := ate_agora >> morph l: l["despesas"])
    lado.indicador("Investimento médio",
        soma_de(ate_agora, "investimentos") / meses,
        formato := "moeda", cor := "info",
        nota := "Aportes por mês",
        alvo := 12000.0)
    lado.indicador("Gasto médio no cartão", 5309.73,
        formato := "moeda", cor := "primaria",
        nota := "Cartão de crédito / mês")
    yield patrimonio

action faixa_da_carteira(corpo, ano, carteira, orcamento, patrimonio):
    "A primeira faixa: composicao, alvo contra posicao, e o orcamento."
    faixa := corpo.malha(3, minimo := 260)

    balanceamento := faixa.painel("Balanceamento da carteira",
        subtitulo := $"{len(carteira)} tipos", icone := "pizza")
    rosca := V.grafico("rosca", carteira)
    rosca.eixo_x("classe")
    rosca.eixo_y("valor")
    rosca.formato("moeda")
    // O compacto, e nao o valor por extenso: o buraco de uma rosca cabe
    // seis ou sete caracteres, e "R$ 1.126.601,00" sairia com metade do
    // tamanho de "R$ 1,1 mi". O numero inteiro esta no indicador ao lado.
    rosca.total_no_centro($"R$ {V.compacto(patrimonio)}",
        $"Total investido · {ano}")
    rosca.legenda_em("direita")
    balanceamento.desenhar(rosca)

    divisao := faixa.painel("Distribuição ideal × atual",
        subtitulo := "Alvo contra a posição de hoje")
    duas := divisao.colunas(2, espacamento := "pequeno")
    duas[0].legenda("Divisão ideal")
    duas[0].grafico_pizza(carteira, x := "classe", y := "ideal",
        altura := 210)
    duas[1].legenda("Divisão atual")
    duas[1].grafico_pizza(carteira, x := "classe", y := "valor",
        altura := 210)

    planejado := faixa.painel("Planejado × realizado",
        subtitulo := $"{len(orcamento)} grupos · até ago")
    planejado.grafico_barras_h(orcamento, x := "grupo",
        y := ["planejado", "realizado"], formato := "moeda", altura := 240)

action faixa_da_evolucao(corpo, movimento):
    "A segunda faixa: o acumulado contra o plano, e o fluxo do ano."
    meio := corpo.malha(2, minimo := 340)

    evolucao := meio.painel("Patrimônio — total × total planejado",
        subtitulo := "Linha cheia: realizado · tracejada: plano")
    acumulado := []
    total := 1029000.0
    plano := 1029000.0
    cycle linha in movimento:
        given linha["fechado"]:
            total += linha["investimentos"]
        plano += 7800.0
        // O mes que ainda nao aconteceu entra como 'void', e nao como
        // zero: a linha PARA ali. Um zero desenharia uma queda de um
        // milhao onde so falta o dado.
        acumulado.append({
                "mes": linha["mes"],
                "total": total given linha["fechado"] otherwise void,
                "planejado": plano
            })
    linha_g := V.grafico("linha", acumulado)
    linha_g.eixo_x("mes")
    linha_g.eixo_y(["total", "planejado"])
    linha_g.tracejar("planejado")
    linha_g.formato("compacto")
    linha_g.altura(250)
    evolucao.desenhar(linha_g)

    fluxo := meio.painel("Receitas × despesas × investimentos",
        subtitulo := "12 meses do ano")
    fluxo.grafico_barras(movimento, x := "mes",
        y := ["receitas", "despesas", "investimentos"],
        formato := "compacto", altura := 250)

action faixa_das_despesas(corpo, ate_agora):
    "A terceira faixa: a composicao mensal e o cartao."
    base := corpo.malha(2, minimo := 340)

    grupos := base.painel("Despesas por grupo",
        subtitulo := "Evolução mensal — sem financeiras")
    empilhado := []
    cycle linha in ate_agora:
        empilhado.append({
                "mes": linha["mes"],
                "habitacao": linha["despesas"] * 0.42,
                "saude": linha["despesas"] * 0.22,
                "transporte": linha["despesas"] * 0.16,
                "pessoais": linha["despesas"] * 0.12,
                "lazer": linha["despesas"] * 0.08
            })
    grupos.grafico_area_empilhada(empilhado, x := "mes",
        y := ["habitacao", "saude", "transporte", "pessoais", "lazer"],
        formato := "compacto", altura := 250)

    cartao := base.painel("Cartão de crédito por mês",
        subtitulo := "Total R$ 5.309,73")
    cartao.indicador("Total no cartão (escopo)", 5309.73,
        formato := "moeda", nota := "17,6% das despesas")
    cartao.grafico_barras(ate_agora >> morph l: {
            "mes": l["mes"], "cartao": l["despesas"] * 0.176
        }, x := "mes", y := "cartao", formato := "compacto", altura := 190)

action tabela_do_orcamento(corpo, orcamento):
    "A grade: formato por coluna, barra na celula, selo e totais."
    corpo.separador("Detalhamento", icone := "tabela")
    detalhe := corpo.painel("Orçamento por grupo")
    detalhe.grade(orcamento >> morph l: {
            "grupo": l["grupo"],
            "planejado": l["planejado"],
            "realizado": l["realizado"],
            "uso": l["realizado"] / l["planejado"] * 100,
            "situacao": "acima" given l["realizado"] bigger l["planejado"]
            otherwise "dentro"
        },
        colunas := [
            V.coluna("grupo", "Grupo", largura := 190),
            V.coluna("planejado", "Planejado", tipo := "moeda"),
            V.coluna("realizado", "Realizado", tipo := "moeda"),
            V.coluna("uso", "Uso da verba", tipo := "barra", maximo := 130),
            V.coluna("situacao", "Situação", tipo := "selo")
        ],
        destacar := [V.regra("uso", "maior", 100, "erro")],
        totais := {"planejado": "soma", "realizado": "soma"},
        paginar := 0,
        busca := no)

    tipos := len(V.tipos_de_grafico)
    corpo.legenda($"Gerado pela Vitrine · {tipos} tipos de gráfico, todos em SVG e sem CDN.")

action painel():
    ano := barra_do_topo()
    movimento := movimento_do_ano(ano)
    carteira := carteira_de(ano)
    orcamento := orcamento_de(ano)
    ate_agora := fechados_de(movimento)

    colunas := V.colunas([1, 4], espacamento := "medio")
    lado := colunas[0]
    corpo := colunas[1]

    patrimonio := coluna_de_indicadores(lado, ano, carteira, ate_agora)
    faixa_da_carteira(corpo, ano, carteira, orcamento, patrimonio)
    faixa_da_evolucao(corpo, movimento)
    faixa_das_despesas(corpo, ate_agora)
    tabela_do_orcamento(corpo, orcamento)

V.pagina("/", painel, titulo := "Painel", icone := "📊")

// ── Os testes deste arquivo ─────────────────────────────────
//
// Eles rodam quando o programa é chamado sem '--servir', e é o que
// permite este exemplo entrar na suíte junto com os outros: um painel
// que não abre é um bug, e um exemplo que ninguém executa envelhece.

action conferir():
    t := V.testar(painel)

    assert not t.falhou()
    assert t.quantos("indicador") is 6
    assert t.quantos("painel") is 8
    assert t.quantos("grafico") is 8
    assert t.quantos("grade") is 1
    assert t.existe("barra_superior")

    // A rosca leva o total escrito no meio, e ele é o mesmo número do
    // indicador de cima — se os dois divergirem, um deles está errado.
    rosca := t.primeiro("grafico")
    assert "1,1 mi" in rosca.props["centro"]["valor"]

    // O planejado é tracejado; o realizado, não. É o que distingue as
    // duas linhas sem gastar uma segunda cor.
    desenho := t.html()
    assert "stroke-dasharray" in desenho
    assert "componente desconhecido" not in desenho

    quantos := t.quantos("grafico")
    out $"painel ok — {len(desenho)} bytes de HTML, {quantos} gráficos"

// 'V.modo_servidor()' responde yes quando o 'dataforge vitrine dev'
// anunciou a porta no ambiente, e quando '--servir' esta nos argumentos.
// E o que faz ESTE arquivo servir com o comando do framework e continuar
// testavel com 'dataforge run', que e como a suite o executa.
given V.modo_servidor():
    out "abrindo em http://127.0.0.1:8501"
    V.rodar(painel, porta := 8501)
otherwise:
    conferir()`, lang: 'df', title: `exercicios/62-programas-completos/458_vitrine_painel_financeiro.df` },
  {"p": "Este arquivo existe para responder uma pergunta concreta: dá para montar, em DataForge, o painel denso que hoje se monta em Streamlit ou numa planilha — barra de navegação no topo, coluna de indicadores, rosca com o total no meio, barras deitadas de planejado contra realizado, linha do acumulado contra o previsto e barras empilhadas por grupo?"},
  {"p": "Dá, e sem nenhuma dependência: todo gráfico aqui é SVG escrito no servidor, e o cliente inteiro são uns poucos kilobytes."},
  {"p": "Para ver no navegador: dataforge vitrine dev exercicios/62-programas-completos/458_vitrine_painel_financeiro.df"},
  {"p": "ou, sem o comando do framework (o '--' separa o que é do programa do que é do 'dataforge'): dataforge run exercicios/62-programas-completos/458_vitrine_painel_financeiro.df -- --servir"},
  {"p": "Sem esse argumento ele roda os próprios testes e termina — que é o que faz este arquivo entrar na suíte."},
  {"h3": "Do que ele trata"},
  {"p": "Este é um dos programas completos do repositório: maior que os outros exercícios, ele junta vários recursos num problema só. Os assuntos que aparecem nele (lidos do próprio código):"},
  {"list": ["ações", "constantes", "decisões", "laços", "módulos", "pipelines"]},
  {"p": "Os módulos que ele adota: `Arcane.Vitrine`."},
  {"h3": "O que ele confere"},
  {"p": "O programa termina conferindo os próprios resultados. Se alguma conta mudar, ele para na linha do `assert` e mostra o valor de cada lado:"},
  { code: `assert not t.falhou()
assert t.quantos("indicador") is 6
assert t.quantos("painel") is 8
assert t.quantos("grafico") is 8
assert t.quantos("grade") is 1
assert t.existe("barra_superior")
assert "1,1 mi" in rosca.props["centro"]["valor"]
assert "stroke-dasharray" in desenho
assert "componente desconhecido" not in desenho`, lang: 'df', title: `trecho de 458_vitrine_painel_financeiro.df` },
  {"h3": "Como rodar"},
  { code: `cd exercicios/62-programas-completos
dataforge run 458_vitrine_painel_financeiro.df`, lang: 'bash' },
  {"hr": true},
  {"p": "Rode um isolado com `dataforge run exercicios/62-programas-completos/409_ola_mundo.df`."},
];

const headings = [{ id: 'os-exercicios', text: "Os exercícios", level: 2 as const }, { id: '409-ola-mundo', text: "409 · Olá, mundo", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '410-variaveis-e-tipos', text: "410 · Variáveis e tipos", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '411-decisoes', text: "411 · Decisões", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '412-lacos', text: "412 · Laços", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '413-acoes', text: "413 · Ações", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '414-blueprints-e-objetos', text: "414 · Blueprints e objetos", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '415-tratar-erros', text: "415 · Tratar erros", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '416-pipelines-de-dados', text: "416 · Pipelines de dados", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '417-demonstracao-completa', text: "417 · Demonstração completa", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '418-matematica', text: "418 · Matemática", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '419-manipulacao-de-texto', text: "419 · Manipulação de texto", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '420-colecoes-avancadas', text: "420 · Coleções avançadas", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '421-recursao-e-algoritmos', text: "421 · Recursão e algoritmos", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '422-tratamento-de-erros-avancado', text: "422 · Tratamento de Erros Avançado", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '423-programacao-funcional', text: "423 · Programação funcional", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '424-heranca-e-polimorfismo', text: "424 · Herança e polimorfismo", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '425-padroes-de-projeto', text: "425 · Padrões de projeto", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '426-estruturas-de-dados', text: "426 · Estruturas de dados", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '427-processamento-de-dados', text: "427 · Processamento de dados", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '428-match-e-controle-de-fluxo', text: "428 · Match e controle de fluxo", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '429-constantes-e-utilitarios', text: "429 · Constantes e utilitários", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '430-closures-avancadas', text: "430 · Closures avançadas", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '431-sistema-de-notas', text: "431 · Sistema de notas", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '432-matematica-e-ciencia', text: "432 · Matemática e ciência", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '433-jogos-e-simulacoes', text: "433 · Jogos e simulações", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '434-um-banco-de-dados-em-memoria', text: "434 · Um banco de dados em memória", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '435-loja-virtual', text: "435 · Loja virtual", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '436-gerenciador-de-tarefas', text: "436 · Gerenciador de tarefas", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '437-calculadora-cientifica', text: "437 · Calculadora científica", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '438-sistema-bancario', text: "438 · Sistema bancário", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '439-uma-vitrine-de-recursos', text: "439 · Uma vitrine de recursos", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '440-metodos-de-texto', text: "440 · Métodos de texto", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '441-expressoes-regulares', text: "441 · Expressões regulares", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '442-erros-avancados', text: "442 · Erros avançados", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '443-programacao-funcional-avancada', text: "443 · Programação funcional avançada", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '444-matematica-e-estatistica', text: "444 · Matemática e estatística", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '445-colecoes-e-tipos', text: "445 · Coleções e tipos", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '446-eventos-e-estados', text: "446 · Eventos e estados", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '447-testes-com-o-crucible', text: "447 · Testes com o Crucible", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '448-programacao-modular', text: "448 · Programação modular", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '449-analise-de-um-log-de-servidor', text: "449 · Análise de um log de servidor", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '450-cofre-e-arquivos', text: "450 · Cofre e arquivos", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '451-aprendizado-de-maquina-do-dado-ao-modelo-salvo', text: "451 · Aprendizado de máquina, do dado ao modelo salvo", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '452-cenarios-de-teste-com-o-crucible', text: "452 · Cenários de teste com o Crucible", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '453-arcanedominio-ddd-com-as-distincoes-cobradas', text: "453 · Arcane.Dominio — DDD com as distincoes COBRADAS", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '454-arcaneestrutura-layout-binario-com-nome-e-o-ponteiro', text: "454 · Arcane.Estrutura — layout binario com nome, e o ponteiro", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '455-arcanereativo-valores-que-avisam-quando-mudam', text: "455 · Arcane.Reativo — valores que avisam quando mudam", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '456-arcanetelegram-um-bot-completo-testado-sem-token-e-sem-rede', text: "456 · Arcane.Telegram — um bot completo, testado sem token e sem rede", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '457-vitrine-um-painel-de-vendas-completo', text: "457 · Vitrine — um painel de vendas completo", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }, { id: '458-vitrine-um-painel-financeiro-de-verdade', text: "458 · Vitrine — um painel financeiro de verdade", level: 2 as const }, { id: 'do-que-ele-trata', text: "Do que ele trata", level: 3 as const }, { id: 'o-que-ele-confere', text: "O que ele confere", level: 3 as const }, { id: 'como-rodar', text: "Como rodar", level: 3 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"62 · Programas completos"}
      description={"50 exercícios: cinquenta programas maiores — loja, banco, jogos, análise de log, DDD, painéis — que conferem o próprio resultado."}
      href={"/docs/exercicios/62-programas-completos"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
