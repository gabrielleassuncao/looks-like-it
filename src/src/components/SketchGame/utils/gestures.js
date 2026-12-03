// Funções puras de detecção de gesto (sem imports, fáceis de testar).
// lm = 21 landmarks do MediaPipe Hands, coordenadas normalizadas (y cresce para baixo).

export const FINGERS = [[8, 6], [12, 10], [16, 14], [20, 18]]; // [ponta, pip] de indicador, médio, anelar e mínimo

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// dedo estendido quando a ponta está mais longe do pulso que a articulação do meio (funciona em qualquer rotação)
export const extended = (lm, [tip, pip]) => dist(lm[tip], lm[0]) > dist(lm[pip], lm[0]);

// Joinha: 4 dedos fechados + polegar esticado apontando para cima, acima das pontas dos outros dedos.
export function isThumbsUp(lm) {
  if (FINGERS.some(f => extended(lm, f))) return false;

  const hand = dist(lm[0], lm[9]) || 1;     // tamanho da mão (pulso -> base do dedo médio)
  const thumb = lm[4], base = lm[2];
  const dy = base.y - thumb.y;              // > 0 = polegar acima da base
  const dx = Math.abs(thumb.x - base.x);
  if (dist(thumb, base) < 0.6 * hand) return false; // polegar dobrado (punho fechado)
  if (dy < 0.5 * hand || dy < dx) return false;     // precisa apontar para cima (até ~45° de inclinação)

  const highestTip = Math.min(...FINGERS.map(([t]) => lm[t].y));
  return thumb.y < highestTip - 0.15 * hand;        // polegar acima dos outros dedos
}
