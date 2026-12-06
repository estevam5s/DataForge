// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/livro_site.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "Gramática",
  description: "Esta é a gramática formal do DataForge, na notação EBNF (Extended Backus-Naur Form), a mesma da referência da linguagem.",
};

const blocos: Bloco[] = [
  {"p": "*Apêndice B* — do livro [DataForge: a linguagem de programação](/docs/livro), página 618 do PDF."},
  {"p": "Esta é a gramática formal do DataForge, na notação EBNF (*Extended Backus-Naur Form*), a mesma da referência da linguagem. Ela descreve quais sequências de tokens formam um programa válido."},
  {"h2": "Como ler"},
  {"table": {"head": ["Notação", "Significa"], "rows": [["`a = b c ;`", "a regra `a` é `b` seguido de `c`"], ["`\"texto\"`", "o texto literal, como aparece no programa"], ["`a \\", "b`", "`a` ou `b`"], ["`[ a ]`", "`a` é opcional"], ["`{ a }`", "`a` repetido zero ou mais vezes"], ["`( a b )`", "agrupamento"], ["`NEWLINE`, `INDENT`, `DEDENT`", "os tokens de fim de linha e de recuo"], ["`(* … *)`", "comentário"]]}},
  {"p": "As regras de expressão vão da precedência mais baixa (`pipeline`) para a mais alta (`primário`): cada uma lê os seus operandos pela regra seguinte, exatamente como o parser recursivo descendente do [capítulo 39, “Por dentro do interpretador”](/docs/livro/39-interpretador)."},
  {"h2": "A gramática completa"},
  { code: `programa       = { instrução } ;

instrução      = decl_var | decl_destr | decl_steady | decl_shadow
                 | decl_static
               | decl_ação | decl_blueprint | decl_trait | decl_contract
               | decl_augment | decl_record | decl_enum | decl_tipo
               | expects | promises
               | adopt | relay
               | condicional | seleção_match | laço
               | bloco_erro | concorrência
               | out | emit | yield | halt | skip | trigger | assert
               | delete | wait | inspect | expressão ;

decl_var       = identificador [ ":" tipo ] ":=" expressão
               | alvo ( "+=" | "-=" | "*=" | "/=" | "%=" ) expressão ;
decl_destr     = alvos_pos ":=" expressão { "," expressão }
               | "{" alvos_nom "}" ":=" expressão ;
alvos_pos      = alvo_destr { "," alvo_destr } ;
alvos_nom      = alvo_destr { "," alvo_destr } ;
alvo_destr     = [ "..." ] identificador ;

decl_record    = "record" identificador [ genéricos ] ":" NEWLINE INDENT
                 { campo_record | decl_ação } DEDENT ;
campo_record   = identificador ":" tipo [ ":=" expressão ] NEWLINE ;
decl_enum      = "enum" identificador [ genéricos ] ":" NEWLINE INDENT
                 { membro_enum | decl_ação } DEDENT ;
membro_enum    = identificador [ ":=" expressão ] NEWLINE ;
decl_steady    = "steady" identificador ":=" expressão ;
decl_shadow    = "shadow" identificador ":=" expressão ;
decl_static    = "static" [ "steady" ] identificador [ ":" tipo ] ":="
                 expressão ;

decl_ação      = { "mark" "@" identificador [ "(" args ")" ] }
                 [ "overload" ] [ "async"
                   | "stream" ] "action" identificador
                 [ genéricos ] "(" [ params ] ")" [ "->" tipo ] ":" bloco ;
decl_tipo      = [ "opaque" ] "type" Identificador [ genéricos ] ":="
                 tipo_comp
                 [ "where" expressão ] NEWLINE ;
tipo_comp      = tipo { "|" tipo } | tipo { "&" tipo } ;
tupla          = "(" [ expressão { "," expressão } [ "," ] ] ")" ;
genéricos      = "<" genérico { "," genérico } ">" ;
genérico       = Identificador [ "extends" tipo ] | NÚMERO ;
params         = param { "," param } ;
param          = identificador [ ":" tipo ] [ ":=" expressão ] ;

decl_blueprint = { "abstract" | "final" | "sealed" | "meta" }
                 "blueprint" identificador [ genéricos ] [ "(" [ params ]
                   ")" ]
                 [ "extends" nomes ] [ "with" nomes ] [ "using" nome ]
                 ":" NEWLINE INDENT { membro } DEDENT ;
membro         = { decorador } { modificador }
                 ( decl_ação | propriedade | campo | decl_blueprint
                   | decl_static )
               | "operator" operador "(" identificador ")" ":" bloco
               | "slots" nomes
               | "invariant" expressão [ "," expressão ]
               | instrução ;
modificador    = "private" | "protected" | "internal" | "static"
                 | "abstract"
               | "final" | "override" | "overload" | "exclusive"
               | "readonly" | "lazy" ;
propriedade    = ( "get" | "set" ) identificador "(" [ identificador ] ")"
                 [ "->" tipo ] ":" bloco ;
campo          = identificador ( ":" tipo [ ":=" expressão ]
                 | ":=" expressão ) ;
decl_trait     = "trait" identificador [ genéricos ] [ "extends" nomes ]
                 ":" bloco ;
decl_contract  = "contract" identificador [ genéricos ] [ "extends" nomes ]
                 ":"
                 NEWLINE INDENT { assinatura } DEDENT ;
assinatura     = [ "async" | "stream" ] "action" identificador [ genéricos ]
                 "(" [ params ] ")" [ "->" tipo ] NEWLINE
               | "get" identificador "(" ")" [ "->" tipo ] NEWLINE ;
decl_augment   = "augment" nome ":" NEWLINE INDENT { membro } DEDENT ;
expects        = "expects" expressão [ "," expressão ] ;
promises       = "promises" expressão [ "," expressão ] ;   (* no topo da
                 ação *)
before         = "before" "(" expressão ")" ;                (* dentro de
                 promises *)

adopt          = "adopt" caminho [ "as" identificador ]
               | "adopt" caminho "." seleção
               | "adopt" seleção "from" caminho
               | "adopt" "*" "from" caminho ;
adopt_dinamico = "adopt" "(" expressão ")" ;               (* expressão *)
seleção        = "{" sel_item { "," sel_item } "}" ;
sel_item       = identificador [ "as" identificador ] ;
relay          = "relay" nomes
               | "relay" "from" caminho
               | "relay" seleção "from" caminho ;
emit           = "emit" expressão { "," expressão } ;

condicional    = "given" expressão ":" bloco
                 { "orif" expressão ":" bloco }
                 [ "otherwise" ":" bloco ] ;
seleção_match  = "match" expressão ":" NEWLINE INDENT
                 { "point" padrão [ "when" expressão ] ":" bloco }
                 [ "default" ":" bloco ] DEDENT ;

padrão         = padrão_alt [ "as" identificador ] ;
padrão_alt     = padrão_base { "or" padrão_base } ;
padrão_base    = literal
               | "_"
               | identificador                          (* minúscula:
                 captura *)
               | Identificador                          (* Maiúscula: tipo
                 *)
               | Identificador "(" [ sub_padrões ] ")"  (* record por
                 posição/nome *)
               | Identificador "." nome "(" [ sub_padrões ] ")"  (* record
                 de outro módulo *)
               | Identificador { "." nome }             (* valor nomeado *)
               | "[" [ padrão_seq ] "]"
               | "{" [ padrão_mapa ] "}" ;
sub_padrões    = ( padrão | identificador ":=" padrão )
                 { "," ( padrão | identificador ":=" padrão ) } ;
padrão_seq     = ( padrão | "..." [ identificador ] )
                 { "," ( padrão | "..." [ identificador ] ) } ;
padrão_mapa    = ( primário ":" padrão | "..." [ identificador ] )
                 { "," ( primário ":" padrão | "..." [ identificador ] ) } ;

laço           = "cycle" identificador "from" expressão "to" expressão
                     [ "step" expressão ] ":" bloco
               | "cycle" identificador "in" expressão ":" bloco
               | "persist" expressão ":" bloco
               | "perform" ":" bloco "persist" expressão ;

bloco_erro     = "monitor" ":" bloco
                 { "handle" [ tipo [ "as" identificador ] | identificador ]
                   ":" bloco }
                 [ "ensure" ":" bloco ]
               | "retry" expressão ":" bloco
                 [ ( "handle" | "recover" ) [ identificador ] ":" bloco ]
               | "guard" expressão ( [ "," expressão ]
                 | "otherwise" ":" bloco )
               | "validate" expressão ( [ "," expressão ]
                 | "otherwise" ":" bloco )
               | "propagate" [ expressão ]
               | "defer" ":" bloco ;

concorrência   = "thread" ":" bloco
               | "parallel" [ "processos" | "processes" ] ":" bloco
               | "channel" identificador
               | "observe" identificador "in" expressão ":" bloco
               | "pulse" expressão [ "," expressão ] ;

expressão      = pipeline ;
pipeline       = ternário { ">>" op_pipeline } ;
ternário       = coalescência [ "given" coalescência "otherwise" ternário ]
                 ;
coalescência   = ou { "??" ou } ;
op_pipeline    = "sift"    ( identificador ":" ou | identificador )
               | "morph"   ( identificador ":" ou | identificador )
               | "distill" ( identificador [ "," ] identificador ":" ou [
                 ou ]
                           | identificador ou ) ;
ou             = e { "or" e } ;
e              = negação { "and" negação } ;
negação        = [ "not" ] comparação ;
comparação     = adição ( [ "not" ] "in" adição
                        | { op_comp adição } ) ;
adição         = multiplicação { ( "+" | "-" ) multiplicação } ;
multiplicação  = unário { ( "*" | "/" | "%" | "~/" | "//" ) unário } ;
unário         = ( "+" | "-" | "not" ) unário | potência ;
potência       = posfixo [ "**" unário ] ;
posfixo        = primário { "." nome | "?." nome
                          | "[" índice "]" | "(" args ")"
                          | "with" dicionário } ;
índice         = expressão
                 | [expressão] ":" [expressão] [ ":" [expressão] ] ;

primário       = literal | interpolada | identificador | "(" expressão ")"
               | tupla
               | lista | dicionário | lambda
               | compreensão_lista | compreensão_vault
               | "self" | "root"
               | ( "spawn" | "forge" ) posfixo
               | "typeof" unário
               | "cast" unário "as" identificador
               | "await" expressão
               | "stream" ou
               | "in" [ texto ]
               | "frame" primário
               | "train" posfixo "using" expressão
               | "predict" posfixo "using" expressão ;

lambda         = "lambda" [ params_lambda ] ( ":" | "=>" ) ou ;
interpolada    = "$" '"' { texto | "{" expressão "}" } '"' ;
lista          = "[" [ elemento { "," elemento } ] "]" ;
elemento       = expressão | "..." expressão ;
dicionário     = "{" [ par_ou_spread { "," par_ou_spread } ] "}" ;
par_ou_spread  = expressão ":" expressão | "..." expressão ;

compreensão_lista = "[" expressão cláusulas "]" ;
compreensão_vault = "{" expressão ":" expressão cláusulas "}" ;
cláusulas      = cláusula { cláusula } ;
cláusula       = "cycle" identificador { "," identificador }
                 "in" expressão [ "given" expressão ] ;

args           = ( expressão | "..." expressão
                 | identificador ":=" expressão )
                 { "," ( expressão | "..." expressão
                       | identificador ":=" expressão ) } ;

bloco          = NEWLINE INDENT { instrução } DEDENT ;`, lang: 'text' },
  {"h2": "Precedência dos operadores"},
  {"p": "Da mais alta para a mais baixa:"},
  {"table": {"head": ["Nível", "Operadores", "Associatividade"], "rows": [["1", "chamada `()`, índice `[]`, membro `.` e `?.`", "esquerda"], ["2", "`**`", "direita"], ["3", "`-x`, `+x`, `not` unário", "direita"], ["4", "`*` `/` `%` `~/` `//`", "esquerda"], ["5", "`+` `-`", "esquerda"], ["6", "comparações, `in`, `not in`", "encadeável"], ["7", "`not`", "direita"], ["8", "`and`", "esquerda"], ["9", "`or`", "esquerda"], ["10", "`??`", "esquerda"], ["11", "`a given c otherwise b`", "direita"], ["12", "`>>`", "esquerda"]]}},
  {"p": "A gramática é conferida contra o parser: o módulo `Arcane.Gramatica` traz cada produção com um exemplo que o parser de verdade precisa aceitar, e a suíte de testes da linguagem falha se algum deixar de ser aceito."},
  {"cards": [{"title": "← Apêndice A", "desc": "Palavras da linguagem", "href": "/docs/livro/a-palavras"}, {"title": "Apêndice C →", "desc": "Armadilhas", "href": "/docs/livro/c-armadilhas"}]},
];

const headings = [{ id: 'como-ler', text: "Como ler", level: 2 as const }, { id: 'a-gramatica-completa', text: "A gramática completa", level: 2 as const }, { id: 'precedencia-dos-operadores', text: "Precedência dos operadores", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"Gramática"}
      description={"Esta é a gramática formal do DataForge, na notação EBNF (Extended Backus-Naur Form), a mesma da referência da linguagem."}
      href={"/docs/livro/b-gramatica"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
