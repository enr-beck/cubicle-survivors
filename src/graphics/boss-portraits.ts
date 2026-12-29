/* Large portraits of the bosses for the moment they appear. Each one fills a square from 0 to 200 and is a
   close-up of the figure in art.ts. Bosses without a portrait show that figure instead, see paintBoss. */
import { TAU, cos, sin, max } from '../util.ts';
import { INK, pen, dot } from './primitives.ts';
import { ART } from './art.ts';
import { form, patch, stroke, band, SHADE, SOFT, GLOW } from './portraits.ts';
import type { FoeId } from '../types.ts';
import type { Ctx, XY } from './types.ts';

const part = (c: Ctx, d: string, fill: string, inside?: ((c: Ctx) => void) | null, width = 4) =>
  form(c, d, fill, inside, width);
const rect = (x: number, y: number, w: number, h: number, r = 4) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const round = (x: number, y: number, r: number, q = r) =>
  `M${x - r} ${y}A${r} ${q} 0 1 1 ${x + r} ${y}A${r} ${q} 0 1 1 ${x - r} ${y}Z`;

/* Angry eye. side: -1 left, 1 right, 0 without a brow. color: iris, brow: colour for dark faces */
function eye(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  side: number,
  color: string,
  look: XY = [0, 0],
  brow = INK,
) {
  part(
    c,
    round(x, y, r),
    '#fff',
    () => {
      const [u, v] = [x - side * r * 0.16 + look[0], y + r * 0.12 + look[1]] as const;
      dot(c, u, v, r * 0.6, INK);
      dot(c, u, v, r * 0.52, color);
      for (let i = 0; i < 12; i++) {
        const w = (i / 12) * TAU;
        stroke(
          c,
          `M${u + cos(w) * r * 0.3} ${v + sin(w) * r * 0.3}L${u + cos(w) * r * 0.48} ${v + sin(w) * r * 0.48}`,
          r * 0.05,
          'rgba(20,8,30,.45)',
        );
      }
      dot(c, u, v, r * 0.27, INK);
      dot(c, u - r * 0.2, v - r * 0.24, r * 0.16, '#fff');
      dot(c, u + r * 0.2, v + r * 0.24, r * 0.08, '#fff');
      /* small veins and the shadow of the lid */
      stroke(
        c,
        `M${x + side * r * 0.95} ${y + r * 0.2}l${-side * r * 0.3} ${r * 0.08}M${x + side * r * 0.8} ${y + r * 0.55}l${-side * r * 0.26} ${-r * 0.1}`,
        r * 0.05,
        'rgba(220,58,53,.65)',
      );
      patch(c, `M${x - r} ${y - r}h${2 * r}v${r * 0.62}h${-2 * r}Z`, SHADE);
    },
    max(2.4, r * 0.15),
  );
  if (side)
    stroke(
      c,
      `M${x + side * r * 1.2} ${y - r * 1.35}L${x - side * r * 0.95} ${y - r * 0.62}`,
      r * 0.36,
      brow,
    );
}

/* Background: rays from the middle */
function rays(c: Ctx, color: string, light: string) {
  c.fillStyle = color;
  c.fillRect(0, 0, 200, 200);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.1,
      b = a + TAU / 24;
    patch(
      c,
      `M100 104L${100 + cos(a) * 200} ${104 + sin(a) * 200}L${100 + cos(b) * 200} ${104 + sin(b) * 200}Z`,
      light,
    );
  }
}

/* Chewed-up sheet of paper with lines */
const paper = (c: Ctx, d: string, lines: string) =>
  part(c, d, '#fff', () => stroke(c, lines, 2.4, 'rgba(90,80,110,.5)'), 3);

