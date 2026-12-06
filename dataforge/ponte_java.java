// O lado Java da ponte do DataForge (dataforge/ponte_java.py).
//
// Um processo 'java' que lê pedidos em JSON, um por linha, e responde
// também em JSON. Escrito em Java 8 puro — sem bibliotecas, porque a
// ponte não pode exigir Maven nem um jar de JSON para existir. Por isso o
// JSON é lido e escrito aqui mesmo, à mão: é pequeno e cobre o que a
// ponte troca.
//
// Operações:
//   importar  {pasta, classe}        carrega a classe e lista o que é público
//   estatico  {ref, nome, args}      chama um método estático
//   construir {ref, args}            'new Classe(args)'
//   invocar   {ref, nome, args}      chama um método de instância
//   ler       {ref, nome}            lê um campo público
//   texto     {ref}                  toString()
//   soltar    {ref}                  libera a referência
//
// O System.out do programa do usuário vira o evento {"saida": "..."}: é
// o mesmo canal das respostas, e uma linha impressa no meio de uma
// resposta corromperia o protocolo.

import java.io.*;
import java.lang.reflect.*;
import java.net.URL;
import java.net.URLClassLoader;
import java.util.*;

public class DataForgePonte {

    static PrintStream canal;
    static final Map<Long, Object> refs = new HashMap<Long, Object>();
    static long proximo = 1;
    static final Map<String, ClassLoader> carregadores = new HashMap<String, ClassLoader>();

    public static void main(String[] args) throws Exception {
        canal = new PrintStream(new FileOutputStream(FileDescriptor.out), true, "UTF-8");
        PrintStream saidaDoUsuario = new PrintStream(new OutputStream() {
            private final ByteArrayOutputStream acumulado = new ByteArrayOutputStream();
            public synchronized void write(int b) {
                acumulado.write(b);
                if (b == '\n') flush();
            }
            public synchronized void flush() {
                if (acumulado.size() == 0) return;
                String texto;
                try { texto = acumulado.toString("UTF-8"); } catch (Exception e) { texto = acumulado.toString(); }
                acumulado.reset();
                Map<String, Object> m = new LinkedHashMap<String, Object>();
                m.put("saida", texto);
                enviar(m);
            }
        }, true, "UTF-8");
        System.setOut(saidaDoUsuario);

        Map<String, Object> pronto = new LinkedHashMap<String, Object>();
        pronto.put("pronto", true);
        pronto.put("java", System.getProperty("java.version"));
        enviar(pronto);

        BufferedReader entrada = new BufferedReader(new InputStreamReader(System.in, "UTF-8"));
        String linha;
        while ((linha = entrada.readLine()) != null) {
            if (linha.trim().isEmpty()) continue;
            Map<String, Object> resposta = new LinkedHashMap<String, Object>();
            Object id = null;
            try {
                @SuppressWarnings("unchecked")
                Map<String, Object> pedido = (Map<String, Object>) new Leitor(linha).valor();
                id = pedido.get("id");
                resposta.put("id", id);
                resposta.putAll(atender(pedido));
                resposta.put("ok", true);
            } catch (Throwable erro) {
                Throwable causa = erro;
                while ((causa instanceof InvocationTargetException) && causa.getCause() != null) {
                    causa = causa.getCause();
                }
                resposta.put("id", id);
                resposta.put("ok", false);
                resposta.put("tipo", causa.getClass().getSimpleName());
                resposta.put("erro", String.valueOf(causa.getMessage()));
            }
            System.out.flush();
            enviar(resposta);
        }
    }

    static synchronized void enviar(Map<String, Object> m) {
        canal.println(escrever(m));
        canal.flush();
    }

    // ── as operações ──

