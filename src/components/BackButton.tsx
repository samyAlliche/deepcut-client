import React from "react";
import { ChevronUp } from "lucide-react";

interface BackButtonProps {
  onClick: () => void;
}

const BackButton = ({ onClick }: BackButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Reset crate"
      className="h-[43px] w-[44px] flex-none rounded-[10px] bg-surface-raised text-muted-foreground hover:text-foreground inline-flex items-center justify-center shadow-[0_5px_0_var(--color-bg-deep)] transition-all duration-120 hover:translate-y-[1px] hover:shadow-[0_4px_0_var(--color-bg-deep)] active:translate-y-[3px] active:shadow-[0_2px_0_var(--color-bg-deep)] cursor-pointer"
    >
      <ChevronUp className="size-5 stroke-[2.5]" />
    </button>
  );
};

export default BackButton;
