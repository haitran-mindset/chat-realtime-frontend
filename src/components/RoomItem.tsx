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
import { MoreVertical, Lock, Users, Edit3, Trash2, LogOut } from "lucide-react";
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
      <div className="flex items-center gap-1 py-1 px-1 bg-secondary/20 rounded-lg">
        <Input
          value={renameValue}
          onChange={(e) => onRenameValueChange(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") onRenameSubmit();
            if (e.key === "Escape") onRenameCancel();
          }}
          className="h-7 text-xs bg-card border-border text-foreground rounded-md focus-visible:ring-primary/20 flex-1"
          autoFocus
        />
        <Button
          size="sm"
          onClick={onRenameSubmit}
          className="h-7 px-2.5 text-xs bg-primary hover:bg-primary/90 text-white rounded-md cursor-pointer shrink-0"
        >
          Save
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onRenameCancel}
          className="h-7 px-2 text-xs border-border text-muted-foreground hover:bg-secondary rounded-md cursor-pointer shrink-0"
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(room.id)}
      onKeyDown={(e) => e.key === "Enter" && onSelect(room.id)}
      className={cn(
        "group relative flex items-center justify-between rounded-xl px-2.5 py-1.5 transition-all duration-200 cursor-pointer select-none border",
        isActive
          ? "bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20 border-primary/40"
          : "text-muted-foreground hover:text-foreground hover:bg-secondary/60 border-transparent"
      )}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {room.isPrivate && !isGeneral ? (
          <Lock className={cn("h-3.5 w-3.5 shrink-0", isActive ? "text-primary-foreground/90" : "text-muted-foreground/70")} />
        ) : (
          <span className={cn("text-xs font-bold shrink-0 opacity-60", isActive && "opacity-100 text-primary-foreground")}>#</span>
        )}
        <span className="truncate text-xs tracking-tight">{room.name}</span>
      </div>

      {!isGeneral && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "h-6.5 w-6.5 shrink-0 rounded-lg inline-flex items-center justify-center transition-all cursor-pointer border border-transparent",
                isActive
                  ? "text-primary-foreground/90 hover:text-primary-foreground hover:bg-white/20 active:bg-white/30"
                  : "text-muted-foreground/80 hover:text-foreground hover:bg-secondary"
              )}
              aria-label="Room options"
            >
              <MoreVertical className="h-3.5 w-3.5 shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 border-border bg-card/95 backdrop-blur-md rounded-xl shadow-lg p-1">
            {isOwner && (
              <>
                <DropdownMenuItem
                  onClick={() => onOpenInvite(room)}
                  className="text-xs font-medium text-foreground rounded-lg focus:bg-primary/10 focus:text-primary flex items-center gap-2"
                >
                  <Users className="h-3.5 w-3.5 text-muted-foreground" />
                  Invite User
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border/60" />
              </>
            )}
            {isOwner && (
              <>
                <DropdownMenuItem
                  onClick={() => onOpenRename(room)}
                  className="text-xs font-medium text-foreground rounded-lg focus:bg-secondary flex items-center gap-2"
                >
                  <Edit3 className="h-3.5 w-3.5 text-muted-foreground" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-xs font-medium text-destructive rounded-lg focus:bg-destructive/10 focus:text-destructive flex items-center gap-2"
                  onClick={() => onOpenDeleteConfirm(room)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </DropdownMenuItem>
              </>
            )}
            {!isOwner && (
              <DropdownMenuItem
                className="text-xs font-medium text-destructive rounded-lg focus:bg-destructive/10 focus:text-destructive flex items-center gap-2"
                onClick={() => onOpenLeaveConfirm?.(room)}
              >
                <LogOut className="h-3.5 w-3.5" />
                Leave Room
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