    static Map<String, Object> atender(Map<String, Object> p) throws Exception {
        String op = (String) p.get("op");
        Map<String, Object> r = new LinkedHashMap<String, Object>();
        if ("importar".equals(op)) {
            String pasta = (String) p.get("pasta");
            ClassLoader cl = carregadores.get(pasta);
            if (cl == null) {
                cl = new URLClassLoader(new URL[]{new File(pasta).toURI().toURL()},
                                        DataForgePonte.class.getClassLoader());
                carregadores.put(pasta, cl);
            }
            Class<?> c = Class.forName((String) p.get("classe"), true, cl);
            List<Object> estaticos = new ArrayList<Object>();
            Set<String> vistos = new TreeSet<String>();
            for (Method m : c.getMethods()) {
                if (Modifier.isStatic(m.getModifiers()) && m.getDeclaringClass() == c
                        && !m.getName().equals("main") && vistos.add(m.getName())) {
                    estaticos.add(m.getName());
                }
            }
            List<Object> campos = new ArrayList<Object>();
            for (Field f : c.getFields()) {
                if (Modifier.isStatic(f.getModifiers())) campos.add(f.getName());
            }
            r.put("ref", guardar(c));
            r.put("estaticos", estaticos);
            r.put("campos", campos);
        } else if ("estatico".equals(op)) {
            Class<?> c = (Class<?>) refs.get(numero(p.get("ref")));
            r.put("valor", paraJson(chamar(c, null, (String) p.get("nome"), lista(p.get("args")))));
        } else if ("construir".equals(op)) {
            Class<?> c = (Class<?>) refs.get(numero(p.get("ref")));
            r.put("valor", paraJson(construir(c, lista(p.get("args")))));
        } else if ("invocar".equals(op)) {
            Object alvo = refs.get(numero(p.get("ref")));
            r.put("valor", paraJson(chamar(alvo.getClass(), alvo, (String) p.get("nome"), lista(p.get("args")))));
        } else if ("ler".equals(op)) {
            Object alvo = refs.get(numero(p.get("ref")));
            Class<?> c = alvo instanceof Class ? (Class<?>) alvo : alvo.getClass();
            Field f = c.getField((String) p.get("nome"));
            r.put("valor", paraJson(f.get(alvo instanceof Class ? null : alvo)));
        } else if ("membros".equals(op)) {
            Object alvo = refs.get(numero(p.get("ref")));
            Set<String> nomes = new TreeSet<String>();
            for (Method m : alvo.getClass().getMethods()) {
                if (!Modifier.isStatic(m.getModifiers()) && m.getDeclaringClass() != Object.class) nomes.add(m.getName());
            }
            for (Field f : alvo.getClass().getFields()) nomes.add(f.getName());
            r.put("valor", new ArrayList<Object>(nomes));
        } else if ("texto".equals(op)) {
            r.put("valor", String.valueOf(refs.get(numero(p.get("ref")))));
        } else if ("soltar".equals(op)) {
            refs.remove(numero(p.get("ref")));
        } else {
            throw new IllegalArgumentException("operação desconhecida: " + op);
        }
        return r;
    }

    static long guardar(Object o) {
        long id = proximo++;
        refs.put(id, o);
        return id;
    }

    static long numero(Object o) { return ((Number) o).longValue(); }

    @SuppressWarnings("unchecked")
    static List<Object> lista(Object o) { return o == null ? new ArrayList<Object>() : (List<Object>) o; }

    // ── escolher o método: o nome, a quantidade, e se cada argumento cabe ──

    static Object chamar(Class<?> c, Object alvo, String nome, List<Object> args) throws Exception {
        Method melhor = null;
        Object[] convertidos = null;
        int melhorCusto = Integer.MAX_VALUE;
        for (Method m : c.getMethods()) {
            if (!m.getName().equals(nome) || m.getParameterTypes().length != args.size()) continue;
            if ((alvo == null) != Modifier.isStatic(m.getModifiers())) continue;
            int[] custo = new int[1];
            Object[] tentativa = converter(m.getParameterTypes(), args, custo);
            if (tentativa != null && custo[0] < melhorCusto) {
                melhor = m; convertidos = tentativa; melhorCusto = custo[0];
            }
        }
        if (melhor == null) {
            throw new NoSuchMethodException("nenhum método '" + nome + "' de " + c.getSimpleName()
                + " aceita " + args.size() + " argumento(s) desses tipos");
        }
        return melhor.invoke(alvo, convertidos);
    }

    static Object construir(Class<?> c, List<Object> args) throws Exception {
        for (Constructor<?> k : c.getConstructors()) {
            if (k.getParameterTypes().length != args.size()) continue;
            int[] custo = new int[1];
            Object[] conv = converter(k.getParameterTypes(), args, custo);
            if (conv != null) return k.newInstance(conv);
        }
        throw new NoSuchMethodException("nenhum construtor de " + c.getSimpleName()
            + " aceita " + args.size() + " argumento(s) desses tipos");
    }

