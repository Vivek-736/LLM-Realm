import { AppShell } from "@/components/layout/app-shell";
import { fetchFreeModels } from "@/features/model-picker/service";

export const metadata = {
  title: "Models - LLM Realm",
  description: "Every free model available for side-by-side benchmarking in LLM Realm.",
};

export default async function ModelsPage() {
  const models = await fetchFreeModels();

  return (
    <AppShell breadcrumb="Models">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        {/* Page Header (Matching Screenshot 1) */}
        <div className="space-y-3">
          <h1 className="font-editorial text-3xl sm:text-4xl text-foreground font-normal tracking-tight">
            Models
          </h1>
          <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed max-w-2xl">
            Every model the arena can reach, largest context window first. All of them are free, which is the whole reason you can put three against each other without thinking about it. The 3 marked <span className="font-medium text-foreground">default</span> open a new round: the widest window from each of three different vendors.
          </p>

          {/* Stats Bar */}
          <div className="pt-2 text-xs font-mono text-foreground-muted flex items-center gap-2">
            <span>{models.length} models</span>
            <span>·</span>
            <span>1M widest window</span>
            <span>·</span>
            <span>$0.0000 each</span>
          </div>
        </div>

        {/* Models List Table Card (Matching Screenshot 1) */}
        <div className="rounded-2xl border border-border bg-surface-elevated overflow-hidden shadow-xs">
          {/* Table Header */}
          <div className="grid grid-cols-12 px-5 py-3 text-[11px] font-mono tracking-wider uppercase text-foreground-muted border-b border-border/60">
            <div className="col-span-7 sm:col-span-8">MODEL</div>
            <div className="col-span-2 sm:col-span-2 text-right">PER CALL</div>
            <div className="col-span-3 sm:col-span-2 text-right">CONTEXT</div>
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-border/40">
            {models.map((model) => (
              <div
                key={model.id}
                className="grid grid-cols-12 items-center px-5 py-3 hover:bg-surface-hover/30 transition-colors group"
              >
                {/* Model Column */}
                <div className="col-span-7 sm:col-span-8 flex items-center gap-3 min-w-0 pr-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-surface text-xs font-mono font-medium text-foreground shrink-0">
                    {model.initial}
                  </div>
                  <div className="flex flex-col min-w-0 truncate">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-semibold text-foreground truncate">
                        {model.name}
                      </span>
                      {model.isDefault && (
                        <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider text-foreground-muted border border-border">
                          DEFAULT
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-foreground-muted truncate">
                      {model.vendor} <span className="opacity-50">·</span> {model.id}
                    </span>
                  </div>
                </div>

                {/* Per Call Column */}
                <div className="col-span-2 sm:col-span-2 text-right text-xs font-mono text-foreground font-medium">
                  {model.pricing.prompt}
                </div>

                {/* Context Column with Proportional Bar */}
                <div className="col-span-3 sm:col-span-2 flex flex-col items-end gap-1.5 pl-2">
                  <span className="text-xs font-mono text-foreground font-medium">
                    {model.formattedContext}
                  </span>
                  {/* Context Length Visual Progress Bar */}
                  <div className="w-20 sm:w-24 h-1 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full bg-foreground-muted/70 rounded-full"
                      style={{
                        width: `${Math.max(6, Math.min(100, model.contextRatio * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}