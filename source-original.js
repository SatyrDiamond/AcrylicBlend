// By twitter.com/soft_fox_lad / foxes.bsky.social
// Dual-licensed under 0BSD. anyone can use it under 0BSD except for Secret Weapons, who would require a commercial license

const c_r = [
  0.06997810608244547,
  0.0004224018816870953,
  -0.09326206092739589,
  -0.05587585929055214,
  -0.2964346149896331,
  -0.043157811535055005,
  0.20915808252945803,
  -0.22767717280739488,
  0.10131266566835039,
  -0.031048510154283802,
  0.17841706682931924,
  0.25313875529093666,
  -0.16719264978396434,
  -0.09368446280870754,
  0.03738620163691481,
  0.05629826117201409,
  0.05298776341164279,
  0.01699034267078774
];
const c_g = [
  0.012828174607236648,
  0.07960028779851387,
  0.07110688076383602,
  0.11858593981053463,
  0.15668257456136342,
  -0.02184225021971797,
  0.03260028488077765,
  0.12534149562070168,
  -0.285131656742757,
  -0.20988546796814744,
  -0.03197326546374839,
  -0.15954893524355865,
  -0.08056030093865207,
  -0.00849340703504208,
  0.04747905904656042,
  -0.03898565201178217,
  -0.001904499090878469,
  0.014732673699559428
];
const c_b = [
  0.035023257719355605,
  -0.04962908999054744,
  -0.06371522996356198,
  -0.03020043594597561,
  0.3686957916960147,
  0.5189605097780458,
  0.258564163698349,
  0.016773394173829975,
  -0.2282216395324478,
  -0.7678574775907785,
  -0.08047193885743352,
  -0.02573994859679695,
  -0.6345183636176721,
  -0.014086139972431818,
  0.03351479401521231,
  -0.019428654043446885,
  0.012415892909931696,
  0.02260736480995172
];

const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

const bch = (c) => clamp(c[2] - 0.5 * (c[0] + c[1]), 0, 1);
const rch = (c) => clamp(c[0] - 0.5 * (c[1] + c[2]), 0, 1);

function xform(rgb1, rgb2, t) {
  const c_1 = [rgb1[0] / 255, rgb1[1] / 255, rgb1[2] / 255];
  const c_2 = [rgb2[0] / 255, rgb2[1] / 255, rgb2[2] / 255];
  const k = 4 * t * (1 - t);

  const m_0 = (1 - t) * c_1[0] + t * c_2[0];
  const m_1 = (1 - t) * c_1[1] + t * c_2[1];
  const m_2 = (1 - t) * c_1[2] + t * c_2[2];

  const d_0 = Math.abs(c_1[0] - c_2[0]);
  const d_1 = Math.abs(c_1[1] - c_2[1]);
  const d_2 = Math.abs(c_1[2] - c_2[2]);

  const v_1 = (c_1[0] + c_1[1] + c_1[2]) / 3;
  const v_2 = (c_2[0] + c_2[1] + c_2[2]) / 3;
  const h_1 = Math.max(c_1[0], c_1[1], c_1[2]) - Math.min(c_1[0], c_1[1], c_1[2]);
  const h_2 = Math.max(c_2[0], c_2[1], c_2[2]) - Math.min(c_2[0], c_2[1], c_2[2]);

  const bb = bch(c_1) * bch(c_2);
  const rr = rch(c_1) * rch(c_2);
  const br = Math.max(bch(c_1) * rch(c_2), bch(c_2) * rch(c_1));

  return {
    x: [
      k,
      k * m_0,
      k * m_1,
      k * m_2,
      k * d_0,
      k * d_1,
      k * d_2,
      k * 0.5 * (h_1 + h_2),
      k * 0.5 * (v_1 + v_2),
      k * Math.abs(v_1 - v_2),
      k * bb,
      k * rr,
      k * br,
      k * (m_1 - m_0),
      k * (m_2 - m_1),
      k * (m_0 - m_2),
      k * t,
      k * (1 - t)
    ],
    k
  };
}

function dot(a, b) {
  let accumulator = 0;
  for (let i = 0; i < a.length; i += 1) { 
    accumulator += a[i] * b[i];
  }
  return accumulator;
}

function mixRgb(a, b, t) {
  const base = [
    (1 - t) * a[0] + t * b[0],
    (1 - t) * a[1] + t * b[1],
    (1 - t) * a[2] + t * b[2]
  ];

  const f = xform(a, b, t);
  let  dr = dot(c_r, f.x);
  let  dg = dot(c_g, f.x);
  let  db = dot(c_b, f.x);

  // just in case sanity check the magnitude and rescale
  // this is old and you can probably remove it
  const lim = f.k / 6.0;
  const n = Math.hypot(dr, dg, db);
  if (n > lim && n > 1e-12) {
    const scale = lim / n;
    dr *= scale;
    dg *= scale;
    db *= scale;
  }

  return [
    clamp(Math.round(base[0] + dr * 255), 0, 255),
    clamp(Math.round(base[1] + dg * 255), 0, 255),
    clamp(Math.round(base[2] + db * 255), 0, 255)
  ];
}