    static Object[] converter(Class<?>[] tipos, List<Object> args, int[] custo) {
        Object[] saida = new Object[tipos.length];
        for (int i = 0; i < tipos.length; i++) {
            Object a = deJson(args.get(i));
            Class<?> t = tipos[i];
            if (a == null) {
                if (t.isPrimitive()) return null;
                saida[i] = null; continue;
            }
            if ((t == int.class || t == Integer.class) && a instanceof Long) {
                long v = (Long) a;
                if (v < Integer.MIN_VALUE || v > Integer.MAX_VALUE) return null;
                saida[i] = (int) v;
            } else if ((t == long.class || t == Long.class) && a instanceof Long) {
                saida[i] = a; custo[0] += 1;
            } else if ((t == double.class || t == Double.class) && a instanceof Number) {
                saida[i] = ((Number) a).doubleValue(); custo[0] += a instanceof Long ? 3 : 0;
            } else if ((t == float.class || t == Float.class) && a instanceof Number) {
                saida[i] = ((Number) a).floatValue(); custo[0] += 4;
            } else if ((t == short.class || t == Short.class) && a instanceof Long) {
                saida[i] = ((Long) a).shortValue(); custo[0] += 2;
            } else if ((t == byte.class || t == Byte.class) && a instanceof Long) {
                saida[i] = ((Long) a).byteValue(); custo[0] += 2;
            } else if ((t == boolean.class || t == Boolean.class) && a instanceof Boolean) {
                saida[i] = a;
            } else if ((t == char.class || t == Character.class) && a instanceof String && ((String) a).length() == 1) {
                saida[i] = ((String) a).charAt(0);
            } else if (t == String.class && a instanceof String) {
                saida[i] = a;
            } else if (t.isArray() && a instanceof List) {
                List<?> l = (List<?>) a;
                Class<?> elem = t.getComponentType();
                Object arr = Array.newInstance(elem, l.size());
                Class<?>[] tiposElem = new Class<?>[l.size()];
                Arrays.fill(tiposElem, elem);
                Object[] convElem = converter(tiposElem, new ArrayList<Object>(l), custo);
                if (convElem == null) return null;
                for (int k = 0; k < l.size(); k++) Array.set(arr, k, convElem[k]);
                saida[i] = arr;
            } else if (t.isAssignableFrom(a.getClass())) {
                saida[i] = a; custo[0] += 5;
            } else {
                return null;
            }
        }
        return saida;
    }

    // ── os valores entre os dois lados ──

    @SuppressWarnings("unchecked")
    static Object deJson(Object o) {
        if (o instanceof Map && ((Map<String, Object>) o).containsKey("$ref")) {
            return refs.get(numero(((Map<String, Object>) o).get("$ref")));
        }
        return o;
    }

    static Object paraJson(Object o) {
        if (o == null || o instanceof String || o instanceof Boolean) return o;
        if (o instanceof Character) return String.valueOf(o);
        if (o instanceof Double || o instanceof Float) {
            double d = ((Number) o).doubleValue();
            if (Double.isNaN(d) || Double.isInfinite(d)) {
                Map<String, Object> m = new LinkedHashMap<String, Object>();
                m.put("$numero", Double.isNaN(d) ? "nan" : (d > 0 ? "inf" : "-inf"));
                return m;
            }
            return new Decimal(d);
        }
        if (o instanceof Number) return ((Number) o).longValue();
        if (o.getClass().isArray()) {
            List<Object> l = new ArrayList<Object>();
            for (int i = 0; i < Array.getLength(o); i++) l.add(paraJson(Array.get(o, i)));
            return l;
        }
        if (o instanceof Collection) {
            List<Object> l = new ArrayList<Object>();
            for (Object x : (Collection<?>) o) l.add(paraJson(x));
            return l;
        }
        if (o instanceof Map) {
            Map<String, Object> m = new LinkedHashMap<String, Object>();
            for (Map.Entry<?, ?> e : ((Map<?, ?>) o).entrySet()) m.put(String.valueOf(e.getKey()), paraJson(e.getValue()));
            return m;
        }
        Map<String, Object> ref = new LinkedHashMap<String, Object>();
        ref.put("$ref", guardar(o));
        ref.put("classe", o.getClass().getSimpleName());
        return ref;
    }

