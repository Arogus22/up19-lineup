# Changelog

## 2026-12-28

- Primeira versão: ecrãs Agora, Lista, Timeline e Seleção para o Main Floor (76 sets) e o 303 Stage (100 sets), com pesquisa, aviso de conflitos e modo Sol.
- Horários transcritos do programa oficial, com os sets de 02/01 no dia certo e os fins de set a respeitar os breaks.
- Funciona offline depois da primeira visita e pode ser instalada no ecrã principal.
- Testes: dados contra a transcrição do programa, casos de "agora", conflitos e ficheiros do modo offline.
- Publicado no Cloudflare Pages (projeto `up19-lineup`, branch `main`, pasta `public`, sem build). Cada push para `main` publica sozinho.
- Nota no ecrã Agora a lembrar que os horários vêm do programa em papel e podem mudar.
- Os próximos sets marcados mostram o dia quando não são hoje.
- Corrigido: quem abrisse o site nos segundos de uma publicação podia guardar ficheiros de duas versões. O service worker agora confirma o resumo de cada ficheiro e espera pela versão certa.
- O estado offline passou para o topo do ecrã Agora (estava abaixo do que se vê ao abrir) e, com rede fraca, o site volta a tentar guardar em vez de desistir.
