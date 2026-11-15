import { mkdirSync, writeFileSync } from 'node:fs';
const dir = 'public/covers';
mkdirSync(dir, { recursive: true });
const items = [
  [
    'angular',
    '#f0c5be',
    '#b3554c',
    'ANGULAR',
    '<path d="m240 59 77 28-12 95-65 38-65-38-12-95z" fill="#b3554c" stroke="#202844" stroke-width="3"/><path d="m208 169 32-75 32 75m-54-20h44" fill="none" stroke="#fff1e8" stroke-width="10"/>',
  ],
  [
    'tailwind',
    '#bbdfe1',
    '#2d858f',
    'TAILWIND CSS',
    '<path d="M151 133c20-51 61-63 94-27 34 36 59 9 74-13-19 53-59 65-93 29-33-35-59-10-75 11zm0 52c20-51 61-63 94-27 34 36 59 9 74-13-19 53-59 65-93 29-33-35-59-10-75 11z" fill="#2d858f" stroke="#202844" stroke-width="2"/>',
  ],
  [
    'typescript',
    '#c6d8f1',
    '#4473b5',
    'TYPESCRIPT',
    '<rect x="168" y="61" width="146" height="146" rx="3" fill="#4473b5" stroke="#202844" stroke-width="3"/><path d="M182 99h68m-34 0v89M300 110c-12-22-53-16-48 6 3 15 47 13 48 35 2 33-44 37-56 16" fill="none" stroke="#f6f8fc" stroke-width="12"/>',
  ],
  [
    'rxjs',
    '#dac9eb',
    '#865ba8',
    'RXJS',
    '<ellipse cx="240" cy="134" rx="98" ry="35" transform="rotate(-33 240 134)" stroke="#202844" stroke-width="3"/><ellipse cx="240" cy="134" rx="98" ry="35" transform="rotate(33 240 134)" stroke="#865ba8" stroke-width="10"/><circle cx="240" cy="134" r="36" fill="#865ba8" stroke="#202844" stroke-width="3"/><circle cx="240" cy="134" r="16" fill="#f0e4f7"/><circle cx="326" cy="87" r="12" fill="#f0e4f7" stroke="#202844" stroke-width="3"/>',
  ],
  [
    'nodejs',
    '#c5dfc3',
    '#4e7b51',
    'NODE.JS',
    '<path d="m240 47 77 44v88l-77 44-77-44V91z" fill="#4e7b51" stroke="#202844" stroke-width="3"/><path d="M207 174V93l66 81V93" stroke="#edf5df" stroke-width="13" fill="none"/><path d="m162 90 78 45 78-45m-78 45v88" stroke="#edf5df" opacity=".2" stroke-width="2"/>',
  ],
  [
    'docker',
    '#bad9ea',
    '#4286b6',
    'DOCKER & DEVOPS',
    '<path d="M136 157h207l-24 42H171z" fill="#4286b6" stroke="#202844" stroke-width="3"/><g fill="#79b4d7" stroke="#202844" stroke-width="2"><rect x="166" y="121" width="37" height="32"/><rect x="208" y="121" width="37" height="32"/><rect x="250" y="121" width="37" height="32"/><rect x="292" y="121" width="37" height="32"/><rect x="208" y="83" width="37" height="32"/><rect x="250" y="83" width="37" height="32"/><rect x="250" y="45" width="37" height="32"/></g><path d="M155 218c14-8 22 8 37 0s22 8 37 0 22 8 37 0 22 8 37 0" fill="none" stroke="#202844" stroke-width="2"/>',
  ],
];
items.forEach(([id, bg, color, label, art], i) => {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270"><defs><pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0v28" fill="none" stroke="#202844" stroke-width=".7" opacity=".1"/></pattern></defs><rect width="480" height="270" fill="' +
    bg +
    '"/><rect width="480" height="270" fill="url(#grid)"/><circle cx="422" cy="51" r="21" fill="none" stroke="' +
    color +
    '" opacity=".35"/><path d="M52 69h28m-14-14v28M398 211h24m-12-12v24" stroke="' +
    color +
    '" stroke-width="2"/>' +
    art +
    '<text x="24" y="29" font-family="Arial,sans-serif" font-size="9" letter-spacing="2" fill="#39445c">EDUSPHERE / ' +
    String(i + 1).padStart(2, '0') +
    '</text><text x="24" y="249" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="#202844">' +
    label +
    '</text><path d="m431 237 18-18m-18 0h18v18" stroke="#202844" stroke-width="2" fill="none"/></svg>';
  writeFileSync(dir + '/' + id + '.svg', svg + '\n');
});
writeFileSync(
  'public/learning-hero.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 350"><ellipse cx="260" cy="298" rx="186" ry="21" fill="#1c285c" opacity=".07"/><path d="M66 102c72-94 226-101 331 20 95 109-85 186-230 128C57 206 9 178 66 102Z" fill="none" stroke="#8699d6" stroke-dasharray="4 7" stroke-width="1.5"/><circle cx="415" cy="122" r="24" fill="#efaa8b" stroke="#252d4b" stroke-width="2"/><circle cx="93" cy="230" r="12" fill="#5475df" stroke="#252d4b" stroke-width="2"/><g transform="rotate(-8 252 169)"><rect x="110" y="65" width="267" height="190" rx="9" fill="#536fd4" stroke="#252d4b" stroke-width="3"/><rect x="122" y="77" width="243" height="166" rx="4" fill="#202a50" stroke="#252d4b" stroke-width="2"/><path d="M122 104h243" stroke="#778bbf"/><circle cx="137" cy="91" r="3" fill="#e6a98e"/><circle cx="149" cy="91" r="3" fill="#bcccd6"/><circle cx="161" cy="91" r="3" fill="#98b4ca"/><path d="m165 140-18 17 18 17m44-34 18 17-18 17m-19-43-12 54" fill="none" stroke="#afc4ff" stroke-width="5"/><path d="M251 141h78m-78 15h53m-53 15h66m-172 32h94m12 0h77m-183 14h61" stroke="#64789e" stroke-width="5"/><path d="M94 257h299l-14 15H108z" fill="#e6eaf4" stroke="#252d4b" stroke-width="3"/></g><g transform="rotate(12 319 248)"><path d="M246 205c26-17 51-15 74-3 23-12 48-14 74 3v81c-27-16-51-14-74-3-24-11-49-13-74 3z" fill="#f5eedb" stroke="#252d4b" stroke-width="3"/><path d="M320 202v81m-58-59 43-4m-43 19 43-4m-43 19 43-4m30-31 43 5m-43 10 43 5m-43 10 43 5" stroke="#a0abc4" stroke-width="2"/></g><path d="m82 76 6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="#ecad8e" stroke="#252d4b" stroke-width="2"/><path d="m393 40 3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#546fd0"/><rect x="92" y="279" width="109" height="24" rx="3" fill="#f9f7ef" stroke="#252d4b" stroke-width="1.5"/><text x="109" y="295" font-family="Arial,sans-serif" font-size="8" font-weight="700" letter-spacing="1.3" fill="#252d4b">KEEP EXPLORING.</text></svg>\n',
);
writeFileSync(
  'public/edusphere.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="10" fill="#526ad4" stroke="#1d294d" stroke-width="4"/><path d="M19 14h29v8H28v7h16v8H28v6h20v8H19z" fill="#fffdf5"/></svg>\n',
);
console.log('Seis portadas e ilustración editorial creadas.');
