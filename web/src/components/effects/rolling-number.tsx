const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

/** Text whose digits roll like a counter when they change. */
export function RollingNumber({ value }: { value: string }) {
  return (
    <>
      <span className="sr-only" data-testid="rolling-value">
        {value}
      </span>
      <span aria-hidden className="inline-flex leading-none">
        {/* Counted from the right, so a digit keeps its place as numbers grow. */}
        {[...value].map((character, index) => (
          <Character key={value.length - index} character={character} />
        ))}
      </span>
    </>
  );
}

function Character({ character }: { character: string }) {
  if (!/\d/.test(character)) return <span>{character}</span>;
  return (
    <span className="inline-block h-[1em] overflow-hidden">
      <span
        className="flex flex-col transition-transform duration-500 ease-out"
        style={{ transform: `translateY(${Number(character) * -10}%)` }}
      >
        {DIGITS.map((digit) => (
          <span key={digit}>{digit}</span>
        ))}
      </span>
    </span>
  );
}
