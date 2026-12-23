// 보스 그림: 어떤 그림(s)을 어떻게 손질해(f 색, x2 곱게 키우기, still 한 장만, cut 지울 네모, rim 밝은 테두리, m·gray·lum 색 바꾸기) 쓸지 정한 표
export const ART = {
  dummy: { s: 'scarecrow' }, crook: { s: 'scarecrow', m: [[180, 260, 60]], lum: .72, rim: 1 },
  snow: { s: 'snowyeti' }, cactus: { s: 'cactus' }, magma: { s: 'magmagolem' }, shroom: { s: 'mushroommimic' }, thunder: { s: 'stormelemental' }, ghost: { s: 'ghost' },
  knight: { s: 'knight', gray: [235, .22, .25, .5], lum: .8, rim: 1 }, knightF: { s: 'knight', m: [[330, 20, 225]] }, crystal: { s: 'crystalgolem' },
  octo: { s: 'octopus' }, crab: { s: 'crab' }, crabG: { s: 'crab', f: 'hue-rotate(160deg) saturate(.7)' }, kelp: { s: 'treant', m: [[10, 50, 95, .62, .9], [60, 160, -45, 1, 1.2]], x2: 1 }, queen: { s: 'undine', m: [[170, 260, 85, 1, 1.05]] }, fan: { s: 'scallop', f: 'hue-rotate(-35deg) brightness(1.1)', still: 1 },
  angler: { s: 'lanternfish', cut: [[88, 0, 90, 48], [126, 0, 60, 78]] }, whale: { s: 'whale', x2: 1 }, shark: { s: 'shark' }, guard: { s: 'tortoise', f: 'hue-rotate(75deg)' }, serpent: { s: 'basilisk', m: [[70, 170, 95], [240, 330, -60]] },
  mole: { s: 'mole' }, scorp: { s: 'scorpion', cut: [[0, 0, 94, 62]] }, foreman: { s: 'windupbot' }, bike: { s: 'neon_cyber_bike' }, rider: { s: 'cyberhacker' }, core: { s: 'chatbot' }, witch: { s: 'witch' },
  wolf: { s: 'wolf', gray: [258, .4, .5, .5], rim: 1 }, wolfW: { s: 'wolf', f: 'brightness(1.2)' }, guard38: { s: 'deathknight', rim: 1 },
  worm: { s: 'sandworm', f: 'hue-rotate(215deg) saturate(.8) brightness(.8)' }, wormF: { s: 'sandworm' }, jellyq: { s: 'jellymage' }, giant: { s: 'irongolem', cut: [[0, 24, 56, 110], [120, 24, 60, 96]], lum: 1.25, x2: 1, rim: 1 }, star: { s: 'star', still: 1 }, warden: { s: 'chronomancer' },
  twinB: { s: 'wisp' }, twinP: { s: 'wisp', f: 'hue-rotate(110deg)' }, gate: { s: 'golem', x2: 1 }, eclipse: { s: 'demonlord', x2: 1 }, lil: { s: 'ghost', gray: [258, .6, .9, .82] }
};
