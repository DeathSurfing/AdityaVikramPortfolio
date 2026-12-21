// All drawings share the site's ink, paper and yellow. The tabby is drawn
// around (0, 0) so each scene can position it without duplicating the face.
const paper = 'var(--foreground)';
const ink = 'var(--background)';
const yellow = 'var(--signal)';
const face = 'M-33-8Q-35-22-31-31Q-27-34-14-21Q-4-24 12-21Q24-32 31-31Q34-26 32-9C49 28 4 31-18 25Q-43 20-33-8Z';

function Tabby({ asleep = false }: { asleep?: boolean }) {
  return (
    <g stroke={ink} strokeWidth="3">
      <path d={face} stroke={paper} strokeWidth="7" />
      <path d={face} fill={yellow} />
      <path d="M-27-21l1 7 6-3M27-22l-6 5 6 3" fill={ink} strokeWidth="2" />
      <path d="M-10-20l2 6M0-21l-1 9M10-20l-2 5" strokeWidth="4" />
      {asleep ? (
        <path d="M-20 1q5 6 10 0M10 1q5 6 10 0" />
      ) : (
        <path d="M-15-2v4M14-3v4" strokeWidth="5.5" />
      )}
      <path d="M-12 9C-12 3-4 2 0 5C7 0 14 6 12 11C10 17 2 15 0 13C-5 17-13 15-12 9" fill={paper} stroke="none" />
      <path d="M-7 9q2 5 7 0 4 5 7 0M-2 6h4L0 8Z" strokeWidth="2.4" />
      <path d="M-23 7l-8-1m9 6-7 3M22 6l8-2m-7 7 7 2" strokeWidth="2.5" />
    </g>
  );
}

function Hello() {
  return (
    <>
      <path d="M27 97Q24 64 62 60Q91 59 91 96" fill={yellow} strokeWidth="5" />
      <g className="doodle-paw">
        <path d="M79 86Q97 75 93 58C88 45 105 40 107 52C118 48 124 66 112 72Q108 93 92 99" fill={yellow} strokeWidth="5" />
        <path d="M92 86q10-9 7-19m9-13 1 7m8-3-3 6" stroke={ink} />
        <path d="M102 73q-4-4 2-8t7 5q0 5-9 3" fill={ink} stroke="none" />
      </g>
      <g transform="translate(58 52) rotate(-9)"><Tabby /></g>
      <path d="M13 99q27-3 56-1l43 1" strokeWidth="5" />
      <path d="M30 99q-1-13 12-13t13 13q-1 6-14 6t-11-6" fill={yellow} />
      <path d="M39 97v6m7-6 1 6" stroke={ink} strokeWidth="2.5" />
      <path className="doodle-marks" d="M113 34q13 1 17 14m-10-22q10 2 14 10M10 36l-6-4m8-4-2-7" />
    </>
  );
}

function Sleep() {
  return (
    <>
      <g className="doodle-tail">
        <path d="M37 77C-8 71 21 20 31 49Q33 57 23 56" strokeWidth="13" />
        <path d="M37 77C-8 71 21 20 31 49Q33 57 23 56" stroke={yellow} strokeWidth="7" />
      </g>
      <path d="M25 76Q30 22 76 39Q99 48 98 78Z" fill={yellow} />
      <path d="M49 40l5 9m5-12 5 8" stroke={ink} strokeWidth="4" />
      <path d="M18 78l96-3 13 15-103 4-11-10Z" fill={ink} />
      <path d="M15 84l105-3M29 79l2 4m8-4 2 4m7-4 1 4m8-5 2 4m10-4 1 4m9-4 2 3m9-3 2 3" strokeWidth="2" />
      <g transform="translate(87 58) rotate(7) scale(.79)"><Tabby asleep /></g>
      <path d="M41 75q-4-10 7-11l18 4q8 7-2 12l-17-1q-4 0-6-4Z" fill={yellow} />
      <path d="M61 73v5m-5-5v5" stroke={ink} strokeWidth="2" />
      <path className="doodle-marks doodle-zzz" d="M82 23l8-2-5 8 8-2m8-13 13-4-6 13 14-4" strokeWidth="2.8" />
    </>
  );
}

