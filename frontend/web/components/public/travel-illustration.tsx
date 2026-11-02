import { cn } from "@/lib/utils";

export type TravelIllustrationVariant =
  | "solo"
  | "couple"
  | "family"
  | "friends"
  | "budget-low"
  | "budget-medium"
  | "budget-high"
  | "budget-premium"
  | "empty-wishlist"
  | "empty-compare"
  | "empty-recommendations";

type TravelIllustrationProps = {
  variant: TravelIllustrationVariant;
  className?: string;
};

export function TravelIllustration({
  variant,
  className,
}: TravelIllustrationProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/70 bg-white/65 p-3 shadow-sm",
        className
      )}
      aria-hidden="true"
    >
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-cyan-300/40 blur-2xl" />
      <div className="absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-amber-300/50 blur-2xl" />

      <svg
        viewBox="0 0 180 120"
        role="img"
        className="relative h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="18" y="80" width="144" height="12" rx="6" fill="#371847" opacity="0.08" />

        {variant === "solo" && <SoloIllustration />}
        {variant === "couple" && <CoupleIllustration />}
        {variant === "family" && <FamilyIllustration />}
        {variant === "friends" && <FriendsIllustration />}

        {variant === "budget-low" && <BudgetLowIllustration />}
        {variant === "budget-medium" && <BudgetMediumIllustration />}
        {variant === "budget-high" && <BudgetHighIllustration />}
        {variant === "budget-premium" && <BudgetPremiumIllustration />}

        {variant === "empty-wishlist" && <EmptyWishlistIllustration />}
        {variant === "empty-compare" && <EmptyCompareIllustration />}
        {variant === "empty-recommendations" && <EmptyRecommendationsIllustration />}
      </svg>
    </div>
  );
}

function Sun() {
  return (
    <>
      <circle cx="145" cy="24" r="13" fill="#FFB76B" />
      <circle cx="145" cy="24" r="20" stroke="#FFB76B" strokeOpacity="0.35" strokeWidth="4" />
    </>
  );
}

function GroundPath() {
  return (
    <path
      d="M28 82C47 70 62 70 82 80C102 90 121 89 150 75"
      stroke="#371847"
      strokeOpacity="0.18"
      strokeWidth="4"
      strokeLinecap="round"
    />
  );
}

function Backpack({ x = 70, y = 44 }: { x?: number; y?: number }) {
  return (
    <>
      <rect x={x} y={y} width="30" height="38" rx="10" fill="#371847" />
      <path
        d={`M${x + 7} ${y + 9}H${x + 23}`}
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d={`M${x + 8} ${y + 23}H${x + 22}`}
        stroke="#7843CF"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d={`M${x} ${y + 18}C${x - 8} ${y + 20} ${x - 8} ${y + 34} ${x} ${y + 36}`}
        stroke="#371847"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d={`M${x + 30} ${y + 18}C${x + 38} ${y + 20} ${x + 38} ${y + 34} ${x + 30} ${y + 36}`}
        stroke="#371847"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  );
}

function Person({
  x,
  y,
  color = "#371847",
}: {
  x: number;
  y: number;
  color?: string;
}) {
  return (
    <>
      <circle cx={x} cy={y} r="8" fill={color} />
      <rect x={x - 9} y={y + 10} width="18" height="28" rx="9" fill={color} />
    </>
  );
}

function Suitcase({
  x,
  y,
  color = "#371847",
}: {
  x: number;
  y: number;
  color?: string;
}) {
  return (
    <>
      <path
        d={`M${x + 13} ${y - 3}V${y - 8}C${x + 13} ${y - 12} ${x + 17} ${y - 15} ${x + 22} ${y - 15}H${x + 30}C${x + 35} ${y - 15} ${x + 39} ${y - 12} ${x + 39} ${y - 8}V${y - 3}`}
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x={x} y={y} width="52" height="42" rx="12" fill={color} />
      <path
        d={`M${x + 15} ${y + 10}V${y + 30}M${x + 37} ${y + 10}V${y + 30}`}
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  );
}

function CoinStack({ x, y }: { x: number; y: number }) {
  return (
    <>
      <ellipse cx={x + 24} cy={y + 10} rx="24" ry="9" fill="#FFB76B" />
      <rect x={x} y={y + 10} width="48" height="26" fill="#FFB76B" />
      <ellipse cx={x + 24} cy={y + 36} rx="24" ry="9" fill="#D98940" />
      <path
        d={`M${x} ${y + 18}C${x + 12} ${y + 28} ${x + 36} ${y + 28} ${x + 48} ${y + 18}`}
        stroke="#371847"
        strokeOpacity="0.2"
        strokeWidth="3"
      />
    </>
  );
}

