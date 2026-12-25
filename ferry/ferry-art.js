// Ferry's drawings. Plain SVG strings, so the big boat, the menu boat and the tiny one share every plank.
// The boat's origin is the middle of the waterline. FERRY_ART.boat is the whole thing in one piece.
const FERRY_ART = (() => {
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const defs = `<defs><linearGradient id="fHull" x2="0" y2="1"><stop stop-color="#FFA67E"/><stop offset=".45" stop-color="#F07A4C"/><stop offset="1" stop-color="#B4431F"/></linearGradient>
    <linearGradient id="fWood"><stop stop-color="#D9A06B"/><stop offset=".45" stop-color="#A9683C"/><stop offset="1" stop-color="#6E3D22"/></linearGradient>
    <linearGradient id="fSail" x2="1" y2="1"><stop stop-color="#FFFDF8"/><stop offset=".55" stop-color="#F6EEDF"/><stop offset="1" stop-color="#DCCBB0"/></linearGradient>
    <clipPath id="fHullCut"><path d="M-64-22Q0-9 67-31Q62 4 40 17H-38Q-58 9-64-22Z"/></clipPath></defs>`;

  // Everything behind the sail: mast, two spars, the stays, a lantern on the stern.
  const mast = `<g fill="none" stroke="#C9B48F" stroke-width=".9" stroke-linecap="round"><path d="M1-113 68-34M-1-113-64-25M0-98-31-16M0-98 31-19"/><path d="M-7-80H7M-11-70H11M-14-60H15M-18-49H18M-22-38H22" stroke="#9A835F" stroke-width=".7"/></g>
    <path d="M-2.6-18-1.8-114H1.8L2.6-18Z" fill="url(#fWood)"/><path d="M-2.2-104h4.4M-2.3-92h4.6M-2.5-31h5" stroke="#4E2B18" stroke-width="1.6"/><circle cy="-116" r="2.6" fill="#E9C46F"/><circle cx="-.8" cy="-116.8" r=".8" fill="#FFF3CF"/>
    <g stroke-linecap="round"><path d="M-51-101 51-103M-50-33 50-34" stroke="#6E3D22" stroke-width="4"/><path d="M-50-101.8 50-103.8M-49-33.8 49-34.8" stroke="#D09661" stroke-width="1.5"/></g>
    <path d="M-59-20V-52q0-4 5-4" fill="none" stroke="#6E3D22" stroke-width="2.2" stroke-linecap="round"/><path d="M-54-56v3" stroke="#C9B48F"/><path d="M-57.5-53h7l1.2 3h-9.4zM-58-39.5h8v2.4h-8z" fill="#8F6A2D"/><path d="M-57.6-50h7.2v10.5h-7.2z" fill="#FFE2A0"/><path d="M-54-48.5q2.6 3.5 0 7q-2.6-3.5 0-7z" fill="#F08B3C"/><path d="M-57.6-50v10.5M-54-50v2M-50.4-50v10.5" stroke="#8F6A2D" stroke-width=".9"/>`;

  // The sail is an envelope, sewn by hand. Its origin is its own center.
  const sail = `<path d="M-46-31Q0-35 46-32Q49-1 45 30Q0 25-45 31Q-49 0-46-31Z" fill="url(#fSail)"/>
    <path d="M-45 30-9 3M45 29 9 2" stroke="#CDBB9E" stroke-width="1.1"/><path d="M-45 30.5-8 4Q0 9 8 3L45 29.5Q0 24.5-45 30.5Z" fill="#E9DDC8" opacity=".7"/>
    <path d="M-45-30.5Q0-34.5 45-31.5L5 5Q0 9-5 5Z" fill="#D3C1A3"/><path d="M-45-31Q0-35 45-32L5 2.5Q0 6.5-5 2.5Z" fill="#FCF7EC"/><path d="M-41-29.5-4.5 .5Q0 3.5 4.5 .5L41-30" fill="none" stroke="#B9A17C" stroke-width=".8" stroke-dasharray="2.4 1.8"/>
    <path d="M-43-27Q-45.5 0-42.5 27M43-28Q45.5 0 42 26" fill="none" stroke="#B9A17C" stroke-width=".7" stroke-dasharray="2.4 1.8"/>
    <g fill="none" stroke="#8E6B42">${many(9, i => `<path d="M${-40 + i * 10}-36.5v6M${-40 + i * 10} 26v7"/>`)}</g>
    <path d="M-37 11l11-2 2 10-11 2z" fill="#BFD9D6" stroke="#5E827F" stroke-dasharray="1.6 1.5"/><path d="M-33 13.5l6 4M-28.5 11.5l1.5 7" stroke="#93B6B2" stroke-width=".7"/>
    ${many(5, i => `<path d="M${14 + i * 6.5} ${12 - i * .3}q1.5 3 .3 6" fill="none" stroke="#A48A62" stroke-width=".9"/>`)}
    <path d="M0-5.5c2.2-1.2 3.5.2 5 .3s2.3 1.7 2.7 3.2c.4 1.7 1.5 2.8.7 4.4-.7 1.5-.8 3-2.4 3.8-1.7.8-2.5 2.2-4.3 2.1-1.7-.1-3.2.6-4.6-.6-1.4-1.2-3-1.5-3.5-3.3-.4-1.7-1.3-3-.5-4.6.7-1.5.7-3.2 2.5-3.7 1.7-.5 2.8-1 4.4-1.6z" fill="#D9552D"/><path d="M-4.5-2.5Q-2-5 2-4" fill="none" stroke="#FFB79A" stroke-width="1.1" stroke-linecap="round"/><path d="M0-2.5v7M-2.2-.6h4.4M-3.6 2q.6 3 3.6 3.2Q3 5 3.6 2" fill="none" stroke="#7E2A12" stroke-width="1.1" stroke-linecap="round"/><circle cy="-3" r="1.1" fill="none" stroke="#7E2A12" stroke-width=".9"/>`;

  // What rides along: a mail sack and a crate, both half hidden by the rail.
  const cargo = `<path d="M-46-14q-5-15 3-20l-3-5 6 2 4-3 1 6q9 6 6 21z" fill="#B79B6C"/><path d="M-43-34l8 .5" stroke="#6B5430" stroke-width="1.5"/><path d="M-43-30q-3 6-2 13M-35-31q4 6 3 13" fill="none" stroke="#8F7549" stroke-width=".9"/><path d="M27-14v-21h20v21z" fill="#A9683C"/><path d="M27-35h20M27-29.5h20M27-24h20" stroke="#6E3D22"/><path d="M28.5-34v20M45.5-34v20M28-35l18 17" stroke="#D09661" stroke-width="1.7"/>`;

  // The hull: five strakes with a rivet every few inches, a rail wrapped in rope, a rudder and the paint line.
  const run = (k, lift = 0) => `M-68 ${(-21 + k * 7.6 + lift).toFixed(1)}Q0 ${(-8 + k * 6.1 + lift).toFixed(1)} 70 ${(-30 + k * 9.2 + lift).toFixed(1)}`;
  const hull = `<path d="M-65-23l-7 4 3 28 9 7z" fill="#7A4426"/><path d="M-70-14l8-1M-69-4l8-1" stroke="#E9C46F" stroke-width="1.7"/><path d="M-68-22Q-60-29-48-30" fill="none" stroke="#D09661" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-64-22Q0-9 67-31Q62 4 40 17H-38Q-58 9-64-22Z" fill="url(#fHull)"/><g clip-path="url(#fHullCut)">
    <path d="M-70 8Q0 13 60 3V20H-70Z" fill="#5E2018"/><path d="M-70 7.5Q0 12.5 62 2.5" fill="none" stroke="#FBF3E4" stroke-width="1.6"/>
    <g fill="none">${many(4, i => `<path d="${run(i + 1)}" stroke="#96381A"/><path d="${run(i + 1, 1.2)}" stroke="#FFC4A4" stroke-width=".7" opacity=".65"/><path d="${run(i + 1, -1.7)}" stroke="#8A3216" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="0 7.3"/>`)}
    <path d="M-30-12v6.5M12-12.5v6M42-18v7M-4-5v6M30-6.5v6M-46-4.5v6" stroke="#96381A" stroke-width=".9"/><path d="M-20-8.5q12 1.5 22 0M34-12q8-1.5 14-4M-2 1.5q10 1 18-.5" stroke="#C4552E" stroke-width=".7"/>
    <path d="M-64-17Q0-4 67-26" stroke="#7E2A12" stroke-width="4" opacity=".4"/></g>
    <g fill="#CFC7B0"><circle cx="-24" cy="13" r="1.1"/><circle cx="-21" cy="15" r=".9"/><circle cx="6" cy="14" r="1.2"/><circle cx="9" cy="15.5" r=".8"/><circle cx="33" cy="12" r="1"/></g></g>
    <path d="M62-35q6-4 9 0Q68 2 43 18l-5-1Q60 2 62-35z" fill="#7A4426"/><path d="M64.5-34Q62 1 41 17" fill="none" stroke="#C98B58" stroke-width="1.2"/><circle cx="66.5" cy="-31" r="1.5" fill="none" stroke="#E9C46F" stroke-width="1.1"/>
    <path d="M-65-22.5Q0-9.5 65-31" fill="none" stroke="#8E6B42" stroke-width="5.4" stroke-linecap="round"/><path d="M-65-23Q0-10 65-31.5" fill="none" stroke="#F4E4C8" stroke-width="3.8" stroke-linecap="round"/><path d="M-65-23Q0-10 65-31.5" fill="none" stroke="#C2A272" stroke-width="3.4" stroke-dasharray=".9 2.3"/>
    <path d="M45-24v6" stroke="#EBDDB5" stroke-width="1.1"/><rect x="42" y="-19" width="6" height="14" rx="3" fill="#2F6F7C"/><path d="M42-14.5h6M42-9.5h6" stroke="#9FD3DA"/>
    <circle cx="13" cy="-3" r="7.5" fill="none" stroke="#FBF3E4" stroke-width="4.4"/><circle cx="13" cy="-3" r="7.5" fill="none" stroke="#2F6F7C" stroke-width="4.4" stroke-dasharray="4.3 7.480"/><circle cx="13" cy="-3" r="9.9" fill="none" stroke="#C2A272" stroke-width=".8"/><path d="M9-17q4 3 8-1" fill="none" stroke="#EBDDB5" stroke-width="1.1"/>`;
  const pennant = '<path d="M1.5-114q9-4 15 0t13-1l-7 4 6 4q-7 2-13-1t-14 2z" fill="#2F9FB0"/><path d="M2-111q8-3 14 0t9-1" fill="none" stroke="#BDEBF0" stroke-width=".8"/>';
  const boat = `${defs}${mast}${pennant}<g transform="translate(0 -67)">${sail}</g>${cargo}${hull}<text x="-32" y="0" text-anchor="middle" transform="rotate(3 -32 0)" font-family="Redaction,Georgia,serif" font-size="9.5" fill="#FFF3DF">Ferry</text>`;

  // A channel buoy with a bell in it, and a gull who thinks it is a chair.
  const buoy = `<path d="M-15 2-7-30H7L15 2z" fill="none" stroke="#C94F35" stroke-width="2.4"/><path d="M-12-9H12M-9-20H9M-14 0 9-20M14 0-9-20" stroke="#8E3222" stroke-width="1.2"/><path d="M-4-24q0-6 4-6t4 6l2 3h-12z" fill="#E9C46F"/><circle cy="-19.5" r="1.5" fill="#7F5D1F"/><path d="M-8-33H8v4H-8z" fill="#A53A26"/><path d="M-3.5-41h7v8h-7z" fill="#FFE2A0"/><path d="M-4.5-43h9v2.2h-9z" fill="#8E3222"/><path d="M-20 1Q0-4 20 1l-4 11h-32z" fill="#C94F35"/><path d="M-19.5 3Q0-2 19.5 3l-1 3Q0 1-18.5 6z" fill="#F4E4C8"/><path d="M-20 1Q0-4 20 1" fill="none" stroke="#F08B6C"/>
    <g transform="translate(1 -43)"><path d="M-9-3q3-7 9-6 3-4 6-2l3 1.4-3 1q1 6-6 7.6z" fill="#F3EFE8"/><path d="M-10-3q5-4 10-1-3 3.5-8 3z" fill="#93A3AD"/><path d="M8.5-9.8l4 .6-3.7 1.2z" fill="#F0A23C"/><circle cx="6" cy="-9.3" r=".8" fill="#1a2430"/><path d="M-1-.5v2.5M2-.8V2" stroke="#F0A23C"/></g>`;

  // The far shore, once by night and once by morning. x runs 0 to 420, the ground is y 0.
  const shore = n => {
    const a = n ? ['#0D2038', '#122A46', '#1A3654', '#FFD98A', '#24445F', '#0A1A2E'] : ['#6F6078', '#8B6B7B', '#A87C7F', '#FFE9BE', '#7A5563', '#59506A'];
    const pine = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-13l3.5 6H2l3 7H-5l3-7h-1.5z" fill="${a[5]}"/>`;
    const home = (x, y, w, h, c) => `<path d="M${x} ${y}v-${h}h${w}v${h}z" fill="${c}"/><path d="M${x - 1.5} ${y - h}L${x + w / 2} ${y - h - w * .55} ${x + w + 1.5} ${y - h}z" fill="${a[5]}"/><path d="M${x + w * .2} ${y - h * .7}h2v2.5h-2zM${x + w * .6} ${y - h * .7}h2v2.5h-2z" fill="${a[3]}"/>`;
    return `<path d="M0 2V-13Q30-25 62-20T130-21Q176-27 214-15T300-11Q360-13 420 2z" fill="${a[0]}"/><path d="M0 2V-6Q44-15 88-10T190-10Q250-13 300-5T420 2z" fill="${a[1]}"/>${pine(18, -8, 1)}${pine(27, -9, .8)}${pine(36, -9, 1.1)}${pine(205, -9, 1)}${pine(214, -9, .7)}${pine(290, -5, .8)}
    ${home(58, -8, 10, 7, a[2])}${home(73, -8, 8, 9, a[4])}${home(86, -7, 11, 6, a[2])}${home(112, -7, 9, 8, a[4])}<path d="M136-7v-13h5v13zM134.5-20h8l-4-7z" fill="${a[4]}"/><path d="M138.5-27v-4M136.8-29.5h3.4" stroke="${a[4]}"/>${home(150, -7, 10, 6, a[2])}${home(172, -7, 8, 7, a[4])}
    <path d="M226 1V-4h86v2h-86M236-4v6M252-4v6M268-4v6M284-4v6M300-4v6" fill="none" stroke="${a[5]}" stroke-width="1.7"/><path d="M308-4v-9" stroke="${a[5]}" stroke-width="1.2"/><circle cx="308" cy="-14" r="1.4" fill="${a[3]}"/><path d="M262-3v-13M262-15l7 9h-7zM256-2h15l-3 3h-9z" stroke="${a[5]}" stroke-width=".8" fill="${a[2]}"/>`;
  };

  // The lighthouse: striped, with a gallery rail, a keeper's cottage and a fence that has given up.
  const light = n => {
    const [w, r, d, g, rock] = n ? ['#8FA2B5', '#7D3B47', '#4C6078', '#FFE2A0', '#0E2138'] : ['#FFF1E2', '#D9573A', '#C99A86', '#FFF7E0', '#59506A'];
    return `<path d="M-46 4Q-40-6-24-8T8-10Q28-10 40-3L50 4z" fill="${rock}"/><path d="M-30-2l8-4 9 3M14-5l9 1 7 4" fill="none" stroke="${d}" stroke-width=".8" opacity=".6"/><path d="M-9-9-6-58H6L9-9z" fill="${w}"/><path d="M-8.3-20-7.5-32H7.5L8.3-20zM-6.8-43-6.2-54H6.2L6.8-43z" fill="${r}"/><path d="M2-58H6L9-9H3z" fill="#0b1430" opacity=".28"/><path d="M-1.5-17q1.5-2.5 3 0v8h-3zM-1.2-38h2.4v3.6h-2.4z" fill="#16243A"/><path d="M-10-58h20v2h-20z" fill="${d}"/><path d="M-9.5-62h19M-9-62v4M-6-62v4M6-62v4M9-62v4" stroke="${d}" stroke-width=".8"/><path d="M-4.5-69h9v11h-9z" fill="${g}"/><path d="M-1.5-69v11M1.5-69v11" stroke="${d}" stroke-width=".7"/><path d="M-6-69Q0-78 6-69z" fill="${r}"/><path d="M0-74v-5" stroke="${d}"/>
    <path d="M-32-7v-8h16v8z" fill="${w}"/><path d="M-34-15l5-6h10l5 6z" fill="${r}"/><path d="M-29-13h3v3h-3zM-22-13h3v3h-3z" fill="${g}"/><path d="M-19-21v-4h2.5v5" fill="${d}"/><path d="M18-8v-7M24-8v-6M30-6v-6M16-13l16 2" stroke="${d}" stroke-width=".8"/>`;
  };

  // Postage. Every sender buys their own stamps.
  const PICS = {
    glasses: '<path d="M8 10l5 1-1 8-4 1zM20 10l-5 1 1 8 4 1z" fill="#FFE2A0"/><path d="M8 10l5 1M20 10l-5 1M9 23h4M15 23h4M10.5 20v3M17.5 20v3M14 5v2.5M10.5 6l1 2M17.5 6l-1 2" stroke="#fff" fill="none"/>',
    book: '<path d="M14 12Q10 9 6 11v11q4-2 8 1 4-3 8-1V11q-4-2-8 1z" fill="#F6EEDF"/><path d="M14 12v11M8 14l4 .8M8 17l4 .8M16 14.8l4-.8M16 17.8l4-.8" stroke="#6b5a8c" stroke-width=".8"/><path d="M18 10v5l1.2-1 1.2 1v-5z" fill="#F0805C"/>',
    tag: '<path d="M7 9l8-2 7 8-7 9-8-9z" fill="#FFF1D8"/><circle cx="10" cy="10.7" r="1.3" fill="#D9822B"/><path d="M11.5 19l5.5-6" stroke="#B4521C" stroke-width="1.4"/><circle cx="12.3" cy="14.3" r="1.3" fill="none" stroke="#B4521C"/><circle cx="16.7" cy="18" r="1.3" fill="none" stroke="#B4521C"/>',
    fishy: '<path d="M7 17q6-7 12-1l4-4v9l-4-3q-6 6-12-1z" fill="#FFD9C9"/><path d="M8.5 13.5h6.5" stroke="#2b1418" stroke-width="1.5"/><path d="M9.5 8.5h4.5v4.5H9.5z" fill="#2b1418"/><circle cx="10.5" cy="16.5" r=".9" fill="#2b1418"/><path d="M14.5 15.5q1.3 2 0 4" stroke="#C23B3B" fill="none" stroke-width=".8"/>',
    soup: '<path d="M7 16h14q0 7-7 7t-7-7z" fill="#FBF3E4"/><path d="M6.5 16h15" stroke="#F0A23C" stroke-width="1.6"/><path d="M10.5 13q-1.5-2 0-4t0-3M14 13q-1.5-2 0-4t0-3M17.5 13q-1.5-2 0-4t0-3" stroke="#fff" stroke-width=".9" fill="none"/><path d="M12 19.5q1-1.5 2 0 1-1.5 2 0-.5 1.7-2 2.3-1.5-.6-2-2.3z" fill="#D9573A"/>',
    bridge: '<path d="M5 19h18M8 23V9M20 23V9" stroke="#fff" stroke-width="1.4"/><path d="M5 14Q8 10 8 9q6 14 12 0 0 1 3 5M11 14v5M14 16v3M17 14v5" stroke="#FFE2C9" stroke-width=".8" fill="none"/><path d="M5 25q2-1.5 4 0t4 0 4 0 6 0" stroke="#fff" stroke-width=".9" fill="none"/>',
    pencil: '<path d="M8 22l1-4 9-10 3 3-9 10z" fill="#E45B4B"/><path d="M8 22l1-4 3 3z" fill="#FFE9CF"/><path d="M8 22l.4-1.5 1.1 1z" fill="#222"/><path d="M16.5 9.7l3 3M12 24q4-2 9 0" stroke="#fff" fill="none"/>',
    mic: '<rect x="11" y="6.5" width="6" height="10" rx="3" fill="#F6EEDF"/><path d="M11 10h6M11 12.5h6M12.7 7v9M15.3 7v9" stroke="#3a7d88" stroke-width=".6"/><path d="M8.5 13q0 6.5 5.5 6.5t5.5-6.5M14 19.5V24M10 24.5h8" stroke="#fff" fill="none" stroke-width="1.3"/>',
    bread: '<path d="M6 14q-1-5 4-5h8q5 0 4 5-1 1-1.5 1V22h-13v-7q-.5 0-1.5-1z" fill="#F3C98B"/><path d="M10 10.5q1.5 1.5 0 3.5M14 10.5q1.5 1.5 0 3.5M18 10.5q1.5 1.5 0 3.5" stroke="#A9683C" stroke-width="1.1" fill="none"/><path d="M12 7V5.5M16 7V5" stroke="#fff"/>',
    truck: '<path d="M5 11h10v9H5z" fill="#F6EEDF"/><path d="M15 14h4l3 3v3h-7z" fill="#FFB08A"/><path d="M17 15h1.6l1.7 1.8H17z" fill="#33486b"/><circle cx="9" cy="21" r="2" fill="#2b2340"/><circle cx="18.5" cy="21" r="2" fill="#2b2340"/><path d="M7 14h6M7 16.5h4" stroke="#8b78b8" stroke-width=".9"/>',
    paw: '<g fill="#fff"><path d="M14 15q4 1 4.5 5 0 3-2.5 2.5-2-.6-4 0-2.5.5-2.5-2.5.5-4 4.5-5z"/><ellipse cx="8.8" cy="14" rx="1.5" ry="2.2"/><ellipse cx="12" cy="10.8" rx="1.5" ry="2.3"/><ellipse cx="16" cy="10.8" rx="1.5" ry="2.3"/><ellipse cx="19.2" cy="14" rx="1.5" ry="2.2"/></g>'
  };
  const stamp = (pic, c) => `<svg class="stamp" viewBox="0 0 28 32" aria-hidden="true"><path d="M2 2h24v28H2z" fill="#fff"/><path d="M2 2h24v28H2z" fill="none" stroke="var(--under,#FBF8F2)" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="0 3.060"/><path d="M4.5 4.5h19v23h-19z" fill="${c}"/><path d="M4.5 27.5v-5l19-14v19z" fill="#0002"/>${PICS[pic]}</svg>`;
  const mark = '<svg class="mark" viewBox="0 0 62 26" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="13" cy="13" r="11"/><circle cx="13" cy="13" r="7.5" stroke-width=".7"/><path d="M8 13h10M10 10.5h6M10 15.5h6" stroke-width="1.1"/><path d="M26 6q5-3 9 0t9 0 9 0 8 0M26 11q5-3 9 0t9 0 9 0 8 0M26 16q5-3 9 0t9 0 9 0 8 0M26 21q5-3 9 0t9 0 9 0 8 0"/></g></svg>';
  return { defs, mast, sail, cargo, hull, boat, pennant, buoy, shore, light, stamp, mark };
})();
