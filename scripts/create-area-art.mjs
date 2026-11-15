import { writeFileSync } from 'node:fs';
const art = [
  ['frontend', '#d4dffc', '&lt;/&gt;', 'FRONTEND'],
  ['backend', '#c9e5db', '{ }', 'BACKEND'],
  ['languages', '#f3d4b9', 'Aa', 'LANGUAGES'],
  ['devops', '#bfd7ed', '∞', 'DEVOPS'],
  ['data', '#d0e5e3', '01', 'DATA'],
  ['ai', '#ded2f4', '✳', 'ARTIFICIAL INTELLIGENCE'],
  ['cloud', '#cee3f4', '☁', 'CLOUD'],
  ['security', '#f1d0cd', '⌘', 'SECURITY'],
];
for (const [id, bg, label, title] of art) {
  writeFileSync(
    'public/covers/' + id + '.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270"><defs><pattern id="g" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0v26" fill="none" stroke="#24344f" opacity=".09"/></pattern></defs><rect width="480" height="270" fill="${bg}"/><rect width="480" height="270" fill="url(#g)"/><path d="M40 75h35m-18-17v35m346 103h35m-18-17v35" stroke="#24344f" opacity=".4"/><rect x="164" y="54" width="152" height="152" rx="8" fill="#24344f" opacity=".12" transform="rotate(9 240 130)"/><rect x="156" y="45" width="152" height="152" rx="8" fill="${bg}" stroke="#24344f" stroke-width="3" transform="rotate(-5 240 130)"/><text x="232" y="149" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="66" fill="#24344f">${label}</text><text x="24" y="29" font-family="Arial,sans-serif" font-size="9" letter-spacing="2" fill="#39445c">EDUSPHERE / LEARNING COLLECTION</text><text x="24" y="249" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="#202844">${title}</text><path d="m431 237 18-18m-18 0h18v18" stroke="#24344f" stroke-width="2" fill="none"/></svg>\n`,
  );
}
