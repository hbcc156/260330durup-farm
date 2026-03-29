import type { ReactNode } from "react";

export default function AdminDraggableSection({
  id,
  children,
  onReorder,
}: {
  id: string;
  children: ReactNode;
  onReorder: (dragId: string, dropId: string) => void;
}) {
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDrop={(e) => {
        e.preventDefault();
        const from = e.dataTransfer.getData("text/plain");
        if (from && from !== id) onReorder(from, id);
      }}
      style={{ position: "relative", paddingLeft: 26 }}
    >
      <span
        draggable
        title="드래그하여 순서 변경"
        aria-label="드래그하여 순서 변경"
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onClick={(ev) => ev.stopPropagation()}
        onKeyDown={(ev) => ev.stopPropagation()}
        style={{
          position: "absolute",
          left: 0,
          top: 8,
          cursor: "grab",
          userSelect: "none",
          color: "#94a3b8",
          fontSize: "12px",
          lineHeight: 1,
          letterSpacing: "-0.05em",
        }}
      >
        ⋮⋮
      </span>
      {children}
    </div>
  );
}