function SoloIllustration() {
  return (
    <>
      <Sun />
      <GroundPath />
      <path d="M45 75C54 53 68 36 91 27" stroke="#371847" strokeWidth="5" strokeLinecap="round" />
      <circle cx="93" cy="25" r="7" fill="#371847" />
      <Backpack x={77} y={42} />
      <path d="M103 48L123 39" stroke="#371847" strokeWidth="5" strokeLinecap="round" />
      <path d="M88 82L78 99M99 82L113 98" stroke="#371847" strokeWidth="5" strokeLinecap="round" />
      <circle cx="45" cy="35" r="8" fill="#7843CF" />
      <path d="M38 48H58" stroke="#7843CF" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function CoupleIllustration() {
  return (
    <>
      <Sun />
      <GroundPath />
      <Person x={74} y={38} />
      <Person x={105} y={38} color="#7843CF" />
      <path d="M83 70C91 80 101 80 110 70" stroke="#371847" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M90 28C90 19 102 18 102 28C102 36 90 42 90 42C90 42 78 36 78 28C78 18 90 19 90 28Z"
        fill="#F06E69"
      />
      <circle cx="41" cy="56" r="12" fill="#FFB76B" opacity="0.85" />
      <circle cx="139" cy="65" r="10" fill="#7843CF" opacity="0.75" />
    </>
  );
}

function FamilyIllustration() {
  return (
    <>
      <Sun />
      <GroundPath />
      <Person x={65} y={36} />
      <Person x={108} y={36} color="#7843CF" />
      <circle cx="87" cy="51" r="7" fill="#FFB76B" />
      <rect x="80" y="60" width="14" height="22" rx="7" fill="#FFB76B" />
      <path d="M55 82H122" stroke="#371847" strokeWidth="5" strokeLinecap="round" />
      <path d="M48 67L88 35L129 67" stroke="#371847" strokeWidth="5" strokeLinecap="round" />
      <path d="M59 67V92H118V67" fill="#E6DBF6" />
      <path d="M59 67V92H118V67" stroke="#371847" strokeOpacity="0.55" strokeWidth="4" />
    </>
  );
}

function FriendsIllustration() {
  return (
    <>
      <Sun />
      <GroundPath />
      <Person x={58} y={42} color="#371847" />
      <Person x={88} y={34} color="#7843CF" />
      <Person x={119} y={42} color="#7843CF" />
      <path d="M67 70L80 64M98 64L111 70" stroke="#371847" strokeWidth="4" strokeLinecap="round" />
      <circle cx="49" cy="25" r="7" fill="#FFB76B" />
      <circle cx="128" cy="23" r="6" fill="#F06E69" />
      <path d="M35 58C44 52 51 51 60 56" stroke="#FFB76B" strokeWidth="5" strokeLinecap="round" />
      <path d="M122 56C132 50 140 51 148 58" stroke="#7843CF" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function BudgetLowIllustration() {
  return (
    <>
      <Sun />
      <CoinStack x={34} y={54} />
      <Backpack x={92} y={43} />
      <path d="M34 42H61M40 32H52" stroke="#371847" strokeWidth="5" strokeLinecap="round" />
      <path d="M121 86C132 75 142 74 152 84" stroke="#7843CF" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function BudgetMediumIllustration() {
  return (
    <>
      <Sun />
      <Suitcase x={64} y={45} color="#371847" />
      <CoinStack x={32} y={61} />
      <path d="M122 51H148C153 51 156 55 156 60V78C156 83 153 87 148 87H122C117 87 114 83 114 78V60C114 55 117 51 122 51Z" fill="#7843CF" />
      <path d="M122 63H156" stroke="#371847" strokeOpacity="0.25" strokeWidth="4" />
    </>
  );
}

function BudgetHighIllustration() {
  return (
    <>
      <Sun />
      <Suitcase x={42} y={45} color="#7843CF" />
      <path d="M108 38H146C151 38 155 42 155 47V82C155 87 151 91 146 91H108C103 91 99 87 99 82V47C99 42 103 38 108 38Z" fill="#371847" />
      <path d="M108 51H155" stroke="white" strokeOpacity="0.45" strokeWidth="4" />
      <circle cx="126" cy="70" r="9" fill="#FFB76B" />
      <path d="M34 88C49 76 65 76 82 88" stroke="#7843CF" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function BudgetPremiumIllustration() {
  return (
    <>
      <Sun />
      <path d="M90 28L122 61L90 94L58 61L90 28Z" fill="#371847" />
      <path d="M58 61H122M73 44L90 94M107 44L90 94" stroke="white" strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" />
      <circle cx="41" cy="79" r="12" fill="#FFB76B" />
      <circle cx="139" cy="79" r="12" fill="#7843CF" />
      <path d="M35 42C45 34 55 34 65 42" stroke="#F06E69" strokeWidth="5" strokeLinecap="round" />
      <path d="M115 42C125 34 135 34 145 42" stroke="#7843CF" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function EmptyWishlistIllustration() {
  return (
    <>
      <Sun />
      <Suitcase x={61} y={45} />
      <path d="M72 58L90 76L114 50" stroke="#E6DBF6" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="42" cy="77" r="12" fill="#7843CF" />
      <circle cx="138" cy="77" r="12" fill="#FFB76B" />
    </>
  );
}

function EmptyCompareIllustration() {
  return (
    <>
      <Sun />
      <rect x="36" y="42" width="45" height="48" rx="14" fill="#371847" />
      <rect x="99" y="42" width="45" height="48" rx="14" fill="#7843CF" />
      <path d="M82 66H98" stroke="#371847" strokeWidth="5" strokeLinecap="round" />
      <path d="M56 58H70M56 72H68M119 58H132M119 72H134" stroke="white" strokeOpacity="0.65" strokeWidth="4" strokeLinecap="round" />
      <circle cx="90" cy="66" r="7" fill="#FFB76B" />
    </>
  );
}

function EmptyRecommendationsIllustration() {
  return (
    <>
      <Sun />
      <path d="M91 29L108 73L91 66L74 73L91 29Z" fill="#371847" />
      <circle cx="91" cy="66" r="27" stroke="#7843CF" strokeWidth="6" />
      <path d="M49 89C65 77 79 76 93 85C108 95 128 93 145 79" stroke="#7843CF" strokeWidth="5" strokeLinecap="round" />
      <circle cx="43" cy="39" r="8" fill="#FFB76B" />
    </>
  );
}
