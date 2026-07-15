import React, { KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RoomListItem } from "@/types/room";

interface RoomItemProps {
  room: RoomListItem;
  isActive: boolean;
  isGeneral: boolean;
  onSelect: (roomId: string) => void;
  onOpenRename: (room: RoomListItem) => void;
  onOpenDeleteConfirm: (room: RoomListItem) => void;
  isRenaming: boolean;
  renameValue: string;
  onRenameValueChange: (value: string) => void;
  onRenameSubmit: () => void;
  onRenameCancel: () => void;
}

/**
 * Single room row: name, optional dropdown for rename/delete.
 */
export function RoomItem({
  room,
  isActive,
  isGeneral,
  onSelect,
  onOpenRename,
  onOpenDeleteConfirm,
  isRenaming,
  renameValue,
  onRenameValueChange,
  onRenameSubmit,
  onRenameCancel,
}: RoomItemProps) {
  if (isRenaming) {
    return (
      <div className="flex items-center gap-2 py-1">
        <Input
          value={renameValue}
          onChange={(e) => onRenameValueChange(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") onRenameSubmit();
            if (e.key === "Escape") onRenameCancel();
          }}
          className="h-8 flex-1 text-sm"
          autoFocus
        />
        <Button size="sm" onClick={onRenameSubmit}>
          Save
        </Button>
        <Button size="sm" variant="outline" onClick={onRenameCancel}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="group flex items-center gap-1 rounded-lg">
      <Button
        variant="ghost"
        className={cn(
          "flex-1 justify-start font-medium h-9 px-3 text-slate-300 hover:bg-slate-700 hover:text-white",
          isActive &&
            "bg-indigo-600 text-white hover:bg-indigo-600 hover:text-white",
        )}
        onClick={() => onSelect(room.id)}
      >
        #{room.name}
      </Button>
      {!isGeneral && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="h-8 w-8 shrink-0 rounded-md text-slate-500 hover:text-slate-300 bg-slate-700 inline-flex items-center justify-center transition"
              aria-label="Room options"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={() => onOpenRename(room)}>
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-red-400 focus:text-red-400"
              onClick={() => onOpenDeleteConfirm(room)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
