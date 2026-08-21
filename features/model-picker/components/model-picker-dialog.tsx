"use client";

import { Check } from "lucide-react";
import { FreeModel } from "../types";

interface ModelPickerDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly availableModels: readonly FreeModel[];
  readonly selectedModelIds: readonly string[];
  readonly onToggleModel: (modelId: string) => void;
}

export function ModelPickerDialog({
  isOpen,
  onClose,
  availableModels,
  selectedModelIds,
  onToggleModel,
}: ModelPickerDialogProps) {
  if (!isOpen) return null;

  const isMaxSelected = selectedModelIds.length >= 3;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 backdrop-blur-2xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Popover Card (Matching Screenshot 2) */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-surface-elevated shadow-xl overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3 bg-surface-elevated">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
            IN THIS ROUND
          </span>
          <span className="text-xs font-mono font-medium text-foreground-muted">
            {selectedModelIds.length}/3
          </span>
        </div>

        {/* Models List */}
        <div className="flex-1 overflow-y-auto divide-y divide-border/30">
          {availableModels.map((model) => {
            const isSelected = selectedModelIds.includes(model.id);
            const isDisabled = !isSelected && isMaxSelected;

            return (
              <button
                key={model.id}
                type="button"
                disabled={isDisabled}
                onClick={() => onToggleModel(model.id)}
                className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors select-none ${
                  isDisabled
                    ? "opacity-40 cursor-not-allowed bg-transparent"
                    : "hover:bg-surface-hover/50 cursor-pointer"
                }`}
              >
                {/* Checkbox and Name/Vendor */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isSelected
                        ? "bg-accent text-accent-foreground"
                        : "border border-border-subtle bg-transparent"
                    }`}
                  >
                    {isSelected && <Check className="h-2.5 w-2.5 stroke-3" />}
                  </div>

                  <div className="flex flex-col truncate">
                    <span className="text-xs font-medium text-foreground truncate">
                      {model.name}
                    </span>
                    <span className="text-[10px] text-foreground-muted truncate">
                      {model.vendor}
                    </span>
                  </div>
                </div>

                {/* Context Window Tag on Right */}
                <span className="text-xs font-mono text-foreground-muted/90 shrink-0">
                  {model.formattedContext}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t border-border/60 px-4 py-3 bg-surface-elevated">
          <p className="text-[11px] text-foreground-muted leading-tight">
            Three is the cap. Turn one off to make room for another.
          </p>
        </div>
      </div>
    </div>
  );
}