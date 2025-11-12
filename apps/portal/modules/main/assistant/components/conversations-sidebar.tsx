"use client";

import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { useInfiniteScroll } from "@workspace/ui/hooks/use-infinite-scroll";
import { InfiniteScrollTrigger } from "@workspace/ui/components/infinite-scroll-trigger";
import {
  SidebarHeader,
  SidebarContent,
  SidebarInput,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@workspace/ui/components/sidebar";
import { Button } from "@workspace/ui/components/button";
import { ScrollArea } from "@workspace/ui/components/scroll-area";
import {
  MessageSquarePlusIcon,
  SearchIcon,
  MessageSquareIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { ThemeSwitcher } from "@workspace/ui/components/theme-switcher";
import { LanguageSwitcher } from "@workspace/ui/components/language-switcher";
import LogoIcon from "@workspace/ui/components/logo";
import AssistantIcon from "@workspace/ui/components/assistant-icon";
import { useTranslations } from "@workspace/i18n";

export const ConversationsSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const t = useTranslations("portal.sidebar");

  const { results: threads, status, loadMore } = usePaginatedQuery(
    api.portal.conversations.listUserThreads,
    {},
    { initialNumItems: 3 }
  );

  const {
    topElementRef,
    handleLoadMore,
    canLoadMore,
    isLoadingMore,
  } = useInfiniteScroll({
    status: status === "LoadingFirstPage" ? "LoadingFirstPage" :
      status === "Exhausted" ? "Exhausted" : "CanLoadMore",
    loadMore: (numItems: number) => {
      loadMore(numItems);
    },
    loadSize: 5,
  });

  const handleNewConversation = () => {
    router.push("/");
  };

  const filteredThreads = searchQuery && threads
    ? threads.filter((thread) =>
      thread.title?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : threads || [];

  return (
    <div className="flex h-full w-full flex-col">
      <SidebarHeader className="border-b">
        <div className="flex items-center justify-between">
          <Link href="/">
            <SidebarMenuButton size="lg" asChild>
              <div className="flex items-center gap-2">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <LogoIcon width={16} height={16} />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">KI Quadrat</span>
                  <span className="text-xs">v1.0</span>
                </div>
              </div>
            </SidebarMenuButton>
          </Link>

          <div className="flex items-center gap-1">
            <ThemeSwitcher />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="relative">
          <SearchIcon className="-translate-y-1/2 absolute top-1/2 left-2 size-4 text-muted-foreground" />
          <SidebarInput
            placeholder={t("search_placeholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>

        <Button
          onClick={handleNewConversation}
          className="w-full"
          variant="default"
        >
          <AssistantIcon className="mr-2 size-4" />
          {t("new_conversation")}
        </Button>
      </SidebarHeader>

      <SidebarContent>
        {status === "LoadingFirstPage" ? (
          <SkeletonThreads />
        ) : filteredThreads.length === 0 ? (
          <EmptyState searchQuery={searchQuery} />
        ) : (
          <ScrollArea className="h-full">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {filteredThreads.map((thread) => {
                    const isActive = pathname.endsWith(`/assistant/${thread.threadId}`);

                    return (
                      <SidebarMenuItem key={thread._id}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          className="h-auto py-3"
                        >
                          <Link href={`/assistant/${thread.threadId}`}>
                            <div className="flex w-full flex-col gap-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className="line-clamp-1 font-medium text-sm">
                                  {thread.title || "New conversation"}
                                </span>
                              </div>
                            </div>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                  <InfiniteScrollTrigger
                    canLoadMore={canLoadMore}
                    isLoadingMore={isLoadingMore}
                    onLoadMore={handleLoadMore}
                    ref={topElementRef}
                  />
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </ScrollArea>
        )}
      </SidebarContent>
    </div>
  );
};

const EmptyState = ({ searchQuery }: { searchQuery: string }) => {
  const t = useTranslations("portal.sidebar");
  
  return (
    <div className="flex h-full flex-col items-center justify-center p-6 text-center">
      <div className="mb-4 rounded-full bg-muted p-4">
        <MessageSquareIcon className="size-8 text-muted-foreground" />
      </div>
      <h3 className="mb-2 font-semibold text-lg">
        {searchQuery ? t("no_conversations_found") : t("no_conversations_yet")}
      </h3>
      <p className="text-muted-foreground text-sm">
        {searchQuery
          ? t("try_adjusting_search")
          : t("start_new_conversation")}
      </p>
    </div>
  );
};

const SkeletonThreads = () => {
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="rounded-md space-y-2">
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};
