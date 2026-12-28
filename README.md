# UP19 Lineup

**https://up19-lineup.pages.dev**

Lineup do Universo Paralello 19 (27/12/2026 a 03/01/2027) para o **Main Floor** e o **303 Stage**. É uma PWA: instala-se no ecrã principal do telemóvel e funciona sem rede.

- **Agora:** o que está a tocar em cada palco e o que vem a seguir, sempre à hora da Bahia.
- **Lista** e **Timeline:** todos os sets por dia, com os breaks.
- **Seleção:** os sets que marcaste, com aviso quando se sobrepõem. Fica guardada só no teu telemóvel.
- **Sol:** modo de alto contraste para usar de dia.

Os horários foram transcritos do programa oficial em papel. O programa só indica o início de cada set, por isso o fim é o início do set ou break seguinte. Projeto pessoal, sem ligação à organização do festival.

## Mudar o site

HTML, CSS e JavaScript simples, sem dependências nem passo de build. O que é publicado está em `public/`; os horários estão em `public/lineup.js` e em `tests/programa-oficial.txt`.

```sh
npm run versao   # depois de mudar algo em public/, para os telemóveis receberem a versão nova
npm test
```

Cada push para `main` publica no Cloudflare. Para testar outra hora, junta `?agora=2026-12-31T19:00` ao endereço.
