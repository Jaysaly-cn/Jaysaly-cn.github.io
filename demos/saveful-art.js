const paths = {
  library:'M4 9h16v12H4zM6 5h12M9 2h6',save:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 7v10m-5-5h10',
  ask:'M10 6q1 8 8 8-7 1-8 8-1-7-8-8 7 0 8-8ZM18 2q0 4 4 4-4 1-4 4-1-3-4-4 3 0 4-4Z',
  community:'M9 4a3 3 0 1 0 0 6 3 3 0 1 0 0-6M2 20q0-7 7-7t7 7ZM16 5a3 3 0 0 1 0 6m2 3q4 0 4 6h-3',
  settings:'M12 2l2 2 4 .4.9 3.3L22 10v4l-3.1 2.3-.9 3.3-4 .4-2 2-2-2-4-.4-.9-3.3L2 14v-4l3.1-2.3L6 4.4l4-.4zM12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8',
  compare:'M3 7h18l-4-4M21 17H3l4 4',shop:'M2 4h3l3 12h11l3-9H6m4 13h.2m7.8 0h.2',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',search:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14m5 12 6 6',
  photo:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 8h.5',send:'M12 20V4m-7 7 7-7 7 7',time:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2',
  tick:'M4 12l5 5L20 6',steps:'M3 5h1m-1 7h1m-1 7h1M8 5h13M8 12h13M8 19h13',prep:'M2 10h20l-3 10H5zM6 10l4-6m4 0 4 6m-8 4v2m4-2v2',
};
export const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;

// Illustrated covers for the sample library. The espresso still comes from the public film poster.
const scenes = {
  camera:`<rect width="240" height="180" fill="#bbd1fc"/><circle cx="192" cy="38" r="48" fill="#dae9ff"/>
    <ellipse cx="125" cy="145" rx="84" ry="9" fill="#879edb"/><g transform="rotate(-9 120 90)">
    <path fill="#34415b" d="M57 60V49H84V60M97 58l9-19h47l9 19"/><rect x="44" y="54" width="153" height="84" rx="14" fill="#1b263e"/>
    <rect x="44" y="51" width="153" height="76" rx="10" fill="#f1f5ff"/><path fill="#444f67" d="M44 73h153v50H44z"/><rect x="51" y="60" width="32" height="67" rx="8" fill="#273550"/>
    <circle cx="133" cy="96" r="43" fill="#202a42" stroke="#b9c5db" stroke-width="5"/><circle cx="133" cy="96" r="32" fill="#536287"/><circle cx="133" cy="96" r="24" fill="#142039"/><circle cx="127" cy="90" r="11" fill="#83a8ec"/><circle cx="138" cy="101" r="4" fill="white"/><circle cx="180" cy="63" r="4" fill="#ed725a"/></g>`,
  tea:`<rect width="240" height="180" fill="#ffe6bf"/><circle cx="46" cy="32" r="87" fill="#fff1d8"/>
    <ellipse cx="119" cy="151" rx="93" ry="10" fill="#e8aa68"/>
    <g fill="#fff9ee" stroke="#fff" stroke-width="5"><path d="M48 44h69l-6 98q0 6-28 6t-28-6Z"/><path d="M127 58h65l-5 86q-26 6-54 0Z"/></g>
    <path d="M52 66h61l-5 75q-25 6-50 0Z" fill="#f09253"/><path d="M131 78h57l-4 62h-48Z" fill="#ffda56"/>
    <path d="M80 104L60 22m101 88 16-84" stroke="#528c73" stroke-width="5"/>
    <path d="M164 72q-25 1-25-23 23 4 25 23m0 0q7-21 32-20-10 21-32 20" fill="#36875e"/>
    <g stroke="#fff8ca" stroke-width="4" fill="#ffca46"><circle cx="182" cy="115" r="21"/><path d="m162 115h40m-20-20v40m-14-6 28-28m-28 0 28 28"/></g><circle cx="55" cy="128" r="25" fill="#f98162"/><path d="M55 107q1-22 26-20-5 22-26 20" fill="#528c73"/>
    <path d="M93 82l10 9-12 9-9-11zM146 93l9 13-13 6-7-12z" fill="#fff" opacity=".7"/>`,
  lake:`<rect width="240" height="180" fill="#ceece9"/><circle cx="169" cy="54" r="23" fill="#fff5c6"/>
    <path fill="#92c6bf" d="M0 87Q75 20 137 87Q217 41 240 68v50H0Z"/><path d="M0 69q40-14 98 13t142-2v52H0" fill="#559b90"/>
    <path fill="#74bbcf" d="M0 92h240v88H0z"/><path d="M42 131h46m68 21h70m-45-12h35m-212 3h49" stroke="#bde9eb" stroke-width="3"/>
    <path fill="#f8efdb" d="M-10 106Q120 62 250 106v14q-104-31-108-4H98q-5-27-108 4Z"/><path d="M-10 100Q120 56 250 100" stroke="#275d60" stroke-width="3" fill="none"/>
    <path fill="#295a56" d="M60 80V43h21v37zm10-57 4 14 16 7H51l15-7zm0 24L47 59h47zm0 12L42 74h56z"/>
    <path d="M-4 0Q54 6 92-4M0 2q28 42 18 84M20 3q27 21 20 58M44 4q17 9 13 29" fill="none" stroke="#37816b" stroke-width="6"/>`,
  bus:`<rect width="240" height="180" fill="#d9efff"/><circle cx="182" cy="32" r="17" fill="#ffda70"/><path fill="#489b82" d="M38 118q-51-73 2-75 53 42-2 75M202 118q-47-51 8-59 34 54-8 59"/>
    <path d="M0 116h240v64H0" fill="#a3dcb6"/><path d="M0 121h240" stroke="#9cafbb" stroke-width="17"/>
    <rect x="67" y="79" width="106" height="35" rx="7" fill="white"/><path d="M75 93h92" stroke="#506085" stroke-width="14" stroke-dasharray="15 4"/><circle cx="85" cy="113" r="8"/><circle cx="154" cy="113" r="8"/>
    <path d="M0 133h240M0 155h240" stroke="#25815a" stroke-width="5"/><path d="M0 155h240" stroke="#25815a" stroke-width="46" stroke-dasharray="4 17"/>`,
};
export const art = id => id === 'orange' ? '<span class="espresso"></span>' :
  `<svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[id]}</svg>`;
