import Image from "next/image";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xs">
      <div className="flex flex-col items-center space-y-4">
        {/* Pulsing Realm Logo */}
        <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-surface-elevated border border-border shadow-md animate-pulse">
          <Image
            src="/logo.svg"
            alt="LLM Realm Loading"
            width={32}
            height={32}
            className="h-7 w-7 object-contain"
            priority
          />
        </div>
        {/* Minimal Text Indicator */}
        <div className="flex items-center gap-1.5 text-xs font-mono text-foreground-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent animate-ping" />
          <span>Loading LLM Realm...</span>
        </div>
      </div>
    </div>
  );
}