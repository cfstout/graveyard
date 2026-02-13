import { useRef, useMemo, useCallback } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { DateHeader } from "./DateHeader";
import { TabCard } from "./TabCard";
import type { DateGroup, DeadTab, GraveyardListItem } from "@/types";

interface GraveyardListProps {
  groups: DateGroup[];
  columns: number;
}

function buildFlatList(
  groups: DateGroup[],
  columns: number,
): GraveyardListItem[] {
  const items: GraveyardListItem[] = [];
  for (const group of groups) {
    items.push({
      type: "header",
      dateGroup: group.dateGroup,
      label: group.label,
      tabCount: group.tabs.length,
    });
    // Chunk tabs into rows
    for (let i = 0; i < group.tabs.length; i += columns) {
      items.push({
        type: "row",
        tabs: group.tabs.slice(i, i + columns),
      });
    }
  }
  return items;
}

// Keep a reference to all tabs for a given dateGroup so DateHeader can use them
function buildGroupTabsMap(groups: DateGroup[]): Map<string, DeadTab[]> {
  const map = new Map<string, DeadTab[]>();
  for (const group of groups) {
    map.set(group.dateGroup, group.tabs);
  }
  return map;
}

const HEADER_HEIGHT = 56;
const ROW_HEIGHT = 220;

export function GraveyardList({ groups, columns }: GraveyardListProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const flatList = useMemo(
    () => buildFlatList(groups, columns),
    [groups, columns],
  );

  const groupTabsMap = useMemo(() => buildGroupTabsMap(groups), [groups]);

  const estimateSize = useCallback(
    (index: number) =>
      flatList[index].type === "header" ? HEADER_HEIGHT : ROW_HEIGHT,
    [flatList],
  );

  const virtualizer = useVirtualizer({
    count: flatList.length,
    getScrollElement: () => parentRef.current,
    estimateSize,
    overscan: 5,
  });

  return (
    <div ref={parentRef} className="h-full overflow-auto">
      <div
        className="relative w-full"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const item = flatList[virtualRow.index];
          return (
            <div
              key={virtualRow.key}
              className="absolute left-0 top-0 w-full px-4"
              style={{
                height: virtualRow.size,
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              {item.type === "header" ? (
                <DateHeader
                  label={item.label}
                  tabs={groupTabsMap.get(item.dateGroup) ?? []}
                />
              ) : (
                <div
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                  }}
                >
                  {item.tabs.map((tab) => (
                    <TabCard key={tab.id} tab={tab} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
