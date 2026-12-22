/** 十二个节日场景的二维主视觉（不使用粒子名字圆环）。 */
export const FESTIVAL_ART = {
  valentine: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g fill="var(--art-a)">
    <path d="M120 198C68 158 34 126 34 88c0-31 21-52 49-52 15 0 29 8 37 22 8-14 22-22 37-22 28 0 49 21 49 52 0 38-34 70-86 110Z"/>
  </g>
  <path d="M120 198C68 158 34 126 34 88c0-31 21-52 49-52 15 0 29 8 37 22 8-14 22-22 37-22 28 0 49 21 49 52 0 38-34 70-86 110Z" fill="none" stroke="var(--art-b)" stroke-width="3" opacity=".55"/>
  <g fill="var(--art-b)" opacity=".95">
    <path d="M60 74c0-17 11-29 26-29 8 0 15 4 19 11 4-7 11-11 19-11 15 0 26 12 26 29 0 20-18 37-45 59-27-22-45-39-45-59Z" transform="translate(-33 8) scale(.48)"/>
    <path d="M60 74c0-17 11-29 26-29 8 0 15 4 19 11 4-7 11-11 19-11 15 0 26 12 26 29 0 20-18 37-45 59-27-22-45-39-45-59Z" transform="translate(153 35) scale(.36)"/>
  </g>
  <g fill="#fff" opacity=".85">
    <path d="M45 38l4 12 12 4-12 4-4 12-4-12-12-4 12-4 4-12Z"/>
    <path d="M196 54l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z"/>
    <path d="M190 200l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z"/>
  </g>
</svg>`,
  qixi: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <path d="M158 46a78 78 0 1 0 0 148 64 64 0 1 1 0-148Z" fill="var(--art-a)"/>
  <g fill="var(--art-b)">
    <path d="M46 48l4 12 12 4-12 4-4 12-4-12-12-4 12-4 4-12Z"/>
    <path d="M196 156l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z"/>
    <circle cx="45" cy="180" r="5"/>
    <circle cx="85" cy="38" r="4"/>
    <circle cx="206" cy="74" r="4"/>
  </g>
  <path d="M18 190Q120 128 222 190" fill="none" stroke="var(--art-c)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 14" opacity=".92"/>
  <g fill="var(--art-c)" opacity=".9">
    <path d="M62 122c10-11 21-11 30 0-9-3-19-3-30 0Z"/>
    <path d="M166 122c-10-11-21-11-30 0 9-3 19-3 30 0Z"/>
  </g>
</svg>`,
  lantern: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g opacity=".22"><circle cx="120" cy="105" r="94" fill="var(--art-a)"/></g>
  <path d="M120 8v30" stroke="var(--art-c)" stroke-width="4"/>
  <rect x="82" y="35" width="76" height="18" rx="6" fill="var(--art-c)"/>
  <ellipse cx="120" cy="108" rx="67" ry="76" fill="var(--art-a)"/>
  <g fill="none" stroke="var(--art-b)" stroke-width="2" opacity=".55">
    <ellipse cx="120" cy="108" rx="46" ry="76"/>
    <ellipse cx="120" cy="108" rx="23" ry="76"/>
    <path d="M53 108h134"/>
  </g>
  <rect x="82" y="167" width="76" height="18" rx="6" fill="var(--art-c)"/>
  <g stroke="var(--art-c)" stroke-width="4" stroke-linecap="round">
    <path d="M108 186v28M120 186v34M132 186v28"/>
  </g>
  <g fill="var(--art-b)" opacity=".85">
    <path d="M34 44l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z"/>
    <path d="M205 70l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Z"/>
  </g>
</svg>`,
  midautumn: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g opacity=".2"><circle cx="146" cy="96" r="96" fill="var(--art-a)"/></g>
  <circle cx="146" cy="96" r="74" fill="var(--art-a)"/>
  <g fill="var(--art-c)" opacity=".25">
    <circle cx="120" cy="66" r="12"/>
    <circle cx="174" cy="114" r="18"/>
    <circle cx="140" cy="130" r="8"/>
    <circle cx="188" cy="64" r="7"/>
  </g>
  <g fill="#fff" opacity=".92">
    <ellipse cx="76" cy="158" rx="38" ry="25" transform="rotate(-10 76 158)"/>
    <circle cx="46" cy="138" r="20"/>
    <ellipse cx="33" cy="104" rx="7" ry="24" transform="rotate(-16 33 104)"/>
    <ellipse cx="49" cy="98" rx="7" ry="24" transform="rotate(8 49 98)"/>
    <circle cx="106" cy="172" r="9"/>
  </g>
  <g fill="var(--art-b)" opacity=".65">
    <path d="M18 188q28-18 52 0 24-16 46 0 22-14 44 0 24-16 50 0v24H18Z"/>
    <path d="M128 26l4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11Z" opacity=".9"/>
  </g>
</svg>`,
  duanwu: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <path d="M120 38 208 186H32Z" fill="var(--art-a)"/>
  <path d="M120 38 208 186H32Z" fill="none" stroke="var(--art-c)" stroke-width="3" opacity=".55"/>
  <g stroke="var(--art-b)" stroke-width="4" stroke-linecap="round" opacity=".7">
    <path d="M75 142 160 86M48 178 191 98"/>
    <path d="M99 57 138 172"/>
  </g>
  <g fill="none" stroke="var(--art-c)" stroke-width="4" stroke-linecap="round" opacity=".85">
    <path d="M120 122 90 186M120 122l35 56M120 122 123 74"/>
  </g>
  <g fill="var(--art-b)" opacity=".65">
    <path d="M0 204q25-16 48 0 24-16 48 0 24-16 48 0 24-16 48 0 24-16 48 0v36H0Z"/>
    <path d="M196 52l4 12 12 4-12 4-4 12-4-12-12-4 12-4 4-12Z"/>
  </g>
</svg>`,
  children: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g stroke="var(--art-c)" stroke-width="3" fill="none" opacity=".7">
    <path d="M76 120q20 54 8 100M120 128q2 50 4 96M166 112q-8 48-2 92"/>
  </g>
  <g>
    <ellipse cx="76" cy="82" rx="42" ry="53" fill="var(--art-a)"/>
    <ellipse cx="120" cy="92" rx="46" ry="58" fill="var(--art-b)"/>
    <ellipse cx="166" cy="78" rx="40" ry="51" fill="var(--art-c)"/>
    <g fill="#fff" opacity=".38">
      <ellipse cx="62" cy="64" rx="8" ry="16" transform="rotate(-25 62 64)"/>
      <ellipse cx="105" cy="70" rx="9" ry="17" transform="rotate(-25 105 70)"/>
      <ellipse cx="152" cy="59" rx="8" ry="15" transform="rotate(-25 152 59)"/>
    </g>
  </g>
  <g fill="var(--art-a)" opacity=".9">
    <path d="M202 56l4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11Z"/>
    <path d="M28 140l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z"/>
    <path d="M206 186l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z"/>
  </g>
</svg>`,
  national: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g opacity=".2"><circle cx="120" cy="120" r="98" fill="var(--art-a)"/></g>
  <path d="M40 76q58-24 120 0 20 8 40 0v102q-60 22-120 0-20-8-40 0Z" fill="var(--art-a)"/>
  <g fill="var(--art-b)">
    <path d="M93 94l6 18 19 1-15 12 5 19-15-11-15 11 5-19-15-12 19-1 6-18Z"/>
    <circle cx="63" cy="102" r="5"/><circle cx="78" cy="120" r="4"/>
    <circle cx="61" cy="137" r="4"/><circle cx="148" cy="108" r="4"/>
    <circle cx="168" cy="132" r="4"/>
  </g>
  <g fill="var(--art-c)" opacity=".78">
    <path d="M178 46l3 10 10 3-10 3-3 10-3-10-10-3 10-3 3-10Z"/>
    <path d="M46 42l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Z"/>
    <path d="M213 162l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Z"/>
  </g>
</svg>`,
  chongyang: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g opacity=".2"><circle cx="120" cy="110" r="96" fill="var(--art-a)"/></g>
  <path d="M12 196 82 108l34 44 38-69 74 113Z" fill="var(--art-c)" opacity=".62"/>
  <path d="M0 202 56 146l34 34 28-26 40 48Z" fill="var(--art-b)" opacity=".75"/>
  <g transform="translate(132 96)">
    <g fill="var(--art-a)">
      <ellipse cx="0" cy="-40" rx="15" ry="35"/>
      <ellipse cx="0" cy="-40" rx="15" ry="35" transform="rotate(45)"/>
      <ellipse cx="0" cy="-40" rx="15" ry="35" transform="rotate(90)"/>
      <ellipse cx="0" cy="-40" rx="15" ry="35" transform="rotate(135)"/>
      <ellipse cx="0" cy="-40" rx="15" ry="35" transform="rotate(180)"/>
      <ellipse cx="0" cy="-40" rx="15" ry="35" transform="rotate(225)"/>
      <ellipse cx="0" cy="-40" rx="15" ry="35" transform="rotate(270)"/>
      <ellipse cx="0" cy="-40" rx="15" ry="35" transform="rotate(315)"/>
    </g>
    <circle cx="0" cy="0" r="18" fill="var(--art-b)"/>
    <circle cx="0" cy="0" r="8" fill="var(--art-c)"/>
  </g>
  <g fill="var(--art-b)" opacity=".8">
    <path d="M48 76l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z"/>
  </g>
</svg>`,
  mothers: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g opacity=".2"><circle cx="120" cy="110" r="94" fill="var(--art-a)"/></g>
  <g stroke="var(--art-c)" stroke-width="5" stroke-linecap="round" fill="none">
    <path d="M120 104v106"/>
    <path d="M120 160q-44-26-62 8 30 17 62-8ZM120 184q40-26 62 2-29 19-62-2Z"/>
  </g>
  <g transform="translate(120 92)">
    <g fill="var(--art-a)">
      <ellipse cx="0" cy="-44" rx="25" ry="54"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(36)"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(72)"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(108)"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(144)"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(180)"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(216)"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(252)"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(288)"/>
      <ellipse cx="0" cy="-44" rx="25" ry="54" transform="rotate(324)"/>
    </g>
    <circle cx="0" cy="0" r="26" fill="var(--art-b)" opacity=".92"/>
    <circle cx="0" cy="0" r="12" fill="#fff6ef" opacity=".85"/>
  </g>
  <g fill="var(--art-b)" opacity=".8">
    <path d="M186 56l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z"/>
    <path d="M46 68l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Z"/>
  </g>
</svg>`,
  fathers: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g opacity=".2"><circle cx="120" cy="112" r="94" fill="var(--art-a)"/></g>
  <path d="M56 66q36 24 64 30 28-6 64-30l22 154H34Z" fill="var(--art-a)" opacity=".16"/>
  <path d="M80 54 120 82 160 54l30 42-30 20v94H80v-94L50 96Z" fill="var(--art-b)" opacity=".9"/>
  <path d="M80 54 120 82 160 54" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>
  <path d="M120 86l22 28-14 98h-16l-14-98Z" fill="var(--art-c)"/>
  <g stroke="#fff" stroke-width="5" opacity=".38">
    <path d="M110 136h20M108 154h24M107 170h26"/>
  </g>
  <g fill="var(--art-c)" opacity=".85">
    <path d="M188 58l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z"/>
    <path d="M44 58l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z"/>
  </g>
</svg>`,
  teachers: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g opacity=".2"><circle cx="120" cy="112" r="94" fill="var(--art-a)"/></g>
  <path d="M28 174q42-30 92-6 50-24 92 6v24H28Z" fill="var(--art-b)" opacity=".65"/>
  <path d="M30 82q42-18 84 8v86q-42-22-84-6Z" fill="var(--art-a)"/>
  <path d="M210 82q-42-18-84 8v86q42-22 84-6Z" fill="var(--art-c)"/>
  <path d="M120 90v86" stroke="#fff" stroke-width="3" opacity=".55"/>
  <g stroke="#fff" stroke-width="3" opacity=".42">
    <path d="M50 108q28-10 50 0M50 126q28-10 50 0M50 144q28-10 50 0"/>
    <path d="M190 108q-28-10-50 0M190 126q-28-10-50 0M190 144q-28-10-50 0"/>
  </g>
  <g>
    <circle cx="176" cy="54" r="27" fill="var(--art-b)"/>
    <path d="M176 28q9-12 18-10-2 12-14 18" fill="var(--art-c)"/>
    <path d="M160 52q16 8 32 0" fill="none" stroke="#fff" stroke-width="3" opacity=".45"/>
  </g>
</svg>`,
  halloween: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <g opacity=".22"><circle cx="140" cy="84" r="88" fill="var(--art-b)"/></g>
  <circle cx="155" cy="78" r="60" fill="var(--art-a)" opacity=".9"/>
  <g fill="var(--art-b)" opacity=".9">
    <path d="M30 62q18-22 34 0-18-10-34 0Z"/>
    <path d="M44 98q12-16 24 0-12-8-24 0Z"/>
    <path d="M196 34q14-17 28 0-14-9-28 0Z"/>
    <path d="M200 104q12-15 24 0-12-8-24 0Z"/>
    <path d="M0 112q12-15 24 0-12-8-24 0Z"/>
  </g>
  <ellipse cx="120" cy="162" rx="74" ry="60" fill="var(--art-c)"/>
  <path d="M120 102q6-30 24-34-4 18-12 28" fill="var(--art-b)"/>
  <g stroke="var(--art-b)" stroke-width="3" opacity=".55" fill="none">
    <path d="M64 158q56-20 112 0M70 180q50-16 100 0"/>
  </g>
  <g fill="#1a1020">
    <path d="M86 146l22 12-20 12Z"/>
    <path d="M154 146l-22 12 20 12Z"/>
    <path d="M92 188q14-16 28 0 14-16 28 0-12 18-28 8-16 10-28-8Z"/>
  </g>
  <g fill="var(--art-c)" opacity=".85">
    <path d="M28 36l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z"/>
    <path d="M212 174l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Z"/>
  </g>
</svg>`,
};
