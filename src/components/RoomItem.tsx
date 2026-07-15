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
import { MoreVertical, Lock, UserPlus } from "lucide-react";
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
          className="h-9 flex-1 text-xs bg-white/80 dark:bg-slate-950/80 border-pink-100 dark:border-slate-800 text-slate-700 dark:text-white rounded-xl focus-visible:ring-pink-400/50"
          autoFocus
        />
        <Button
          size="sm"
          onClick={onRenameSubmit}
          className="h-9 px-3 text-xs bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white rounded-xl squishy"
        >
          Save
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onRenameCancel}
          className="h-9 px-3 text-xs border-pink-100 text-slate-550 hover:bg-pink-50/50 rounded-xl"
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
          "flex-1 justify-start font-semibold h-10 px-3.5 rounded-2xl transition-all duration-300 gap-1.5",
          isActive
            ? "bg-gradient-to-r from-pink-400 to-rose-400 text-white border-transparent font-extrabold shadow-sm shadow-pink-200/30 dark:shadow-none"
            : "text-slate-600 dark:text-slate-400 hover:bg-white/40 dark:hover:bg-slate-800/40 border border-transparent hover:text-slate-850"
        )}
        onClick={() => onSelect(room.id)}
      >
        {/* Lock icon for private rooms */}
        {room.isPrivate && !isGeneral && (
          <Lock className={cn("h-3 w-3 shrink-0", isActive ? "text-white/70" : "text-slate-400 dark:text-slate-500")} />
        )}
        <span className="truncate"># {room.name}</span>
      </Button>

      {!isGeneral && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="h-8 w-8 shrink-0 rounded-xl text-slate-400 hover:text-pink-500 dark:text-slate-500 dark:hover:text-pink-350 bg-white/50 dark:bg-slate-900/60 border border-pink-100/20 dark:border-slate-800/30 hover:border-pink-200 inline-flex items-center justify-center transition shadow-sm squishy"
              aria-label="Room options"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 border-pink-100/20 dark:border-slate-800/30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-2xl shadow-md">
            {/* Invite — only for room owner */}
            {isOwner && (
              <>
                <DropdownMenuItem
                  onClick={() => onOpenInvite(room)}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-300 rounded-xl focus:bg-indigo-50/50 dark:focus:bg-indigo-900/20 focus:text-indigo-700 flex items-center gap-2"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Invite user
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-pink-100/30 dark:bg-slate-800/40" />
              </>
            )}
            {isOwner && (
              <DropdownMenuItem
                onClick={() => onOpenRename(room)}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 rounded-xl focus:bg-pink-50/50 dark:focus:bg-slate-800/50 focus:text-pink-500"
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
