# Funções embutidas

As 230 funções e constantes disponíveis em todo programa, sem `adopt`. A assinatura e a descrição foram extraídas do código do interpretador. Um parâmetro com `:=` tem valor padrão, e `...nome` aceita qualquer quantidade de argumentos.

| Função | O que faz |
|---|---|
| `E` | constante: `2.718281828459045` |
| `EMPTY` | constante: `''` |
| `INF` | constante: `inf` |
| `MAX_INT` | constante: `9223372036854775807` |
| `MIN_INT` | constante: `-9223372036854775808` |
| `NAN` | constante: `nan` |
| `NEWLINE` | constante: `'\n'` |
| `PI` | constante: `3.141592653589793` |
| `TAB` | constante: `'\t'` |
| `TAU` | constante: `6.283185307179586` |
| `abs(x)` | O valor sem sinal. |
| `accumulate(iterable, func := void)` | As somas (ou a ação dada) acumuladas, passo a passo. |
| `acos(x)` | O arco-cosseno, em radianos. |
| `append(lst, item)` | Acrescenta no fim e devolve a MESMA coleção, já mudada. |
| `asin(x)` | O arco-seno, em radianos. |
| `assert_type(value, expected_type_name)` | Devolve o valor se o tipo for o pedido; senão levanta. |
| `atan(x)` | O arco-tangente, em radianos. |
| `atan2(y, x)` | O ângulo de (x, y) até o eixo x, em radianos — cuida do quadrante. |
| `base64_decode(string)` | Base64 de volta ao texto. |
| `base64_encode(string)` | O texto em base64. |
| `bool(obj)` | A verdade do valor: vazio, zero e void são 'no'. |
| `capitalize(string)` | A primeira letra maiúscula, o resto minúsculo. |
| `cast(obj)` | O valor como texto. 'void' e "void", e honra 'toString'. |
| `cbrt(number)` | A raiz cúbica. Aceita número negativo: 'cbrt(-8)' e -2. |
| `ceil(number)` | Arredonda para cima, ao inteiro. |
| `center(string, width, fill := ' ')` | Centraliza o texto numa largura, preenchendo as duas pontas. |
| `chain(...iterables)` | Junta várias coleções numa só, na ordem dada. |
| `char(code)` | A letra de um número Unicode. 'char(65)' e "A". |
| `char_at(string, index)` | A letra naquela posição, ou "" se estiver fora — não levanta. |
| `choice(lst)` | Um item sorteado. |
| `chunk(collection, size)` | Parte em blocos de tamanho n. O último pode vir menor. |
| `clamp(value, min_val, max_val)` | Prende o valor entre um mínimo e um máximo. |
| `class_name(instance)` | O nome do tipo, no vocabulário do DataForge. |
| `cluster(...args)` | Monta um Cluster: de um iterável, ou dos argumentos soltos. |
| `coalesce(...args)` | O primeiro dos argumentos que não seja void. |
| `comb(n, k)` | Quantas combinações de k entre n, sem ordem. |
| `combinations(iterable, r)` | Todas as combinações de tamanho r, sem ordem. |
| `complement(func)` | Devolve a ação que responde o contrário desta. |
| `compose(...funcs)` | Compõe ações da DIREITA para a esquerda, como em matemática. |
| `concat(...args)` | Junta tudo num texto só, convertendo o que não for texto. |
| `constantly(value)` | Uma ação que devolve sempre o mesmo valor, ignorando o que receber. |
| `contains(collection, item)` | O item esta na coleção? |
| `cos(x)` | O cosseno de um ângulo em radianos. |
| `count(collection, item := void)` | Quantas vezes o item aparece. SEM o item, devolve o tamanho. |
| `count_str(string, sub)` | Quantas vezes o pedaço aparece no texto. |
| `curry(func, arity := void)` | Transforma f(a, b) em f(a)(b). Sem aridade, ele a descobre. |
| `decode(bytes_list, encoding := 'utf-8')` | Bytes (Cluster de números) de volta a texto. |
| `deep_copy(obj)` | Uma copia funda: mexer nela não mexe no original, em nível nenhum. |
| `default(value, fallback)` | O valor, ou o padrão quando ele e void. E o '??' como função. |
| `default_val(value, fallback)` | O valor, ou o padrão quando ele e void. E o '??' como função. |
| `degrees(radians)` | Converte radianos em graus. |
| `drop(collection, n)` | Tudo menos os n primeiros. |
| `e_um(obj, nome)` | O objeto e daquele tipo, descende dele, ou adota o trait? |
| `encode(string, encoding := 'utf-8')` | O texto em bytes, como Cluster de números. |
| `endswith(string, suffix)` | O texto termina com isso? |
| `enumerate(iterable)` | Pares [índice, valor], para percorrer com a posição em mãos. |
| `env_var(name, default := void)` | Uma variável de ambiente, ou o padrão quando ela não existe. |
| `every(func, iterable)` | A ação vale para TODOS os itens? Coleção vazia da 'yes'. |
| `exists(obj)` | O contrário de 'is_void': há algo aqui? |
| `exp(number)` | 'e' elevado a este número. |
| `expandtabs(string, tabsize := 8)` | Troca tabulação por espaços. |
| `factorial(n)` | O fatorial. Recusa negativo e fracionário. |
| `filter(func, iterable)` | Os itens para os quais a ação devolve verdade. |
| `find(string, sub, start := 0, end := void)` | A posição da primeira ocorrência, ou -1. Não levanta. |
| `find_first(func, iterable)` | O primeiro item que satisfaz a ação, ou void. |
| `find_last(func, iterable)` | O último item que satisfaz a ação, ou void. |
| `first(collection)` | O primeiro item, ou void se estiver vazia. |
| `flat_map(func, iterable)` | Aplica a ação e achata um nível do resultado. |
| `flatten(lst)` | Achata qualquer nível de aninhamento num Cluster raso. |
| `float(obj)` | Converte para Float. |
| `floor(number)` | Arredonda para baixo, ao inteiro. |
| `format(template, ...args)` | Preenche um molde com '{}' — a forma do Python. |
| `freeze(obj)` | Congela: Cluster vira tupla, Vault vira tupla de pares ordenados. |
| `frequencies(lst)` | Conta quantas vezes cada item aparece, num Vault. |
| `from_json(string)` | JSON de volta a valor da linguagem. |
| `gcd(a, b)` | O maior divisor comum. |
| `get_fields(instance)` | Get all field names of an instance. |
| `get_methods(instance)` | Get all method names of an instance's blueprint. |
| `get_mro(instance)` | Get Method Resolution Order of an instance. |
| `get_parent(instance)` | Get first parent blueprint name. |
| `has_field(instance, name)` | Check if instance has a given field. |
| `has_method(instance, name)` | Check if instance has a given method. |
| `hash(obj)` | Um número que representa o valor. |
| `hash_md5(string)` | O MD5 do texto, em hexadecimal. Não serve para senha. |
| `hash_sha256(string)` | O SHA-256 do texto, em hexadecimal. |
| `hypot(...args)` | A hipotenusa — a raiz da soma dos quadrados. |
| `id(obj)` | O endereço do objeto na memória — identidade, não igualdade. |
| `identity(x)` | Devolve o que recebeu. Serve de padrão onde se espera uma ação. |
| `includes(string, sub)` | O pedaço esta dentro do texto? |
| `index(collection, item)` | A posição do item. LEVANTA se não achar — use 'contains' antes. |
| `index_of(string, sub, start := 0)` | A posição da primeira ocorrência, ou -1. |
| `input(pergunta := '')` | input(pergunta) — uma linha do teclado, sem a quebra do fim. |
| `insert(lst, index, item)` | Insere naquela posição e devolve a mesma coleção. |
| `instanceof(instance, blueprint)` | Check if instance is of given blueprint or inherits from it. |
| `int(obj)` | Converte para Integer. Texto que não e número levanta erro. |
| `interleave(...collections)` | Intercala as coleções item a item, pulando o que faltar. |
| `invert_dict(d)` | Troca chaves por valores. Valor repetido perde o anterior. |
| `is_boolean(obj)` | O valor e Boolean? |
| `is_callable(obj)` | Da para chamar isto — ação, lambda ou embutida? |
| `is_dict(obj)` | O valor e Vault? |
| `is_empty(obj)` | Esta vazio? 'void' conta como vazio; número nunca esta. |
| `is_finite(x)` | O número e finito? 'no' para infinito e para NaN. |
| `is_float(obj)` | O valor e Float? |
| `is_inf(x)` | O número e infinito? |
| `is_integer(obj)` | O valor e Integer? 'yes' NÃO conta, embora seja 1 por dentro. |
| `is_list(obj)` | O valor e Cluster? |
| `is_nan(x)` | O valor e NaN, o 'nao e numero' dos flutuantes? |
| `is_number(obj)` | O valor e Integer ou Float? Boolean não conta. |
| `is_string(obj)` | O valor e String? |
| `is_void(obj)` | O valor e void? |
| `isalnum(string)` | Só letras e dígitos, e não vazio? |
| `isalpha(string)` | Só letras, e não vazio? |
| `isascii(string)` | Todo caractere cabe em ASCII? |
| `isdigit(string)` | Só dígitos, e não vazio? |
| `islower(string)` | Esta todo em minúsculas? |
| `isnumeric(string)` | Só caracteres numéricos — inclui fração e numeral romano. |
| `isspace(string)` | Só espaço em branco, e não vazio? |
| `istitle(string)` | Cada palavra começa com maiúscula? |
| `isupper(string)` | Esta todo em maiúsculas? |
| `items(d)` | Os pares [chave, valor], como Cluster de Clusters. |
| `join(separator, iterable)` | Cola os itens com um separador entre eles, não nas pontas. |
| `keys(d)` | As chaves, como Cluster. |
| `last(collection)` | O último item, ou void se estiver vazia. |
| `last_index_of(string, sub)` | A posição da ÚLTIMA ocorrência, ou -1. |
| `lcm(a, b)` | O menor múltiplo comum. |
| `len(obj)` | len(x) — honra '__len__' quando o objeto o declara. |
| `lerp(a, b, t)` | Interpola entre a e b: t igual a 0 da 'a', 1 da 'b', 0.5 da o meio. |
| `lines(string)` | Quebra o texto em linhas, sem os terminadores. |
| `linhagem(obj)` | Os blueprints de que este objeto descende, do próprio até a raiz. |
| `ljust(string, width, fill := ' ')` | Alinha a esquerda, preenchendo a direita até a largura. |
| `log(number, base := 2.718281828459045)` | O logaritmo. Sem base, e o natural. |
| `log10(number)` | O logaritmo de base 10. |
| `log2(number)` | O logaritmo de base 2. |
| `lower(string)` | Tudo em minúsculas. |
| `lstrip(string, chars := void)` | Tira o branco (ou os caracteres dados) do início. |
| `map(func, iterable)` | Aplica a ação a cada item e devolve um Cluster. |
| `max(...args)` | O maior — de uma coleção, dos argumentos soltos, ou por um critério. |
| `mean(data)` | A média. Coleção vazia levanta. |
| `median(data)` | O valor do meio. Com quantidade par, a média dos dois centrais. |
| `memoize(func)` | Guarda o resultado por argumento e não recalcula. |
| `merge_dicts(...dicts)` | Junta vaults. Em caso de chave repetida, o ÚLTIMO vence. |
| `min(...args)` | O menor — de uma coleção, dos argumentos soltos, ou por um critério. |
| `mode(data)` | O item mais frequente. Havendo empate, o primeiro a aparecer. |
| `none_of(func, iterable)` | A ação não vale para nenhum item? |
| `omit(d, ...keys_list)` | Uma copia SEM as chaves dadas. Não mexe no original. |
| `once(func)` | Roda uma vez só; das próximas, devolve o resultado guardado. |
| `ord(char)` | O número Unicode de uma letra. 'ord("A")' e 65. |
| `pad_end(string, length, fill := ' ')` | Preenche a direita até o comprimento pedido. |
| `pad_start(string, length, fill := ' ')` | Preenche a esquerda até o comprimento pedido. |
| `partial(func, ...partial_args)` | Fixa os primeiros argumentos e devolve uma ação que espera o resto. |
| `partition(string, sep)` | Parte no PRIMEIRO separador: [antes, separador, depois]. |
| `percentile(data, p)` | O percentil p, interpolando entre os dois vizinhos. |
| `perm(n, k := void)` | Quantas permutações de k entre n, com ordem. Sem k, e o fatorial. |
| `permutations(iterable, r := void)` | Todas as permutações, como Clusters. |
| `pick(d, ...keys_list)` | Uma copia só com as chaves pedidas. Chave ausente e ignorada. |
| `pipe_fn(...funcs)` | Compõe ações da ESQUERDA para a direita, como um pipeline. |
| `pop(lst, index := -1)` | Tira e devolve: de um cluster pela posição, de um vault pela chave. |
| `pow(base, exp)` | A potência. Devolve sempre Float — '**' preserva Integer. |
| `product(...iterables)` | O produto cartesiano das coleções. |
| `radians(degrees)` | Converte graus em radianos. |
| `randint(a, b)` | Um inteiro sorteado entre a e b, os dois INCLUSIVE. |
| `random()` | Um Float sorteado em [0, 1). |
| `range(...args)` | Um Cluster de inteiros — mesmos argumentos do 'range' usual. |
| `reduce(func, iterable, initial := void)` | Reduz a coleção a um valor. Com inicial, começa dele. |
| `regex_count(pattern, string)` | Quantas vezes o padrão aparece. |
| `regex_extract(pattern, string)` | Os grupos da primeira ocorrência, ou o casamento inteiro. |
| `regex_findall(pattern, string, flags := 0)` | Todas as ocorrências, como Cluster. |
| `regex_match(pattern, string, flags := 0)` | Casa o padrão NO INÍCIO do texto. |
| `regex_search(pattern, string, flags := 0)` | Procura o padrão em QUALQUER posição. Mesmo vault do 'regex_match'. |
| `regex_split(pattern, string, maxsplit := 0, flags := 0)` | Quebra o texto pelo padrão. |
| `regex_sub(pattern, repl, string, count := 0, flags := 0)` | Troca as ocorrências do padrão. Com 'count', só as n primeiras. |
| `regex_test(pattern, string)` | O padrão aparece no texto? Devolve só 'yes' ou 'no'. |
| `remove(lst, item)` | Apaga no lugar, e devolve a coleção. |
| `removeprefix(string, prefix)` | Tira o prefixo, se estiver la. Sem ele, devolve igual. |
| `removesuffix(string, suffix)` | Tira o sufixo, se estiver la. Sem ele, devolve igual. |
| `repeat(string, n)` | Repete o texto n vezes. |
| `repeat_val(value, n)` | Um Cluster com o mesmo valor n vezes. |
| `replace(string, old, new, count := -1)` | Troca todas as ocorrências, ou as n primeiras. |
| `repr(obj)` | O texto para quem DEPURA — o que se cola de volta no código. |
| `reverse_str(string)` | O texto de trás para frente. |
| `reversed(iterable)` | A coleção invertida, numa copia nova. |
| `rfind(string, sub, start := 0, end := void)` | A posição da última ocorrência, ou -1. |
| `rjust(string, width, fill := ' ')` | Alinha a direita, preenchendo a esquerda até a largura. |
| `rotate(lst, n)` | Gira a coleção n posições para a esquerda. |
| `round(number, digits := 0)` | Arredonda. Devolve Float, mesmo sem casas. |
| `rpartition(string, sep)` | Parte no ÚLTIMO separador: [antes, separador, depois]. |
| `rstrip(string, chars := void)` | Tira o branco (ou os caracteres dados) do fim. |
| `sample(lst, k)` | k itens sorteados, sem repetir. |
| `scan(func, iterable, initial := void)` | Como 'reduce', mas devolve TODOS os acumulados pelo caminho. |
| `set(fonte := void)` | set() / set(xs) — o conjunto vazio, ou o conjunto dos itens de xs. |
| `shuffle(lst)` | Embaralha NO LUGAR e devolve a mesma coleção. |
| `sign(x)` | 1 se positivo, -1 se negativo, 0 se zero. |
| `sin(x)` | O seno de um ângulo em radianos. |
| `sleep(milissegundos)` | Espera. O argumento esta em MILISSEGUNDOS. |
| `slice(collection, start := void, end := void, step := void)` | Um trecho, com início, fim e passo — o mesmo que 'x[a:b:c]'. |
| `some(func, iterable)` | A ação vale para ALGUM item? Coleção vazia da 'no'. |
| `sorted(iterable, chave := void, reverse := no)` | Ordena. O segundo argumento pode ser uma ação que da o critério. |
| `split(string, separator := ' ')` | Quebra o texto num separador. O padrão e o espaço. |
| `splitlines(string, keepends := no)` | Quebra em linhas. Com 'yes', guarda os terminadores. |
| `sqrt(number)` | A raiz quadrada. Recusa negativo — para esse caso, veja 'cbrt'. |
| `startswith(string, prefix)` | O texto começa com isso? |
| `stdev(data)` | O desvio padrão AMOSTRAL — divide por n-1, não por n. |
| `str(obj)` | O valor como texto. 'void' e "void", e honra 'toString'. |
| `strip(string, chars := void)` | Tira o branco (ou os caracteres dados) das duas pontas. |
| `substring(string, start, end := void)` | O trecho entre duas posições. Sem o fim, vai até o final. |
| `sum(iterable)` | A soma dos itens. |
| `swapcase(string)` | Troca maiúsculas por minúsculas e vice-versa. |
| `take(collection, n)` | Os n primeiros. Menos que n itens devolve o que houver. |
| `tan(x)` | A tangente de um ângulo em radianos. |
| `tap(func, value)` | Chama a ação com o valor e devolve o VALOR — serve para espiar um pipeline. |
| `template(string, data)` | Preenche '{chave}' com os valores de um vault. |
| `thaw(obj)` | Descongela o que 'freeze' congelou: tupla volta a Cluster. |
| `time()` | Os segundos desde 1970, como Float. |
| `timestamp()` | A data e a hora de agora, em texto ISO 8601. |
| `title(string)` | Cada palavra com a primeira letra maiúscula. |
| `to_json(obj, indent := void)` | O valor em JSON. Com 'indent', formatado. |
| `trim(string)` | Tira o branco das duas pontas. E 'strip' sem argumento. |
| `type(obj)` | O tipo, no vocabulário do DataForge. |
| `unique(lst)` | Sem repetidos, preservando a ORDEM da primeira aparição. |
| `unzip(pairs)` | O contrário de 'zip': separa os pares em duas coleções. |
| `upper(string)` | Tudo em maiúsculas. |
| `uuid()` | Um identificador único, na forma de texto. |
| `validate(value, predicate, message := 'Validation failed')` | Devolve o valor se a ação aprovar; senão levanta com a mensagem. |
| `values(d)` | Os valores, como Cluster. |
| `variance(data)` | A variância amostral — divide por n-1, como 'stdev'. |
| `vault(...args)` | Copia um Vault, ou monta um de uma lista de pares [chave, valor]. |
| `words(string)` | Quebra em palavras, por qualquer branco. |
| `zfill(string, width)` | Preenche com zeros a esquerda até a largura. |
| `zip(...iterables)` | Casa as coleções em pares. Para na mais curta. |
| `zip_with(func, ...iterables)` | Casa as coleções e aplica a ação a cada grupo. |
