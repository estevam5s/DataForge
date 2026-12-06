import java.util.ArrayList;
import java.util.List;

/** Juros compostos e uma conta de poupança, para o exercício 460. */
public class Juros {
    public static final int CASAS = 2;

    /** O montante depois de 'meses' meses a 'taxa' ao mês. */
    public static double montante(double capital, double taxa, int meses) {
        return arredondar(capital * Math.pow(1 + taxa, meses));
    }

    /** A evolução mês a mês, como uma lista. */
    public static List<Double> evolucao(double capital, double taxa, int meses) {
        List<Double> saida = new ArrayList<>();
        for (int m = 1; m <= meses; m++) saida.add(montante(capital, taxa, m));
        return saida;
    }

    static double arredondar(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    private double saldo;

    public Juros(double inicial) { saldo = inicial; }

    public double depositar(double valor) {
        if (valor <= 0) throw new IllegalArgumentException("depósito precisa ser positivo");
        saldo = arredondar(saldo + valor);
        return saldo;
    }

    public double render(double taxa) {
        saldo = arredondar(saldo * (1 + taxa));
        return saldo;
    }

    public double getSaldo() { return saldo; }

    @Override
    public String toString() { return "Poupança(" + saldo + ")"; }
}
