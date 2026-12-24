import type { EnvironmentId } from "@t3tools/contracts/baseSchemas";
import type { EnvironmentMachineKind } from "@t3tools/contracts/environment";
import { BanIcon, ServerIcon } from "lucide-react";
import { useGT } from "gt-react";

import { EnvironmentMachineIcon } from "../EnvironmentMachineIcon";
import { Checkbox } from "../ui/checkbox";
import { Popover, PopoverPopup, PopoverTrigger } from "../ui/popover";
import { SidebarHeaderIconButton } from "./SidebarThreadHeader";

type EnvironmentFilterProps = {
  readonly environments: readonly {
    readonly environmentId: EnvironmentId;
    readonly label: string;
  }[];
  readonly excludedEnvironmentIds: ReadonlySet<EnvironmentId>;
  readonly machineByEnvironmentId: ReadonlyMap<EnvironmentId, EnvironmentMachineKind>;
  readonly primaryEnvironmentId: EnvironmentId | null;
  readonly onChange: (excludedIds: ReadonlySet<EnvironmentId>) => void;
};

// Tyler build: the environment filter is its own sidebar header button, beside the project picker.
export function SidebarEnvironmentFilterButton(props: EnvironmentFilterProps) {
  const gt = useGT();
  const selected = props.environments.filter(
    (environment) => !props.excludedEnvironmentIds.has(environment.environmentId),
  );
  const active = selected.length !== props.environments.length;
  const label = active
    ? gt`Environments: ${{
        environments: selected.map((environment) => environment.label).join(", ") || "none",
      }}`
    : gt`All environments`;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <SidebarHeaderIconButton
            label={label}
            className={active ? "w-auto" : undefined}
            data-active={active || undefined}
          />
        }
      >
        {!active ? (
          <ServerIcon aria-hidden className="size-4" />
        ) : selected.length === 0 ? (
          <BanIcon aria-hidden className="size-4 text-primary" />
        ) : (
          <span className="flex shrink-0 items-center gap-1 px-1.5 text-primary">
            {selected.slice(0, 2).map((environment) => (
              <EnvironmentMachineIcon
                key={environment.environmentId}
                aria-hidden
                kind={props.machineByEnvironmentId.get(environment.environmentId) ?? "server"}
                className="size-4"
              />
            ))}
            {selected.length > 2 ? (
              <span aria-hidden className="text-xs">
                +{selected.length - 2}
              </span>
            ) : null}
          </span>
        )}
      </PopoverTrigger>
      <PopoverPopup align="start" padding="compact" className="w-[min(18rem,var(--available-width))]">
        <SidebarEnvironmentFilterList {...props} />
      </PopoverPopup>
    </Popover>
  );
}

function SidebarEnvironmentFilterList(props: EnvironmentFilterProps) {
  const gt = useGT();
  const selected = props.environments.filter(
    (environment) => !props.excludedEnvironmentIds.has(environment.environmentId),
  );
  const allSelected = selected.length === props.environments.length;
  return (
    <div role="group" aria-label={gt`Filter environments`} className="max-h-80 overflow-y-auto">
      <label className="flex min-h-8 cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-base hover:bg-accent sm:min-h-7 sm:text-sm">
        <Checkbox
          checked={allSelected}
          indeterminate={!allSelected && selected.length > 0}
          onCheckedChange={(checked) =>
            props.onChange(
              checked
                ? new Set()
                : new Set([
                    ...props.excludedEnvironmentIds,
                    ...props.environments.map((environment) => environment.environmentId),
                  ]),
            )
          }
        />
        <span>{gt`All environments`}</span>
      </label>
      <div className="mx-2 my-1 h-px bg-border/70" />
      {props.environments.map((environment) => (
        // Tyler build: the checkbox adds or removes one; the name shows only that one, again shows all.
        <div
          key={environment.environmentId}
          className="flex min-h-8 items-center gap-2 rounded-sm px-2 py-1 text-base hover:bg-accent sm:min-h-7 sm:text-sm"
        >
          <Checkbox
            aria-label={environment.label}
            checked={!props.excludedEnvironmentIds.has(environment.environmentId)}
            onCheckedChange={(checked) => {
              const next = new Set(props.excludedEnvironmentIds);
              if (checked) next.delete(environment.environmentId);
              else next.add(environment.environmentId);
              props.onChange(next);
            }}
          />
          <button
            type="button"
            title={gt`Show only ${{ environment: environment.label }}`}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
            onClick={() =>
              props.onChange(
                selected.length === 1 && selected[0]?.environmentId === environment.environmentId
                  ? new Set()
                  : new Set(
                      props.environments
                        .map((other) => other.environmentId)
                        .filter((id) => id !== environment.environmentId),
                    ),
              )
            }
          >
            <EnvironmentMachineIcon
              aria-hidden
              kind={props.machineByEnvironmentId.get(environment.environmentId) ?? "server"}
              className="size-3.5 shrink-0 text-muted-foreground"
            />
            <span dir="auto" className="min-w-0 flex-1 truncate">
              {environment.label}
            </span>
            {environment.environmentId === props.primaryEnvironmentId ? (
              <span className="text-xs text-muted-foreground">{gt`This machine`}</span>
            ) : null}
          </button>
        </div>
      ))}
    </div>
  );
}
