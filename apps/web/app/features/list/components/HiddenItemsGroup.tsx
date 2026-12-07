import { useFileSelector } from "../../file/FileIdContext";
import { selectPinnedIds, selectRowId } from "../selectors";
import { Collapsible } from "../../../components/Collapsible";
import { HiddenCount } from "./HiddenCount";
import { ListItem } from "./ListItem";
import { PanelList } from "./PanelList";
import type { ListItem as ListItemType } from "../types";

export function HiddenItemsGroup({ group }: { group: ListItemType[] }) {
  const rowId = useFileSelector(selectRowId);
  const pinnedIds = useFileSelector(selectPinnedIds);

  return (
    <Collapsible
      handler={<HiddenCount count={group.length} />}
      transparent={true}
      initOpen={false}
      sticky={false}
    >
      <PanelList>
        {group.map((item) => (
          <ListItem
            item={item}
            key={item.$$id}
            isSelected={rowId === item.$$id}
            isPinned={pinnedIds.has(item.$$id)}
          />
        ))}
      </PanelList>
    </Collapsible>
  );
}
