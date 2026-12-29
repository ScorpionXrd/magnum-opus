<p align="center"><img src="icones/icone-192.png" width="96" alt=""></p>

# Magnum Opus

Descubra animes, mangás, manhwas, manhuas e novels virando cartas. O Magnum Opus lê o que você já viu e só põe na mesa o que combina com você.

**Abrir: https://scorpionxrd.github.io/magnum-opus/**

![Cartas do Magnum Opus](imagens/capa.png)

## O que faz
- Aprende o seu gosto pela lista do AniList (só o nome de usuário), pelo arquivo exportado do MyAnimeList ou por três obras escolhidas à mão.
- Não repete o que você já viu nem sugere a continuação de algo que você não começou.
- Pergunta o que você achou do que já viu e usa a resposta nas próximas cartas.
- Sorteia uma obra da sua própria lista quando você não sabe por onde começar.
- Mostra trailer, nota, sinopse e onde assistir ou ler.
- Filtra por clima, gênero, tema, época, temporada, público, tamanho, fama, nota e obras parecidas, e evita o que você não quer ver.
- Com o Suwayomi aberto no computador: aprende com o que você já leu, mostra na carta se a obra existe nas suas fontes e baixa os primeiros capítulos.
- Liga celular e computador com um QR Code, sem conta: marcações, listas e cartas já mostradas ficam iguais nos dois.
- Instala no celular e no computador.

Grátis e sem cadastro. Perfil e marcações ficam só no seu aparelho. Se você ligar dois aparelhos, os dados passam cifrados por servidores públicos, e só quem tem o código consegue ler.

## Para quem for mexer no código
Site estático, sem etapa de build: HTML, CSS e JavaScript puros. Para rodar, sirva a pasta com qualquer servidor local, por exemplo `python -m http.server`.

- `app.js`: perfil, busca, cartas e painel.
- `gosto.js`: opiniões, peso das marcações, mistura de obras, tamanho da leitura e sorteio da lista.
- `nomes.js`: escolhe um nome em inglês ou português quando o AniList só tem o original.
- `elo.js`: ligação entre aparelhos. `elo-base.js` é gerado: assinatura (noble-curves) e QR Code (qrcode-generator), licença MIT.
- `leva.js` e `suwa.js`: ligação com Suwayomi, Mihon, MyAnimeList e AniList.
- `sw.js`: uso sem internet. Ao publicar mudanças, troque `VERSAO`.
- `config.js`: ID do cliente do AniList. Preenchido, ele mostra "Entrar com AniList", que lê listas privadas e salva "Quero" na conta. Crie o cliente em https://anilist.co/settings/developer com o endereço do site em Redirect URL e use só o ID, nunca o segredo.

Dados fornecidos pelo [AniList](https://anilist.co) e pelo [MangaBaka](https://mangabaka.org). O Magnum Opus não tem vínculo com o AniList nem com o MyAnimeList.