interface BossPortrait {
  /* colours of the background and its rays */
  back: [string, string];
  paint: (c: Ctx) => void;
}
const PORTRAITS: Partial<Record<FoeId, BossPortrait>> = {
  printer: {
    back: ['#e0843c', '#eb9c57'],
    paint: (c) => {
      paper(c, 'M52 52L58 8L96 14L142 4L148 52Z', 'M68 22L130 16M66 31L112 28M65 40L136 36');
      part(c, rect(16, 46, 168, 170, 14), '#ddd8cc', () => {
        patch(c, 'M154 40H190V210H154Z', 'rgba(110,95,90,.3)');
        patch(c, 'M22 52H30V200H22Z', 'rgba(255,255,255,.7)');
        stroke(c, 'M16 82H184', 2.4, SHADE);
        stroke(
          c,
          'M162 104h14M162 112h14M162 120h14M162 128h14M162 136h14',
          3,
          'rgba(60,45,70,.45)',
        );
        /* coffee ring and dust */
        c.save();
        c.lineWidth = 2.4;
        c.strokeStyle = 'rgba(138,79,44,.35)';
        c.beginPath();
        c.arc(36, 180, 14, 0.5, 5.6);
        c.stroke();
        c.restore();
        for (const [x, y] of [
          [26, 58],
          [174, 58],
          [174, 188],
        ] as const) {
          dot(c, x, y, 2.8, '#8c8494');
          stroke(c, `M${x - 1.6} ${y - 1.6}l3.2 3.2`, 1);
        }
      });
      part(
        c,
        rect(28, 53, 66, 22, 4),
        '#2f5f42',
        () => {
          stroke(c, 'M35 61h28M35 68h42', 2.6, '#c9f5a8');
          patch(c, 'M70 50H84L66 80H52Z', 'rgba(255,255,255,.14)');
        },
        3,
      );
      for (const [x, q] of [
        [106, '#5cae5a'],
        [122, '#ffd94a'],
        [138, '#8c98a6'],
      ] as const)
        part(c, rect(x, 57, 12, 13, 3), q, () => patch(c, `M${x} 57h12v4h-12Z`, GLOW), 2.4);
      dot(c, 170, 65, 14, 'rgba(255,70,50,.35)');
      part(c, round(170, 65, 8), '#ff4a3d', () => dot(c, 167, 62, 2.6, '#fff'), 3);
      eye(c, 66, 112, 21, -1, '#d9682a');
      eye(c, 126, 112, 21, 1, '#d9682a');
      /* slot as a mouth with rollers and chewed paper */
      part(c, 'M30 146Q96 138 160 146L154 176Q96 186 36 176Z', '#17131d', () => {
        for (let x = 40; x < 156; x += 22) part(c, rect(x, 142, 15, 10, 3), '#5c5664', null, 2);
        stroke(c, 'M36 158Q96 152 156 158', 2, 'rgba(255,255,255,.2)');
      });
      paper(
        c,
        'M44 164L148 162L156 204L134 194L118 206L98 192L80 206L62 194L38 206Z',
        'M54 173L138 171M52 182L112 181M58 191L82 190M120 190L144 189',
      );
      patch(c, 'M120 168Q130 164 133 173Q139 180 128 183Q119 184 117 177Z', 'rgba(31,26,36,.8)');
      dot(c, 139, 187, 2.6, 'rgba(31,26,36,.8)');
      patch(c, 'M44 163L148 161L149 167L44 169Z', SHADE);
    },
  },

  coffeemaker: {
    back: ['#c98a4a', '#d9a066'],
    paint: (c) => {
      /* hopper full of beans */
      part(c, 'M46 -4H154L140 44H60Z', '#dff0f5', () => {
        patch(c, 'M52 10H148L138 46H62Z', '#5a321b');
        for (const [x, y, w] of [
          [64, 14, 0.3],
          [82, 11, -0.4],
          [101, 15, 0.2],
          [120, 11, -0.2],
          [138, 15, 0.5],
          [72, 28, -0.3],
          [91, 27, 0.5],
          [111, 29, -0.5],
          [129, 27, 0.2],
          [82, 40, 0.1],
          [102, 41, -0.2],
          [121, 40, 0.4],
        ] as const) {
          c.save();
          c.translate(x, y);
          c.rotate(w);
          dot(c, 0, 0, 10, '#8a4f2c', false, 7);
          dot(c, -2, -2.4, 5, 'rgba(255,220,170,.35)', false, 2.2);
          stroke(c, 'M-8 0Q-3 -3 0 0T8 0', 2, '#3d2013');
          c.restore();
        }
        patch(c, 'M58 0H70L78 44H68Z', 'rgba(255,255,255,.5)');
      });
      /* steam wand */
      stroke(c, 'M176 92Q196 94 194 156', 17);
      stroke(c, 'M176 92Q196 94 194 156', 10, '#c7d0dc');
      stroke(c, 'M180 90Q192 94 191 150', 2.6, '#fff');
      part(c, rect(18, 40, 164, 180, 16), '#c0392f', () => {
        patch(c, 'M154 40H190V220H154Z', 'rgba(80,10,30,.32)');
        patch(c, 'M10 36H190V74H10Z', '#c7d0dc');
        patch(c, 'M10 36H190V48H10Z', 'rgba(255,255,255,.5)');
        stroke(c, 'M18 74H182', 3.4);
        stroke(c, 'M28 84V134', 5, 'rgba(255,255,255,.5)');
        /* limescale and dried coffee */
        stroke(c, 'M166 82q-5 14 0 24M172 84q-2 10 1 16', 3, 'rgba(251,246,233,.75)');
        stroke(c, 'M32 146q6 12 1 26M42 150q3 8 0 15', 4, 'rgba(74,38,20,.75)');
      });
      part(
        c,
        rect(66, 48, 66, 20, 4),
        '#2b1a14',
        () => {
          stroke(c, 'M74 55v7M80 55v7M88 55h7v7h-7ZM103 55v7M110 55h7v7h-7Z', 2.4, '#ffb35c');
          patch(c, 'M118 44H128L118 72H108Z', 'rgba(255,255,255,.14)');
        },
        3,
      );
      for (const [x, q] of [
        [34, '#5cae5a'],
        [52, '#ffd94a'],
      ] as const)
        part(c, round(x, 58, 6.5), q, () => dot(c, x - 2, 56, 2, 'rgba(255,255,255,.8)'), 2.8);
      /* pressure gauge far in the red */
      part(
        c,
        round(158, 58, 15),
        '#fff',
        () => {
          patch(c, 'M158 58L175 50V76H160Z', 'rgba(220,58,53,.75)');
          for (let i = 0; i < 7; i++) {
            const w = 2.4 + i * 0.75;
            stroke(
              c,
              `M${158 + cos(w) * 10} ${58 + sin(w) * 10}L${158 + cos(w) * 13} ${58 + sin(w) * 13}`,
              1.6,
            );
          }
          stroke(c, 'M158 58L167 63', 3, INK);
          dot(c, 158, 58, 2.6, INK);
        },
        3.4,
      );
      eye(c, 72, 104, 21, -1, '#a8662f');
      eye(c, 128, 104, 21, 1, '#a8662f');
      /* brew group */
      part(c, rect(66, 130, 68, 14, 5), '#a3aebd', () => patch(c, 'M66 130h68v5h-68Z', GLOW), 3.4);
      part(c, 'M34 146H166V200H34Z', '#2b1a14', () => {
        const q = c.createRadialGradient(100, 180, 4, 100, 180, 70);
        q.addColorStop(0, 'rgba(255,154,60,.6)');
        q.addColorStop(1, 'rgba(255,154,60,0)');
        c.fillStyle = q;
        c.fillRect(34, 146, 132, 60);
      });
      for (const x of [78, 110]) part(c, rect(x, 142, 12, 13, 3), '#5b6488', null, 3);
      stroke(c, 'M84 154V178M116 154V178', 8, '#7a4526');
      stroke(c, 'M83 154V178M115 154V178', 2.4, '#d9a066');
      /* cup that has been full for a while */
      part(c, 'M134 180Q154 178 150 192Q146 202 130 200', 'transparent', null, 9);
      stroke(c, 'M134 180Q154 178 150 192Q146 202 130 200', 3.4, '#fff');
      part(c, 'M62 174H138L130 214H70Z', '#fff', () => {
        patch(c, 'M118 172H140L130 216H112Z', SHADE);
        stroke(c, 'M70 182L74 206', 4, '#c98a4a');
      });
      part(
        c,
        round(100, 175, 38, 8),
        '#7a4526',
        () => stroke(c, 'M74 175Q86 169 100 175T126 175', 3, '#e2ab6a'),
        3.4,
      );
      for (const [x, y, r] of [
        [22, 24, 12],
        [10, 38, 9],
        [32, 12, 9],
        [186, 172, 11],
        [176, 184, 9],
        [194, 188, 10],
      ] as const)
        dot(c, x, y, r, 'rgba(255,255,255,.6)');
    },
  },

  meeting: {
    back: ['#7c5aa8', '#8e6cba'],
    paint: (c) => {
      for (const x of [6, 146])
        part(c, rect(x, 34, 48, 90, 16), '#4b4562', () => {
          stroke(c, `M${x + 12} 52h24M${x + 12} 62h24M${x + 12} 72h24`, 3, 'rgba(255,255,255,.18)');
          stroke(c, `M${x + 6} 50V104`, 3, 'rgba(255,255,255,.25)');
        });
      part(
        c,
        'M-20 128Q-20 100 14 98H186Q220 100 220 128V170Q220 196 186 198H14Q-20 196-20 170Z',
        '#a0623a',
        () => {
          for (const y of [110, 122, 186])
            stroke(c, `M-10 ${y}Q40 ${y - 7} 90 ${y}T210 ${y - 2}`, 2.2, 'rgba(70,30,10,.35)');
          for (const [x, y] of [
            [20, 148],
            [182, 150],
          ] as const)
            for (const r of [5, 10, 16])
              stroke(
                c,
                `M${x - r * 1.5} ${y}Q${x} ${y - r} ${x + r * 1.5} ${y}Q${x} ${y + r} ${x - r * 1.5} ${y}Z`,
                1.8,
                'rgba(70,30,10,.4)',
              );
          stroke(c, 'M-6 104H120M130 104H146', 4, 'rgba(255,255,255,.4)');
          patch(c, 'M-20 176Q100 190 220 176V210H-20Z', SHADE);
        },
      );
      /* stalks with eyes, one of them is looking at the clock */
      for (const [x, y, r, side, q] of [
        [28, 66, 15, 0, '#3d6fd1'],
        [62, 40, 19, -1, '#2f9e5b'],
        [100, 66, 16, 0, '#a8405a'],
        [139, 38, 20, 1, '#d9822b'],
        [175, 68, 14, 0, '#5b3f9b'],
      ] as const) {
        band(c, `M${x} ${y + r}Q${x - 4} ${y + r + 14} ${x} 102`, 7, '#c98a5f', 5);
        eye(c, x, y, r, side, q, side ? [0, 0] : [(100 - x) * 0.05, 2]);
      }
      part(c, 'M34 126Q100 118 166 126Q160 184 100 186Q40 184 34 126Z', '#2a1220', () => {
        dot(c, 100, 184, 34, '#c4485a', false, 17);
        stroke(c, 'M100 170V190', 2.4, 'rgba(70,10,30,.5)');
        for (let i = 0; i < 8; i++)
          part(
            c,
            `M${36 + i * 16} 118L${52 + i * 16} 118L${44 + i * 16} ${141 + (i % 2) * 4}Z`,
            '#fff',
            null,
            2.4,
          );
        for (let i = 0; i < 6; i++)
          part(
            c,
            `M${52 + i * 16} 192L${66 + i * 16} 192L${59 + i * 16} 164Z`,
            '#efe8dc',
            null,
            2.4,
          );
      });
      /* agenda and a cold coffee on the table */
      c.save();
      c.translate(4, 160);
      c.rotate(-0.12);
      paper(c, 'M0 0H38V34H0Z', 'M6 8h26M6 15h20M6 22h24');
      c.restore();
      part(
        c,
        'M168 158H192V178Q192 188 180 188Q168 188 168 178Z',
        '#dc3a35',
        () => patch(c, 'M184 150H200V190H184Z', SHADE),
        3,
      );
      dot(c, 180, 158, 11, '#5b331c', false, 3);
      c.save();
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.beginPath();
      c.ellipse(180, 158, 12, 4, 0, 0, TAU);
      c.stroke();
      c.restore();
    },
  },

  manager: {
    back: ['#c04a3c', '#d05f4c'],
    paint: (c) => {
      part(c, 'M-6 206Q-4 156 40 144L78 134H122L160 144Q204 156 206 206Z', '#443d63', () => {
        for (let x = 2; x < 206; x += 13) stroke(c, `M${x} 130V206`, 1.2, 'rgba(255,255,255,.16)');
        patch(c, 'M168 140Q182 170 178 206H210V140Z', SHADE);
      });
      patch(c, 'M72 134L100 204L128 134Z', '#fff');
      patch(c, 'M72 134L100 160L128 134V148L100 176L72 148Z', SOFT);
      part(
        c,
        'M92 152H108L106 162L114 194L104 208H96L86 194L94 162Z',
        '#ffd94a',
        () => {
          stroke(c, 'M84 176L112 164M84 192L116 178M88 206L116 194', 4.4, '#c98f1f');
          patch(c, 'M103 150H120V210H101Z', SOFT);
        },
        3,
      );
      for (const s of [-1, 1])
        part(
          c,
          `M${100 + s * 32} 132L${100 + s * 54} 144L${100 + s * 44} 156L${100 + s * 50} 164L${100 + s * 8} 206L${100 + s * 2} 202Q${100 + s * 26} 168 ${100 + s * 32} 132Z`,
          '#574f7c',
          () =>
            stroke(
              c,
              `M${100 + s * 49} 145L${100 + s * 38} 156L${100 + s * 44} 163L${100 + s * 12} 197`,
              1.6,
              GLOW,
            ),
          3,
        );
      part(c, 'M150 176L156 166L163 174L170 164L176 178Z', '#dc3a35', null, 2.6);
      for (const s of [-1, 1])
        part(
          c,
          `M${100 + s * 28} 130L${100 + s * 34} 146L${100 + s * 14} 160L100 150Z`,
          '#fff',
          () => s > 0 && patch(c, 'M100 150L140 130V160H100Z', SOFT),
          3,
        );
      /* ears with tufts of hair */
      for (const s of [-1, 1]) {
        part(c, round(100 + s * 57, 86, 10, 15), '#eeb08c', () =>
          stroke(c, `M${100 + s * 61} 78Q${100 + s * 53} 84 ${100 + s * 58} 94`, 2.4, SHADE),
        );
        part(
          c,
          `M${100 + s * 44} 58Q${100 + s * 62} 48 ${100 + s * 64} 62Q${100 + s * 70} 68 ${100 + s * 63} 76Q${100 + s * 62} 86 ${100 + s * 50} 84Z`,
          '#8c8494',
          () =>
            stroke(
              c,
              `M${100 + s * 48} 62Q${100 + s * 58} 60 ${100 + s * 60} 70M${100 + s * 48} 72Q${100 + s * 56} 70 ${100 + s * 58} 78`,
              1.8,
              'rgba(20,8,30,.4)',
            ),
          3,
        );
      }
      part(
        c,
        'M46 70Q44 14 100 14Q156 14 154 70Q160 112 142 130Q126 148 100 148Q74 148 58 130Q40 112 46 70Z',
        '#eeb08c',
        () => {
          patch(c, 'M156 30Q140 60 146 90Q146 124 100 144Q140 150 170 120V30Z', SHADE);
          patch(c, 'M50 76Q46 108 66 128Q50 126 40 100Z', 'rgba(255,255,255,.2)');
          stroke(c, 'M62 44Q68 26 90 22', 6, 'rgba(255,255,255,.75)');
          dot(c, 100, 21, 2.6, 'rgba(255,255,255,.75)');
          /* red with rage */
          for (const x of [62, 138]) {
            dot(c, x, 104, 15, 'rgba(222,58,45,.26)', false, 11);
            dot(c, x, 104, 9, 'rgba(222,58,45,.22)', false, 7);
          }
          stroke(
            c,
            'M78 38Q100 32 122 38M82 47Q100 42 118 47M94 58V66M106 58V66',
            2.4,
            'rgba(130,50,40,.5)',
          );
          stroke(c, 'M128 30l7 5l-2 7l6 5M135 35l6-2', 2.4, 'rgba(190,50,50,.65)');
          stroke(c, 'M64 96Q74 102 86 98M136 96Q126 102 114 98', 2.2, 'rgba(130,50,40,.5)');
          stroke(c, 'M72 114Q64 122 68 132M128 114Q136 122 132 132', 2.4, 'rgba(130,50,40,.45)');
          stroke(c, 'M82 142Q100 134 118 142', 2.2, SHADE);
        },
      );
      eye(c, 77, 82, 15, -1, '#6b4426');
      eye(c, 123, 82, 15, 1, '#6b4426');
      part(
        c,
        'M100 84Q104 94 112 100Q116 110 106 111Q100 114 94 111Q84 110 88 100Q96 94 100 84Z',
        '#e09a75',
        () => {
          patch(c, 'M104 84Q120 100 110 114H124V84Z', SHADE);
          dot(c, 96, 102, 3, 'rgba(255,255,255,.6)');
        },
        2.8,
      );
      part(
        c,
        'M70 120Q100 114 130 120Q128 138 100 138Q72 138 70 120Z',
        '#fff',
        () => {
          stroke(
            c,
            'M69 128H131M80 114V140M90 114V140M100 114V140M110 114V140M120 114V140',
            1.8,
            '#a79fae',
          );
          part(c, 'M110 114H120V128H110Z', '#ffd94a', null, 1.6);
        },
        3.4,
      );
      /* steam from the ears */
      for (const s of [-1, 1])
        for (const [x, y, r] of [
          [78, 72, 8],
          [88, 62, 6],
          [84, 50, 4.5],
        ] as const)
          dot(c, 100 + s * x, y, r, 'rgba(255,255,255,.75)');
    },
  },

  appraisal: {
    back: ['#3f8a86', '#4f9b96'],
    paint: (c) => {
      const star = (x: number, y: number, r: number, fill: string) =>
        part(
          c,
          Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * TAU - TAU / 4,
              q = i % 2 ? r * 0.46 : r;
            return `${i ? 'L' : 'M'}${x + cos(a) * q} ${y + sin(a) * q}`;
          }).join('') + 'Z',
          fill,
          null,
          3,
        );
      part(c, rect(18, 14, 164, 210, 14), '#a9743f', () => {
        patch(c, 'M160 10H190V220H160Z', 'rgba(70,34,10,.3)');
        for (const y of [60, 118, 170])
          stroke(c, `M20 ${y}q6 14 2 30M174 ${y - 20}q6 14 2 30`, 2.2, 'rgba(70,30,10,.4)');
        stroke(c, 'M26 30V190', 4, 'rgba(255,255,255,.35)');
      });
      part(c, rect(34, 32, 132, 190, 3), '#fff', () => {
        patch(c, 'M150 30H170V220H150Z', 'rgba(90,80,130,.12)');
        stroke(c, 'M44 52H78M122 52H156', 3, 'rgba(90,80,110,.4)');
      });
      /* clip */
      part(c, round(100, 12, 17, 16), '#c7d0dc');
      dot(c, 100, 10, 7, '#3f8a86', true);
      part(c, rect(58, 18, 84, 24, 8), '#c7d0dc', () => {
        patch(c, 'M58 33H142V44H58Z', SHADE);
        stroke(c, 'M68 25H116', 3.4, 'rgba(255,255,255,.8)');
      });
      eye(c, 70, 84, 24, -1, '#3f8a86');
      eye(c, 130, 84, 24, 1, '#3f8a86');
      /* smile learned in a seminar */
      part(c, 'M52 118Q100 130 148 118Q140 158 100 160Q60 158 52 118Z', '#2a1220', () => {
        patch(c, 'M50 114Q100 128 150 114V130Q100 144 50 130Z', '#fff');
        stroke(
          c,
          'M68 120V138M84 123V141M100 124V142M116 123V141M132 120V138',
          2.2,
          'rgba(60,40,80,.5)',
        );
        dot(c, 100, 162, 24, '#c4485a', false, 11);
      });
      for (let i = 0; i < 5; i++) star(56 + i * 22, 177, 11, i < 2 ? '#ffd94a' : '#ddd8e6');
      stroke(c, 'M46 196H112', 3, 'rgba(90,80,110,.4)');
      stroke(c, 'M118 197q9-12 14-2t18-6', 3.6, '#dc3a35');
      /* red pen */
      c.save();
      c.translate(178, 150);
      c.rotate(0.3);
      part(c, rect(-9, -52, 18, 70, 5), '#dc3a35', () => {
        patch(c, 'M2-54H12V20H2Z', SHADE);
        stroke(c, 'M-5-46V10', 2.6, 'rgba(255,255,255,.6)');
      });
      part(c, rect(-9, -64, 18, 15, 4), '#28213a', null, 3);
      part(c, 'M-9 18H9L0 40Z', '#fbf6e9', () => patch(c, 'M-4 30H4L0 42Z', '#dc3a35'), 3);
      c.restore();
    },
  },

  cabinet: {
    back: ['#2f7f8c', '#3d93a0'],
    paint: (c) => {
      for (const [d, q] of [
        ['M24 110Q-14 120 6 158T-6 206', '#dc3a35'],
        ['M176 104Q214 116 192 152T206 206', '#ffd94a'],
        ['M172 126Q196 138 178 170T188 206', '#6fd0ff'],
      ] as const) {
        band(c, d, 7, q, 5);
        stroke(c, d, 1.6, 'rgba(255,255,255,.4)');
      }
      for (const [x, y, r] of [
        [52, 12, 11],
        [68, 4, 14],
        [88, 10, 10],
      ] as const)
        dot(c, x, y, r, 'rgba(60,50,70,.55)');
      part(c, rect(22, 14, 156, 210, 12), '#474d6b', () => {
        patch(c, 'M156 10H182V210H156Z', '#363b56');
        stroke(c, 'M28 26V200', 4, 'rgba(255,255,255,.3)');
        stroke(
          c,
          'M160 90h12M160 99h12M160 108h12M160 117h12M160 126h12',
          3,
          'rgba(255,255,255,.25)',
        );
        for (const y of [24, 188]) dot(c, 167, y, 3, '#8087a8');
      });
      part(c, rect(36, 26, 116, 200, 6), '#1d2033', null, 3.4);
      const slot = (y: number, color: string, seed: number) =>
        part(
          c,
          rect(43, y, 102, 17, 3),
          color,
          () => {
            for (let i = 0; i < 4; i++)
              dot(
                c,
                53 + i * 9,
                y + 8.5,
                3,
                ['#8ff0a8', '#ffd94a', '#dc3a35', '#8ff0a8'][(i + seed) % 4]!,
              );
            stroke(c, `M94 ${y + 6}h42M94 ${y + 11}h42`, 2.2, 'rgba(255,255,255,.25)');
            stroke(c, `M44 ${y + 2}h100`, 1.4, 'rgba(255,255,255,.22)');
          },
          2.2,
        );
      slot(32, '#363b56', 0);
      slot(180, '#565d80', 2);
      eye(c, 70, 88, 20, -1, '#1fa3c4', [0, 0], '#8087a8');
      eye(c, 120, 88, 20, 1, '#1fa3c4', [0, 0], '#8087a8');
      /* jagged mouth, inside it glows */
      part(
        c,
        'M46 122L62 134L78 124L94 136L110 124L126 134L142 122L138 168L122 158L108 170L94 159L80 170L66 158L50 168Z',
        '#dc3a35',
        () => {
          patch(
            c,
            'M54 138L70 146L94 146L118 146L134 138L130 156L108 158L94 152L80 158L58 156Z',
            '#ff8a3c',
          );
          patch(c, 'M68 146L94 150L120 146L108 154H80Z', '#ffd94a');
        },
        3.6,
      );
      /* lightning */
      for (const d of [
        'M168 30L190 26L180 48L196 48L164 84L172 58L158 60Z',
        'M34 150L16 148L24 164L10 166L36 190L30 172L42 170Z',
      ])
        part(c, d, '#ffd94a', () => stroke(c, 'M172 34L186 31M24 152L32 153', 2.4, '#fff'), 3.2);
      c.save();
      c.translate(120, 34);
      c.rotate(0.08);
      paper(c, 'M0 0H26V22H0Z', 'M4 7h18M4 13h12');
      c.restore();
    },
  },

  tangle: {
    back: ['#5a4a8c', '#6b5aa0'],
    paint: (c) => {
      const cord = (d: string, color: string, w = 15) => {
        band(c, d, w, color, 7);
        c.save();
        c.translate(-w * 0.14, -w * 0.2);
        stroke(c, d, w * 0.2, 'rgba(255,255,255,.4)');
        c.restore();
      };
      const plug = (x: number, y: number, a: number) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        for (const u of [-12, 5]) part(c, rect(u, -38, 7, 20, 2), '#c7d0dc', null, 3);
        part(c, rect(-18, -22, 36, 28, 7), '#4b4562', () => {
          patch(c, 'M6-26H22V10H6Z', SHADE);
          stroke(c, 'M-11-14V-2', 3, 'rgba(255,255,255,.5)');
        });
        c.restore();
      };
      /* arms */
      cord('M40 130Q-4 110 22 56', '#ffd94a');
      plug(24, 50, 0.1);
      cord('M160 130Q206 112 176 62', '#3d6fd0');
      plug(174, 56, -0.2);
      /* sparks at the loose plug */
      part(c, 'M12-6L34-10L26 6L42 6L16 30L22 13L6 13Z', '#ffd94a', null, 3.4);
      part(c, round(100, 118, 76, 74), '#2f2a44', () => {
        dot(c, 100, 116, 52, 'rgba(111,208,255,.14)');
        stroke(c, 'M40 160Q70 120 60 80M150 168Q130 130 144 86', 7, 'rgba(255,255,255,.08)');
      });
      cord('M28 128Q20 52 88 44Q146 38 168 80', '#dc3a35');
      cord('M32 86Q66 30 132 48Q184 70 172 130', '#5cae5a');
      cord('M44 62Q100 82 158 60', '#8c9bb0', 11);
      cord('M26 108Q16 176 74 190Q140 200 170 150', '#3d6fd0');
      cord('M34 150Q80 206 142 184Q180 160 176 108', '#ffd94a');
      cord('M44 176Q96 148 160 178', '#dc3a35');
      eye(c, 72, 106, 23, -1, '#6fd0ff', [0, 0]);
      eye(c, 128, 106, 23, 1, '#6fd0ff', [0, 0]);
      /* crooked mouth */
      part(
        c,
        'M62 152L74 140L86 148L100 137L114 148L126 140L138 152L126 160L114 153L100 162L86 153L74 160Z',
        '#17131d',
        () => stroke(c, 'M66 152L76 146L86 152L100 144L114 152L124 146L134 152', 3, '#6fd0ff'),
      );
      /* label nobody can read any more */
      c.save();
      c.translate(56, 186);
      c.rotate(-0.16);
      part(
        c,
        rect(-22, -11, 44, 23, 3),
        '#fff',
        () => stroke(c, 'M-15 -3q5-6 9 0t9 0 9 0M-15 5h20', 2.4, 'rgba(60,50,90,.7)'),
        3,
      );
      c.restore();
    },
  },
  hacker: {
    back: ['#1c3a34', '#234a41'],
    paint: (c) => {
      for (let i = 0; i < 11; i++)
        for (let j = 0; j < 13; j++)
          if ((i * 7 + j * 5) % 4) {
            const x = 8 + i * 18,
              y = 8 + j * 16;
            if ((i + j * 3) % 3) stroke(c, `M${x} ${y}v7`, 2.2, 'rgba(143,240,168,.38)');
            else stroke(c, `M${x - 2.4} ${y}h4.8v7h-4.8Z`, 1.8, 'rgba(143,240,168,.38)');
          }
      part(c, 'M-4 206Q0 150 52 138H148Q200 150 204 206Z', '#5b4a80', () => {
        patch(c, 'M160 140Q176 170 172 206H210V140Z', SHADE);
        stroke(c, 'M30 156Q22 176 24 204M170 156Q178 176 176 204', 3, 'rgba(20,10,44,.45)');
      });
      part(c, 'M42 140Q14 6 100 4Q186 6 158 140Q100 172 42 140Z', '#6d5a96', () => {
        patch(c, 'M130 6Q176 40 148 146L176 140V6Z', SHADE);
        stroke(c, 'M44 118Q26 30 84 14', 6, 'rgba(255,255,255,.25)');
        stroke(
          c,
          'M100 4Q96 12 100 20M54 40Q62 34 70 34M150 50Q142 40 134 38M46 100Q52 104 58 104',
          2.6,
          'rgba(20,10,44,.45)',
        );
      });
      part(c, 'M58 130Q40 30 100 28Q160 30 142 130Q100 156 58 130Z', '#17151f', () => {
        /* the screen lights the face from below */
        const q = c.createRadialGradient(100, 160, 8, 100, 150, 86);
        q.addColorStop(0, 'rgba(143,240,168,.6)');
        q.addColorStop(1, 'rgba(143,240,168,0)');
        c.fillStyle = q;
        c.fillRect(40, 20, 120, 140);
        patch(c, 'M92 92Q100 88 108 92L112 108Q100 114 88 108Z', 'rgba(143,240,168,.16)');
        stroke(c, 'M66 52Q80 36 100 35', 2.4, 'rgba(255,255,255,.12)');
      });
      eye(c, 79, 82, 16, -1, '#2fae62', [0, 0], '#4f9c6b');
      eye(c, 121, 82, 16, 1, '#2fae62', [0, 0], '#4f9c6b');
      part(
        c,
        'M72 112Q104 126 132 106Q126 134 100 134Q78 132 72 112Z',
        '#0d0b12',
        () => {
          stroke(c, 'M72 112Q104 126 132 106', 7, '#d5ffe0');
          stroke(c, 'M84 112V122M94 114V124M104 114V124M114 112V122M124 106V118', 1.6, '#17151f');
        },
        0,
      );
      stroke(c, 'M70 111Q104 126 134 104', 3.4, '#8ff0a8');
      for (const s of [-1, 1]) {
        band(c, `M${100 + s * 34} 142Q${100 + s * 40} 154 ${100 + s * 36} 170`, 3, '#e6def5', 3);
        stroke(c, `M${100 + s * 36} 170v6`, 5.4, '#8c8494');
      }
      /* laptop with stickers */
      part(c, rect(34, 160, 132, 60, 8), '#cbd3dd', () => {
        stroke(c, 'M42 166H130', 3, '#fff');
        patch(c, 'M140 156H170V206H128Z', SHADE);
        stroke(c, 'M94 174L106 184L94 194M110 195h14', 5, '#2f9e5b');
        dot(c, 60, 184, 10, '#dc3a35');
        dot(c, 57, 182, 2, '#fff');
        dot(c, 63, 182, 2, '#fff');
        stroke(c, 'M56 189h8', 2, '#fff');
        c.fillStyle = '#ffd94a';
        c.fillRect(140, 176, 16, 11);
      });
      /* gloved fingers over the edge */
      for (const x of [28, 40, 52, 136, 148, 160])
        part(
          c,
          rect(x, 154, 11, 20, 5),
          '#2a2436',
          () => stroke(c, `M${x + 3} 157v7`, 2, 'rgba(255,255,255,.25)'),
          2.6,
        );
    },
  },

  update: {
    back: ['#2a58b8', '#3a6bcc'],
    paint: (c) => {
      /* more windows behind it */
      for (const [x, y] of [
        [-6, 2],
        [6, 12],
      ] as const)
        part(
          c,
          rect(x, y, 186, 170, 10),
          '#c3cee2',
          () => patch(c, `M${x} ${y}h190v24h-190Z`, '#6f93de'),
          3.4,
        );
      part(c, rect(18, 24, 172, 164, 10), '#eef2fa', () => {
        patch(c, 'M10 20H200V54H10Z', '#3d6fd1');
        patch(c, 'M10 20H200V32H10Z', 'rgba(255,255,255,.2)');
        patch(c, 'M180 54H200V200H180Z', SOFT);
        stroke(c, 'M18 54H190', 3.4);
        stroke(c, 'M46 39h52', 5, '#fff');
        stroke(c, 'M34 74h16M34 82h10M160 74h16M166 82h10', 3.4, '#a9b6cc');
      });
      /* arrows running in a circle */
      c.save();
      c.lineWidth = 3.4;
      c.strokeStyle = '#fff';
      c.beginPath();
      c.arc(33, 39, 6, 0.6, 5.2);
      c.stroke();
      c.restore();
      patch(c, 'M33 30L42 33L36 40Z', '#fff');
      for (const [x, q] of [
        [134, '#cbd3dd'],
        [152, '#cbd3dd'],
        [170, '#8c8494'],
      ] as const)
        part(c, rect(x, 32, 14, 14, 3), q, null, 2.4);
      stroke(c, 'M138 42h6M155 36h8v6h-8Z', 2);
      stroke(c, 'M174 36l6 6M180 36l-6 6', 2, '#d9dde6');
      eye(c, 77, 94, 21, -1, '#3d6fd1');
      eye(c, 131, 94, 21, 1, '#3d6fd1');
      /* progress bar as a mouth, always at 99 percent */
      part(
        c,
        rect(36, 126, 136, 28, 7),
        '#17131d',
        () => {
          for (let i = 0; i < 9; i++) {
            patch(c, rect(42 + i * 14, 131, 11, 18, 2), i < 8 ? '#5cd07a' : '#3a3346');
            if (i < 8) patch(c, `M${42 + i * 14} 131h11v5h-11Z`, 'rgba(255,255,255,.45)');
          }
        },
        4,
      );
      for (let i = 0; i < 6; i++) {
        part(c, `M${46 + i * 21} 124h14l-7 13Z`, '#fff', null, 2.4);
        if (i < 5) part(c, `M${57 + i * 21} 156h13l-6.5-12Z`, '#fff', null, 2.4);
      }
      part(
        c,
        rect(98, 163, 40, 17, 4),
        '#cbd3dd',
        () => stroke(c, 'M107 172h22', 3, '#a3aebd'),
        2.6,
      );
      part(c, rect(143, 163, 38, 17, 4), '#3d6fd1', () => stroke(c, 'M151 172h22', 3, '#fff'), 2.6);
      stroke(c, 'M34 168h42M34 175h26', 3, '#a9b6cc');
      /* cursor that comes too late */
      part(c, 'M168 172V200L175 194L180 204L186 201L181 191L190 190Z', '#fff', null, 3);
    },
  },

  dishwasher: {
    back: ['#3b9bb0', '#50aec2'],
    paint: (c) => {
      part(c, rect(18, 26, 164, 190, 12), '#c7d0dc', () => {
        patch(c, 'M10 20H190V60H10Z', '#8c9bb0');
        patch(c, 'M10 20H190V33H10Z', 'rgba(255,255,255,.25)');
        patch(c, 'M160 60H190V210H160Z', 'rgba(60,70,100,.25)');
        stroke(c, 'M18 60H182', 3.4);
        stroke(c, 'M26 70V112', 5, 'rgba(255,255,255,.75)');
        stroke(c, 'M164 74h11M164 82h11M164 90h11', 3, 'rgba(42,50,80,.4)');
        /* fingerprints on the steel */
        for (const r of [3, 6, 9])
          stroke(c, `M${152 - r} 78a${r} ${r * 1.2} 0 0 1 ${r * 2} 0`, 1.2, 'rgba(42,50,80,.2)');
      });
      for (const [x, q] of [
        [36, '#dc3a35'],
        [54, '#ffd94a'],
        [72, '#5cae5a'],
      ] as const)
        part(c, round(x, 45, 7), q, () => dot(c, x - 2, 43, 2, 'rgba(255,255,255,.8)'), 2.8);
      part(
        c,
        rect(90, 35, 76, 19, 4),
        '#1f3a44',
        () => {
          stroke(c, 'M98 41v7M104 41v7M113 41h6v7h-6ZM126 41v7M133 41h6v7h-6Z', 2.4, '#8ff0a8');
          patch(c, 'M146 30H158L148 60H136Z', 'rgba(255,255,255,.14)');
        },
        3,
      );
      eye(c, 72, 93, 21, -1, '#2f8fa8');
      eye(c, 126, 93, 21, 1, '#2f8fa8');
      part(c, 'M26 124H172V184H26Z', '#16303a', () => {
        /* hot steam inside */
        const q = c.createRadialGradient(100, 160, 6, 100, 160, 76);
        q.addColorStop(0, 'rgba(255,138,60,.65)');
        q.addColorStop(1, 'rgba(255,138,60,0)');
        c.fillStyle = q;
        c.fillRect(26, 120, 150, 70);
        /* plates as teeth */
        for (let i = 0; i < 7; i++) {
          const x = 36 + i * 21;
          part(
            c,
            round(x, 128, 9.6, 16),
            '#fff',
            () => {
              stroke(c, `M${x - 5} 128a5 10 0 0 0 10 0`, 1.8, '#c3cbe0');
            },
            2.8,
          );
          if (i < 6)
            part(
              c,
              round(x + 10.5, 184, 9, 15),
              '#b8e8e2',
              () => stroke(c, `M${x + 6} 182a5 9 0 0 1 9 0`, 1.8, '#7fbdb6'),
              2.8,
            );
        }
      });
      part(c, 'M22 182H176L190 206H8Z', '#a3aebd', () => stroke(c, 'M26 188H172', 3, GLOW), 4);
      /* foam and bubbles */
      for (const [x, y, r] of [
        [18, 186, 13],
        [34, 192, 11],
        [6, 196, 12],
        [178, 188, 12],
        [192, 194, 13],
        [162, 194, 9],
        [40, 20, 11],
        [58, 24, 8],
        [150, 20, 10],
        [166, 26, 7],
      ] as const)
        part(
          c,
          round(x, y, r),
          '#f4fcff',
          () => {
            dot(c, x + r * 0.3, y + r * 0.3, r * 0.7, 'rgba(143,199,234,.35)');
            dot(c, x - r * 0.35, y - r * 0.35, r * 0.24, '#fff');
          },
          2.6,
        );
      for (const [x, y, r] of [
        [100, 12, 6],
        [14, 70, 5],
        [190, 112, 6],
        [120, 20, 4],
      ] as const) {
        dot(c, x, y, r, 'rgba(255,255,255,.35)');
        dot(c, x - r * 0.3, y - r * 0.3, r * 0.3, '#fff');
      }
    },
  },

  vending: {
    back: ['#d9683c', '#e67e52'],
    paint: (c) => {
      part(c, rect(16, 6, 168, 210, 14), '#2f8fa8', () => {
        patch(c, 'M158 0H190V220H158Z', 'rgba(10,40,70,.3)');
        stroke(c, 'M25 56V170', 5, 'rgba(255,255,255,.5)');
      });
      /* illuminated sign with three cans */
      part(c, rect(28, 12, 144, 32, 7), '#fff3b0', () => {
        patch(c, 'M28 12H172V20H28Z', 'rgba(255,255,255,.7)');
        for (const [x, q] of [
          [62, '#dc3a35'],
          [92, '#5cae5a'],
          [122, '#ffb52e'],
        ] as const) {
          part(c, rect(x, 17, 17, 23, 4), '#c7d0dc', null, 2.6);
          patch(c, `M${x + 1} 22h15v13h-15Z`, q);
          stroke(c, `M${x + 4} 21v14`, 2.4, 'rgba(255,255,255,.7)');
        }
        stroke(c, 'M38 20V36M48 20V36M152 20V36M162 20V36', 3, 'rgba(201,143,44,.7)');
      });
      /* window */
      part(c, rect(26, 52, 112, 94, 7), '#17303d', () => {
        const q = c.createRadialGradient(82, 52, 6, 82, 60, 100);
        q.addColorStop(0, 'rgba(255,243,176,.45)');
        q.addColorStop(1, 'rgba(255,243,176,0)');
        c.fillStyle = q;
        c.fillRect(26, 52, 112, 94);
        for (const [i, col] of ['#dc3a35', '#ffb52e', '#5cae5a', '#6fd0ff', '#dc3a35'].entries()) {
          const x = 31 + i * 21;
          part(c, rect(x, 120, 17, 25, 4), '#c7d0dc', null, 2.6);
          patch(c, `M${x + 1} 125h15v14h-15Z`, col);
          stroke(c, `M${x + 4} 124v15`, 2.4, 'rgba(255,255,255,.7)');
        }
        patch(c, 'M24 144H140V150H24Z', '#8c9bb0');
        patch(c, 'M112 50H128L104 148H88Z', 'rgba(255,255,255,.1)');
      });
      eye(c, 56, 88, 21, -1, '#d9683c');
      eye(c, 108, 88, 21, 1, '#d9683c');
      /* keypad with display and coin slot */
      part(c, rect(145, 54, 33, 60, 5), '#c7d0dc', () => {
        patch(c, 'M149 58H174V70H149Z', '#1f3a44');
        stroke(c, 'M153 64h5M162 64h8', 3, '#ff8a3c');
        for (let i = 0; i < 9; i++)
          dot(c, 153 + (i % 3) * 8.5, 79 + Math.floor(i / 3) * 10, 3.2, i === 4 ? '#dc3a35' : INK);
      });
      part(
        c,
        rect(149, 120, 25, 12, 3),
        '#17131d',
        () => stroke(c, 'M154 126h15', 3.4, '#ffd94a'),
        3,
      );
      /* note */
      c.save();
      c.translate(162, 146);
      c.rotate(0.1);
      part(
        c,
        rect(-14, -9, 29, 22, 1),
        '#ffe97a',
        () => stroke(c, 'M-9-3h18M-9 3h13M-9 8h16', 2, 'rgba(110,90,20,.7)'),
        2.6,
      );
      c.restore();
      /* flap as a mouth with a can stuck in it */
      part(c, rect(30, 154, 118, 44, 9), '#17131d', () => {
        for (let i = 0; i < 6; i++) {
          const x = 40 + i * 20;
          part(c, `M${x - 10} 152H${x + 10}L${x} 171Z`, '#fff', null, 2.8);
          part(c, `M${x} 201H${x + 20}L${x + 10} 184Z`, '#fff', null, 2.8);
        }
      });
      c.save();
      c.translate(90, 181);
      c.rotate(-0.14);
      part(c, rect(-27, -14, 54, 30, 7), '#c7d0dc', () => {
        patch(c, 'M-18-14H17V16H-18Z', '#dc3a35');
        stroke(c, 'M-17 6Q-9-8 0 0T17-4', 6, '#fff');
        patch(c, 'M-28 8H28V18H-28Z', SHADE);
        stroke(c, 'M-20-9H20', 3, 'rgba(255,255,255,.7)');
      });
      c.restore();
      /* drops, it is shaken up */
      for (const [x, y] of [
        [10, 176],
        [22, 192],
        [186, 176],
        [176, 192],
        [8, 40],
        [192, 30],
      ])
        part(c, `M${x} ${y}q-7 10 0 13q7-3 0-13Z`, '#bfe9fb', null, 2.6);
    },
  },
  queue: {
    back: ['#c9862e', '#d99a45'],
    paint: (c) => {
      /* the others in the queue, getting smaller */
      for (const [x, y, s, skin, hair, shirt] of [
        [178, 78, 0.42, '#eeb08c', '#b9b2a4', '#6fae7d'],
        [24, 84, 0.5, '#a9704a', '#2b2430', '#c96f8e'],
        [156, 96, 0.62, '#f3c19b', '#c9822e', '#7a9fd4'],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        part(c, 'M-50 130Q-52 48-14 42H14Q52 48 50 130Z', shirt, null, 5);
        part(
          c,
          'M-34-6Q-34-42 0-42Q34-42 34-6Q34 36 0 38Q-34 36-34-6Z',
          skin,
          () => patch(c, 'M16-44Q30 0 6 40H40V-44Z', SHADE),
          5,
        );
        part(c, 'M-37 0Q-42-50 0-50Q42-50 37 0Q30-20 8-22Q-18-22-37 0Z', hair, null, 5);
        for (const q of [-13, 13]) {
          part(c, round(q, 2, 9), '#fff', null, 3.4);
          dot(c, q - 2, 4, 4, INK);
          stroke(c, `M${q - 9} -11h18`, 4);
        }
        stroke(c, 'M-10 23Q0 16 10 23', 4);
        c.restore();
      }
      part(c, 'M6 210Q6 156 60 146H124Q180 156 180 210Z', '#e9b04a', () => {
        for (const x of [30, 52, 134, 156]) stroke(c, `M${x} 140V206`, 3, 'rgba(255,255,255,.4)');
        patch(c, 'M150 140Q164 176 160 206H190V140Z', SHADE);
      });
      part(
        c,
        'M72 136V156Q92 170 112 156V136Z',
        '#e5a97f',
        () => patch(c, 'M70 138Q96 158 116 138V152Q92 160 70 150Z', SHADE),
        3.4,
      );
      part(c, round(42, 98, 9, 14), '#e5a97f', null, 3.4);
      part(c, round(142, 98, 9, 14), '#e5a97f', () => patch(c, 'M142 80H156V116H142Z', SHADE), 3.4);
      part(
        c,
        'M42 88Q38 36 92 36Q146 36 142 88Q142 124 124 140Q110 150 92 150Q74 150 60 140Q42 124 42 88Z',
        '#e5a97f',
        () => {
          patch(c, 'M146 50Q126 84 134 104Q132 132 90 147Q130 152 156 124V50Z', SHADE);
          for (const x of [56, 128]) dot(c, x, 118, 9, 'rgba(226,84,76,.25)', false, 6);
          /* waited too long: bags under the eyes */
          for (const x of [73, 113]) {
            patch(
              c,
              `M${x - 15} 106Q${x} 120 ${x + 15} 106Q${x + 10} 122 ${x} 122Q${x - 10} 122 ${x - 15} 106Z`,
              'rgba(150,80,125,.5)',
            );
            stroke(c, `M${x - 12} 115Q${x} 124 ${x + 12} 115`, 2, 'rgba(110,50,90,.6)');
          }
        },
      );
      eye(c, 73, 96, 15, -1, '#5b7d3a');
      eye(c, 113, 96, 15, 1, '#5b7d3a');
      stroke(c, 'M94 102Q102 112 97 115Q93 116 90 114', 3);
      part(c, 'M70 138Q92 122 116 136Q92 132 70 138Z', '#6b1f2e', null, 3.2);
      part(
        c,
        'M36 92Q24 24 90 22Q160 20 148 90Q142 68 130 60Q118 66 106 58Q92 68 78 58Q54 66 36 92Z',
        '#2b2430',
        () => {
          stroke(
            c,
            'M88 26Q62 36 54 66M98 26Q96 44 104 56M116 28Q132 42 136 60',
            2.4,
            'rgba(0,0,0,.5)',
          );
          stroke(c, 'M50 52Q60 36 78 32', 4.4, 'rgba(255,255,255,.28)');
        },
      );
      /* tray held like a shield */
      part(c, 'M0 178H186L176 194H10Z', '#5b8fb0', () => stroke(c, 'M6 182H176', 2.6, GLOW));
      part(c, round(70, 174, 34, 9), '#fff', () => dot(c, 70, 174, 22, '#e4e9f2', false, 5), 3);
      part(
        c,
        'M50 172Q54 156 68 160Q82 152 90 172Q70 178 50 172Z',
        '#a9c653',
        () => {
          for (const [x, y] of [
            [62, 166],
            [72, 164],
            [80, 169],
            [68, 171],
          ] as const)
            dot(c, x, y, 2.6, '#7f9c38');
        },
        2.6,
      );
      part(
        c,
        'M126 146H146L143 178H129Z',
        '#ffd94a',
        () => {
          patch(c, 'M138 140H150V180H138Z', SHADE);
          stroke(c, 'M131 152v18', 2.4, 'rgba(255,255,255,.7)');
        },
        3,
      );
      for (const x of [12, 162])
        part(
          c,
          `M${x} 176Q${x + 10} 168 ${x + 22} 176L${x + 20} 200H${x + 2}Z`,
          '#e5a97f',
          () => stroke(c, `M${x + 7} 180v12M${x + 14} 180v12`, 2, SHADE),
          3,
        );
      /* number of the ticket */
      c.save();
      c.translate(146, 6);
      c.rotate(0.12);
      part(
        c,
        'M0 0H44V28H0Z',
        '#fff',
        () => {
          stroke(c, 'M11 7v8h9M20 7v14M27 7h9l-5 14', 3, '#dc3a35');
        },
        3,
      );
      c.restore();
    },
  },

  shredder: {
    back: ['#7a3f8c', '#8d519f'],
    paint: (c) => {
      /* the contract that is just going in */
      paper(c, 'M46 62L40 4L150 0L156 62Z', 'M56 16L124 12M56 27L136 23M57 38L110 35');
      part(c, 'M118 28L130 24L142 30L139 43L127 46L117 40Z', '#dc3a35', () =>
        stroke(c, 'M123 35l5 4 8-8', 2.6, '#fff'),
      );
      part(c, rect(30, 132, 140, 90, 10), '#5b6488', () => {
        patch(c, 'M146 128H174V206H146Z', SHADE);
      });
      part(c, rect(44, 152, 112, 70, 7), '#28324a', () => {
        for (let i = 0; i < 26; i++) {
          const x = 46 + ((i * 41) % 108),
            y = 166 + ((i * 23) % 34);
          stroke(
            c,
            `M${x} ${y + 34}q${i % 2 ? 11 : -9}-12 2-22t${i % 3 ? -5 : 7}-20`,
            6,
            ['#fff', '#dfe6ee', '#ffd94a', '#fff', '#ff9dae'][i % 5],
          );
        }
        patch(c, 'M54 150H76L56 206H40Z', 'rgba(255,255,255,.2)');
      });
      part(c, rect(12, 52, 176, 90, 20), '#c7d0dc', () => {
        patch(c, 'M156 48H192V146H156Z', 'rgba(60,70,100,.28)');
        patch(c, 'M10 126H190V144H10Z', SHADE);
        stroke(c, 'M22 82V116', 5, 'rgba(255,255,255,.75)');
        for (const y of [80, 125]) dot(c, 177, y, 2.6, '#7c8797');
      });
      /* slot with teeth */
      part(c, rect(28, 53, 144, 25, 7), '#241a30', () => {
        for (let i = 0; i < 10; i++) {
          part(c, `M${32 + i * 14} 79L${39 + i * 14} 62L${46 + i * 14} 79Z`, '#fff', null, 2.4);
          if (i < 9)
            part(
              c,
              `M${40 + i * 14} 52L${46 + i * 14} 66L${52 + i * 14} 52Z`,
              '#dfe6ee',
              null,
              2.4,
            );
        }
      });
      eye(c, 70, 104, 21, -1, '#c4485a');
      eye(c, 126, 104, 21, 1, '#c4485a');
      part(c, round(168, 96, 7), '#dc3a35', () => dot(c, 166, 94, 2, '#fff'), 2.8);
      part(c, round(168, 114, 7), '#5cae5a', () => dot(c, 166, 112, 2, '#fff'), 2.8);
      /* strips flying around */
      for (const [x, y, q] of [
        [16, 24, '#fff'],
        [182, 30, '#ffd94a'],
        [8, 168, '#ff9dae'],
        [186, 176, '#fff'],
      ] as const) {
        stroke(c, `M${x} ${y}q9-9 4 5t2 17`, 8);
        stroke(c, `M${x} ${y}q9-9 4 5t2 17`, 4, q);
      }
    },
  },

  consultancy: {
    back: ['#2f6b5c', '#3a7d6b'],
    paint: (c) => {
      /* chart on the wall, it can only go up */
      part(c, rect(-8, 10, 66, 82, 4), '#fff', () => {
        stroke(c, 'M4 20V80H54', 3, 'rgba(60,50,80,.6)');
        for (const [x, h, q] of [
          [10, 14, '#dc3a35'],
          [22, 26, '#ffb52e'],
          [34, 40, '#5cae5a'],
        ] as const)
          part(c, rect(x, 79 - h, 9, h, 1), q, null, 2);
        stroke(c, 'M8 58L22 46L32 50L50 24M41 25L50 24L49 33', 3.4, '#2f9e5b');
      });
      /* coat for two */
      part(c, 'M-4 210V150Q4 122 48 112L78 106H124L154 112Q196 122 204 150V210Z', '#c9a878', () => {
        patch(c, 'M160 108Q178 150 170 212H210V108Z', SHADE);
        stroke(c, 'M22 146V206M34 138L30 206', 2.4, 'rgba(90,60,30,.35)');
        stroke(c, 'M10 150Q16 134 44 124', 4, 'rgba(255,255,255,.45)');
      });
      patch(c, 'M78 108L101 150L124 108Z', '#fff');
      part(c, 'M95 112H108L112 134L101 150L91 134Z', '#2f9e5b', () =>
        stroke(c, 'M92 128L108 116M92 140L111 126', 3, '#ffd94a'),
      );
      for (const s of [-1, 1])
        part(
          c,
          `M${101 + s * 24} 104L${101 + s * 50} 114L${101 + s * 44} 150L${101 + s * 4} 156Z`,
          '#dcbd8f',
          () => stroke(c, `M${101 + s * 26} 110L${101 + s * 8} 148`, 2, GLOW),
          3.4,
        );
      /* the other one looks out between the buttons */
      part(c, 'M48 162Q100 146 152 162L146 212H54Z', '#28202f');
      part(c, 'M66 176Q100 164 136 176V212H66Z', '#e0a987', () =>
        patch(c, 'M118 166H140V212H124Z', SHADE),
      );
      part(
        c,
        'M60 188Q56 158 102 158Q148 158 142 188Q132 174 118 176Q92 178 82 172Q70 176 60 188Z',
        '#e2b13c',
        () =>
          stroke(c, 'M74 172Q88 162 104 162M112 166Q126 166 134 174', 2.4, 'rgba(120,80,10,.5)'),
      );
      eye(c, 86, 192, 11, -1, '#5b7d3a', [0, -1]);
      eye(c, 117, 192, 11, 1, '#5b7d3a', [0, -1]);
      for (const x of [86, 117]) {
        c.save();
        c.lineWidth = 3;
        c.beginPath();
        c.arc(x, 192, 14, 0, TAU);
        c.stroke();
        c.restore();
      }
      /* head of the one on top */
      part(
        c,
        round(150, 72, 8, 13),
        '#f0c3a0',
        () => stroke(c, 'M153 66Q147 72 151 80', 2.2, SHADE),
        3.4,
      );
      part(
        c,
        'M54 58Q52 12 101 12Q150 12 148 58Q152 92 136 108Q120 124 101 124Q82 124 66 108Q50 92 54 58Z',
        '#f0c3a0',
        () => {
          patch(c, 'M148 24Q134 60 140 82Q136 112 100 120Q134 128 162 96V24Z', SHADE);
          for (const x of [68, 134]) dot(c, x, 86, 10, 'rgba(222,88,75,.2)', false, 7);
          stroke(c, 'M62 80q8 5 18 2M140 80q-8 5-18 2', 2, 'rgba(130,70,50,.4)');
        },
      );
      part(
        c,
        'M52 62Q42 2 102 2Q160 2 150 62Q146 40 130 34Q104 38 78 32Q58 40 52 62Z',
        '#3a2430',
        () =>
          stroke(
            c,
            'M66 32Q78 10 108 10M80 30Q96 14 124 16M98 32Q112 22 138 28',
            3,
            'rgba(255,255,255,.25)',
          ),
      );
      eye(c, 80, 66, 14, -1, '#2f8f6b');
      eye(c, 122, 66, 14, 1, '#2f8f6b');
      part(
        c,
        'M101 70Q105 82 111 86Q111 95 101 94Q92 94 93 87Q98 82 101 70Z',
        '#dfa57f',
        null,
        2.6,
      );
      part(c, 'M74 100Q101 94 128 98Q124 116 102 116Q80 116 74 100Z', '#fff', () =>
        stroke(
          c,
          'M74 106H128M84 96V116M93 96V117M102 95V117M111 95V117M120 95V116',
          1.6,
          '#a79fae',
        ),
      );
      /* it sparkles, that costs extra */
      patch(c, 'M126 88l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z', '#fff');
      /* headset */
      stroke(c, 'M50 62Q48 6 101 2', 4, '#28202f');
      part(c, rect(42, 56, 17, 28, 7), '#4b4562', () => stroke(c, 'M47 62V76', 3, GLOW), 3.4);
      stroke(c, 'M50 84Q50 112 74 114', 4);
      dot(c, 77, 114, 5, INK);
      /* laser pointer */
      stroke(c, 'M176 128L194 88', 9);
      stroke(c, 'M176 128L194 88', 4.5, '#c7d0dc');
      dot(c, 195, 84, 12, 'rgba(255,60,50,.35)');
      dot(c, 195, 84, 5, '#ff4a3d');
      part(
        c,
        'M160 132Q160 118 174 118H184Q194 120 192 132V146Q188 154 176 154H168Q160 150 160 142Z',
        '#f0c3a0',
        () => stroke(c, 'M162 129h20M162 138h20M163 146h18', 2.4, SHADE),
        3.4,
      );
    },
  },

  golfcart: {
    back: ['#3f8a55', '#4f9c65'],
    paint: (c) => {
      /* clubs behind them */
      for (const [x, y] of [
        [12, 40],
        [30, 26],
      ] as const) {
        stroke(c, `M40 170L${x} ${y}`, 8);
        stroke(c, `M40 170L${x} ${y}`, 4, '#c7d0dc');
        part(c, rect(x - 12, y - 9, 26, 15, 6), '#8c9bb0', null, 3);
      }
      for (const x of [28, 182]) {
        stroke(c, `M${x} 24V180`, 11);
        stroke(c, `M${x} 24V180`, 5, '#c7d0dc');
      }
      for (const [x, y, s, skin, suit, hair, iris] of [
        [66, 92, 0.8, '#d99a72', '#3a3550', '#8c8494', '#5b7d3a'],
        [132, 98, 0.92, '#f0b795', '#2f4f7a', '#fff', '#2f6fa8'],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        part(c, 'M-64 124Q-62 58-20 50H20Q62 58 64 124Z', suit, () =>
          patch(c, 'M34 48Q54 80 50 124H80V48Z', SHADE),
        );
        patch(c, 'M-18 48L0 100L18 48Z', '#fff');
        part(c, 'M-6 56H6L10 96L0 108L-10 96Z', '#dc3a35', () =>
          stroke(c, 'M-12 74L12 64M-12 90L12 80', 3.4, '#ffd94a'),
        );
        for (const q of [-1, 1]) {
          part(c, round(q * 45, 4, 8, 13), skin, null, 3.4);
          part(
            c,
            `M${q * 38}-20Q${q * 56}-26 ${q * 53}-6Q${q * 55} 6 ${q * 42} 4Z`,
            hair,
            null,
            3.2,
          );
        }
        part(
          c,
          'M-44-6Q-46-52 0-52Q46-52 44-6Q46 30 30 44Q16 56 0 56Q-16 56-30 44Q-46 30-44-6Z',
          skin,
          () => {
            patch(c, 'M46-44Q30-10 36 18Q30 44-4 53Q40 60 60 20V-44Z', SHADE);
            stroke(c, 'M-26-30Q-20-42-6-44', 5, 'rgba(255,255,255,.7)');
            stroke(c, 'M-18-32Q0-37 18-32M-15-25Q0-29 15-25', 2, 'rgba(130,50,40,.45)');
            for (const q of [-28, 28]) dot(c, q, 20, 10, 'rgba(222,58,45,.24)', false, 7);
          },
        );
        eye(c, -17, -2, 13, -1, iris, [2, 0], hair === '#fff' ? '#b9b2a4' : INK);
        eye(c, 19, -2, 13, 1, iris, [2, 0], hair === '#fff' ? '#b9b2a4' : INK);
        part(
          c,
          'M1 2Q6 12 11 17Q10 25 1 24Q-8 25-9 17Q-4 12 1 2Z',
          skin,
          () => patch(c, 'M4 0L14 26H4Z', SHADE),
          2.6,
        );
        part(c, 'M-12 38Q0 32 14 38Q0 46-12 38Z', '#6b1f2e', null, 2.4);
        part(
          c,
          'M1 25Q-10 22-18 29Q-24 34-31 28Q-28 42-14 40Q-4 38 1 33Q6 38 16 40Q30 42 33 28Q26 34 20 29Q12 22 1 25Z',
          hair,
          () => stroke(c, 'M-20 34Q-10 34-4 30M22 34Q12 34 6 30', 1.8, 'rgba(60,45,70,.4)'),
          3,
        );
        c.restore();
      }
      part(c, 'M4 6H196L204 32H-4Z', '#2f6b4f', () => {
        stroke(c, 'M10 13H190', 3.4, 'rgba(255,255,255,.45)');
        patch(c, 'M0 25H204V34H0Z', SHADE);
      });
      /* bonnet with a golden badge */
      part(c, 'M-4 206V172Q100 146 204 172V206Z', '#fff', () => {
        patch(c, 'M-4 190Q100 168 204 190V206H-4Z', '#2f6b4f');
        stroke(c, 'M10 176Q100 154 190 176', 3, 'rgba(163,174,189,.7)');
      });
      part(
        c,
        round(100, 180, 14),
        '#ffd94a',
        () => stroke(c, 'M94 181l4 5 9-11', 3.4, '#a8751a'),
        3.2,
      );
      part(c, round(28, 187, 11), '#fff3b0', null, 3);
      part(c, round(172, 187, 11), '#fff3b0', null, 3);
      /* a ball on its way */
      stroke(c, 'M196 98L182 116', 4, 'rgba(255,255,255,.6)');
      part(c, round(176, 124, 13), '#fff', () => {
        patch(c, 'M178 110H192V140H170Q184 130 178 110Z', SOFT);
        for (const [x, y] of [
          [171, 120],
          [177, 117],
          [174, 127],
          [181, 124],
          [169, 129],
        ] as const)
          dot(c, x, y, 1.6, '#a3aebd');
      });
    },
  },

  tube: {
    back: ['#2f7f8c', '#3d93a0'],
    paint: (c) => {
      /* pipes along the wall */
      for (const [d, q] of [
        ['M-10 34H46Q62 34 62 50V206', '#8c9bb0'],
        ['M210 22H168Q152 22 152 40V206', '#8c9bb0'],
      ] as const)
        band(c, d, 20, q, 7);
      for (const [x, y] of [
        [6, 20],
        [180, 8],
      ] as const)
        part(c, rect(x, y, 12, 28, 4), '#c9862e', null, 3);
      /* capsule on its way out */
      part(c, rect(80, -16, 40, 56, 16), '#3d6fd0', () => {
        patch(c, 'M76 12H124V24H76Z', '#ffd94a');
        patch(c, 'M106-20H124V44H106Z', SHADE);
        stroke(c, 'M88 -4V8', 5, 'rgba(255,255,255,.7)');
      });
      part(c, 'M58 150H142V210H58Z', '#a3aebd', () => patch(c, 'M118 146H146V210H118Z', SHADE));
      /* head of the pipe */
      part(c, rect(18, 40, 164, 120, 34), '#c7d0dc', () => {
        patch(c, 'M148 36H190V166H148Z', 'rgba(60,70,100,.28)');
        patch(c, 'M16 142H186V164H16Z', SHADE);
        stroke(c, 'M30 76V120', 6, 'rgba(255,255,255,.75)');
        for (const x of [36, 164]) for (const y of [68, 144]) dot(c, x, y, 3, '#7c8797');
      });
      /* the front edge of the opening */
      part(c, 'M20 34Q100 62 180 34V54Q100 84 20 54Z', '#c9862e', () => {
        stroke(c, 'M28 44Q100 70 172 44', 3, 'rgba(255,226,160,.8)');
        patch(c, 'M150 36H184V66H150Z', SHADE);
      });
      eye(c, 68, 100, 22, -1, '#2f8fa8');
      eye(c, 132, 100, 22, 1, '#2f8fa8');
      /* it blows its cheeks */
      part(c, round(100, 140, 15, 12), '#241a30', () => dot(c, 100, 148, 9, '#c4485a', false, 6));
      stroke(c, 'M72 134Q66 142 72 150M128 134Q134 142 128 150', 3.4);
      /* window with another capsule */
      part(c, rect(72, 168, 56, 50, 12), '#bfe9fb', () => {
        part(
          c,
          rect(84, 176, 32, 50, 12),
          '#dc3a35',
          () => patch(c, 'M82 190H118V200H82Z', '#ffd94a'),
          3,
        );
        patch(c, 'M76 166H88L80 210H70Z', 'rgba(255,255,255,.6)');
      });
      part(c, rect(48, 158, 104, 16, 7), '#c9862e', () => {
        for (const x of [60, 100, 140]) dot(c, x, 166, 3, '#ffe2a0');
      });
      /* draught */
      stroke(c, 'M30 18Q44 8 58 18M142 12Q156 0 170 8M20 4Q30-2 40 4', 4, 'rgba(255,255,255,.7)');
      /* letters blown around */
      for (const [x, y, a] of [
        [14, 116, -0.4],
        [166, 172, 0.3],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        paper(c, 'M-16-11H16V11H-16Z', 'M-15-10L0 2L15-10');
        c.restore();
      }
    },
  },

  forklift: {
    back: ['#5b7f4a', '#6c935a'],
    paint: (c) => {
      /* roof with a flashing light */
      band(c, 'M40 76L52 18', 9, '#4b4562', 6);
      band(c, 'M124 76L132 18', 9, '#4b4562', 6);
      dot(c, 70, 4, 22, 'rgba(255,217,74,.4)');
      part(c, round(70, 6, 13, 11), '#ffd94a', () => dot(c, 65, 2, 4, 'rgba(255,255,255,.8)'), 3.4);
      part(c, rect(24, 10, 122, 18, 7), '#f57c1f', () => {
        patch(c, 'M24 21H148V30H24Z', SHADE);
        stroke(c, 'M32 15H116', 3, 'rgba(255,255,255,.7)');
      });
      /* seat, nobody sits on it */
      part(c, 'M52 42Q66 36 74 44V80H50Z', '#4b4562', () =>
        stroke(c, 'M58 50V74', 3, 'rgba(255,255,255,.25)'),
      );
      band(c, 'M96 50L118 40M107 46L114 76', 5, '#66607e', 5);
      /* body */
      part(c, 'M-6 210V104Q-6 72 28 72H132Q146 72 146 88V210Z', '#f57c1f', () => {
        patch(c, 'M120 70H150V212H120Z', 'rgba(150,70,10,.28)');
        stroke(c, 'M8 104V148', 7, 'rgba(255,255,255,.6)');
        patch(c, 'M-8 164H150V194H-8Z', '#28213a');
        for (let i = 0; i < 8; i++)
          patch(
            c,
            `M${-12 + i * 24} 194L${4 + i * 24} 164H${16 + i * 24}L${i * 24} 194Z`,
            '#ffd94a',
          );
        stroke(c, 'M22 82H118', 3, 'rgba(255,255,255,.5)');
        /* scratches from the last corner */
        stroke(c, 'M10 154l16-8M14 159l20-10', 2.4, 'rgba(120,60,10,.6)');
      });
      eye(c, 50, 112, 22, -1, '#5b7f4a');
      eye(c, 106, 112, 22, 1, '#5b7f4a');
      /* grille as a mouth */
      part(c, 'M44 144Q78 134 114 144L108 160Q78 154 50 160Z', '#17131d', () =>
        stroke(c, 'M58 138V162M70 136V162M82 136V162M94 137V162M106 139V162', 4, '#c7d0dc'),
      );
      /* mast with chain and forks */
      for (const x of [150, 172])
        part(c, rect(x, -10, 14, 220, 3), '#66607e', () => {
          patch(c, `M${x + 8}-10h8v220h-8Z`, SHADE);
          stroke(c, `M${x + 4} 0V200`, 2, 'rgba(255,255,255,.35)');
        });
      c.save();
      c.setLineDash([5, 5]);
      stroke(c, 'M168-4V100', 4, INK);
      c.restore();
      part(c, rect(144, 96, 48, 16, 4), '#4b4562', () => patch(c, 'M144 96h48v5h-48Z', GLOW));
      /* crate on the forks */
      part(c, rect(138, 124, 74, 66, 4), '#d9a066', () => {
        stroke(c, 'M138 146H212M138 168H212', 3, 'rgba(90,50,20,.6)');
        patch(c, 'M138 124H150V190H138Z', '#c98a52');
        stroke(c, 'M151 124V190', 2.4, 'rgba(90,50,20,.7)');
        for (const y of [134, 157, 180]) dot(c, 144, y, 2.2, '#5b3a1e');
        stroke(c, 'M158 131H196', 3, 'rgba(255,255,255,.6)');
      });
      part(c, rect(126, 188, 90, 12, 3), '#8c9bb0', () => stroke(c, 'M130 192H200', 2.6, GLOW));
    },
  },
  dog: {
    back: ['#a8553c', '#bb664b'],
    paint: (c) => {
      /* fence behind it */
      for (let i = 0; i < 7; i++) stroke(c, `M${-10 + i * 36} 0V206`, 3, 'rgba(31,26,36,.25)');
      part(c, 'M22 210Q22 148 60 136H140Q178 148 178 210Z', '#c98a52', () => {
        patch(c, 'M140 134Q160 170 156 210H190V134Z', SHADE);
        patch(c, 'M76 150Q100 164 124 150L116 210H84Z', '#e6b27c');
      });
      /* ears */
      for (const s of [-1, 1])
        part(
          c,
          `M${100 + s * 30} 46L${100 + s * 62} -6Q${100 + s * 80} 30 ${100 + s * 64} 74Z`,
          '#4b3a35',
          () =>
            patch(
              c,
              `M${100 + s * 42} 48L${100 + s * 61} 12Q${100 + s * 70} 36 ${100 + s * 59} 62Z`,
              '#c4788a',
            ),
        );
      part(
        c,
        'M34 82Q34 28 100 26Q166 28 166 82Q170 110 146 130Q128 150 100 150Q72 150 54 130Q30 110 34 82Z',
        '#c98a52',
        () => {
          /* dark mask */
          patch(c, 'M70 24H130Q124 60 112 78H88Q76 60 70 24Z', '#4b3a35');
          patch(c, 'M156 40Q148 90 154 120L124 150H180V40Z', SHADE);
          stroke(c, 'M44 72Q50 46 72 38', 5, 'rgba(255,255,255,.35)');
          stroke(c, 'M38 104l12 4M36 114l14 2M162 104l-12 4M164 114l-14 2', 3, 'rgba(75,40,30,.5)');
          stroke(c, 'M88 62Q100 54 112 62M90 70Q100 64 110 70', 3, 'rgba(255,255,255,.2)');
        },
      );
      eye(c, 68, 76, 17, -1, '#d9822b');
      eye(c, 132, 76, 17, 1, '#d9822b');
      /* open mouth with teeth */
      part(c, 'M56 118Q100 106 144 118Q146 172 100 176Q54 172 56 118Z', '#5a1628', () => {
        dot(c, 100, 170, 26, '#ff8fa0', false, 22);
        stroke(c, 'M100 154V178', 2.6, 'rgba(120,20,50,.5)');
        for (const [x, w, h] of [
          [62, 14, 30],
          [80, 10, 16],
          [92, 9, 13],
          [102, 9, 13],
          [112, 10, 16],
          [126, 14, 30],
        ] as const)
          part(c, `M${x} 108H${x + w}L${x + w / 2} ${112 + h}Z`, '#fff', null, 2.4);
        for (const x of [66, 122])
          part(c, `M${x} 176H${x + 13}L${x + 6.5} 152Z`, '#efe8dc', null, 2.4);
      });
      /* muzzle */
      part(
        c,
        'M100 86Q134 86 150 112Q152 128 128 126Q112 126 100 116Q88 126 72 126Q48 128 50 112Q66 86 100 86Z',
        '#4b3a35',
        () => {
          for (const s of [-1, 1])
            for (const [x, y] of [
              [24, 110],
              [32, 116],
              [36, 107],
            ] as const)
              dot(c, 100 + s * x, y, 1.8, 'rgba(255,255,255,.35)');
          patch(c, 'M124 84Q142 104 136 130H160V84Z', SHADE);
        },
      );
      part(c, 'M80 88Q100 78 120 88Q118 106 100 110Q82 106 80 88Z', '#241a24', () =>
        dot(c, 92, 90, 5, 'rgba(255,255,255,.7)', false, 3),
      );
      /* drool */
      part(c, 'M58 132Q50 150 56 158Q64 158 62 134Z', '#bfe9fb', null, 2.4);
      /* collar with a badge */
      part(c, 'M40 168Q100 200 160 168L164 184Q100 218 36 184Z', '#3d6fd0', () => {
        for (const [x, y] of [
          [56, 182],
          [76, 189],
          [124, 189],
          [144, 182],
        ] as const)
          dot(c, x, y, 3, '#c7d6ef');
      });
      part(
        c,
        round(100, 194, 13),
        '#ffd94a',
        () => stroke(c, 'M94 194l4 5 9-10', 3.4, '#a8751a'),
        3,
      );
      /* scrap of a postman's trousers */
      part(
        c,
        'M136 134L168 140L174 162L162 158L156 170L148 156L136 160Z',
        '#2f4f7a',
        () => {
          stroke(c, 'M142 142l24 5M144 150l24 5', 2, 'rgba(255,255,255,.3)');
          patch(c, 'M150 136L158 138L160 168H154Z', '#dc3a35');
        },
        3,
      );
    },
  },

  sorter: {
    back: ['#3f6fa8', '#4f80ba'],
    paint: (c) => {
      /* parcel sliding down the chute */
      part(c, 'M128 40L186 -4L204 14L150 62Z', '#8c9bb0', () =>
        patch(c, 'M140 58L204 8V24L154 66Z', SHADE),
      );
      part(c, 'M150 10L172 -8L190 14L168 32Z', '#d9a066', () =>
        stroke(c, 'M161 1L179 23', 7, '#f0d5a0'),
      );
      /* scanner */
      part(c, rect(72, 26, 46, 30, 7), '#5b6488', () => patch(c, 'M104 20H122V60H104Z', SHADE));
      part(c, round(95, 26, 19), '#dc3a35', () => {
        patch(c, 'M76 32H116V48H76Z', SHADE);
        dot(c, 88, 19, 5, 'rgba(255,255,255,.85)');
      });
      /* body with warning stripes */
      part(c, rect(12, 48, 176, 170, 20), '#e8a33a', () => {
        patch(c, 'M156 44H192V220H156Z', 'rgba(120,60,20,.28)');
        patch(c, 'M10 44H190V66H10Z', '#28213a');
        for (let i = 0; i < 9; i++)
          patch(
            c,
            `M${2 + i * 24} 66L${14 + i * 24} 46H${26 + i * 24}L${14 + i * 24} 66Z`,
            '#ffd94a',
          );
        stroke(c, 'M22 78V128', 5, 'rgba(255,255,255,.7)');
        for (const y of [80, 148, 190]) dot(c, 178, y, 2.8, '#8f5a1c');
      });
      for (const [y, q] of [
        [96, '#dc3a35'],
        [114, '#5cae5a'],
      ] as const)
        part(c, round(170, y, 7), q, () => dot(c, 168, y - 2, 2, '#fff'), 2.8);
      eye(c, 62, 102, 23, -1, '#3f6fa8');
      eye(c, 122, 102, 23, 1, '#3f6fa8');
      /* mouth: rubber strips, a parcel is just disappearing behind them */
      part(c, rect(28, 134, 128, 54, 9), '#241a30', () => {
        part(c, rect(70, 158, 44, 40, 3), '#d9a066', () => {
          patch(c, 'M88 156H97V200H88Z', '#f0d5a0');
          patch(c, 'M70 156H116V166H70Z', SHADE);
        });
        for (let i = 0; i < 8; i++)
          part(
            c,
            rect(29 + i * 16, 130, 14, [44, 38, 31, 27, 28, 33, 40, 46][i]!, 3),
            i % 2 ? '#5b6488' : '#4b5474',
            () => patch(c, `M${31 + i * 16} 130h3v50h-3Z`, 'rgba(255,255,255,.2)'),
            2.6,
          );
      });
      part(c, rect(18, 182, 148, 30, 10), '#474c60', () => {
        for (let i = 0; i < 6; i++) stroke(c, `M${28 + i * 24} 188l9 8-9 8`, 5, '#ffd94a');
      });
    },
  },

  moth: {
    back: ['#4a3f63', '#574b73'],
    paint: (c) => {
      for (const s of [-1, 1]) {
        const x = (q: number) => 100 + s * q;
        part(
          c,
          `M${x(18)} 130Q${x(50)} 40 ${x(112)} 34V190Q${x(60)} 206 ${x(18)} 160Z`,
          '#dcc391',
          () => {
            stroke(
              c,
              `M${x(24)} 130Q${x(56)} 66 ${x(112)} 58M${x(24)} 150Q${x(64)} 150 ${x(112)} 164`,
              4,
              'rgba(110,66,26,.4)',
            );
            dot(c, x(78), 112, 26, '#8a5a30', true);
            dot(c, x(78), 112, 17, '#ffb52e');
            dot(c, x(78), 112, 9, INK);
            dot(c, x(72), 104, 4, '#fff');
            for (const [u, v] of [
              [50, 172],
              [92, 74],
              [60, 82],
            ] as const)
              dot(c, x(u), v, 4, 'rgba(110,66,26,.4)');
          },
        );
        /* antennae like feathers */
        const d = `M${x(16)} 58Q${x(26)} 14 ${x(62)} 10`;
        for (let i = 0; i < 6; i++) {
          const u = 19 + i * 7,
            v = 40 - i * 5.4;
          stroke(c, `M${x(u)} ${v}l${s * 12} 9M${x(u)} ${v}l${-s * 3}-13`, 3.4);
        }
        band(c, d, 5, '#8a5a30', 5);
      }
      part(c, 'M70 150Q100 138 130 150V212H70Z', '#a87c48', () => {
        for (const y of [176, 194]) stroke(c, `M66 ${y}Q100 ${y + 12} 134 ${y}`, 8, '#6b4a26');
      });
      /* fluffy collar */
      part(
        c,
        'M46 134Q34 150 50 156Q48 174 66 168Q74 186 88 172Q100 190 112 172Q126 186 134 168Q152 174 150 156Q166 150 154 134Q100 112 46 134Z',
        '#f3e6c4',
        () =>
          stroke(
            c,
            'M66 150l4 10M86 154l3 12M112 154l-2 12M134 150l-4 10',
            2.6,
            'rgba(140,100,50,.5)',
          ),
      );
      part(c, round(100, 96, 54, 46), '#c9a56c', () => {
        patch(c, 'M46 112Q100 160 154 112V150H46Z', SHADE);
        stroke(c, 'M86 56l3 9M100 53V63M114 56l-3 9', 3, 'rgba(110,66,26,.5)');
      });
      /* round eyes that have seen a light */
      eye(c, 74, 90, 26, 0, '#ffb52e', [3, -2]);
      eye(c, 126, 90, 26, 0, '#ffb52e', [-3, -2]);
      /* half a file in its mouth */
      stroke(c, 'M82 124Q100 134 118 124', 5);
      paper(
        c,
        'M84 127Q100 134 116 127L126 160L114 154L106 166L96 155L84 163Z',
        'M92 140H116M90 148H118',
      );
      /* crumbs */
      for (const [x, y, w] of [
        [70, 180, 0.4],
        [136, 184, -0.5],
        [58, 194, 0.9],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(w);
        part(c, 'M-5-4L5-5L4 4L-4 5Z', '#fff', null, 2.4);
        c.restore();
      }
    },
  },
  rollshelf: {
    back: ['#4d5a6e', '#5b697e'],
    paint: (c) => {
      /* more shelves on their way */
      for (const x of [-34, 186])
        part(c, rect(x, 34, 50, 200, 6), '#66707d', () => {
          for (let i = 0; i < 4; i++) patch(c, `M${x + 6} ${46 + i * 40}h38v30h-38Z`, '#2f3442');
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 3; j++)
              patch(
                c,
                `M${x + 9 + j * 12} ${52 + i * 40}h9v24h-9Z`,
                ['#8c6a4e', '#5e7286', '#8a5048'][(i + j) % 3]!,
              );
        });
      part(c, rect(20, 8, 150, 210, 10), '#8b95a2', () => {
        patch(c, 'M146 0H176V210H146Z', 'rgba(60,70,100,.3)');
        patch(c, 'M20 8H170V28H20Z', '#b5bfcb');
        stroke(c, 'M30 18H140', 5, 'rgba(255,255,255,.75)');
        for (const x of [28, 160]) for (const y of [36, 192]) dot(c, x, y, 2.8, '#5d6672');
      });
      /* board with files above the face */
      part(c, rect(32, 34, 118, 40, 4), '#2f3442', () => {
        for (const [i, [w, h, q]] of (
          [
            [15, 32, '#c9966a'],
            [12, 26, '#fbf6e9'],
            [17, 34, '#8fa8bd'],
            [13, 29, '#b9665a'],
            [16, 33, '#d8c8a0'],
            [12, 27, '#8a9a72'],
            [15, 32, '#9a7f9c'],
          ] as const
        ).entries()) {
          const x = 35 + i * 16.2;
          patch(c, `M${x} ${74 - h}h${w}v${h}h${-w}Z`, q);
          patch(c, `M${x + 3} ${82 - h}h${w - 6}v9h${6 - w}Z`, 'rgba(255,255,255,.75)');
        }
        patch(c, 'M32 34H150V42H32Z', 'rgba(0,0,0,.35)');
      });
      eye(c, 66, 106, 21, -1, '#c9862e');
      eye(c, 122, 106, 21, 1, '#c9862e');
      /* gaping compartment full of files as teeth */
      part(c, 'M34 140Q92 130 152 140L146 186Q92 196 40 186Z', '#17131d', () => {
        for (let i = 0; i < 7; i++) {
          const x = 38 + i * 16;
          part(
            c,
            rect(x, 132, 13, 22 + ((i * 5) % 9), 2),
            ['#fbf6e9', '#d9b98a', '#fff', '#e6d3b0'][i % 4]!,
            null,
            2,
          );
          part(c, rect(x + 5, 177 - ((i * 7) % 6), 12, 24, 2), '#fbf6e9', null, 2);
        }
        patch(c, 'M34 156Q92 150 152 156V166Q92 172 34 166Z', 'rgba(0,0,0,.35)');
      });
      /* hand wheel */
      stroke(c, 'M176 122L176 88M176 122L147 139M176 122L205 139', 11);
      stroke(c, 'M176 122L176 88M176 122L147 139M176 122L205 139', 5, '#c7d0dc');
      for (const [w, q] of [
        [17, INK],
        [9, '#dc3a35'],
      ] as const) {
        c.save();
        c.lineWidth = w;
        c.strokeStyle = q;
        c.beginPath();
        c.arc(176, 122, 34, 0, TAU);
        c.stroke();
        c.restore();
      }
      stroke(c, 'M150 104Q158 94 170 92', 3, 'rgba(255,255,255,.7)');
      part(c, round(176, 122, 9), '#ffd94a', null, 3.4);
      /* loose papers */
      for (const [x, y, a] of [
        [18, 182, -0.4],
        [26, 24, 0.5],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        paper(c, 'M-15-19H15V19H-15Z', 'M-9-10H9M-9-3H7M-9 4H9M-9 11H3');
        c.restore();
      }
    },
  },

  privacy: {
    back: ['#5e7f8c', '#6d909d'],
    paint: (c) => {
      /* a file from which nearly everything has been blacked out */
      part(c, 'M-6 6L70-4L82 150L4 160Z', '#fbf6e9', () => {
        for (let i = 0; i < 9; i++)
          stroke(
            c,
            `M8 ${26 + i * 15}l${[52, 38, 58, 30, 50, 56, 34, 58, 44][i]} -5`,
            8,
            '#17131d',
          );
      });
      /* suit */
      part(c, 'M-4 210Q2 162 58 150H142Q198 162 204 210Z', '#3b4a6b', () => {
        patch(c, 'M150 148Q172 176 168 210H210V148Z', SHADE);
        stroke(c, 'M36 168Q28 186 30 208', 3, SHADE);
      });
      part(c, 'M74 146L100 196L126 146Z', '#fff');
      part(c, 'M70 144L98 198L76 206L54 160Z', '#50618a');
      part(c, 'M130 144L102 198L124 206L146 160Z', '#50618a');
      /* hair with a bun and a red pencil in it */
      part(c, round(100, 14, 25, 20), '#8a8794', () =>
        stroke(c, 'M84 10Q100 0 116 10M82 20Q100 10 118 20', 2.6, 'rgba(50,40,70,.4)'),
      );
      stroke(c, 'M66-2L138 24', 10);
      stroke(c, 'M66-2L138 24', 5, '#dc3a35');
      part(c, 'M50 104Q34 26 100 26Q166 26 150 104Z', '#8a8794', () =>
        patch(c, 'M136 26H170V110H136Z', SHADE),
      );
      /* face */
      part(
        c,
        'M56 82Q56 42 100 42Q144 42 144 82Q146 128 122 146Q100 160 78 146Q54 128 56 82Z',
        '#d9a57c',
        () => {
          patch(c, 'M148 46Q130 84 132 112Q126 140 100 156H160V46Z', SHADE);
          for (const x of [70, 130]) dot(c, x, 118, 9, 'rgba(226,84,76,.26)', false, 7);
        },
      );
      part(
        c,
        'M52 92Q46 40 100 34Q154 40 148 92Q142 62 118 54Q80 74 62 64Q56 74 52 92Z',
        '#9d9aa8',
        () => stroke(c, 'M62 58Q76 44 96 42M108 42Q130 46 138 62', 3, 'rgba(255,255,255,.4)'),
      );
      eye(c, 79, 92, 15, -1, '#4f8f9a');
      eye(c, 121, 92, 15, 1, '#4f8f9a');
      /* square glasses */
      for (const x of [79, 121]) {
        c.save();
        c.lineWidth = 6;
        c.strokeStyle = '#17131d';
        c.beginPath();
        c.roundRect(x - 19, 75, 38, 34, 6);
        c.stroke();
        c.restore();
        stroke(c, `M${x - 11} 82l-4 8`, 3, 'rgba(255,255,255,.8)');
      }
      stroke(c, 'M98 88h4', 6, '#17131d');
      stroke(c, 'M100 104Q92 118 100 120', 3, 'rgba(130,70,50,.7)');
      stroke(c, 'M84 134Q100 126 118 134', 5);
      /* padlock as a brooch */
      for (const [w, q] of [
        [9, INK],
        [4, '#c7d0dc'],
      ] as const)
        stroke(c, 'M42 184V174Q42 164 52 164Q62 164 62 174V184', w, q);
      part(c, rect(34, 180, 36, 26, 5), '#ffd94a', () => {
        dot(c, 52, 190, 4, INK);
        stroke(c, 'M52 190V199', 4);
      });
      /* black marker, raised */
      c.save();
      c.translate(166, 138);
      c.rotate(0.24);
      part(c, 'M-9-66L-6-82H6L9-66Z', '#5b6488', null, 3.4);
      part(c, 'M-5-82L-3-94L6-90L5-82Z', '#17131d', null, 3);
      part(c, rect(-15, -66, 30, 84, 6), '#28213a', () => {
        stroke(c, 'M-8-58V10', 4, 'rgba(255,255,255,.35)');
        patch(c, 'M-15-34H15V-22H-15Z', '#dc3a35');
      });
      c.restore();
      part(
        c,
        'M140 142Q140 132 150 132H178Q188 134 186 144V164Q184 174 174 174H150Q140 172 140 164Z',
        '#d9a57c',
        () => stroke(c, 'M143 146h28M143 158h28', 2.6, SHADE),
        3.4,
      );
    },
  },

  archivist: {
    back: ['#3b3346', '#473d52'],
    paint: (c) => {
      /* shelf in the background */
      for (const y of [-6, 52]) {
        patch(c, `M0 ${y}H200V${y + 50}H0Z`, '#272231');
        for (let i = 0; i < 13; i++)
          patch(
            c,
            `M${i * 16 + 1} ${y + 6 + ((i * 5) % 4) * 3}h13V${y + 50}h-13Z`,
            ['#6b5140', '#4a5868', '#6b3f3c', '#6a6250'][(i * 3 + y) & 3]!,
          );
        patch(c, `M0 ${y + 50}H200v7H0Z`, '#5d6672');
      }
      /* cardigan */
      part(c, 'M-4 210Q0 158 50 146H132Q180 158 186 210Z', '#7d6a4c', () => {
        patch(c, 'M142 146Q164 176 160 210H200V146Z', SHADE);
        stroke(c, 'M22 172Q18 188 20 206M158 172Q164 188 162 206', 2.6, SHADE);
      });
      /* wreath of hair, then the face */
      for (const s of [-1, 1])
        part(
          c,
          `M${92 + s * 40} 66Q${92 + s * 70} 60 ${92 + s * 66} 88Q${92 + s * 70} 108 ${92 + s * 44} 114Z`,
          '#dcdce0',
          () =>
            stroke(c, `M${92 + s * 46} 74q${s * 12} 2 ${s * 10} 18`, 2.4, 'rgba(80,80,110,.45)'),
        );
      part(
        c,
        'M46 88Q42 26 92 24Q142 26 138 88Q140 126 120 142H64Q44 126 46 88Z',
        '#e6c3a4',
        () => {
          patch(c, 'M146 30Q124 70 130 100Q126 130 96 144H160V30Z', SHADE);
          stroke(c, 'M70 50Q92 44 114 50M74 60Q92 55 110 60', 2.4, 'rgba(130,70,50,.45)');
          stroke(c, 'M62 46Q72 34 88 32', 6, 'rgba(255,255,255,.55)');
          for (const x of [60, 124]) dot(c, x, 112, 10, 'rgba(226,84,76,.26)', false, 7);
          dot(c, 118, 40, 2.6, 'rgba(130,70,50,.5)');
        },
      );
      eye(c, 73, 88, 16, 0, '#6f8a9a', [3, 1]);
      eye(c, 111, 88, 16, 0, '#6f8a9a', [3, 1]);
      /* glasses mended with tape */
      for (const x of [73, 111]) {
        c.save();
        c.lineWidth = 5;
        c.strokeStyle = '#8a5a30';
        c.beginPath();
        c.arc(x, 88, 19.5, 0, TAU);
        c.stroke();
        c.restore();
      }
      part(c, rect(87, 83, 10, 9, 2), '#fbf6e9', null, 2.4);
      /* bushy brows */
      part(c, 'M50 72Q56 56 88 68Q90 76 82 76Q64 70 50 72Z', '#ecebea', null, 3);
      part(c, 'M134 72Q128 56 96 68Q94 76 102 76Q120 70 134 72Z', '#ecebea', null, 3);
      /* beard */
      part(
        c,
        'M46 102Q56 122 76 120Q92 112 108 120Q128 122 138 102Q152 146 128 176Q110 198 94 212Q74 198 58 176Q32 146 46 102Z',
        '#ecebea',
        () => {
          patch(c, 'M146 100Q136 160 96 206L160 200V100Z', SHADE);
          stroke(
            c,
            'M62 136Q66 164 82 186M78 144Q80 168 92 192M108 144Q106 168 98 190M124 136Q120 160 108 180',
            2.6,
            'rgba(80,80,110,.42)',
          );
        },
      );
      part(
        c,
        'M92 94Q98 104 102 110Q102 118 92 118Q82 118 82 110Q87 104 92 94Z',
        '#dba98a',
        null,
        2.8,
      );
      part(c, 'M74 128Q92 122 110 128Q102 142 92 142Q82 142 74 128Z', '#6b1f2e', () =>
        patch(c, 'M78 126H106V131H78Z', '#fbf6e9'),
      );
      /* lantern held up to the face */
      const q = c.createRadialGradient(168, 142, 6, 168, 142, 92);
      q.addColorStop(0, 'rgba(255,206,110,.6)');
      q.addColorStop(1, 'rgba(255,206,110,0)');
      c.fillStyle = q;
      c.fillRect(70, 40, 140, 170);
      stroke(c, 'M150 114Q168 80 186 114', 9);
      stroke(c, 'M150 114Q168 80 186 114', 4.4, '#8a5a30');
      part(c, rect(146, 110, 44, 12, 4), '#8a5a30', null, 3.4);
      part(c, rect(143, 121, 50, 52, 12), '#ffe08a', () => {
        patch(c, 'M178 118H196V176H172Z', 'rgba(200,110,30,.25)');
        stroke(c, 'M151 130V160', 4, '#fff');
      });
      part(c, 'M156 170Q148 150 168 130Q188 150 180 170Z', '#ff9a3c', () =>
        patch(c, 'M162 172Q158 160 168 148Q178 160 174 172Z', '#fff3b0'),
      );
      part(c, rect(138, 172, 60, 13, 4), '#8a5a30', null, 3.4);
      part(
        c,
        'M152 84Q152 76 162 76H178Q186 78 184 86V96Q182 102 174 102H160Q152 100 152 94Z',
        '#e6c3a4',
        () => stroke(c, 'M154 85h18M154 93h18', 2.4, SHADE),
        3.4,
      );
      /* overdue card */
      part(c, 'M4 150L56 140L62 176L10 188Z', '#fbf6e9', () => {
        patch(c, 'M2 150L57 139L59 150L4 161Z', '#dc3a35');
        stroke(c, 'M14 170L52 162M16 179L42 173', 3, 'rgba(42,22,74,.5)');
      });
    },
  },

  /* the chairwoman makes the entrance for the whole board */
  paystation: {
    back: ['#5f8f86', '#70a198'],
    paint: (c) => {
      /* barrier behind it */
      part(c, 'M-10 44L210 8V30L-10 66Z', '#fff', () => {
        for (const x of [-6, 50, 106, 162])
          patch(c, `M${x} 70L${x + 26} 70L${x + 40} 0H${x + 14}Z`, '#dc3a35');
      });
      part(c, 'M22 52L34 6Q36 0 44 0H156Q164 0 166 6L178 52Z', '#3d6f9e', () => {
        patch(c, 'M150-4H184V56H156Z', SHADE);
        stroke(c, 'M42 10L34 44', 4, 'rgba(255,255,255,.4)');
      });
      stroke(c, 'M88 46V12H104Q117 13 117 22Q117 31 104 32H88', 8, '#fff');
      part(c, rect(28, 50, 144, 170, 8), '#ffd94a', () => {
        patch(c, 'M150 46H176V210H150Z', '#d9a52c');
        stroke(c, 'M37 60V200', 5, 'rgba(255,255,255,.7)');
        for (const x of [40, 162]) for (const y of [60, 192]) dot(c, x, y, 2.8, '#a87a20');
      });
      /* face on the display */
      part(c, rect(42, 62, 106, 66, 8), '#28324a', () =>
        patch(c, 'M42 62H88L62 128H42Z', 'rgba(255,255,255,.09)'),
      );
      eye(c, 71, 98, 20, -1, '#3d8ac4', [0, 0], '#ffd94a');
      eye(c, 119, 98, 20, 1, '#3d8ac4', [0, 0], '#ffd94a');
      /* mouth that will not let go of the ticket */
      part(c, 'M44 142Q96 134 146 142L140 170Q96 178 50 170Z', '#17131d', () => {
        for (let i = 0; i < 7; i++)
          part(c, rect(46 + i * 14.5, 134, 12, 17 + ((i * 3) % 4), 2), '#fff', null, 2.4);
      });
      paper(c, 'M70 160L120 158L126 214L74 216Z', 'M80 174L112 172M81 185L104 184M82 196L114 195');
      /* coins flying off */
      for (const [x, y, r] of [
        [18, 118, 15],
        [184, 100, 17],
        [178, 164, 13],
        [16, 176, 12],
      ] as const) {
        part(
          c,
          round(x, y, r),
          '#ffc93c',
          () => patch(c, `M${x} ${y - r}h${r}v${2 * r}h${-r}Z`, SHADE),
          3.4,
        );
        stroke(c, `M${x - r * 0.35} ${y - r * 0.4}V${y + r * 0.4}`, 3.4, '#fff3b0');
      }
    },
  },

  wrecker: {
    back: ['#c9862e', '#d8984a'],
    paint: (c) => {
      /* crane with its rope, right across the picture */
      band(c, 'M34 118L10 -8', 20, '#fbf6e9', 7);
      for (const [x1, y1, x2, y2] of [
        [31, 102, 27, 82],
        [23, 62, 19, 42],
        [15, 22, 12, 4],
      ])
        stroke(c, `M${x1} ${y1}L${x2} ${y2}`, 18, '#dc3a35');
      /* lights on the roof */
      dot(c, 104, 12, 32, 'rgba(255,217,74,.4)');
      part(c, 'M82 24V12Q82 0 94 0H114Q126 0 126 12V24Z', '#ffb52e', () => {
        patch(c, 'M88 4H98V24H88Z', 'rgba(255,255,255,.6)');
      });
      part(c, rect(70, 21, 68, 10, 4), '#4b4562', null, 3.4);
      /* cab with a cream-coloured roof */
      part(c, 'M42 120L52 48Q56 30 74 30H136Q152 30 157 48L168 120Z', '#3fae8a', () => {
        patch(c, 'M40 28H170V52H40Z', '#fbf6e9');
        patch(c, 'M148 28L160 122H176V28Z', SHADE);
      });
      part(c, 'M56 104L66 56H142L154 104Z', '#bfe3f2', () => {
        patch(c, 'M70 52H88L72 108H54Z', 'rgba(255,255,255,.6)');
        patch(c, 'M54 52H156V62H54Z', SHADE);
      });
      eye(c, 84, 82, 20, -1, '#c9862e');
      eye(c, 128, 82, 20, 1, '#c9862e');
      /* wings and bonnet */
      for (const s of [-1, 1])
        part(
          c,
          `M${105 + s * 40} 212V148Q${105 + s * 46} 116 ${105 + s * 76} 118Q${105 + s * 104} 122 ${105 + s * 104} 156V212Z`,
          '#2f8f70',
          () => stroke(c, `M${105 + s * 58} 130Q${105 + s * 76} 122 ${105 + s * 90} 136`, 4, GLOW),
        );
      part(c, 'M52 212V134Q54 108 84 108H128Q156 108 158 134V212Z', '#3fae8a', () => {
        stroke(c, 'M105 108V130', 3, 'rgba(20,70,60,.5)');
        stroke(c, 'M62 136Q66 118 88 116', 4, 'rgba(255,255,255,.65)');
        patch(c, 'M142 106H162V212H146Z', SHADE);
      });
      /* grille with teeth */
      part(c, 'M66 138Q105 126 144 138L138 176Q105 184 72 176Z', '#17131d', () => {
        for (let i = 0; i < 6; i++) {
          const x = 72 + i * 12;
          part(c, `M${x} 128H${x + 11}L${x + 6} 156Z`, '#fff', null, 2.2);
          if (i < 5) part(c, `M${x + 6} 186H${x + 17}L${x + 12} 160Z`, '#dfe6ee', null, 2.2);
        }
      });
      for (const x of [22, 188])
        part(c, round(x, 146, 15), '#fff3b0', () => {
          dot(c, x, 146, 8, '#ffe07a');
          dot(c, x - 4, 141, 4, '#fff');
        });
      part(c, rect(-6, 178, 216, 20, 6), '#c7d0dc', () => {
        stroke(c, 'M2 183H200', 3, 'rgba(255,255,255,.8)');
        patch(c, 'M-6 191H212V200H-6Z', SHADE);
      });
      /* dents from the last job */
      stroke(c, 'M150 120l8 5-3 7M36 160l-9 4 2 8', 2.6, 'rgba(20,60,50,.6)');
      /* the hook, already very close */
      stroke(c, 'M10 -10Q60 20 168 14', 7);
      stroke(c, 'M10 -10Q60 20 168 14', 3, '#c7d0dc');
      part(c, rect(156, 6, 26, 22, 6), '#ffd94a', () => dot(c, 169, 17, 4, INK), 3.4);
      const hook = 'M169 32V42Q190 46 190 66Q188 86 168 86Q148 84 148 66';
      stroke(c, hook, 20);
      stroke(c, hook, 12, '#c7d0dc');
      stroke(c, 'M172 46Q184 50 185 64', 3, '#fff');
    },
  },
  attendant: {
    back: ['#4e6fa3', '#5d7eb1'],
    paint: (c) => {
      /* no stopping sign */
      part(c, round(170, 44, 32), '#dc3a35', null, 4);
      part(c, round(170, 44, 23), '#3d6fd0', null, 1);
      stroke(c, 'M154 28L186 60M186 28L154 60', 8, '#dc3a35');
      /* uniform and vest */
      part(c, 'M-6 210Q0 164 56 152H144Q200 164 206 210Z', '#3d6f9e', () =>
        patch(c, 'M156 148Q180 176 176 210H214V148Z', SHADE),
      );
      part(c, 'M34 212L48 156L74 150L100 196L126 150L152 156L166 212Z', '#d8f04a', () => {
        patch(c, 'M34 186H166V200H34Z', '#f4f7fa');
        patch(c, 'M136 146H170V214H150Z', SHADE);
      });
      part(c, 'M76 146L100 184L124 146Z', '#fff');
      part(c, 'M94 160H106L110 200H90Z', '#28324a', null, 3);
      /* face */
      part(
        c,
        'M54 84Q54 44 100 44Q146 44 146 84Q148 130 124 148Q100 160 76 148Q52 130 54 84Z',
        '#eeb08c',
        () => {
          patch(c, 'M150 46Q132 86 134 116Q128 142 100 158H162V46Z', SHADE);
          for (const x of [66, 134]) dot(c, x, 118, 10, 'rgba(226,84,76,.32)', false, 7);
        },
      );
      for (const [x, s] of [
        [52, -1],
        [148, 1],
      ] as const)
        part(c, round(x + s * 3, 96, 9, 13), '#eeb08c', null, 3.4);
      eye(c, 79, 92, 16, -1, '#5b8a4a');
      eye(c, 121, 92, 16, 1, '#5b8a4a');
      part(c, 'M90 104Q88 120 100 121Q113 120 110 104Z', '#e39a78', null, 3);
      /* cheeks blown up around the whistle */
      part(
        c,
        'M56 130Q68 112 100 122Q132 112 144 130Q126 142 100 132Q74 142 56 130Z',
        '#6d4a34',
        () =>
          stroke(c, 'M68 126Q82 120 94 126M106 126Q120 120 132 126', 2.6, 'rgba(255,255,255,.28)'),
      );
      stroke(c, 'M96 142Q76 160 80 200', 3.4, '#dc3a35');
      part(
        c,
        'M88 136H116Q132 138 130 152Q126 164 112 160Q106 158 106 148H88Z',
        '#c7d0dc',
        () => {
          dot(c, 117, 150, 5, INK);
          stroke(c, 'M92 140H112', 2.6, 'rgba(255,255,255,.8)');
        },
        3.4,
      );
      for (const d of ['M140 146L156 140', 'M142 156L160 158', 'M136 166L148 176'])
        stroke(c, d, 4, '#fff');
      /* peaked cap */
      part(c, 'M44 62Q26 26 62 18Q100 4 138 18Q174 26 156 62Z', '#28436b', () => {
        patch(c, 'M134 10H176V66H140Z', SHADE);
        stroke(c, 'M54 34Q74 20 98 18', 4, 'rgba(255,255,255,.3)');
      });
      part(c, 'M44 48Q100 34 156 48V64Q100 52 44 64Z', '#d8f04a');
      part(c, 'M46 62Q100 48 154 62Q146 78 100 74Q54 78 46 62Z', '#17131d', () =>
        stroke(c, 'M64 66Q90 60 112 62', 3, 'rgba(255,255,255,.35)'),
      );
      part(
        c,
        round(100, 34, 11),
        '#ffd94a',
        () => stroke(c, 'M97 41V28H102Q106 31 102 35H97', 3),
        3.4,
      );
      /* pad, raised */
      c.save();
      c.translate(26, 150);
      c.rotate(-0.22);
      part(c, rect(-22, -32, 44, 58, 4), '#fff', () => {
        patch(c, 'M-22-32H22V-18H-22Z', '#dc3a35');
        stroke(c, 'M-14-8H14M-14 2H8M-14 12H12', 3, 'rgba(90,80,110,.6)');
      });
      c.restore();
    },
  },

  companycar: {
    back: ['#5a6272', '#687183'],
    paint: (c) => {
      /* beams of the headlights */
      for (const s of [-1, 1])
        patch(
          c,
          `M${100 + s * 66} 150L${100 + s * 130} 214H${100 + s * 20}Z`,
          'rgba(255,243,176,.35)',
        );
      /* roof and windscreen */
      part(c, 'M26 112L44 34Q48 16 68 14H132Q152 16 156 34L174 112Z', '#2c2740', () =>
        stroke(c, 'M58 22Q100 16 142 22', 3.4, 'rgba(255,255,255,.4)'),
      );
      part(c, 'M38 108L54 40Q56 30 68 29H132Q144 30 146 40L162 108Z', '#bfe3f2', () => {
        patch(c, 'M126 24H170V112H140Z', SOFT);
        /* the boss behind the wheel */
        part(c, 'M52 118Q54 96 80 92H120Q146 96 148 118Z', '#443d63');
        patch(c, 'M88 90L100 112L112 90Z', '#fff');
        part(c, 'M97 94H103L106 114H94Z', '#ffd94a', null, 2.4);
        for (const s of [-1, 1])
          part(
            c,
            `M${100 + s * 26} 52Q${100 + s * 38} 48 ${100 + s * 36} 62Q${100 + s * 36} 72 ${100 + s * 28} 72Z`,
            '#8c8494',
            null,
            2.6,
          );
        part(
          c,
          'M70 60Q68 34 100 34Q132 34 130 60Q132 84 120 92Q110 98 100 98Q90 98 80 92Q68 84 70 60Z',
          '#eeb08c',
          () => {
            patch(c, 'M132 40Q120 60 124 78Q118 94 100 98H140V40Z', SHADE);
            stroke(c, 'M80 46Q84 40 94 39', 4, 'rgba(255,255,255,.75)');
            for (const x of [79, 121]) dot(c, x, 76, 8, 'rgba(222,58,45,.28)', false, 6);
          },
          3.4,
        );
        eye(c, 88, 63, 9, -1, '#6b4426');
        eye(c, 112, 63, 9, 1, '#6b4426');
        part(c, 'M100 65Q107 74 104 78Q100 80 96 78Q93 74 100 65Z', '#e09a75', null, 2.2);
        part(
          c,
          'M84 85Q100 80 116 85Q114 94 100 94Q86 94 84 85Z',
          '#fff',
          () => stroke(c, 'M84 89H116M92 82V95M100 82V95M108 82V95', 1.4, '#a79fae'),
          2.4,
        );
        stroke(c, 'M44 100L58 46', 6, 'rgba(255,255,255,.5)');
      });
      /* steering wheel with both hands */
      stroke(c, 'M66 122Q70 98 100 98Q130 98 134 122', 9);
      stroke(c, 'M66 122Q70 98 100 98Q130 98 134 122', 4, '#6b3d2c');
      for (const x of [71, 129]) part(c, round(x, 108, 9, 8), '#eeb08c', null, 3);
      /* bonnet, grille and headlights */
      for (const s of [-1, 1])
        part(
          c,
          `M${100 + s * 76} 100Q${100 + s * 98} 96 ${100 + s * 98} 108Q${100 + s * 98} 118 ${100 + s * 78} 116Z`,
          '#3a3550',
          null,
          3.4,
        );
      part(c, 'M-2 206V140Q4 116 40 112H160Q196 116 202 140V206Z', '#3a3550', () => {
        patch(c, 'M170 108H206V210H176Z', SHADE);
        stroke(c, 'M24 126Q100 112 176 126', 4, 'rgba(255,255,255,.4)');
        stroke(c, 'M70 118L62 146M130 118L138 146', 2.4, SHADE);
      });
      part(c, rect(62, 146, 76, 38, 8), '#c7d0dc', () => {
        for (let x = 72; x < 138; x += 11) stroke(c, `M${x} 150V182`, 5, '#4b4562');
      });
      for (const s of [-1, 1]) {
        part(c, round(100 + s * 66, 158, 20, 17), '#fff3b0', () => {
          dot(c, 100 + s * 66, 158, 11, '#fff');
          stroke(c, `M${100 + s * 78} 146q6 10 0 22`, 3, 'rgba(200,140,40,.5)');
        });
        /* angry lid */
        part(
          c,
          `M${100 + s * 40} 154L${100 + s * 48} 143L${100 + s * 90} 132L${100 + s * 90} 143Z`,
          '#2c2740',
          null,
          3,
        );
      }
      part(c, 'M-4 188H204V210H-4Z', '#c7d0dc', () => stroke(c, 'M0 193H200', 3, '#fff'));
      /* flag on the wing */
      stroke(c, 'M18 122V58', 6);
      stroke(c, 'M18 122V58', 2.4, '#c7d0dc');
      part(
        c,
        'M18 58Q32 50 40 58Q47 64 54 58V80Q46 88 38 81Q30 74 18 82Z',
        '#dc3a35',
        () => dot(c, 35, 69, 5, '#ffd94a'),
        3,
      );
    },
  },

  ceo: {
    back: ['#8f2f3a', '#a43f49'],
    paint: (c) => {
      /* finance on the left, human resources on the right */
      for (const [x, skin, suit] of [
        [34, '#d99a72', '#2f6b4f'],
        [168, '#8f5f45', '#7a55b0'],
      ] as const) {
        c.save();
        c.translate(x, 78);
        c.scale(0.66, 0.66);
        if (x > 100) part(c, round(0, -60, 17), '#3a2430', null, 4);
        part(c, 'M-66 190Q-64 58-20 50H20Q64 58 66 190Z', suit, () =>
          patch(c, 'M30 48Q50 90 46 190H80V48Z', SHADE),
        );
        patch(c, 'M-16 48L0 88L16 48Z', x > 100 ? '#ffe3df' : '#fff');
        if (x < 100) part(c, 'M-5 56H5L9 88L0 98L-9 88Z', '#ffd94a', null, 3);
        part(
          c,
          'M-42-6Q-44-50 0-50Q44-50 42-6Q44 28 28 42Q14 54 0 54Q-14 54-28 42Q-44 28-42-6Z',
          skin,
          () => patch(c, 'M46-44Q30-10 34 18Q28 42-4 51Q40 58 60 20V-44Z', SHADE),
        );
        if (x > 100)
          part(c, 'M-46 0Q-52-56 0-56Q52-56 46 0Q40-26 6-30Q-34-26-46 0Z', '#4a2f3c', () =>
            stroke(c, 'M-30-34Q-18-48 4-49', 4, 'rgba(255,255,255,.3)'),
          );
        else {
          for (const q of [-1, 1])
            part(
              c,
              `M${q * 38}-14Q${q * 54}-18 ${q * 50} 0Q${q * 52} 12 ${q * 40} 10Z`,
              '#5c5664',
              null,
              3.4,
            );
          stroke(c, 'M-24-30Q-18-40-4-42', 5, 'rgba(255,255,255,.65)');
        }
        const brow = x > 100 ? '#2a1820' : INK;
        eye(c, -16, 0, 12, -1, '#6b4426', [0, 0], brow);
        eye(c, 18, 0, 12, 1, '#6b4426', [0, 0], brow);
        if (x > 100)
          for (const q of [-16, 18]) {
            c.save();
            c.lineWidth = 3.4;
            c.strokeStyle = '#ffd94a';
            c.beginPath();
            c.arc(q, 1, 15.5, 0, TAU);
            c.stroke();
            c.restore();
          }
        else part(c, 'M-20 27Q0 16 22 27Q0 33-20 27Z', '#5c5664', null, 3);
        stroke(c, 'M-11 38Q2 32 14 38', 4);
        c.restore();
      }
      /* red pencil */
      part(c, 'M6 118L20 112L36 168L30 186L22 172Z', '#dc3a35', () => {
        patch(c, 'M4 119L21 111L24 121L8 128Z', '#ffd94a');
        patch(c, 'M20 170L38 164L30 190Z', '#f3d5ae');
      });
      part(c, 'M52 60Q40 128 52 142H148Q160 128 148 60Z', '#c9ccd6', () =>
        stroke(c, 'M56 90V138M144 90V138', 2.4, 'rgba(80,80,110,.45)'),
      );
      part(c, 'M8 208Q12 160 58 152L84 142H116L142 152Q188 160 192 208Z', '#f4efe4', () => {
        patch(c, 'M156 150Q172 176 168 208H200V150Z', SOFT);
        stroke(c, 'M36 172V206M164 172V206', 2.4, SHADE);
      });
      patch(c, 'M76 142L100 204L124 142Z', '#2c2740');
      part(c, 'M84 132V150Q100 168 116 150V132Z', '#e8b48e', () =>
        patch(c, 'M80 132Q100 152 120 132V144Q100 158 80 146Z', SHADE),
      );
      for (const s of [-1, 1])
        part(
          c,
          `M${100 + s * 26} 144L${100 + s * 44} 154L${100 + s * 32} 168L${100 + s * 4} 206Q${100 + s * 14} 170 ${100 + s * 26} 144Z`,
          '#fffaf0',
          null,
          3,
        );
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * 2.2 + 0.47;
        part(c, round(100 - cos(a) * 24, 146 + sin(a) * 17, 4.4), '#ffd94a', null, 2);
      }
      part(
        c,
        'M56 86Q54 40 100 40Q146 40 144 86Q144 118 126 132Q112 143 100 143Q88 143 74 132Q56 118 56 86Z',
        '#e8b48e',
        () => {
          patch(c, 'M148 50Q130 80 137 104Q132 130 98 141Q136 148 160 116V50Z', SHADE);
          for (const x of [70, 130]) dot(c, x, 111, 9, 'rgba(226,84,76,.24)', false, 6);
          stroke(c, 'M62 101l-5 3M138 101l5 3', 2, 'rgba(130,50,40,.45)');
        },
      );
      eye(c, 81, 94, 15, -1, '#4a86a8', [0, 0], '#8f93a5');
      eye(c, 119, 94, 15, 1, '#4a86a8', [0, 0], '#8f93a5');
      stroke(c, 'M68 88l-7-4M132 88l7-4', 3);
      stroke(c, 'M101 98Q107 110 102 113Q98 114 95 112', 2.8);
      part(
        c,
        'M82 125Q92 119 100 121Q108 119 118 125Q108 133 100 132Q92 133 82 125Z',
        '#b5322f',
        () => {
          stroke(c, 'M82 125Q100 122 118 125', 2.4);
        },
        2.8,
      );
      part(
        c,
        'M50 92Q36 22 100 20Q164 22 150 92Q148 66 118 50Q84 74 58 68Q54 78 50 92Z',
        '#e3e5ec',
        () => {
          stroke(
            c,
            'M118 50Q92 40 84 26M124 48Q134 40 134 30M62 62Q58 48 66 36M144 74Q146 54 138 42',
            2.4,
            'rgba(80,80,110,.45)',
          );
          stroke(c, 'M70 40Q82 28 98 27', 5, 'rgba(255,255,255,.85)');
        },
      );
      for (const x of [54, 146]) part(c, round(x, 116, 4.6, 6), '#ffd94a', null, 2.4);
      /* tablet with the share price */
      part(c, 'M126 164L186 156L194 200L134 208Z', '#28324a', () => {
        stroke(c, 'M136 198L148 182L158 190L172 172L184 178', 5, '#8ff0a8');
      });
    },
  },

  cook: {
    back: ['#5d8f4a', '#6fa25b'],
    paint: (c) => {
      /* raised ladle, soup spills over */
      band(c, 'M176 206L172 74', 8, '#c7d0dc', 6);
      part(c, 'M142 50H198Q198 82 170 82Q142 82 142 50Z', '#c7d0dc', () => {
        patch(c, 'M178 46H200V84H172Z', SHADE);
        stroke(c, 'M149 58Q152 70 160 74', 3.4, '#fff');
      });
      part(
        c,
        'M142 50Q146 40 156 44Q162 34 172 42Q186 36 198 50Q190 58 188 68Q184 72 183 62Q170 58 160 60Q158 74 154 60Z',
        '#a9c653',
        () => {
          dot(c, 164, 49, 3.6, '#ff8a3c');
          dot(c, 180, 50, 3, '#ff8a3c');
          stroke(c, 'M150 49h7', 2.4, GLOW);
        },
        3,
      );
      part(c, 'M-6 210Q-4 160 44 150H128Q176 160 178 210Z', '#fff', () => {
        patch(c, 'M146 148Q160 176 156 210H184V148Z', SHADE);
        stroke(c, 'M22 172Q16 188 18 206M150 172Q156 188 154 206', 2.6, SHADE);
      });
      part(
        c,
        'M50 178H122V214H50Z',
        '#dc3a35',
        () => stroke(c, 'M54 183H118', 2.4, 'rgba(255,255,255,.45)'),
        3.4,
      );
      stroke(c, 'M56 178L50 152M116 178L122 152', 10);
      stroke(c, 'M56 178L50 152M116 178L122 152', 5.4, '#dc3a35');
      for (const x of [78, 94])
        for (const y of [168]) part(c, round(x, y, 3.4), '#8c9bb0', null, 2);
      /* hair at the sides, then the face */
      part(c, 'M30 72Q18 104 34 118H138Q154 104 142 72Z', '#8c8494', () =>
        stroke(c, 'M32 82Q26 100 34 114M140 82Q146 100 138 114', 2.4, 'rgba(20,8,30,.35)'),
      );
      part(
        c,
        'M34 82Q34 52 86 52Q138 52 138 82Q144 118 126 138Q110 156 86 156Q62 156 46 138Q28 118 34 82Z',
        '#f0b795',
        () => {
          patch(c, 'M142 64Q122 90 130 110Q126 140 86 153Q128 160 154 126V64Z', SHADE);
          patch(c, 'M30 50H142V68Q86 58 30 70Z', SOFT);
          for (const x of [50, 122]) {
            dot(c, x, 118, 13, 'rgba(226,84,76,.32)', false, 9);
            dot(c, x, 118, 7, 'rgba(226,84,76,.25)', false, 5);
          }
          stroke(c, 'M42 98l-6-3M42 104l-6 1M130 98l6-3M130 104l6 1', 2, 'rgba(130,50,40,.45)');
          stroke(c, 'M82 72V79M90 72V79', 2.4, 'rgba(130,50,40,.5)');
          stroke(c, 'M62 150Q86 142 110 150', 2.4, SHADE);
        },
      );
      eye(c, 64, 96, 16, -1, '#4d8a4a');
      eye(c, 108, 96, 16, 1, '#4d8a4a');
      for (const s of [-1, 1])
        stroke(c, `M${86 + s * 37} 92l${s * 6}-5M${86 + s * 34} 86l${s * 5}-6`, 2.8);
      part(
        c,
        'M86 98Q90 106 97 111Q99 119 90 119Q86 121 82 119Q73 119 75 111Q83 106 86 98Z',
        '#e59a78',
        () => dot(c, 82, 112, 2.4, 'rgba(255,255,255,.6)'),
        2.6,
      );
      part(
        c,
        'M60 138Q74 126 86 130Q98 126 112 138Q98 146 86 144Q74 146 60 138Z',
        '#c4485a',
        () => {
          stroke(c, 'M58 138Q86 132 114 138', 3);
          stroke(c, 'M74 133Q80 130.4 85 132', 2, GLOW);
        },
        3,
      );
      dot(c, 116, 130, 2.4, '#7a4a3a');
      part(
        c,
        'M38 48Q4 40 20 20Q34 0 60 14Q86-8 112 14Q138 0 152 20Q168 38 134 48Z',
        '#fff',
        () => {
          patch(c, 'M130-4Q146 26 126 50H170V-4Z', SHADE);
          stroke(
            c,
            'M58 42Q54 28 44 22M86 38Q88 24 84 16M114 42Q118 28 128 22',
            3,
            'rgba(60,70,110,.35)',
          );
        },
      );
      part(c, 'M32 42Q86 28 140 42L138 68Q86 54 34 68Z', '#e9edf4', () => {
        stroke(c, 'M36 48Q86 35 136 48', 2.4, '#fff');
        patch(c, 'M118 30H146V72H118Z', SOFT);
      });
      for (const [x, y] of [
        [132, 92],
        [148, 100],
      ])
        part(c, `M${x} ${y}q-6 9 0 11q6-2 0-11Z`, '#a9c653', null, 2.2);
      /* the hand around the handle */
      part(
        c,
        'M158 142Q160 132 172 132H186Q194 134 192 146V170Q190 178 180 178H168Q158 176 158 166Z',
        '#f0b795',
        () => stroke(c, 'M160 144h20M160 155h20M160 166h18', 2.4, SHADE),
        3.4,
      );
    },
  },
};

export const hasPortrait = (k: string) => k in PORTRAITS;

/* Draws a boss into a square of the given size. New bosses without a portrait appear as their figure
   from the game, large and in front of the same rays. */
export function paintBoss(c: Ctx, k: FoeId, size: number) {
  c.save();
  c.scale(size / 200, size / 200);
  pen(c);
  const own = PORTRAITS[k];
  rays(c, ...(own?.back || (['#c04a3c', '#d05f4c'] as const)));
  if (own) own.paint(c);
  else {
    const [w, h, figure] = ART[k]!,
      s = 184 / max(w, h);
    c.translate(100, 100 + (h * s) / 2);
    c.scale(s, s);
    figure(c, 0);
  }
  c.restore();
}
