import React, { KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Lock, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RoomListItem } from "@/types/room";

interface RoomItemProps {
  room: RoomListItem;
  isActive: boolean;
  isGeneral: boolean;
  isOwner: boolean;
  onSelect: (roomId: string) => void;
  onOpenRename: (room: RoomListItem) => void;
  onOpenDeleteConfirm: (room: RoomListItem) => void;
  onOpenInvite: (room: RoomListItem) => void;
  isRenaming: boolean;
  renameValue: string;
  onRenameValueChange: (value: string) => void;
  onRenameSubmit: () => void;
  onRenameCancel: () => void;
  onOpenLeaveConfirm?: (room: RoomListItem) => void;
}

export function RoomItem({
  room,
  isActive,
  isGeneral,
  isOwner,
  onSelect,
  onOpenRename,
  onOpenDeleteConfirm,
  onOpenInvite,
  isRenaming,
  renameValue,
  onRenameValueChange,
  onRenameSubmit,
  onRenameCancel,
  onOpenLeaveConfirm,
}: RoomItemProps) {
  if (isRenaming) {
    return (
      <div className="flex items-center gap-1.5 py-1 px-1">
        <Input
          value={renameValue}
          onChange={(e) => onRenameValueChange(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") onRenameSubmit();
            if (e.key === "Escape") onRenameCancel();
          }}
          className="h-9 flex-1 text-xs bg-card border-border text-foreground rounded-xl focus-visible:ring-primary/30"
          autoFocus
        />
        <Button
          size="sm"
          onClick={onRenameSubmit}
          className="h-9 px-3 text-xs bg-primary hover:bg-primary/90 text-white rounded-xl squishy cursor-pointer"
        >
          Save
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onRenameCancel}
          className="h-9 px-3 text-xs border-border text-muted-foreground hover:bg-secondary rounded-xl cursor-pointer"
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="group flex items-center gap-1.5 rounded-2xl">
      <Button
        variant="ghost"
        className={cn(
          "flex-1 justify-start font-semibold h-10 px-3.5 rounded-2xl transition-all duration-300 gap-1.5 cursor-pointer",
          isActive
            ? "bg-primary text-primary-foreground font-extrabold shadow-md shadow-pink-200/20"
            : "text-muted-foreground hover:bg-secondary/65 border border-transparent hover:text-foreground"
        )}
        onClick={() => onSelect(room.id)}
      >
        {/* Lock icon for private rooms */}
        {room.isPrivate && !isGeneral && (
          <Lock className={cn("h-3 w-3 shrink-0", isActive ? "text-white/70" : "text-muted-foreground")} />
        )}
        <span className="truncate"># {room.name}</span>
      </Button>

      {!isGeneral && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="h-8 w-8 shrink-0 rounded-xl text-muted-foreground hover:text-primary hover:bg-secondary/80 border border-border/30 inline-flex items-center justify-center transition shadow-sm squishy cursor-pointer"
              aria-label="Room options"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 border-border bg-card/95 backdrop-blur-xl rounded-2xl shadow-xl p-1">
            {/* Invite — only for room owner */}
            {isOwner && (
              <>
                <DropdownMenuItem
                  onClick={() => onOpenInvite(room)}
                  className="text-xs font-semibold text-primary rounded-xl focus:bg-primary/10 focus:text-primary flex items-center gap-2"
                >
                  <Users className="h-3.5 w-3.5" />
                  Invite User
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border/60" />
              </>
            )}
            {isOwner && (
              <DropdownMenuItem
                onClick={() => onOpenRename(room)}
                className="text-xs font-semibold text-foreground rounded-xl focus:bg-secondary focus:text-foreground"
              >
                Rename
              </DropdownMenuItem>
            )}
            {isOwner && (
              <DropdownMenuItem
                className="text-xs font-semibold text-rose-500 focus:text-rose-600 rounded-xl focus:bg-rose-50 dark:focus:bg-rose-950/20"
                onClick={() => onOpenDeleteConfirm(room)}
              >
                Delete
              </DropdownMenuItem>
            )}
            {!isOwner && (
              <DropdownMenuItem
                className="text-xs font-semibold text-rose-500 focus:text-rose-600 rounded-xl focus:bg-rose-50 dark:focus:bg-rose-950/20"
                onClick={() => onOpenLeaveConfirm?.(room)}
              >
                Leave Room
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
