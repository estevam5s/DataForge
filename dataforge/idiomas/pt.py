# -*- coding: utf-8 -*-
"""O catalogo em portugues do Brasil.

Ele nasceu dentro de 'idioma.py', que so sabia pt e en. Mora aqui desde
que a camada passou a aceitar N idiomas: um catalogo por arquivo e o
que permite alguem contribuir uma traducao sem tocar no nucleo — e o
que torna possivel carregar uma de fora, por 'DF_IDIOMA_CAMINHO'.

Duas formas, porque as mensagens tem duas formas.

INTEIRAS casa a mensagem TODA ('fullmatch'), que e o caso da grande
maioria e o mais seguro: nao ha como uma traducao escapar para dentro de
um texto que por acaso contenha a frase.

PEDACOS troca um trecho, para as mensagens compostas — a do modulo nao
encontrado carrega a lista da biblioteca inteira no fim, e a nota de um
erro de comparacao carrega a frase do CPython.

Os grupos sao NOMEADOS, e o molde os usa por nome. Numerado, inverter
dois campos numa traducao passaria calado.
"""

INTEIRAS = (
    # ── Nomes ──
    (r"'(?P<n>.+)' is not defined\.",
     "'{n}' não está definido."),
    (r"'(?P<n>.+)' is a reserved keyword and cannot be assigned to\. "
     r"Pick another name\.",
     "'{n}' é palavra reservada e não pode receber valor. Escolha outro nome."),
    (r"'(?P<n>.+)' is steady and cannot be reassigned\.",
     "'{n}' é steady e não pode ser reatribuído."),
    (r"'(?P<n>.+)' was read before it was assigned\.",
     "'{n}' foi lido antes de receber valor."),

    # ── Colecoes ──
    (r"Key \"(?P<k>.*)\" is not in this vault\.",
     'A chave "{k}" não está neste vault.'),
    (r"Index (?P<i>-?\d+) is out of range for a cluster of (?P<n>\d+) items?\.",
     "O índice {i} está fora do alcance de um cluster de {n} item(ns)."),
    (r"A (?P<t>\w+) is indexed by position, and got the key \"(?P<k>.*)\"\.",
     'Um {t} é indexado por posição, e veio a chave "{k}".'),
    (r"\[ \] on a (?P<t>\w+) takes an Integer: (?P<ex>.*)",
     "[ ] num {t} recebe um Integer: {ex}"),
    (r"if the text is JSON, read it first:  (?P<ex>.*)",
     "se o texto é JSON, leia-o antes:  {ex}"),
    (r"to look a value up by name, use a Vault",
     "para achar um valor pelo nome, use um Vault"),
    (r"A (?P<t>\w+) cannot be indexed\.",
     "Um {t} não aceita índice."),
    (r"An (?P<t>\w+) cannot be indexed\.",
     "Um {t} não aceita índice."),
    (r"Cannot cycle over (?P<t>\w+): expected a Cluster, Vault or String",
     "Não se pode percorrer um {t}: era esperado Cluster, Vault ou String"),
    (r"The (?P<t>\w+) is empty\.",
     "O {t} está vazio."),
    (r"A (?P<t>\w+) is indexed by an Integer position, and got (?:an? )?(?P<i>\w+)\.",
     "Um {t} é indexado por posição inteira, e chegou {i}."),
    (r"This collection is empty\.",
     "Esta coleção está vazia."),
    (r"This item is not in the collection\.",
     "Este item não está na coleção."),

    # ── Contas e operadores ──
    (r"Division by zero\.",
     "Divisão por zero."),
    (r"Remainder by zero\.",
     "Resto de divisão por zero."),
    (r"Cannot add Void to text\.",
     "Não se soma Void a texto."),
    (r"'(?P<op>.+)' between an? (?P<a>\w+) and an? (?P<b>\w+) "
     r"is not defined\.",
     "'{op}' entre {a} e {b} não está definido."),
    (r"'(?P<op>.+)' between an? (?P<a>\w+) and an? (?P<b>\w+) "
     r"has no answer\.",
     "'{op}' entre {a} e {b} não tem resposta."),
    (r"'(?P<op>.+)' between a Decimal and a Float is refused",
     "'{op}' entre um Decimal e um Float é recusado"),
    (r"Cannot add (?P<a>\w+) and (?P<b>\w+)",
     "Não se soma {a} com {b}"),
    (r"Cannot multiply (?P<a>\w+) by (?P<b>\w+)",
     "Não se multiplica {a} por {b}"),

    # ── Acoes ──
    (r"[Aa]ction '(?P<n>.+)' is missing argument\(s\): (?P<q>.+)",
     "a ação '{n}' está sem o(s) argumento(s): {q}"),
    (r"[Aa]ction '(?P<n>.+)' takes (?P<e>\d+) argument\(s\) but "
     r"(?P<d>\d+) (?:was|were) given",
     "a ação '{n}' recebe {e} argumento(s), e foram passados {d}"),
    (r"[Aa]ction '(?P<n>.+)' got an unexpected argument '(?P<a>.+)'",
     "a ação '{n}' recebeu um argumento que não conhece: '{a}'"),
    (r"Call stack exceeded (?P<n>\d+) frames in '(?P<f>.+)'\.",
     "A pilha de chamadas passou de {n} quadros em '{f}'."),

    # ── Membros ──
    (r"Record '(?P<r>.+)' has no field or method '(?P<m>.+)'\. "
     r"It has: (?P<tem>.*)",
     "O record '{r}' não tem campo nem método '{m}'. Tem: {tem}"),
    (r"Record '(?P<r>.+)' has no field '(?P<m>.+)'",
     "O record '{r}' não tem o campo '{m}'"),
    (r"Record '(?P<r>.+)' has no field\(s\): (?P<q>.+)",
     "O record '{r}' não tem o(s) campo(s): {q}"),
    (r"Record '(?P<r>.+)' is immutable: cannot assign to '(?P<m>.+)'\. "
     r"Build a changed copy with \"(?P<forma>.+)\"\.",
     "O record '{r}' é imutável: não se atribui a '{m}'. "
     'Faça uma cópia alterada com "{forma}".'),
    (r"Record '(?P<r>.+)' is missing field\(s\): (?P<q>.+)",
     "O record '{r}' está sem o(s) campo(s): {q}"),
    (r"'(?P<b>.+)' has no member '(?P<m>.+)'",
     "'{b}' não tem o membro '{m}'"),
    (r"Enum '(?P<e>.+)' has no member '(?P<m>.+)'\. Members: (?P<tem>.*)",
     "O enum '{e}' não tem o membro '{m}'. Membros: {tem}"),
    (r"Cannot access member '(?P<m>.+)' on (?:an? )?(?P<t>.+?)\.",
     "Não se acessa o membro '{m}' em {t}."),
    (r"Cannot read '(?P<m>.+)': the value is Void\.",
     "Não se lê '{m}': o valor é void."),
    (r"module '(?P<mod>.+)' has no '(?P<m>.+)'\.?",
     "o módulo '{mod}' não tem '{m}'"),

    # ── Chamada ──
    (r"Cannot call '(?P<n>.+)': the value is Void\.",
     "Não se chama '{n}': o valor é void."),
    (r"Cannot call method '(?P<n>.+)' on (?P<t>.+)\.",
     "Não se chama o método '{n}' em {t}."),
    (r"(?P<t>\w+) is not callable\.",
     "{t} não é chamável."),

    # ── Sintaxe ──
    (r"Unexpected (?P<t>.+) after a complete statement on the same line\. "
     r"(?P<d>.+)\.",
     "Veio {t} depois de uma instrução completa, na mesma linha. {d}."),
    (r"Unexpected (?P<t>.+) where a value was expected\.",
     "Era esperado um valor, e veio {t}."),
    (r"Unexpected token: (?P<t>\w+) \((?P<v>.*)\)",
     "Token inesperado: {t} ({v})"),
    (r"Expected (?P<q>.+) here, but found (?P<a>.+)\.",
     "Era esperado {q} aqui, mas veio {a}."),
    (r"A body written on the same line as ':' cannot continue on the "
     r"indented lines below\.",
     "Um corpo escrito na mesma linha do ':' não pode continuar nas linhas "
     "recuadas abaixo."),
    (r"Expected (?P<q>.+) after (?P<onde>.+)",
     "Era esperado {q} depois de {onde}"),
    (r"Expected (?P<q>.+)",
     "Era esperado {q}"),
    (r"Tabs are not allowed for indentation\.",
     "Tabulação não é aceita no recuo."),

    # ── Modulos ──
    (r"Circular import detected: (?P<cadeia>.+)",
     "Import circular: {cadeia}"),

    # ── O conteudo das colecoes: Cluster<T>, Vault<K, V>, Set<T> ──
    # O tipo tem '<', ',' e espaco dentro, e por isso nao casa com o '\w+'
    # dos moldes de baixo — cada forma com conteudo tem o seu.
    (r"(?P<w>.+) declared as (?P<d>(?:Cluster|Vault|Set)<.+>), but "
     r"(?P<onde>.+) is (?P<o>\w+)(?P<resto>(?: — .*)?)",
     "{w} tem o tipo {d}, mas {onde} é {o}{resto}"),
    (r"(?P<w>.+) declared as (?P<d>(?:Cluster|Vault|Set)<.+>) but got (?P<o>\w+)",
     "{w} tem o tipo {d}, e recebeu {o}"),
    (r"(?P<c>(?:Cluster|Vault|Set)<.+>) only holds (?P<t>.+), and (?P<op>.+) "
     r"got (?P<o>\w+)\.",
     "{c} só guarda {t}, e {op} recebeu {o}."),
    (r"(?P<c>(?:Cluster|Vault|Set)<.+>) cannot hold (?P<o>\w+): (?P<r>.+) is (?P<o2>\w+)",
     "{c} não guarda {o}: {r} é {o2}"),
    (r"'(?P<b>\w+)<…>' is not a collection type: only Cluster<T>, Vault<K, V> "
     r"and Set<T> declare the type of what is inside\. Annotate as '(?P<b2>\w+)'\.",
     "'{b}<…>' não é uma coleção: só Cluster<T>, Vault<K, V> e Set<T> declaram "
     "o tipo do que está dentro. Anote como '{b2}'."),
    (r"(?P<f>(?:Cluster|Vault|Set)<[^>]+>) takes one type — got (?P<n>\d+) in '(?P<t>.+)'\.",
     "{f} leva um tipo — e '{t}' tem {n}."),
    (r"(?P<f>Vault<K, V>) takes two types: the key and the value — got (?P<n>\d+) "
     r"in '(?P<t>.+)'\.",
     "{f} leva dois tipos, a chave e o valor — e '{t}' tem {n}."),

    # ── Tipos declarados ──
    (r"Declared as (?P<d>\w+) but the value is (?P<o>\w+)",
     "Declarado como {d}, e o valor é {o}"),
    (r"Parameter '(?P<p>.+)' of '(?P<f>.+)' expects (?P<d>\w+) "
     r"but got (?P<o>\w+)",
     "O parâmetro '{p}' de '{f}' espera {d}, e recebeu {o}"),
    (r"Unreachable code: the block already ended above",
     "Código inalcançável: o bloco já terminou acima"),
    (r"Variable '(?P<n>.+)' is assigned but never read",
     "A variável '{n}' recebe valor e nunca é lida"),
    # A anotação vale depois da declaração (tests/test_tipo_declarado.py).
    (r"'(?P<n>.+)' was declared as (?P<d>.+), and this assigns (?P<o>.+)",
     "'{n}' foi declarado como {d}, e esta atribuição é {o}"),
    (r"Field '(?P<c>.+)' of '(?P<b>.+)' is declared as (?P<d>.+), and this "
     r"assigns (?P<o>.+)",
     "O campo '{c}' de '{b}' foi declarado como {d}, e esta atribuição é {o}"),
    (r"Assign a (?P<d>[\w.<>, |]+)", "Atribua um {d}"),

    # ── Concorrencia ──
    (r"'(?P<p>\w+)' cannot leave a '(?P<b>parallel|thread)' block\.",
     "'{p}' não pode sair de um bloco '{b}'."),
    (r"(?P<n>\d+) thread\(s\) failed\. The errors? (?:is|are) shown above\.",
     "{n} thread(s) falharam. O erro está desenhado acima."),

    # ── O que atravessa a fronteira de modulo ──
    # Estas sao variantes proprias, e nao as mesmas do arquivo unico: a
    # aridade entre modulos diz "takes N, got M" onde a local diz "takes
    # N but M were given". Traduzir uma e esquecer a outra deixa metade
    # do 'check' de um projeto modular em ingles — que e a metade que
    # mais aparece num sistema de verdade.
    (r"'(?P<n>.+)' takes (?P<e>\d+) argument\(s\), got (?P<d>\d+)",
     "'{n}' recebe {e} argumento(s), e recebeu {d}"),

    # ── O lint (o analisador de estilo) ──
    (r"[Aa]ction '(?P<n>.+)' does not follow snake_case",
     "A ação '{n}' não segue snake_case"),
    (r"(?P<r>\w+) '(?P<n>.+)' does not follow PascalCase",
     "{r} '{n}' não segue PascalCase"),
    (r"Rename it to '(?P<n>.+)'",
     "Renomeie para '{n}'"),
    (r"Parameter '(?P<p>.+)' of action '(?P<n>.+)' is never used",
     "O parâmetro '{p}' da ação '{n}' nunca é usado"),
    (r"Remove it, or rename it to '(?P<n>.+)'",
     "Remova-o, ou renomeie para '{n}'"),
    # ── Saltos fora de lugar ──
    (r"'(?P<p>[^']+)' was used outside a loop\.",
     "'{p}' foi usado fora de um laço."),
    (r"'(?P<p>[^']+)' was used outside a loop with that label\.",
     "'{p}' foi usado fora de um laço com esse rótulo."),
    (r"'(?P<p>[^']+)' was used outside an action\.",
     "'{p}' foi usado fora de uma ação."),
    (r"No loop labelled '(?P<r>[^']+)' around this '(?P<p>\w+)'",
     "Nenhum laço chamado '{r}' em volta deste '{p}'"),
    (r"The label '(?P<r>[^']+)' is already used by an enclosing loop; "
     r"'halt (?P<r2>[^']+)' will reach this inner one",
     "O rótulo '{r}' já é de um laço de fora; 'halt {r2}' vai alcançar este, o de dentro"),
    ("'(?P<b>[^']+)' broke an invariant after construction: (?P<r>[\\s\\S]+)",
     "'{b}' violou uma invariante ao ser criado: {r}"),
    ("'(?P<b>[^']+)' broke an invariant after '(?P<m>[^']+)': (?P<r>[\\s\\S]+)",
     "'{b}' violou uma invariante depois de '{m}': {r}"),
    ("Precondition of '(?P<a>[^']+)' failed: (?P<r>[\\s\\S]+)",
     "A pré-condição de '{a}' falhou: {r}"),
    ("'(?P<c>[^']+)' is private and was accessed outside any blueprint\\. Only '(?P<b>[^']+)' can read it\\.",
     "'{c}' é privado e foi acessado de fora de qualquer blueprint. Só '{b}' pode lê-lo."),
    ('(?P<c>\\w+<.+>) only holds (?P<t>[^,]+), and (?P<op>\\w+) got (?P<o>\\w+)\\.',
     "{c} só guarda {t}, e '{op}' recebeu {o}."),
    ("variable '(?P<n>[^']+)' declared as (?P<t>.+?) but (?P<v>.+) breaks its rule: (?P<r>.+)",
     "a variável '{n}' tem o tipo {t}, e {v} quebra a regra dele: {r}"),
    ('(?P<t>\\w+)\\(…\\) declared as (?P<t2>\\S+) but (?P<v>.+) breaks its rule: (?P<r>.+)',
     '{t}(…) recebeu {v}, que quebra a regra de {t2}: {r}'),
    ("field '(?P<f>[^']+)' of (?P<b>\\S+) declared as (?P<t>.+?) but got (?P<o>\\w+)",
     "o campo '{f}' de {b} tem o tipo {t}, e recebeu {o}"),
    ("parameter '(?P<p>[^']+)' of action '(?P<a>[^']+)' is a (?P<t>\\w+), and (?P<t2>\\w+) extends (?P<l>\\w+) — but got (?P<o>\\w+)",
     "o parâmetro '{p}' da ação '{a}' é um {t}, e {t2} estende {l}, mas recebeu {o}"),
    ("module '(?P<m>[^']+)' has no '(?P<n>[^']+)'\\.",
     "o módulo '{m}' não tem '{n}'."),
    ("'(?P<m>[^']+)' needs the '(?P<c>[^']+)' capability, and this vault did not grant it\\.",
     "'{m}' precisa da capacidade '{c}', e este cofre não a concedeu."),
    ("'(?P<n>[^']+)' is a reserved keyword and cannot be a parameter name \\(try '(?P<s>[^']+)' or a longer word\\)\\. Pick another name\\.",
     "'{n}' é palavra reservada e não pode ser nome de parâmetro (tente '{s}' ou uma palavra mais longa)."),
    ("Blueprint '(?P<b>[^']+)' does not implement (?P<n>\\d+) abstract methods?:\\n(?P<lista>[\\s\\S]*?)\\n    Implement (?:it|them), or mark '(?P<b2>[^']+)' as 'abstract blueprint' if it is not meant to be spawned directly\\.",
     "O blueprint '{b}' não implementa {n} método(s) abstrato(s):\n{lista}\n    Implemente, ou marque '{b2}' como 'abstract blueprint' se ele não deve ser instanciado."),
    ("'override' promises that this member replaces an inherited one",
     "'override' promete que este membro substitui um herdado"),
    ("'halt' leaves the loop it is in\\. Outside a 'cycle', 'persist' or 'perform', there is nothing to leave\\.\\n    To end the program, use 'yield' inside an action, or just let it reach the end\\.",
     "'halt' sai do laço em que está. Fora de um 'cycle', 'persist' ou 'perform', não há de onde sair.\n    Para encerrar o programa, use 'yield' dentro de uma ação, ou deixe-o chegar ao fim."),
    ('if the recursion is infinite, the base case never matched; if it is legitimate, a tree this deep needs one of the two ways out',
     'se a recursão é infinita, o caso base nunca casou; se é legítima, uma árvore tão funda precisa de uma das duas saídas'),
    ("1\\. make it a TAIL call — 'yield f\\(…\\)' as the whole return reuses ONE frame and has no ceiling:\\n(?P<ex>[\\s\\S]*?)\\n    2\\. or turn it into a 'cycle' with an explicit stack — a cluster of what is left to visit",
     "1. faça dela uma chamada de CAUDA — 'yield f(…)' como o retorno inteiro reusa UM quadro e não tem teto:\n{ex}\n    2. ou transforme-a num 'cycle' com uma pilha explícita — um cluster do que falta visitar"),
    ('remember the last index is len\\(x\\) - 1, not len\\(x\\)',
     'lembre que o último índice é len(x) - 1, e não len(x)'),
    ('This loop never runs: it counts up from (?P<a>\\S+) to (?P<b>\\S+)',
     'Este laço nunca roda: ele conta para cima, de {a} até {b}'),
    ('To count down, say  step -1  — or swap the bounds to from (?P<b>\\S+) to (?P<a>\\S+)',
     'Para contar para baixo, use  step -1  — ou inverta os limites: from {b} to {a}'),
    ('Track it in an issue, or resolve it',
     'Registre numa tarefa, ou resolva'),
    ('circular import: (?P<c>.+)',
     'importação circular: {c}'),
    ('move the shared part into a third module',
     'mova a parte compartilhada para um terceiro módulo'),
    ('Change the annotation to (?P<t>\\S+) or fix the value',
     'Troque a anotação para {t}, ou corrija o valor'),
    ("Parameter '(?P<p>[^']+)' of '(?P<a>[^']+)' declared as (?P<t>\\S+), and (?P<v>.+) breaks its rule: (?P<r>.+)",
     "O parâmetro '{p}' de '{a}' tem o tipo {t}, e {v} quebra a regra dele: {r}"),
    ("Parameter '(?P<p>[^']+)' of '(?P<a>[^']+)' declared as (?P<t>.+?) but the value is (?P<v>.+)",
     "O parâmetro '{p}' de '{a}' tem o tipo {t}, e o valor é {v}"),
    ('Use one of: (?P<o>.+)',
     'Use um destes: {o}'),
    ("Undefined name '(?P<n>[^']+)'",
     "O nome '{n}' não está definido"),
    ("Index (?P<i>-?\\d+) is out of range: '(?P<n>[^']+)' has (?P<k>\\d+) item\\(s\\)",
     "O índice {i} está fora do alcance: '{n}' tem {k} item(ns)"),
    ('(?P<t>\\w+) is a (?P<b>\\w+) where (?P<r>.+)',
     '{t} é um {b} em que {r}'),
    ("'halt' leaves the loop it is in\\. Outside a 'cycle', 'persist' or 'perform', there is nothing to leave\\.",
     "'halt' sai do laço em que está. Fora de um 'cycle', 'persist' ou 'perform', não há de onde sair."),
    ("To end the program, use 'yield' inside an action, or just let it reach the end\\.",
     "Para encerrar o programa, use 'yield' dentro de uma ação, ou deixe-o chegar ao fim."),
    ("'(?P<m>[^']+)' is marked override, but no parent, trait or contract has a method '(?P<n>[^']+)'\\.",
     "'{m}' está marcado como override, mas nenhuma mãe, trait ou contrato tem um método '{n}'."),
)

