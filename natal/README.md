# Moveletro — Natal dos Sonhos (vídeo 9:16)

Versão natalina da peça Black Friday (a pasta `../blackfriday` continua intacta).
O vídeo tem 1080×1920, 30 fps e **24,5 s**, com **locução de Papai Noel** sincronizada.

## Cenas e sincronia com a locução

| Tempo | Fala (Papai Noel) | Tela |
|---|---|---|
| 0 – 4,6 s | "Ho, ho, ho! Chegou o Natal dos Sonhos Moveletro!" | O selo Natal dos Sonhos entra com brilho, neve e raios dourados |
| 4,6 – 7 s | "Chama o Papai Noel no Zap!" | O selo sobe; o Papai Noel entra com o celular; aparecem "Chama no Zap", o ícone do WhatsApp e o telefone |
| 7 – 10,8 s | "E realize seus sonhos com frete e montagem grátis!" | Os textos aparecem junto com as palavras, e os presentes 3D caem |
| 11 – 15 s | "Seu presente chega rapidinho, direto na sua casa." | Cena de entrega natalina, com o selo pequeno no céu e a pílula "Frete e montagem grátis" |
| 15,1 – 24,5 s | "Chama no Zap: (88) 98836-1958. Feliz Natal!" | Cartaz final: Zap, telefone, frete grátis, Papai Noel e "Feliz Natal!" escrito em dourado |

## Arquivos
- **Selo e personagem:**
  - `assets/selo-natal.png`, gerado a partir de `4.webp`;
  - `assets/papai-noel.png`, gerado a partir de `3.webp`.
- **Locução:**
  - `assets/audio/locucao.wav` é a faixa final (atrasada 0,3 s, com respiro de 0,6 s antes do "Chama no Zap" e normalizada em -14 LUFS);
  - os takes originais estão em `assets/audio/locucao-take*.mp3`;
  - a voz é a "Papai Noel" da biblioteca do ElevenLabs, modelo v3.
- **Imagem da entrega:** `assets/ia/rua-natal.png`, imagem inicial gerada no Higgsfield (Nano Banana 2) a partir de `../blackfriday/assets/ia/rua-ceara-entrega.png`.

## Render
```bash
npm install
node render.js                       # gera output/moveletro-natal-dos-sonhos.mp4 (com áudio)
node render.js --frames 1,6,12 dir   # gera só prévias PNG
```

## Clipe Veo da cena de entrega
Sem o clipe, a cena 4 usa a imagem `rua-natal.png` com um zoom lento (Ken Burns).
Para trocar pelo clipe Veo, siga três passos.

1. Gere o vídeo no Veo, em 9:16, com 8 s, **sem áudio** e usando `assets/ia/rua-natal.png` como imagem inicial. Use este prompt:

   > Slow cinematic dolly-in on a Christmas evening street in the interior of Ceará, Brazil, blue hour. The delivery man in the blue Moveletro uniform and red Santa hat hands the big gift boxes with red bows to the smiling couple at their door; the woman hugs the box, the man laughs and gives a thumbs up. Warm string lights twinkle gently along the house façades and street wires, soft bokeh, warm golden light spilling from the doorway. Stable camera, no cuts, no text, no new logos, photorealistic premium commercial look.

2. Salve o vídeo como `assets/ia/veo-natal.mp4` e extraia 4 s de quadros:
   ```bash
   mkdir -p assets/veo && ffmpeg -ss 2 -t 4.1 -i assets/ia/veo-natal.mp4 -vf "fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -q:v 2 assets/veo/f%04d.jpg
   ```
3. Em `index.html`, troque `const VEO_N = 0` pelo número de quadros extraídos (cerca de 123) e renderize de novo.
