"""A ponte para Java: adopt ./Classe.java.

Roda com o JDK da máquina e pula quando não há um — a ponte procura em
JAVA_HOME, no PATH, no java_home do macOS e no Homebrew.
"""
import os
import subprocess
import sys

import pytest

from dataforge import ponte_java

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

pytestmark = pytest.mark.skipif(not ponte_java.java_disponivel(),
                                reason="sem JDK nesta máquina")

FONTE = r'''
import java.util.*;

public class Calculadora {
    public static final String VERSAO = "1.0";
    public static int somar(int a, int b) { return a + b; }
    public static double somar(double a, double b) { return a + b; }
    public static long fatorial(int n) { long r = 1; for (int i = 2; i <= n; i++) r *= i; return r; }
    public static String saudar(String nome) { System.out.println("(Java) " + nome); return "olá, " + nome; }
    public static double media(double[] v) { double s = 0; for (double x : v) s += x; return s / v.length; }
    public static List<Integer> pares(int ate) { List<Integer> r = new ArrayList<>(); for (int i = 0; i <= ate; i += 2) r.add(i); return r; }
    public static Map<String, Integer> contar(String t) { Map<String, Integer> m = new TreeMap<>(); for (String p : t.split(" ")) m.merge(p, 1, Integer::sum); return m; }
    public static int dividir(int a, int b) { return a / b; }
    private double saldo;
    public Calculadora(double inicial) { saldo = inicial; }
    public double depositar(double v) { saldo += v; return saldo; }
    public String toString() { return "Calculadora(" + saldo + ")"; }
}
'''

PROGRAMA = '''adopt ./Calculadora.java as Calc
out Calc.VERSAO
out Calc.somar(2, 3), Calc.somar(2.5, 0.25)
out Calc.fatorial(20)
out "antes"
out Calc.saudar("Ana")
out "depois"
out Calc.media([7.0, 8.5, 10.0])
out Calc.pares(6), Calc.contar("a b a")
c := Calc.Calculadora(100.0)
out c.depositar(50.5), c
monitor:
    Calc.dividir(1, 0)
handle Error as e:
    out "pegou:", e.mensagem
'''


def _rodar(tmp_path):
    (tmp_path / "Calculadora.java").write_text(FONTE, encoding="utf-8")
    (tmp_path / "p.df").write_text(PROGRAMA, encoding="utf-8")
    env = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1",
               DATAFORGE_CACHE=str(tmp_path / "cache"))
    r = subprocess.run([sys.executable, "-m", "dataforge", "run", "p.df"],
                       cwd=tmp_path, capture_output=True, text=True,
                       encoding="utf-8", env=env, timeout=180)
    return r


def test_a_ponte_java_de_ponta_a_ponta(tmp_path):
    r = _rodar(tmp_path)
    assert r.returncode == 0, r.stdout + r.stderr
    linhas = r.stdout.splitlines()
    assert linhas[0] == "1.0"
    # a sobrecarga escolhe int para inteiros e double para decimais
    assert linhas[1] == "5 2.75"
    assert linhas[2] == "2432902008176640000"
    # o System.out do Java sai NA ORDEM, entre os 'out' do DataForge
    assert linhas[3:6] == ["antes", "(Java) Ana", "olá, Ana"]
    assert linhas[6] == "depois"
    assert linhas[7] == "8.5"
    assert linhas[8] == "[0, 2, 4, 6] {a: 2, b: 1}"
    assert linhas[9] == "150.5 Calculadora(150.5)"
    assert linhas[10] == "pegou: ArithmeticException no Java: / by zero"


def test_erro_de_compilacao_traz_a_mensagem_do_javac(tmp_path):
    (tmp_path / "Ruim.java").write_text("public class Ruim { int x = ; }",
                                        encoding="utf-8")
    (tmp_path / "p.df").write_text("adopt ./Ruim.java as R\n", encoding="utf-8")
    env = dict(os.environ, PYTHONPATH=RAIZ, NO_COLOR="1",
               DATAFORGE_CACHE=str(tmp_path / "cache"))
    r = subprocess.run([sys.executable, "-m", "dataforge", "run", "p.df"],
                       cwd=tmp_path, capture_output=True, text=True,
                       encoding="utf-8", env=env, timeout=180)
    assert r.returncode != 0
    assert "javac" in (r.stdout + r.stderr) and "Ruim.java" in (r.stdout + r.stderr)


def test_java_exige_a_capacidade_java():
    from dataforge.stdlib.arcane_capacidade import _EXTENSOES, CAPACIDADES
    assert _EXTENSOES[".java"] == "java" and "java" in CAPACIDADES
