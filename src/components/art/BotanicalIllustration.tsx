import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export type IllustrationKind =
  | 'garden'
  | 'flower'
  | 'leaf'
  | 'memory'
  | 'pattern'
  | 'focus'
  | 'daily'
  | 'mushroom'
  | 'crystal'
  | 'ladybug'
  | 'bugAlt'
  | 'butterfly'
  | 'acorn'
  | 'bee'
  | 'tulip';

type BotanicalIllustrationProps = {
  kind: IllustrationKind;
  size?: number;
  showBackdrop?: boolean;
};

export default function BotanicalIllustration({ kind, size = 72, showBackdrop = true }: BotanicalIllustrationProps) {
  const backdropColors: Record<IllustrationKind, { fill: string; outline: string }> = {
    garden: { fill: '#B6D3A1', outline: '#527949' },
    flower: { fill: '#F3C64F', outline: '#D99C2B' },
    leaf: { fill: '#78C85D', outline: '#58A94C' },
    memory: { fill: '#79C8B1', outline: '#51A68A' },
    pattern: { fill: '#78C7DD', outline: '#59A8BF' },
    focus: { fill: '#F1B765', outline: '#D58B46' },
    daily: { fill: '#F2AD42', outline: '#D78D32' },
    mushroom: { fill: '#77C452', outline: '#56A743' },
    crystal: { fill: '#A17BE8', outline: '#805BC8' },
    ladybug: { fill: '#F4C65A', outline: '#D7A642' },
    bugAlt: { fill: '#F4C65A', outline: '#D7A642' },
    butterfly: { fill: '#F7B8A9', outline: '#D97769' },
    acorn: { fill: '#D6B07A', outline: '#9E7543' },
    bee: { fill: '#F5D162', outline: '#C9982D' },
    tulip: { fill: '#ECA7BA', outline: '#C96D85' },
  };

  if (kind === 'garden') {
    return (
      <Svg width={size * 1.55} height={size} viewBox="0 0 248 160" accessibilityLabel="Illustrated botanical garden">
        <Defs>
          <LinearGradient id="gardenSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#CFE4E2" />
            <Stop offset="1" stopColor="#F4E8D3" />
          </LinearGradient>
          <LinearGradient id="gardenPath" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#EAD9B8" />
            <Stop offset="1" stopColor="#C9AA7A" />
          </LinearGradient>
        </Defs>
        <Rect x="2" y="2" width="244" height="156" rx="24" fill="url(#gardenSky)" />
        <Circle cx="194" cy="37" r="19" fill="#F6D891" opacity="0.9" />
        <Path d="M2 92 C35 60 68 75 102 92 C137 66 185 69 246 93 L246 158 L2 158Z" fill="#99B18A" />
        <Path d="M2 111 C42 83 87 96 119 111 C162 84 203 95 246 111 L246 158 L2 158Z" fill="#688F6A" />
        <Path d="M7 145 C49 125 78 130 112 158 L9 158Z" fill="#4F795D" />
        <Path d="M241 139 C204 120 178 126 145 158 L243 158Z" fill="#527B5E" />
        <Path d="M94 157 C110 135 118 118 122 101 C131 121 143 139 161 158Z" fill="url(#gardenPath)" />
        <Path d="M103 149 C117 139 132 137 148 145" fill="none" stroke="#F5E8D2" strokeWidth="3" strokeLinecap="round" />
        <Path d="M108 69 L108 106 M139 69 L139 106 M101 78 L146 78" fill="none" stroke="#674F3C" strokeWidth="4" strokeLinecap="round" />
        <Path d="M99 72 L123 53 L148 72Z" fill="#9A6849" />
        <Path d="M104 72 L123 58 L143 72" fill="none" stroke="#E4B978" strokeWidth="2" />
        <Rect x="114" y="85" width="18" height="22" rx="8" fill="#E6D6B3" />
        <Path d="M23 100 C20 79 26 60 37 45 M37 69 C19 62 16 51 18 43 C31 44 40 52 40 64 M31 57 C31 42 40 34 49 32 C53 44 49 55 40 63" fill="#47714F" />
        <Path d="M219 109 C217 87 222 68 232 55 M228 79 C213 74 208 65 209 57 C221 58 230 65 231 76" fill="#456F50" />
        <FlowerCluster x={70} y={128} scale={0.62} />
        <FlowerCluster x={183} y={133} scale={0.72} />
        <FlowerCluster x={45} y={145} scale={0.5} />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel={`${kind} illustration`}>
      {showBackdrop && (
        <Circle
          cx="50"
          cy="50"
          r="48"
          fill={backdropColors[kind].fill}
          stroke={backdropColors[kind].outline}
          strokeWidth="1.5"
        />
      )}
      {kind === 'flower' && <Flower />}
      {kind === 'leaf' && <Leaf />}
      {kind === 'memory' && <MemoryCards />}
      {kind === 'pattern' && <PatternLens />}
      {kind === 'focus' && <FocusLens />}
      {kind === 'daily' && <DailySun />}
      {kind === 'mushroom' && <Mushroom />}
      {kind === 'crystal' && <Crystal />}
      {kind === 'ladybug' && <Ladybug alternate={false} />}
      {kind === 'bugAlt' && <Ladybug alternate />}
      {kind === 'butterfly' && <Butterfly />}
      {kind === 'acorn' && <Acorn />}
      {kind === 'bee' && <Bee />}
      {kind === 'tulip' && <Tulip />}
    </Svg>
  );
}

function FlowerCluster({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <>
      <Path d={`M${x} ${y + 8 * scale} L${x} ${y + 21 * scale}`} stroke="#497553" strokeWidth={2 * scale} />
      <Circle cx={x} cy={y} r={5 * scale} fill="#E99287" />
      <Circle cx={x - 4 * scale} cy={y + 2 * scale} r={3 * scale} fill="#F6C0A3" />
      <Circle cx={x + 4 * scale} cy={y + 2 * scale} r={3 * scale} fill="#F6C0A3" />
      <Circle cx={x} cy={y} r={1.7 * scale} fill="#F3D77F" />
    </>
  );
}

function Flower() {
  return (
    <>
      <Path d="M50 52 C49 64 48 73 47 84" stroke="#4F9A62" strokeWidth="5" strokeLinecap="round" />
      <Path d="M48 70 C35 62 28 68 31 76 C38 78 44 75 48 70Z" fill="#36A852" stroke="#55A95E" strokeWidth="1" />
      <Path d="M48 78 C61 69 68 73 65 81 C59 84 53 82 48 78Z" fill="#54BD5C" stroke="#55A95E" strokeWidth="1" />
      <Ellipse cx="50" cy="31" rx="11" ry="17" fill="#F04E86" stroke="#E64D81" strokeWidth="1" />
      <Ellipse cx="50" cy="57" rx="11" ry="17" fill="#F04E86" stroke="#E64D81" strokeWidth="1" />
      <Ellipse cx="37" cy="44" rx="17" ry="11" fill="#FF78A1" stroke="#E64D81" strokeWidth="1" />
      <Ellipse cx="63" cy="44" rx="17" ry="11" fill="#FF78A1" stroke="#E64D81" strokeWidth="1" />
      <Ellipse cx="50" cy="44" rx="10" ry="9" fill="#FFD43B" stroke="#E6B82E" strokeWidth="1" />
      <Circle cx="47" cy="42" r="2" fill="#B77326" />
      <Circle cx="53" cy="46" r="2" fill="#B77326" />
      <Circle cx="50" cy="39" r="1.5" fill="#FFF4A8" />
    </>
  );
}

function Leaf() {
  return (
    <>
      <Path d="M22 69 C23 34 51 17 78 23 C78 52 57 76 22 69Z" fill="#239447" stroke="#48A85A" strokeWidth="1.5" />
      <Path d="M25 67 C42 56 56 43 72 27" fill="none" stroke="#C9F278" strokeWidth="4" strokeLinecap="round" />
      <Path d="M42 56 L38 39 M54 46 L53 33 M45 54 L62 57 M35 63 L52 67" fill="none" stroke="#9CE45F" strokeWidth="2.5" strokeLinecap="round" />
      <Ellipse cx="38" cy="33" rx="4" ry="8" fill="#A7E96E" transform="rotate(-34 38 33)" />
    </>
  );
}

function MemoryCards() {
  return (
    <>
      <Rect x="20" y="26" width="35" height="48" rx="8" fill="#345B48" transform="rotate(-11 20 26)" />
      <Rect x="46" y="23" width="35" height="48" rx="8" fill="#F2E3C4" transform="rotate(8 46 23)" />
      <Path d="M62 57 C58 50 64 45 69 50 C74 45 80 50 75 57 L69 64Z" fill="#E58F88" />
      <Circle cx="37" cy="51" r="7" fill="#B7D0A5" />
      <Path d="M37 43 L37 59 M29 51 L45 51" stroke="#4E7D55" strokeWidth="2" />
    </>
  );
}

function PatternLens() {
  return (
    <>
      <Circle cx="39" cy="40" r="21" fill="#F4E9D4" stroke="#7E9A84" strokeWidth="5" />
      <Path d="M54 57 L75 78" stroke="#355C49" strokeWidth="9" strokeLinecap="round" />
      <Path d="M31 44 L38 31 L45 44Z" fill="#E8AB88" />
      <Circle cx="42" cy="50" r="5" fill="#7DA4A0" />
      <Path d="M29 52 L35 48 L40 54 L46 49" fill="none" stroke="#547A59" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function FocusLens() {
  return (
    <>
      <Circle cx="43" cy="40" r="24" fill="#F7E7D5" stroke="#7B9B84" strokeWidth="5" />
      <Path d="M60 59 L79 78" stroke="#355C49" strokeWidth="9" strokeLinecap="round" />
      <Ellipse cx="43" cy="42" rx="13" ry="16" fill="#D85D4E" />
      <Circle cx="43" cy="30" r="7" fill="#263D35" />
      <Path d="M43 31 L43 57 M31 39 L55 39 M31 49 L55 49" stroke="#263D35" strokeWidth="2" />
      <Circle cx="37" cy="39" r="2.2" fill="#F8EACB" />
      <Circle cx="49" cy="49" r="2.2" fill="#F8EACB" />
    </>
  );
}

function DailySun() {
  return (
    <>
      <Circle cx="50" cy="50" r="23" fill="#EBAE50" />
      <Circle cx="50" cy="50" r="16" fill="#F6D681" />
      <Path d="M50 15 L50 22 M50 78 L50 85 M15 50 L22 50 M78 50 L85 50 M25 25 L30 30 M70 70 L75 75 M75 25 L70 30 M30 70 L25 75" stroke="#C98937" strokeWidth="5" strokeLinecap="round" />
      <Path d="M42 51 C37 43 46 39 50 45 C55 39 63 44 58 51 C63 58 55 63 50 57 C44 63 37 58 42 51Z" fill="#D98980" />
      <Path d="M36 67 C27 62 28 55 37 56 C40 62 39 65 36 67Z M64 67 C73 62 72 55 63 56 C60 62 61 65 64 67Z" fill="#547D57" />
    </>
  );
}

function Mushroom() {
  return (
    <>
      <Ellipse cx="50" cy="81" rx="29" ry="6" fill="#4C8A3A" />
      <Path d="M42 48 C32 58 34 76 43 79 L58 79 C67 75 68 58 58 48Z" fill="#FFE2A4" stroke="#D69B54" strokeWidth="1.2" />
      <Path d="M18 49 C19 31 32 20 50 20 C68 20 82 32 82 49 C67 56 34 57 18 49Z" fill="#F04432" stroke="#E45C40" strokeWidth="1.3" />
      <Path d="M22 47 C30 52 67 54 78 47" fill="none" stroke="#FF8B50" strokeWidth="2" strokeLinecap="round" />
      <Ellipse cx="39" cy="37" rx="4.5" ry="5" fill="#FFF9E9" />
      <Ellipse cx="58" cy="32" rx="4.5" ry="5" fill="#FFF9E9" />
      <Ellipse cx="68" cy="44" rx="3.5" ry="4" fill="#FFF9E9" />
      <Ellipse cx="30" cy="46" rx="3.5" ry="4" fill="#FFF9E9" />
      <Path d="M48 57 L48 73" fill="none" stroke="#D6AE72" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function Crystal() {
  return (
    <>
      <Path d="M48 15 L68 34 L63 76 L50 86 L36 74 L32 35Z" fill="#7447D8" stroke="#8060C8" strokeWidth="1.2" />
      <Path d="M48 15 L50 86 L36 74 L32 35Z" fill="#B08BFF" />
      <Path d="M48 15 L68 34 L50 43 L32 35Z" fill="#E2D1FF" />
      <Path d="M50 43 L68 34 L63 76 L50 86Z" fill="#5C35B4" />
      <Path d="M47 26 L40 34 L44 61" fill="none" stroke="#FFF7FF" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function Ladybug({ alternate }: { alternate: boolean }) {
  const shell = alternate ? '#62A96E' : '#D85449';
  return (
    <>
      <Ellipse cx="50" cy="57" rx="23" ry="21" fill={shell} />
      <Circle cx="50" cy="35" r="12" fill="#43594A" />
      <Path d="M50 37 L50 76 M29 52 L21 47 M30 64 L21 67 M70 52 L79 47 M70 64 L79 67" stroke="#43594A" strokeWidth="2.4" strokeLinecap="round" />
      <Circle cx="39" cy="51" r="3.2" fill="#F8EAD0" />
      <Circle cx="59" cy="51" r="3.2" fill="#F8EAD0" />
      <Circle cx="40" cy="66" r="3.2" fill="#F8EAD0" />
      <Circle cx="60" cy="66" r="3.2" fill="#F8EAD0" />
      <Path d="M44 27 L39 18 M56 27 L61 18" stroke="#43594A" strokeWidth="2" strokeLinecap="round" />
      <Circle cx="39" cy="18" r="2" fill="#43594A" />
      <Circle cx="61" cy="18" r="2" fill="#43594A" />
    </>
  );
}

function Butterfly() {
  return (
    <>
      <Path d="M48 47 C36 22 15 23 18 43 C20 54 34 57 48 51Z" fill="#F06D83" stroke="#A94461" strokeWidth="2" />
      <Path d="M52 47 C64 22 85 23 82 43 C80 54 66 57 52 51Z" fill="#F06D83" stroke="#A94461" strokeWidth="2" />
      <Path d="M48 51 C34 48 27 60 34 70 C41 77 48 66 50 53Z" fill="#F3A34B" stroke="#B56A35" strokeWidth="2" />
      <Path d="M52 51 C66 48 73 60 66 70 C59 77 52 66 50 53Z" fill="#F3A34B" stroke="#B56A35" strokeWidth="2" />
      <Ellipse cx="50" cy="51" rx="4" ry="16" fill="#493B42" />
      <Path d="M49 37 C43 29 43 25 45 22 M51 37 C57 29 57 25 55 22" fill="none" stroke="#493B42" strokeWidth="2.5" strokeLinecap="round" />
      <Circle cx="30" cy="41" r="3" fill="#FFE9B4" /><Circle cx="70" cy="41" r="3" fill="#FFE9B4" />
    </>
  );
}

function Acorn() {
  return (
    <>
      <Path d="M31 43 C32 35 39 31 50 31 C61 31 68 35 69 43 C76 50 72 70 59 79 C53 83 47 83 41 79 C28 70 24 50 31 43Z" fill="#C88A46" stroke="#80552F" strokeWidth="2" />
      <Path d="M28 42 C29 29 38 23 50 23 C62 23 71 29 72 42 C62 47 38 47 28 42Z" fill="#79502F" stroke="#59391F" strokeWidth="2" />
      <Path d="M50 24 C48 17 52 14 58 14" fill="none" stroke="#59391F" strokeWidth="4" strokeLinecap="round" />
      <Path d="M36 42 L39 34 M45 43 L47 32 M55 43 L57 32 M64 42 L67 35" stroke="#A77542" strokeWidth="2" strokeLinecap="round" />
      <Path d="M42 55 C39 63 43 70 48 73" fill="none" stroke="#E2B16F" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Bee() {
  return (
    <>
      <Ellipse cx="40" cy="37" rx="11" ry="8" fill="#DDF5F1" stroke="#679C91" strokeWidth="2" transform="rotate(-25 40 37)" />
      <Ellipse cx="61" cy="37" rx="11" ry="8" fill="#DDF5F1" stroke="#679C91" strokeWidth="2" transform="rotate(25 61 37)" />
      <Ellipse cx="50" cy="54" rx="20" ry="15" fill="#F5C638" stroke="#80552F" strokeWidth="2" />
      <Path d="M43 41 C38 48 38 61 43 67 M55 40 C60 48 61 60 56 68" fill="none" stroke="#493B2E" strokeWidth="5" />
      <Circle cx="50" cy="33" r="10" fill="#493B2E" />
      <Circle cx="47" cy="32" r="1.8" fill="#FFF4D6" /><Circle cx="53" cy="32" r="1.8" fill="#FFF4D6" />
      <Path d="M47 24 L43 19 M53 24 L57 19 M50 69 L50 76" stroke="#493B2E" strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}

function Tulip() {
  return (
    <>
      <Path d="M50 47 L50 84" stroke="#33874C" strokeWidth="6" strokeLinecap="round" />
      <Path d="M49 73 C31 57 22 68 31 78 C37 83 44 79 49 73Z" fill="#278747" stroke="#1E6E3A" strokeWidth="2" />
      <Path d="M51 78 C65 62 77 68 69 79 C64 84 57 82 51 78Z" fill="#48A84F" stroke="#287B3D" strokeWidth="2" />
      <Path d="M31 47 C29 34 36 24 44 20 C45 30 48 33 50 34 C53 30 56 25 57 20 C66 25 72 36 69 47 C63 54 56 53 50 47 C44 54 36 54 31 47Z" fill="#E95B79" stroke="#A9435D" strokeWidth="2" strokeLinejoin="round" />
      <Path d="M50 34 L50 47 M39 31 C38 39 42 45 47 48 M61 31 C62 39 58 45 53 48" fill="none" stroke="#F58CA0" strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}
