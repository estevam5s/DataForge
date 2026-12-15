// GERADO por 'site/scripts/gerar_conteudo.py'. Nao edite aqui.
// A fonte e 'site/scripts/conteudo/iot_zynio.py' — mude la e rode o gerador.

import type { Metadata } from 'next';
import type { Bloco } from '@/lib/content';
import { DocPage } from '@/components/Doc';
import { Renderer } from '@/components/Renderer';

export const metadata: Metadata = {
  title: "A chave de API do Zynio",
  description: "Criar a chave zyn_, escolher o nível, guardá-la fora do código e entender o 401 e o 403.",
};

const blocos: Bloco[] = [
  {"p": "Toda chamada leva uma chave `zyn_…` no cabeçalho `Authorization: Bearer`. Ela se cria no painel, em **Desenvolvedores → Chaves de API**, e aparece **uma vez só**: o Zynio guarda apenas o SHA-256 dela, e quem perde a chave cria outra."},
  {"h2": "Os três níveis"},
  {"p": "O nível é a primeira decisão, e a regra é a de sempre: o menor que resolve. Um relatório não precisa poder desligar o ar do diretor."},
  {"table": {"head": ["Nível", "Alcança"], "rows": [["`leitura`", "Consulta ares, salas, transmissores, atividade e relatórios. Não muda nada."], ["`controle`", "Leitura e também ligar, desligar e ajustar os ares, executar cenas, zonas e fluxos."], ["`completo`", "Tudo o que a conta pode, menos contas, segurança, backup, infraestrutura e chaves."]]}},
  { code: `adopt Arcane.Zynio as Zynio

// A tabela acima sai do próprio módulo:
cycle nivel in ["leitura", "controle", "completo"]:
    out $"{nivel}: {Zynio.NIVEIS[nivel]}"
assert "Não muda nada" in Zynio.NIVEIS["leitura"]`, lang: 'df' },
  {"p": "Além do nível, a chave pode ser **presa a salas** (só enxerga os ares delas), ter **validade** em dias e um **limite de pedidos por minuto** — o padrão do Zynio é 120. Passar do limite responde 429."},
  {"h2": "Onde ela mora: no ambiente"},
  { code: `$ export ZYNIO_CHAVE="zyn_…"          # macOS e Linux
PS> $env:ZYNIO_CHAVE = "zyn_…"        # Windows (PowerShell)
$ dataforge run relatorio.df`, lang: 'bash' },
  {"p": "`Zynio.cliente()` lê `ZYNIO_CHAVE` sozinho. Passar a chave como argumento também funciona (`Zynio.cliente(\"zyn_…\")`), e serve para um programa que atende duas contas — mas aí o valor vem de outro lugar seguro, e não de um literal no arquivo."},
  {"callout": {"tipo": "perigo", "titulo": "O erro mais comum: a chave no lugar do NOME", "texto": "`OS.env()[\"zyn_t30O…\"]` procura uma variável **chamada** como a chave, que nunca existe: o `??` devolve o padrão, e o programa roda contra o simulador para sempre, sem erro nenhum. O certo é `OS.env()[\"ZYNIO_CHAVE\"]`. E a chave ficou escrita no arquivo, que é o segundo problema."}},
  {"h2": "A varredura acha a chave esquecida"},
  {"p": "`dataforge seguranca` reconhece os três formatos do Zynio — a chave `zyn_`, o token de gancho `zgh_` e o segredo de webhook `zws_` — e acusa cada um escrito num arquivo, com gravidade alta:"},
  { code: `$ dataforge seguranca .
ALTO  exemplo.df:10:20  [segredo-no-codigo]
        Zynio (chave de API) escrito no arquivo (zyn_************).
        dica: Leia de 'OS.env' e ROTACIONE a chave que ja esteve aqui.`, lang: 'text' },
  {"p": "O valor de exemplo da própria API (`zgh_cole_o_token_do_gancho`) e os do simulador (`zyn_simulador`) não são acusados: o formato real tem pelo menos 32 caracteres depois do prefixo."},
  {"callout": {"tipo": "atencao", "titulo": "Esteve num arquivo? Rotacione", "texto": "Apagar a linha não desfaz nada: o arquivo pode ter ido para um backup, um commit ou um anexo. Revogue a chave no painel e crie outra — é um clique, e é a única garantia."}},
  {"h2": "401 e 403: dois problemas diferentes"},
  {"table": {"head": ["Status", "Quer dizer", "O que fazer"], "rows": [["401", "a chave está errada, foi revogada ou venceu", "criar outra em Desenvolvedores → Chaves de API"], ["403", "a chave existe, mas o **nível** (ou a sala a que está presa) não deixa", "comandos pedem nível `controle`"]]}},
  { code: `adopt Arcane.Zynio as Zynio

// Colar o token de login do painel no lugar da chave é recusado na hora.
monitor:
    Zynio.cliente("token-do-login-do-painel")
handle Error as e:
    out e.message
    assert "zyn_" in e.message`, lang: 'df' },
  {"p": "A última recusa acontece **antes** de qualquer pedido: um valor que não começa com `zyn_` não é uma chave de API — quase sempre é o token de login do painel, colado por engano."},
];

const headings = [{ id: 'os-tres-niveis', text: "Os três níveis", level: 2 as const }, { id: 'onde-ela-mora-no-ambiente', text: "Onde ela mora: no ambiente", level: 2 as const }, { id: 'a-varredura-acha-a-chave-esquecida', text: "A varredura acha a chave esquecida", level: 2 as const }, { id: '401-e-403-dois-problemas-diferentes', text: "401 e 403: dois problemas diferentes", level: 2 as const }];

export default function Pagina() {
  return (
    <DocPage
      title={"A chave de API do Zynio"}
      description={"Criar a chave zyn_, escolher o nível, guardá-la fora do código e entender o 401 e o 403."}
      href={"/docs/iot/zynio/chave"}
      headings={headings}
    >
      <Renderer blocos={blocos} />
    </DocPage>
  );
}
