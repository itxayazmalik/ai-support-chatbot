export function TypingIndicator() {
  return (
    <span className="flex items-center gap-1.5 px-1 py-2">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="animate-dot h-2 w-2 rounded-full bg-mist"
          style={{ animationDelay: `${i * 160}ms` }}
        />
      ))}
    </span>
  );
}