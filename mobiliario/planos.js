/* Planos de referencia (planta, fachada y corte) para cada pieza de Marcucci Atelier.
   Las medidas vienen de cada pieza (campo m) en centímetros. */
(function () {
  const R = n => Math.round(n * 10) / 10;
  let uid = 0;

  // Envuelve un dibujo en un SVG con su propia escala; W y H son la extensión en cm.
  function view(title, W, H, body) {
    const u = Math.max(W / 1.33, H, 60) / 100;   // unidad gráfica proporcional a la pieza
    const p = u * 24, id = 'h' + (++uid);
    const defs = `<defs><pattern id="${id}" width="${R(u * 2.4)}" height="${R(u * 2.4)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${R(u * 2.4)}" stroke="currentColor" stroke-width="${R(u * 0.35)}"/></pattern></defs>`;
    const ctx = { u, hatch: `url(#${id})` };
    return `<figure class="pv"><svg viewBox="${R(-p)} ${R(-p)} ${R(W + 2 * p)} ${R(H + 2 * p)}" role="img" aria-label="${title}">${defs}<g fill="none" stroke="currentColor" stroke-width="${R(u * 0.55)}" stroke-linejoin="round" stroke-linecap="round">${body(ctx)}</g></svg><figcaption>${title}</figcaption></figure>`;
  }

  // Cotas: línea con marcas oblicuas y el valor en cm.
  function dimH(x1, x2, y, t, u) {
    const k = u * 1.2;
    return `<g class="cota"><path d="M${R(x1)} ${R(y)}H${R(x2)}M${R(x1 - k)} ${R(y + k)}L${R(x1 + k)} ${R(y - k)}M${R(x2 - k)} ${R(y + k)}L${R(x2 + k)} ${R(y - k)}"/><text x="${R((x1 + x2) / 2)}" y="${R(y - u * 2)}" text-anchor="middle" font-size="${R(u * 6.2)}">${t}</text></g>`;
  }
  function dimV(y1, y2, x, t, u) {
    const k = u * 1.2, cy = (y1 + y2) / 2, tx = x - u * 2;
    return `<g class="cota"><path d="M${R(x)} ${R(y1)}V${R(y2)}M${R(x - k)} ${R(y1 + k)}L${R(x + k)} ${R(y1 - k)}M${R(x - k)} ${R(y2 + k)}L${R(x + k)} ${R(y2 - k)}"/><text x="${R(tx)}" y="${R(cy)}" text-anchor="middle" font-size="${R(u * 6.2)}" transform="rotate(-90 ${R(tx)} ${R(cy)})">${t}</text></g>`;
  }
  const ground = (W, H, u) => `<path class="piso" d="M${R(-u * 6)} ${R(H)}H${R(W + u * 6)}"/>`;
  const rect = (x, y, w, h, r = 0, extra = '') => `<rect x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}" rx="${R(r)}" ${extra}/>`;
  const fillH = c => `fill="${c.hatch}"`;

  // Contorno orgánico (mesas y espejos de forma libre) dentro de w × d.
  function blob(w, d, x = 0, y = 0) {
    const P = (a, b) => `${R(x + a * w)} ${R(y + b * d)}`;
    return `M${P(.18, .02)}C${P(.55, -.02)} ${P(.86, .02)} ${P(.97, .28)}C${P(1.02, .55)} ${P(.9, .98)} ${P(.55, .98)}C${P(.25, 1.01)} ${P(.01, .86)} ${P(.01, .52)}C${P(.0, .2)} ${P(.06, .04)} ${P(.18, .02)}Z`;
  }
  function shapeTop(f, w, d, extra = '') {
    if (f === 'r' || f === 'o') return `<ellipse cx="${R(w / 2)}" cy="${R(d / 2)}" rx="${R(w / 2)}" ry="${R(d / 2)}" ${extra}/>`;
    if (f === 'g') return `<path d="${blob(w, d)}" ${extra}/>`;
    return rect(0, 0, w, d, Math.min(w, d) * 0.06, extra);
  }

  /* ---------- Sillas de comedor ---------- */
  function silla(m) {
    const { w, d, h, s, a } = m, st = 6, bk = 6;
    const planta = view('Planta', w, d, c => {
      let g = rect(0, 0, w, d, 5) + rect(2, 0, w - 4, bk, 3, fillH(c));
      if (a) g += `<path d="M${R(6)} ${R(bk)}V${R(d * .72)}M${R(w - 6)} ${R(bk)}V${R(d * .72)}"/>`;
      return g + dimH(0, w, d + c.u * 13, `${w}`, c.u) + dimV(0, d, -c.u * 13, `${d}`, c.u);
    });
    const fachada = view('Fachada', w, h, c => {
      const ys = h - s;
      let g = ground(w, h, c.u) + rect(4, ys + st, 3.5, s - st) + rect(w - 7.5, ys + st, 3.5, s - st);
      g += rect(0, ys, w, st, 3) + rect(a ? 0 : 3, 0, a ? w : w - 6, ys + 1, 7);
      if (a) g += `<path d="M${R(6)} ${R(ys * .45)}V${R(ys)}M${R(w - 6)} ${R(ys * .45)}V${R(ys)}"/>`;
      return g + dimH(0, w, h + c.u * 13, `${w}`, c.u) + dimV(0, h, -c.u * 13, `${h}`, c.u) + dimV(ys, h, w + c.u * 15, `${s}`, c.u);
    });
    const corte = view('Corte', d, h, c => {
      const ys = h - s;
      let g = ground(d, h, c.u);
      g += `<path d="M7 ${R(ys + st)}L3 ${R(h)}M${R(d - 6)} ${R(ys + st)}L${R(d - 4)} ${R(h)}" stroke-width="${R(c.u * 1.6)}"/>`;
      g += `<path d="M2 ${R(ys)}H${R(d - 2)}Q${R(d)} ${R(ys)} ${R(d)} ${R(ys + st / 2)}Q${R(d)} ${R(ys + st)} ${R(d - 2)} ${R(ys + st)}H2Z" ${fillH(c)}/>`;
      g += `<path d="M2 ${R(ys)}L${R(2 + bk)} ${R(ys)}L${R(bk)} 0L0 0Z" ${fillH(c)}/>`;
      if (a) g += `<path d="M${R(bk)} ${R(ys * .45)}H${R(d * .72)}" stroke-dasharray="${R(c.u * 2)} ${R(c.u * 1.5)}"/>`;
      return g + dimH(0, d, h + c.u * 13, `${d}`, c.u) + dimV(0, h, -c.u * 13, `${h}`, c.u) + dimV(ys, h, d + c.u * 15, `${s}`, c.u);
    });
    return [planta, fachada, corte];
  }

  /* ---------- Poltronas ---------- */
  function poltrona(m) {
    const { w, d, h, s, ha, r } = m, arm = r ? 0 : 13, bk = 16, leg = 8;
    const planta = view('Planta', w, d, c => {
      let g;
      if (r) g = `<path d="M0 ${R(d / 2)}A${R(w / 2)} ${R(d / 2)} 0 0 1 ${R(w)} ${R(d / 2)}V${R(d - 6)}Q${R(w)} ${R(d)} ${R(w - 6)} ${R(d)}H6Q0 ${R(d)} 0 ${R(d - 6)}Z"/><path d="M12 ${R(d / 2)}A${R(w / 2 - 12)} ${R(d / 2 - 12)} 0 0 1 ${R(w - 12)} ${R(d / 2)}V${R(d)}M12 ${R(d / 2)}V${R(d)}"/>`;
      else g = rect(0, 0, w, d, 8) + rect(arm, bk, w - 2 * arm, d - bk, 4) + `<path d="M${arm} 0V${R(bk)}M${R(w - arm)} 0V${R(bk)}"/>`;
      return g + dimH(0, w, d + c.u * 13, `${w}`, c.u) + dimV(0, d, -c.u * 13, `${d}`, c.u);
    });
    const fachada = view('Fachada', w, h, c => {
      const ys = h - s, ya = h - ha, a = r ? 12 : arm;
      let g = ground(w, h, c.u) + rect(6, h - leg, 4, leg) + rect(w - 10, h - leg, 4, leg);
      g += rect(0, r ? 0 : ya, a, (r ? h : ha) - leg, 6) + rect(w - a, r ? 0 : ya, a, (r ? h : ha) - leg, 6);
      g += rect(a, ys, w - 2 * a, s - leg, 4) + rect(a, r ? 4 : 0, w - 2 * a, ys - (r ? 4 : 0), 8);
      return g + dimH(0, w, h + c.u * 13, `${w}`, c.u) + dimV(0, h, -c.u * 13, `${h}`, c.u) + dimV(ys, h, w + c.u * 15, `${s}`, c.u);
    });
    const corte = view('Corte', d, h, c => {
      const ys = h - s, ya = h - ha;
      let g = ground(d, h, c.u) + rect(4, h - leg, 4, leg) + rect(d - 8, h - leg, 4, leg);
      g += rect(0, h - leg - 10, d, 10, 3, fillH(c));
      g += `<path d="M2 ${R(h - leg - 10)}L${R(bk - 2)} ${R(h - leg - 10)}L${R(bk + 4)} 4Q${R(bk + 4)} 0 ${R(bk)} 0H4Q0 0 0 4Z" ${fillH(c)}/>`;
      g += rect(bk, ys, d - bk, s - leg - 10, 5, fillH(c));
      if (!r) g += `<path d="M${R(bk)} ${R(ya)}H${R(d - 3)}Q${R(d)} ${R(ya)} ${R(d)} ${R(ya + 4)}" stroke-dasharray="${R(c.u * 2)} ${R(c.u * 1.5)}"/>`;
      return g + dimH(0, d, h + c.u * 13, `${d}`, c.u) + dimV(0, h, -c.u * 13, `${h}`, c.u) + dimV(ys, h, d + c.u * 15, `${s}`, c.u);
    });
    return [planta, fachada, corte];
  }

  /* ---------- Mesas (comedor y centro) ---------- */
  function base(b, W, h, top, minor, c, cut) {
    const cx = W / 2;
    if (b === 'p') { // pedestal central
      const cw = Math.max(minor * .16, 10), bw = Math.min(minor * .55, W * .6);
      return `<path d="M${R(cx - cw / 2)} ${R(top)}L${R(cx - cw * .7)} ${R(h - 3)}H${R(cx + cw * .7)}L${R(cx + cw / 2)} ${R(top)}Z" ${cut ? fillH(c) : ''}/>` + rect(cx - bw / 2, h - 3, bw, 3, 1.5);
    }
    if (b === 'c') { // base en bloque o cilindro
      const i = W * .1;
      return rect(i, top, W - 2 * i, h - top, 2, cut ? fillH(c) : '');
    }
    const lw = 5, i = Math.min(W * .08, 12); // cuatro patas
    return rect(i, top, lw, h - top) + rect(W - i - lw, top, lw, h - top);
  }
  function mesa(m) {
    const { w, d, h, f, b } = m, t = h > 60 ? 4 : 3.5, minor = Math.min(w, d);
    const planta = view('Planta', w, d, c => {
      let g = shapeTop(f, w, d);
      if (b === 'p') g += `<ellipse cx="${R(w / 2)}" cy="${R(d / 2)}" rx="${R(Math.min(minor * .55, w * .6) / 2)}" ry="${R(Math.min(minor * .55, d * .6) / 2)}" stroke-dasharray="${R(c.u * 2)} ${R(c.u * 1.5)}"/>`;
      return g + dimH(0, w, d + c.u * 13, `${f === 'r' && w === d ? 'Ø ' : ''}${w}`, c.u) + (f === 'r' && w === d ? '' : dimV(0, d, -c.u * 13, `${d}`, c.u));
    });
    const fachada = view('Fachada', w, h, c => ground(w, h, c.u) + rect(0, 0, w, t, 1.5) + base(b, w, h, t, minor, c, false)
      + dimH(0, w, h + c.u * 13, `${w}`, c.u) + dimV(0, h, -c.u * 13, `${h}`, c.u));
    const corte = view('Corte', d, h, c => ground(d, h, c.u) + rect(0, 0, d, t, 1.5, fillH(c)) + base(b, d, h, t, minor, c, true)
      + dimH(0, d, h + c.u * 13, `${d}`, c.u) + dimV(0, h, -c.u * 13, `${h}`, c.u));
    return [planta, fachada, corte];
  }
  function nido(m) { // dos mesas redondas a distinta altura
    const [d1, h1] = m.a, [d2, h2] = m.b, ov = d2 * .3, W = d1 + d2 - ov, H = Math.max(h1, h2), D = Math.max(d1, d2);
    const planta = view('Planta', W, D, c => `<circle cx="${R(d1 / 2)}" cy="${R(D / 2)}" r="${R(d1 / 2)}"/><circle cx="${R(d1 - ov + d2 / 2)}" cy="${R(D / 2)}" r="${R(d2 / 2)}" stroke-dasharray="${R(c.u * 2)} ${R(c.u * 1.5)}"/>`
      + dimH(0, d1, D + c.u * 13, `Ø ${d1}`, c.u) + dimH(d1 - ov, W, -c.u * 8, `Ø ${d2}`, c.u));
    const one = (x, dd, hh, c, cut) => rect(x, H - hh, dd, 3, 1.2, cut ? fillH(c) : '') + `<path d="M${R(x + dd / 2 - 5)} ${R(H - hh + 3)}L${R(x + dd / 2 - 7)} ${R(H)}H${R(x + dd / 2 + 7)}L${R(x + dd / 2 + 5)} ${R(H - hh + 3)}" ${cut ? fillH(c) : ''}/>`;
    const fachada = view('Fachada', W, H, c => ground(W, H, c.u) + one(0, d1, h1, c) + one(d1 - ov, d2, h2, c)
      + dimV(H - h1, H, -c.u * 13, `${h1}`, c.u) + dimV(H - h2, H, W + c.u * 15, `${h2}`, c.u));
    const corte = view('Corte', D, H, c => ground(D, H, c.u) + one((D - d1) / 2, d1, h1, c, true)
      + dimH((D - d1) / 2, (D + d1) / 2, H + c.u * 13, `${d1}`, c.u) + dimV(H - h1, H, -c.u * 13, `${h1}`, c.u));
    return [planta, fachada, corte];
  }

  /* ---------- Espejos ---------- */
  function espejo(m) {
    const { w, h, f, e = 3 } = m;
    const outline = (W, H, o) => {
      if (f === 'r') return `<ellipse cx="${R(W / 2)}" cy="${R(H / 2)}" rx="${R(W / 2 - o)}" ry="${R(H / 2 - o)}"/>`;
      if (f === 'o') return rect(o, o, W - 2 * o, H - 2 * o, (W - 2 * o) / 2);
      return `<path d="${blob(W - 2 * o, H - 2 * o, o, o)}"/>`;
    };
    const fachada = view('Fachada', w, h, c => outline(w, h, 0) + outline(w, h, Math.max(w * .03, 1.5))
      + dimH(0, w, h + c.u * 13, `${f === 'r' && w === h ? 'Ø ' : ''}${w}`, c.u) + (f === 'r' && w === h ? '' : dimV(0, h, -c.u * 13, `${h}`, c.u)));
    const planta = view('Planta', w, e, c => rect(0, 0, w, e, .5, fillH(c)) + dimH(0, w, e + c.u * 13, `${w}`, c.u) + dimV(0, e, -c.u * 8, `${e}`, c.u));
    const corte = view('Corte', e, h, c => rect(0, 0, e, h, .5, fillH(c)) + dimV(0, h, -c.u * 13, `${h}`, c.u) + dimH(0, e, h + c.u * 13, `${e}`, c.u));
    return [planta, fachada, corte];
  }

  /* ---------- Materas ---------- */
  function matera(m) {
    const { w, h, f, bd } = m, wl = 3, bt = 5;
    // perfil exterior e interior como polígonos (x desde el borde izquierdo de w)
    const prof = (o, top) => {
      const b = bd / 2 - o, t = w / 2 - o, cx = w / 2;
      if (f === 'copa') return `M${R(cx - t)} ${R(top)}C${R(cx - t)} ${R(h * .55)} ${R(cx - b * .6)} ${R(h * .62)} ${R(cx - b * .6)} ${R(h * .8)}L${R(cx - b)} ${R(h - (o ? bt : 0))}H${R(cx + b)}L${R(cx + b * .6)} ${R(h * .8)}C${R(cx + b * .6)} ${R(h * .62)} ${R(cx + t)} ${R(h * .55)} ${R(cx + t)} ${R(top)}Z`;
      if (f === 'curva') return `M${R(cx - t)} ${R(top)}C${R(cx - t - 2)} ${R(h * .7)} ${R(cx - b - 4)} ${R(h - (o ? bt : 0))} ${R(cx - b)} ${R(h - (o ? bt : 0))}H${R(cx + b)}C${R(cx + b + 4)} ${R(h - (o ? bt : 0))} ${R(cx + t + 2)} ${R(h * .7)} ${R(cx + t)} ${R(top)}Z`;
      return `M${R(cx - t)} ${R(top)}L${R(cx - b)} ${R(h - (o ? bt : 0))}H${R(cx + b)}L${R(cx + t)} ${R(top)}Z`;
    };
    const planta = view('Planta', w, w, c => `<circle cx="${R(w / 2)}" cy="${R(w / 2)}" r="${R(w / 2)}"/><circle cx="${R(w / 2)}" cy="${R(w / 2)}" r="${R(w / 2 - wl)}"/><circle cx="${R(w / 2)}" cy="${R(w / 2)}" r="${R(bd / 2)}" stroke-dasharray="${R(c.u * 2)} ${R(c.u * 1.5)}"/>`
      + dimH(0, w, w + c.u * 13, `Ø ${w}`, c.u));
    const fachada = view('Fachada', w, h, c => ground(w, h, c.u) + `<path d="${prof(0, 0)}"/>`
      + dimH(0, w, h + c.u * 13, `Ø ${w}`, c.u) + dimV(0, h, -c.u * 13, `${h}`, c.u));
    const corte = view('Corte', w, h, c => ground(w, h, c.u) + `<path d="${prof(0, 0)}${prof(wl, 0)}" fill-rule="evenodd" ${fillH(c)}/>`
      + dimH(0, w, h + c.u * 13, `${w}`, c.u) + dimV(0, h, -c.u * 13, `${h}`, c.u));
    return [planta, fachada, corte];
  }

  const T = { silla, poltrona, mesa, nido, espejo, matera };

  // Tabla de medidas resumida para el panel.
  function medidas(m) {
    const L = [];
    if (m.t === 'nido') { const [hi, lo] = m.a[1] >= m.b[1] ? [m.a, m.b] : [m.b, m.a]; L.push(['Mesa alta', `Ø ${hi[0]} × ${hi[1]} cm de alto`], ['Mesa baja', `Ø ${lo[0]} × ${lo[1]} cm de alto`]); return L; }
    if (m.t === 'matera') { L.push(['Diámetro', `${m.w} cm`], ['Alto', `${m.h} cm`], ['Diámetro de la base', `${m.bd} cm`]); return L; }
    if (m.t === 'espejo') { L.push(m.f === 'r' && m.w === m.h ? ['Diámetro', `${m.w} cm`] : ['Ancho × alto', `${m.w} × ${m.h} cm`], ['Espesor', `${m.e || 3} cm`]); return L; }
    if (m.t === 'mesa' && m.f === 'r' && m.w === m.d) L.push(['Diámetro', `${m.w} cm`]);
    else L.push(['Ancho × fondo', `${m.w} × ${m.d} cm`]);
    L.push(['Alto', `${m.h} cm`]);
    if (m.s) L.push(['Alto de asiento', `${m.s} cm`]);
    if (m.ha) L.push(['Alto de brazo', `${m.ha} cm`]);
    return L;
  }

  window.Planos = { dibujar: m => T[m.t](m), medidas };
})();

