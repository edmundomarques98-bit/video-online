# Amecon: Super Black Friday (motion graphics)

Vídeo vertical 1080×1920, 9,8 s, 30 fps, sem áudio. Estilo da referência Massinart (fitas 3D, roleta, botão ON), em preto e dourado.
HTML/CSS + JS (timeline determinística, `window.seek(t)`), renderizado quadro a quadro com Playwright + ffmpeg.

- `assets/selo-black-friday.png` e `assets/chama-no-zap.png`: artes do cliente, usadas sem alteração
- `output/amecon-super-black-friday.mp4`: vídeo final

## Renderizar de novo
```bash
cd amecon-blackfriday && npm install && node render.js
```
Prévia de quadros: `node render.js --frames 1,3,6.5,9 output/preview`

## Roteiro
| Tempo | Cena |
|---|---|
| 0 a 2,3 s | Fitas "AMECON · BLACK FRIDAY" entram; "BLACK" branco, "FRIDAY" dourado digitado, "SUA OBRA COM / DESCONTO" sobe |
| 2,3 a 5,1 s | Roleta (DESCONTO / DE VERDADE) gira e trava em "DE VERDADE!" |
| 5,1 a 7,3 s | "SEXTA E SÁBADO" digitado, botão se desenha e acende "ON" |
| 7,3 a 9,8 s | Fundo preto: selo Super Black Friday Amecon + adesivo Chama no Zap |

Sem porcentagem de desconto: o cliente fala os descontos no vídeo dele.
