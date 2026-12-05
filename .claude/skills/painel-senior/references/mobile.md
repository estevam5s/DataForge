# Apps mobile (iOS e Android) sem cara de site

- **Navegação**: tab bar (3–5 destinos) + pilha com voltar no topo; ações principais ao alcance do polegar.
- **Alvos**: ≥ 44×44 pt (iOS) / 48×48 dp (Android); espaçamento entre alvos ≥ 8.
- **Safe areas** (notch, ilha, barra de gestos) e teclado que não cobre o campo.
- **Componentes da plataforma**: sheet (iOS) / bottom sheet (Android), action sheet, pickers nativos, haptics leves
  em confirmação, pull-to-refresh, swipe em linhas de lista quando natural.
- **Tipo e ícones**: SF Pro / Roboto (ou a fonte da marca com Dynamic Type), SF Symbols / Material Symbols.
- **Estados**: sem internet (fila local e aviso), carregando com esqueleto, erro com tentar de novo.
- **Segurança**: biometria opcional, tela bloqueada em segundo plano para dados sensíveis, tokens no Keychain /
  Keystore.
- **Loja**: ícone sem texto, capturas reais com legenda, descrição honesta, política de privacidade publicada.
- **PWA no iPhone**: `apple-mobile-web-app-capable`, ícones `apple-touch-icon` 180 px, splash por tamanho, safe areas
  com `env(safe-area-inset-*)`, sem hover como único gatilho.
