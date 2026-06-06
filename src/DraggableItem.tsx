import { useRef, ReactNode } from "react";
import { useDrag, useDrop } from "react-dnd";
import { GripVertical } from "lucide-react";

interface DraggableItemProps {
  id: string;
  index: number;
  type: string;
  onMove: (dragIndex: number, hoverIndex: number) => void;
  children: ReactNode;
}

interface DragItem {
  index: number;
  id: string;
  type: string;
}

export function DraggableItem({ id, index, type, onMove, children }: DraggableItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop<DragItem, void, { handlerId: string | symbol | null }>({
    accept: type,
    collect(monitor) {
      return { handlerId: monitor.getHandlerId() };
    },
    hover(item, monitor) {
      if (!ref.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) return;

      const hoverRect = ref.current.getBoundingClientRect();
      const hoverMidY = (hoverRect.bottom - hoverRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      if (!clientOffset) return;
      const hoverClientY = clientOffset.y - hoverRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMidY) return;
      if (dragIndex > hoverIndex && hoverClientY > hoverMidY) return;

      onMove(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag, preview] = useDrag({
    type,
    item: () => ({ id, index }),
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  });

  preview(drop(ref));

  return (
    <div
      ref={ref}
      data-handler-id={handlerId}
      style={{ opacity: isDragging ? 0.4 : 1 }}
      className="border border-border rounded-lg bg-background relative group"
    >
      {/* Drag handle */}
      <div
        ref={drag as any}
        className="absolute left-2 top-3 cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground transition-colors z-10"
        title="Drag to reorder"
      >
        <GripVertical size={14} />
      </div>
      <div className="pl-6">{children}</div>
    </div>
  );
}