    /** Um double que sai SEMPRE com ponto: 2.0 e não 2, para o outro lado saber que é Float. */
    static class Decimal {
        final double v;
        Decimal(double v) { this.v = v; }
        public String toString() {
            String s = Double.toString(v);
            return s.contains("E") ? String.format(Locale.ROOT, "%.17g", v) : s;
        }
    }

    // ── JSON, à mão ──

    static String escrever(Object o) {
        StringBuilder sb = new StringBuilder();
        escrever(o, sb);
        return sb.toString();
    }

    static void escrever(Object o, StringBuilder sb) {
        if (o == null) { sb.append("null"); return; }
        if (o instanceof String) { texto((String) o, sb); return; }
        if (o instanceof Boolean || o instanceof Long || o instanceof Integer || o instanceof Decimal) {
            sb.append(o.toString()); return;
        }
        if (o instanceof Number) { sb.append(new Decimal(((Number) o).doubleValue()).toString()); return; }
        if (o instanceof Map) {
            sb.append('{');
            boolean primeiro = true;
            for (Map.Entry<?, ?> e : ((Map<?, ?>) o).entrySet()) {
                if (!primeiro) sb.append(',');
                primeiro = false;
                texto(String.valueOf(e.getKey()), sb);
                sb.append(':');
                escrever(e.getValue(), sb);
            }
            sb.append('}'); return;
        }
        if (o instanceof List) {
            sb.append('[');
            boolean primeiro = true;
            for (Object x : (List<?>) o) {
                if (!primeiro) sb.append(',');
                primeiro = false;
                escrever(x, sb);
            }
            sb.append(']'); return;
        }
        texto(String.valueOf(o), sb);
    }

    static void texto(String s, StringBuilder sb) {
        sb.append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"': sb.append("\\\""); break;
                case '\\': sb.append("\\\\"); break;
                case '\n': sb.append("\\n"); break;
                case '\r': sb.append("\\r"); break;
                case '\t': sb.append("\\t"); break;
                default:
                    if (c < 0x20) sb.append(String.format("\\u%04x", (int) c));
                    else sb.append(c);
            }
        }
        sb.append('"');
    }

    static class Leitor {
        final String s;
        int i = 0;
        Leitor(String s) { this.s = s; }

        Object valor() {
            espacos();
            char c = s.charAt(i);
            if (c == '{') return objeto();
            if (c == '[') return lista();
            if (c == '"') return texto();
            if (s.startsWith("true", i)) { i += 4; return Boolean.TRUE; }
            if (s.startsWith("false", i)) { i += 5; return Boolean.FALSE; }
            if (s.startsWith("null", i)) { i += 4; return null; }
            return numero();
        }

        void espacos() { while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++; }

        Map<String, Object> objeto() {
            Map<String, Object> m = new LinkedHashMap<String, Object>();
            i++; espacos();
            if (s.charAt(i) == '}') { i++; return m; }
            while (true) {
                espacos();
                String chave = texto();
                espacos(); i++;              // ':'
                m.put(chave, valor());
                espacos();
                if (s.charAt(i++) == '}') return m;
            }
        }

        List<Object> lista() {
            List<Object> l = new ArrayList<Object>();
            i++; espacos();
            if (s.charAt(i) == ']') { i++; return l; }
            while (true) {
                l.add(valor());
                espacos();
                if (s.charAt(i++) == ']') return l;
            }
        }

        String texto() {
            StringBuilder sb = new StringBuilder();
            i++;
            while (true) {
                char c = s.charAt(i++);
                if (c == '"') return sb.toString();
                if (c == '\\') {
                    char e = s.charAt(i++);
                    switch (e) {
                        case 'n': sb.append('\n'); break;
                        case 't': sb.append('\t'); break;
                        case 'r': sb.append('\r'); break;
                        case 'b': sb.append('\b'); break;
                        case 'f': sb.append('\f'); break;
                        case 'u': sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16)); i += 4; break;
                        default: sb.append(e);
                    }
                } else {
                    sb.append(c);
                }
            }
        }

        Object numero() {
            int inicio = i;
            while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
            String n = s.substring(inicio, i);
            if (n.contains(".") || n.contains("e") || n.contains("E")) return Double.parseDouble(n);
            return Long.parseLong(n);
        }
    }
}
