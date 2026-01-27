"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUser } from "@/hooks/use-user";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";

export const Menu = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const user = useUser();

  if (!user) {
    return null;
  }

  return (
    <>
      <DropdownMenu onOpenChange={setDropdownOpen} open={dropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button className="rounded-full" size="icon" variant="ghost">
            <Avatar>
              <AvatarImage src={user.user_metadata.avatar} />
              <AvatarFallback className="bg-primary text-primary-foreground uppercase">
                {(user.user_metadata.name ?? user.email ?? user.id)
                  ?.split(" ")
                  .map((name: string) => name.at(0))
                  .join("")}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-52"
          collisionPadding={8}
          side="bottom"
          sideOffset={16}
        >
          <DropdownMenuLabel>
            <p className="truncate">
              {user.user_metadata.name ?? user.email ?? user.id}
            </p>
            {user.user_metadata.name !== undefined &&
            user.email !== undefined ? (
              <p className="truncate font-normal text-muted-foreground text-xs">
                {user.email}
              </p>
            ) : null}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <a
              className="flex items-center justify-between"
              href="https://github.com/haydenbleasel/tersa"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>发送反馈</span>
              <ArrowUpRight className="text-muted-foreground" size={16} />
            </a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
