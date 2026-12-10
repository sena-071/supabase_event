import type { ReactNode } from "react";

export function PageHead({ title, lead, aside }: { title: string; lead?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-8 pt-10 sm:pt-12">
      <div>
        <h1 className="text-[1.75rem] font-extrabold sm:text-3xl">{title}</h1>
        {lead && <p className="mt-1.5 text-muted">{lead}</p>}
      </div>
      {aside}
    </div>
  );
}
