"""DataForge — linguagem de programação
A revolutionary language built on Python with unique syntax and keywords.
"""

#: A versão da LINGUAGEM: é a que aparece para quem usa — no
#: '--version', no REPL, no livro, no site, no 'forge.toml' dos projetos.
VERSAO = "1.0.0"

#: A versão do PACOTE no PyPI ('dataforge-lang'). Fica separada porque o
#: PyPI não deixa reaproveitar um número já publicado (1.1.0 e 1.1.1 já
#: foram), e o 'pip' e o 'dataforge atualizar' precisam de números que só
#: sobem. Ela não é mostrada a quem usa a linguagem.
__version__ = "1.1.1"
__language__ = "DataForge"