/* Lámina con vistas fotorrealistas (frontal, lateral, posterior, perspectiva) y cotas.
   v = {img, w, h, b:[[x0,y0,x1,y1] × 4]} en píxeles de la imagen. */
(function () {
  const R = n => Math.round(n);
  function cotaH(x1, x2, y, t) {
    return `<g class="ct"><path d="M${R(x1)} ${R(y)}H${R(x2)}M${R(x1)} ${R(y - 9)}V${R(y + 9)}M${R(x2)} ${R(y - 9)}V${R(y + 9)}"/><text x="${R((x1 + x2) / 2)}" y="${R(y + 34)}" text-anchor="middle">${t}</text></g>`;
  }
  function cotaV(y1, y2, x, t, side) {
    const tx = side < 0 ? x - 16 : x + 16, cy = (y1 + y2) / 2;
    return `<g class="ct"><path d="M${R(x)} ${R(y1)}V${R(y2)}M${R(x - 9)} ${R(y1)}H${R(x + 9)}M${R(x - 9)} ${R(y2)}H${R(x + 9)}"/><text x="${R(tx)}" y="${R(cy)}" text-anchor="middle" transform="rotate(-90 ${R(tx)} ${R(cy)})" dy="${side < 0 ? 0 : 22}">${t}</text></g>`;
  }
  const LBL = {
    silla: ['Frontal', 'Lateral', 'Posterior', 'Perspectiva'],
    poltrona: ['Frontal', 'Lateral', 'Posterior', 'Perspectiva'],
    mesa: ['Frontal', 'Lateral', 'Planta', 'Perspectiva'],
    nido: ['Frontal', 'Lateral', 'Planta', 'Perspectiva'],
    espejo: ['Frontal', 'Lateral', 'Perspectiva'],
    matera: ['Frontal', 'Planta', 'Perspectiva']
  };
  window.Planos.lamina = function (v, m) {
    const B = v.b, g = 26, f = B[0];
    const floor = b => b[3], top = b => b[1];
    const lbl = LBL[m.t] || LBL.silla;
    let s = '';
    if (m.t === 'silla' || m.t === 'poltrona') {
      const [, l, p] = B;
      const seatY = b => floor(b) - (m.s / m.h) * (floor(b) - top(b));
      s += cotaH(f[0], f[2], floor(f) + g, `${m.w} cm`) + cotaV(top(f), floor(f), f[0] - g, `${m.h} cm`, -1);
      s += cotaH(l[0], l[2], floor(l) + g, `${m.d} cm`);
      if (m.s) s += cotaV(seatY(l), floor(l), l[0] - 12, `${m.s} cm`, -1);
      s += cotaH(p[0], p[2], floor(p) + g, `${m.w} cm`);
    } else if (m.t === 'mesa') {
      const [, l, pl] = B;
      const ok = m.f === 'r' && m.w === m.d;
      s += cotaH(f[0], f[2], floor(f) + g, ok ? `Ø ${m.w} cm` : `${m.w} cm`) + cotaV(top(f), floor(f), f[0] - g, `${m.h} cm`, -1);
      s += cotaH(l[0], l[2], floor(l) + g, `${m.d} cm`);
      s += cotaH(pl[0], pl[2], floor(pl) + g, ok ? `Ø ${m.w} cm` : `${m.w} cm`);
    } else if (m.t === 'nido') {
      const H = Math.max(m.a[1], m.b[1]);
      s += cotaH(f[0], f[2], floor(f) + g, `Ø ${m.a[0]} + Ø ${m.b[0]} cm`) + cotaV(top(f), floor(f), f[0] - g, `${H} cm`, -1);
    } else if (m.t === 'espejo') {
      const l = B[1];
      const ok = m.f === 'r' && m.w === m.h;
      s += cotaH(f[0], f[2], floor(f) + g, ok ? `Ø ${m.w} cm` : `${m.w} cm`);
      if (!ok) s += cotaV(top(f), floor(f), f[0] - g, `${m.h} cm`, -1);
      s += cotaH(l[0], l[2], floor(l) + g, `${m.e || 3} cm`);
    } else if (m.t === 'matera') {
      const pl = B[1];
      s += cotaH(f[0], f[2], floor(f) + g, `${m.w} cm`) + cotaV(top(f), floor(f), f[0] - g, `${m.h} cm`, -1);
      s += cotaH(pl[0], pl[2], floor(pl) + g, `Ø ${m.w} cm`);
    }
    const ly = R(Math.min(...B.map(q => q[1])) - 40);
    s += B.map((b, i) => `<text class="vl" x="${R((b[0] + b[2]) / 2)}" y="${ly}" text-anchor="middle">${lbl[i] || ''}</text>`).join('');
    const alt = 'Vistas ' + lbl.map(x => x.toLowerCase()).join(', ');
    return `<figure class="lam"><img src="img/${v.img}?v=202612161737" alt="${alt}" width="${v.w}" height="${v.h}" loading="lazy"><svg viewBox="0 0 ${v.w} ${v.h}" style="aspect-ratio:${v.w}/${v.h}" aria-hidden="true">${s}</svg><figcaption>Vistas ilustrativas generadas a partir de la pieza del proyecto. Medidas en centímetros.</figcaption></figure>`;
  };
})();
