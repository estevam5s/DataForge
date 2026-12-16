# TOOLS.md

Servidor MCP `dataforge` → http://dataforge-mcp:8080/mcp (rede interna do VPS, cabeçalho Authorization com o token do agente).

Duas fontes atrás dele:
- **o acervo**: todas as páginas de /docs (900+), a navegação do site, os 92 módulos da biblioteca com cada símbolo, o catálogo de erros, a CLI, as palavras da linguagem e os 465 exercícios. É gerado do próprio site e do repositório a cada publicação, então acompanha a versão no ar.
- **o executor**: um contêiner isolado que roda `dataforge run`, `check`, `lint` e `fmt`. Sem internet, sem acesso a outros serviços, 20 segundos por execução. Programas que abrem servidor (Kiln, Vitrine) ou falam com a rede não terminam ali: explique e mostre o código, sem prometer a execução.