#: Trechos, para as mensagens compostas e para nota/dica.
PEDACOS = (
    (r"^Module '(?P<m>[^']+)' not found\.",
     "Módulo '{m}' não encontrado."),
    (r"Looked in the standard library, next to (?P<a>\S+), and in "
     r"forge_modules/\.",
     "Procurei na biblioteca padrão, ao lado de {a} e em forge_modules/."),
    (r"No packages installed — try 'dataforge add <package>'\.",
     "Nenhum pacote instalado — tente 'dataforge add <pacote>'."),
    (r"Standard library:", "Biblioteca padrão:"),
    (r"Did you mean '(?P<n>[^']+)'\?", "Você quis dizer '{n}'?"),
    (r"^did you mean '(?P<n>[^']+)'\?", "você quis dizer '{n}'?"),
    (r"\ba name\b", "um nome"), (r"\bthe name '", "o nome '"),
    (r"\bthe number (?P<n>\S+)", "o número {n}"),
    (r"\bthe end of the line\b", "o fim da linha"),
    (r"\bthe end of the file\b", "o fim do arquivo"),
    (r"\bthe end of the block\b", "o fim do bloco"),
    (r"\ban indented block\b", "um bloco recuado"),
    (r" between key and value$", " entre a chave e o valor"),
    (r"Put each statement on its own line", "Ponha cada instrução na sua própria linha"),
    (r"^move the first statement to its own line, indented like the others$",
     "passe a primeira instrução para a linha de baixo, recuada como as outras"),
    (r"^Fields: ", "Campos: "),
    (r"^it offers: ", "ele oferece: "),
    (r"^declared in (?P<a>.+) line (?P<l>\d+)$",
     "declarada em {a}, linha {l}"),
    (r"^It has: ", "Tem: "),
    (r"^Members: ", "Membros: "),
    (r"Pick another name\.?", "Escolha outro nome."),
    (r"^variable '(?P<n>[^']+)'", "a variável '{n}'"),
    (r"^parameter '(?P<p>[^']+)' of action '(?P<f>[^']+)'",
     "o parâmetro '{p}' da ação '{f}'"),
    (r"^return value of action '(?P<f>[^']+)'", "o valor devolvido pela ação '{f}'"),
    (r"^field '(?P<c>[^']+)' of '(?P<b>[^']+)'", "o campo '{c}' de '{b}'"),
    # O resto da frase de "<quem> declared as X but got Y". O começo tem
    # pedaço próprio (variável, parâmetro, campo, valor devolvido), e sem
    # este o relatório saía "a variável 'x' declared as Integer but got
    # String" — meio em cada idioma. Neutro de gênero ("tem o tipo"), porque
    # o sujeito pode ser a variável, o parâmetro ou o campo.
    (r" declared as (?P<d>[\w.|<>, ()\"']+?) but got (?P<o>\w+)$",
     " tem o tipo {d}, e recebeu {o}"),
    # Pedaço, e não mensagem inteira: dentro de um 'monitor' a dica ganha
    # o sufixo "(dentro de um 'monitor' …)", e o molde inteiro não casaria.
    (r"^Assign a (?P<d>[\w.<>, |]+), or declare a new name — an annotation "
     r"holds for every assignment after it, not just the first",
     "Atribua um {d}, ou use um nome novo — a anotação vale para toda "
     "atribuição depois dela, e não só para a primeira"),
    (r"the value at key (?P<k>\S+)", "o valor na chave {k}"),
    (r"the value of the key (?P<k>\S+)", "o valor da chave {k}"),
    (r"the key (?P<k>\S+)", "a chave {k}"),
    (r"the item of (?P<m>\w+)", "o item de {m}"),
    (r"the assigned (?P<o>item|value)", "o valor atribuído"),
    (r"(?<!\w)an item(?!\w)", "um item"),
    (r"every item has to be a (?P<t>.+?)(?:;| —) (?:widen the annotation \(Any accepts "
     r"everything\) or fix the value|fix the value, or widen the annotation \(Any "
     r"accepts everything\))",
     "todo item precisa ser {t} — corrija o valor, ou alargue a anotação (Any aceita tudo)"),
    (r"every key has to be a (?P<t>.+)", "toda chave precisa ser {t}"),
    (r"insert a (?P<t>.+), or widen the annotation \(Any accepts everything\)",
     "insira um {t}, ou alargue a anotação (Any aceita tudo)"),

    # ── O que o CPython escreve, e que sobrevive a '_traduzir_tipos' ──
    # Ela troca o NOME do tipo; a frase em volta continua inglesa.
    (r"object of type '(?P<t>\w+)' has no len\(\)",
     "{t} não tem tamanho"),
    (r"must be real number, not (?P<t>\w+)",
     "precisa de um número real, e recebeu {t}"),
    (r"bad operand type for abs\(\): '(?P<t>\w+)'",
     "abs() não se aplica a {t}"),
    (r"can't multiply sequence by non-(?P<t>\w+)",
     "não se repete uma sequência por algo que não é {t}"),
    (r"unsupported operand type\(s\) for (?P<op>\S+): '(?P<a>\w+)' and "
     r"'(?P<b>\w+)'",
     "'{op}' não se aplica entre {a} e {b}"),
    (r"'(?P<op>\S+)' not supported between instances of '(?P<a>\w+)' and "
     r"'(?P<b>\w+)'",
     "'{op}' não se aplica entre {a} e {b}"),

    (r"^first: ", "o primeiro: "),
    (r"\ba caught error \((?P<t>\w+)\)", "um erro capturado ({t})"),
    (r"\bcaught error \((?P<t>\w+)\)", "erro capturado ({t})"),
    (r"to catch the error with 'handle', use 'parallel', which waits for "
     r"its statements",
     "para pegar o erro com 'handle', use 'parallel', que espera as "
     "instruções"),
    (r"each statement of 'parallel' runs in its own thread, so there is no "
     r"loop or action around it to end",
     "cada instrução de 'parallel' roda na própria thread, e não há laço "
     "nem ação em volta para encerrar"),
    (r"decide inside the statement, or move the loop out of 'parallel'",
     "decida dentro da instrução, ou tire o laço de dentro do 'parallel'"),

    # ── Os rotulos da seta, sob o trecho de codigo ──
    (r"^key read here$", "a chave foi lida aqui"),
    (r"^nothing to read$", "não há o que ler"),
    (r"^out of range$", "fora do alcance"),
    (r"^used here$", "usado aqui"),

    # ── Notas ──
    (r"this name was never assigned in any enclosing scope",
     "este nome nunca recebeu valor em nenhum escopo ao redor"),
    (r"'(?P<t>\w+)' object does not support item assignment",
     "um {t} não aceita escrita por índice"),
    (r"the vault has (?P<n>\d+) keys?:",
     "o vault tem {n} chave(s):"),
    (r"there is a similar key: \"(?P<k>.*)\"",
     'há uma chave parecida: "{k}"'),
    (r"this vault is empty",
     "este vault está vazio"),
    (r"valid indexes go from (?P<a>-?\d+) to (?P<b>-?\d+), or "
     r"(?P<c>-?\d+) to (?P<d>-?\d+) from the end",
     "os índices válidos vão de {a} a {b}, ou de {c} a {d} a partir do fim"),
    (r"the right side evaluated to 0",
     "o lado direito resultou em 0"),
    (r"the left side evaluated to 'void'",
     "o lado esquerdo resultou em 'void'"),
    (r"the right side evaluated to 'void'",
     "o lado direito resultou em 'void'"),
    (r"something before this returned 'void'",
     "algo antes disto devolveu 'void'"),
    (r"Only Cluster, Vault, String and record accept \[ \]\.",
     "Só Cluster, Vault, String e record aceitam [ ]."),
    (r"'steady' declares a value that never changes",
     "'steady' declara um valor que nunca muda"),

    # ── Dicas ──
    (r"use  valor \?\? padrao  for a fallback, or check first with  "
     r"vault\.has\(chave\)",
     "use  valor ?? padrao  para um padrão, ou confira antes com  "
     "vault.has(chave)"),
    (r"did you mean vault\[\"(?P<k>.*)\"\]\?",
     'você quis dizer vault["{k}"]?'),
    (r"fill it before reading, or use \?\? for a fallback value",
     "preencha antes de ler, ou use ?? para um valor padrão"),
    (r"when the input may not be a number, check first with "
     r"isdigit\(x\), or catch ConversionError with monitor/handle",
     "quando a entrada pode não ser um número, confira antes com "
     "isdigit(x), ou capture ConversionError com monitor/handle"),
    (r"use a different name for the new value, or declare '(?P<n>[^']+)' "
     r"with ':=' instead of 'steady' if it does need to change",
     "use outro nome para o valor novo, ou declare '{n}' com ':=' em vez "
     "de 'steady' se ele precisa mudar"),
    (r"a missing value does not become text\. Give it a default:\n"
     r"    \"Ola, \" \+ \(nome \?\? \"\"\)\n"
     r"or interpolate it on purpose \(\$\"\.\.\.\"\), which shows the word void",
     "um valor ausente não vira texto. Dê um padrão a ele:\n"
     "    \"Olá, \" + (nome ?? \"\")\n"
     "ou interpole-o de propósito ($\"...\"), o que mostra a palavra void"),
    (r"use  x\[-1\]  for the last item",
     "use  x[-1]  para o último item"),
    (r"guard the divisor first:",
     "proteja o divisor antes:"),
    (r"assign it before using:",
     "atribua antes de usar:"),
    (r"remember DataForge assigns with ':=', not '='",
     "lembre que DataForge atribui com ':=', não com '='"),
    (r"Pass a (?P<t>\w+)", "Passe {t}"),
    (r"Build it as ", "Construa como "),
    (r"Call it as ", "Chame como "),
    (r"use  \?\.  to stop safely:", "use  ?.  para parar em segurança:"),
    (r"or a default:", "ou um padrão:"),
    (r"Remove this line or move it before the "
     r"'yield'/'halt'/'skip'",
     "Remova esta linha, ou mova-a para antes do 'yield'/'halt'/'skip'"),
    (r"Remove it, or rename it to '(?P<n>[^']+)' to say it is on purpose",
     "Remova-a, ou renomeie para '{n}' para dizer que é de propósito"),
    (r"Check the divisor before dividing",
     "Confira o divisor antes de dividir"),
    (r"\(inside a 'monitor' or 'expect', so this is only a warning\)",
     "(dentro de um 'monitor' ou 'expect', por isso é só um aviso)"),
    (r"^Labels around this line: ", "Rótulos em volta desta linha: "),
    (r"^Name the loop first:  ", "Dê nome ao laço antes:  "),
    (r"^Give each nested loop its own label$", "Dê a cada laço aninhado um rótulo próprio"),
)
