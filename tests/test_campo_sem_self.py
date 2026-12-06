"""lint: um método que lê a variável de fora com o nome de um campo.

Achado escrevendo o capítulo de blueprints do livro: 'yield self.saldo *
taxa' usava a taxa do topo do arquivo, e não a da conta, sem aviso.
"""
from dataforge.lexer import tokenize
from dataforge.linter import lint_program
from dataforge.parser import parse


def _avisos(fonte):
    return [d for d in lint_program(parse(tokenize(fonte))) if d.code == "campo-sem-self"]


def test_avisa_quando_o_campo_perde_o_self():
    fonte = ("taxa := 0.1\n"
             "blueprint Conta(saldo, taxa):\n"
             "    action rendimento():\n"
             "        yield self.saldo * taxa\n")
    avisos = _avisos(fonte)
    assert len(avisos) == 1 and avisos[0].line == 4


def test_cala_com_self_com_parametro_e_com_variavel_do_metodo():
    fonte = ("taxa := 0.1\n"
             "blueprint Conta(saldo, taxa):\n"
             "    action a():\n"
             "        yield self.saldo * self.taxa\n"
             "    action b(taxa):\n"
             "        yield taxa\n"
             "    action c():\n"
             "        cycle taxa in [1, 2]:\n"
             "            out taxa\n")
    assert _avisos(fonte) == []


def test_cala_quando_nao_ha_variavel_de_fora():
    # sem 'taxa' no topo o nome solto não existe, e o 'check' já acusa
    fonte = ("blueprint Conta(saldo, taxa):\n"
             "    action r():\n"
             "        yield taxa\n")
    assert _avisos(fonte) == []
