# Estrelário

App Android de calendário astronômico: mostra o que vai acontecer no céu da cidade da pessoa e avisa antes. O repositório ainda se chama `calendario-astronomico`.

Decisões de produto e tecnologia: [`CLAUDE.md`](CLAUDE.md). Organização do código: [`docs/arquitetura.md`](docs/arquitetura.md). Design: [`DESIGN.md`](DESIGN.md), [`PRODUCT.md`](PRODUCT.md) e a pasta `design/`.

## Rodar no celular

Precisa do Node 20 ou mais novo.

```sh
npm install
cp .env.example .env   # preencha com os dados do projeto no Supabase
npm start              # abre o Expo; leia o QR code com o app Expo Go no Android
```

Sem o `.env` preenchido o app abre, mas o login mostra que ainda não está ligado.

Para instalar o app de verdade (sem o Expo Go), veja [`docs/versao-de-teste.md`](docs/versao-de-teste.md). O que conferir no celular: [`docs/roteiro-teste-celular.md`](docs/roteiro-teste-celular.md).

## Comandos

| Comando | O que faz |
|---|---|
| `npm start` | Inicia o servidor do Expo |
| `npm run android` | Abre direto num emulador ou celular Android conectado |
| `npm test` | Roda os testes (inclui a conferência dos cálculos com a NASA e o USNO) |
| `npm run typecheck` | Confere os tipos do TypeScript |
| `npm run build:teste` | Gera no EAS o `.apk` de teste para instalar no celular |
| `npm run build:loja` | Gera no EAS o `.aab` para a Google Play |