function Rocket() {
  return (
    <g transform="rotate(32 72 55)">
      <g className="doodle-rocket">
        <path d="M54 64Q34 70 34 92L58 81m33-17q21 6 20 28L87 81" fill={yellow} />
        <path d="M57 81Q34 27 72 2Q107 27 88 81Z" fill={paper} />
        <path d="M55 26Q58 12 72 2Q84 11 90 26Q70 21 55 26" fill={yellow} stroke={ink} strokeWidth="2.6" />
        <circle cx="72" cy="51" r="22" fill={ink} />
        <g transform="translate(72 53) scale(.49) rotate(-18)"><Tabby /></g>
        <path d="M57 80l2 6h27l2-6Z" fill={ink} />
        <path className="doodle-exhaust" d="M63 92l-1 9m10-9-1 20m10-20-1 12" stroke={yellow} strokeWidth="5" />
      </g>
      <path className="doodle-marks" d="M23 55l1-12m94 18-1-15m-5-8 12-8m-5 10 7-1M36 27v14m-7-7h14" />
    </g>
  );
}

function Commute() {
  return (
    <>
      <path className="doodle-marks" d="M36 65l-22 1m15 8-21 1m36-20-15 1" strokeWidth="2.5" />
      <g className="doodle-runner">
        <path d="M76 75Q55 100 43 82L39 88Q55 110 84 85m8-5 22 10 4 9 9-1q2-15-23-23" fill={paper} />
        <path d="M59 78q-2-18 18-32l23 7 9 22q-23 14-50 3Z" fill={paper} />
        <path d="M91 59l-1 17 7-1-3-17M75 62l-12 6" stroke={ink} strokeWidth="2.5" fill={yellow} />
        <path d="M105 62q15 14 21-3" strokeWidth="8" />
        <g transform="translate(82 37) rotate(9) scale(.84)"><Tabby /></g>
        <g className="doodle-bag">
          <path d="M43 72q-6-11 9-11 11-2 12 8" />
          <path d="M34 73l34-6 5 21-36 6Z" fill={ink} />
          <path d="M36 80l34-6m-17 1 1 5" stroke={yellow} />
        </g>
      </g>
      <path d="M88 100l-54 3m67-2 8 1" strokeWidth="2" />
    </>
  );
}

function Letter() {
  return (
    <g transform="rotate(-13 70 55)">
      <path className="doodle-wing-left" d="M36 50Q4 20 12 44l12 12q-24-8-10 5l17 8" fill={paper} />
      <path className="doodle-wing-right" d="M105 49q31-29 24-8l-12 12q23-9 9 6l-18 9" fill={paper} />
      <path d="M32 36Q68 33 108 36l1 48q-39 3-77-1Z" fill={yellow} />
      <path d="M35 39l35 25 35-25M34 81l25-23m47 23L81 58" stroke={ink} />
      <path className="doodle-heart" d="M69 70C38 51 65 42 69 54C74 39 99 52 69 70Z" fill={paper} stroke={ink} />
      <path className="doodle-marks" d="M65 24l-1-12m11 13 6-9M43 94l-19 4m45-4-11 4" />
    </g>
  );
}

function Sprout() {
  return (
    <>
      <g className="doodle-leaves">
        <path d="M69 62Q76 23 99 18M69 55Q62 34 46 32" />
        <path d="M73 42Q63 11 111 10Q117 48 73 42ZM64 47Q24 55 23 22Q62 17 64 47Z" fill={yellow} />
        <path d="M75 40l20-19M62 45 40 31" stroke={ink} />
      </g>
      <path d="M42 65q12 3 56-2l-8 35q-23 3-41-1Z" fill={ink} />
      <path d="M37 56l64-1-1 11-62 2Z" fill={paper} />
      <path d="M57 78v2m24-3v2M64 84q6 7 11-1" stroke={yellow} />
      <path className="doodle-marks" d="M17 60v14m-7-7h14m91-14 3 10m-7-3 12-4" strokeWidth="2.5" />
      <path d="M26 99q32 4 82 0" strokeWidth="2.5" />
    </>
  );
}

const drawings = { hello: Hello, sleep: Sleep, rocket: Rocket, commute: Commute, letter: Letter, sprout: Sprout };
export type Drawing = keyof typeof drawings;

export default function Doodle({ name }: { name: Drawing }) {
  const Drawing = drawings[name];
  return (
    <svg
      className="doodle"
      data-drawing={name}
      viewBox="0 0 140 110"
      width="140"
      height="110"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={paper}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Drawing />
    </svg>
  );
}
