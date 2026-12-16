import React from 'react';
import { cn } from '@/lib/utils';
import { useDebounce } from '../../hooks/useDebounce';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Settings,
  User,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  Pin,
  Trash2,
  ChevronLeft,
  GripVertical,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { Message, ChatSession } from '../../types/chat';
import { getChatIcon } from '../../lib/chatHelpers';

interface ChatSidebarProps {
  recentChats: ChatSession[];
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleNewChat: () => void;
  isIncognito: boolean;
  setIsIncognito: (val: boolean) => void;
  setMessages: (messages: Message[]) => void;
  editingSessionId: string | null;
  setEditingSessionId: (id: string | null) => void;
  editingTitle: string;
  setEditingTitle: (title: string) => void;
  handleRenameKeyDown: (e: React.KeyboardEvent, id: string) => void;
  handleRenameCommit: (id: string) => void;
  handlePinChat: (id: string, e: React.MouseEvent) => void;
  handleDeleteChat: (id: string, e: React.MouseEvent) => void;
  profileName: string;
  profileEmail: string;
  setIsProfileOpen: (val: boolean) => void;
  setIsSettingsOpen: (val: boolean) => void;
  setRecentChats: (chats: ChatSession[]) => void;
  setProfileName: (name: string) => void;
  setProfileEmail: (email: string) => void;
  handleSwitchSession: (id: string) => void;
  className?: string;
  contrast?: 'light' | 'dark';
  isPinkMode?: boolean;
}

export const ChatSidebar = ({
  recentChats,
  activeSessionId,
  setActiveSessionId,
  searchQuery,
  setSearchQuery,
  handleNewChat,
  setMessages,
  editingSessionId,
  setEditingSessionId,
  editingTitle,
  setEditingTitle,
  handleRenameKeyDown,
  handleRenameCommit,
  handlePinChat,
  handleDeleteChat,
  profileName,
  profileEmail,
  setIsProfileOpen,
  setIsSettingsOpen,
  setRecentChats,
  setProfileName,
  setProfileEmail,
  handleSwitchSession,
  isIncognito,
  setIsIncognito,
  className,
  contrast,
  isPinkMode,
}: ChatSidebarProps) => {
  const { toggleSidebar, state } = useSidebar();
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const isAiNamed = (title: string) => {
    const aiNames = ['Claude', 'GPT', 'Gemini', 'Llama', 'DeepSeek', 'Mistral'];
    return aiNames.some(name => title.toLowerCase().includes(name.toLowerCase()));
  };

  return (
    <Sidebar 
      variant="floating"
      collapsible="offcanvas"
      className={cn(
        "border-none transition-all duration-300 ease-in-out z-40 group/sidebar",
        (!isPinkMode && contrast === 'light') ? "bg-[#1A1A1A] text-white" : "bg-white text-black",
        className
      )}
    >
      <style>{`
        .sidebar-scroll-fade {
          mask-image: linear-gradient(to bottom, transparent, black 40px, black calc(100% - 40px), transparent);
        }
        .sidebar-rail-handle:hover .sidebar-edge-btn {
          opacity: 1;
          transform: translateY(-50%) scale(1);
        }
      `}</style>
      <SidebarHeader className="p-4 select-none">
        <div className="no-drag">
          <Button
            variant="outline"
            className={`w-full justify-start gap-2 h-10 px-4 rounded-xl shadow-sm transition-none ${isIncognito ? 'opacity-50 cursor-not-allowed' : 'hover:bg-muted/50'} ${isPinkMode ? 'bg-white/60 border-rose-200/50 text-foreground' : (contrast === 'light' ? 'bg-white/5 text-white border-white/5' : 'bg-background border-muted-foreground/20 text-foreground')}`}
            onClick={isIncognito ? undefined : handleNewChat}
            disabled={isIncognito}
          >
            <Plus className="h-4 w-4" />
            <span className="font-medium">New Chat</span>
          </Button>
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="sidebar-search-input"
              placeholder="Search chats..."
              className={`pl-9 h-9 rounded-lg border-transparent focus-visible:bg-background focus-visible:border-primary/50 ${isPinkMode ? 'bg-white/40 placeholder:text-rose-400/70' : (contrast === 'light' ? 'bg-white/5 placeholder:text-white/40' : 'bg-muted/50')}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={isIncognito}
            />
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="sidebar-scroll-fade no-scrollbar">
        {(() => {
          const filteredChats = recentChats.filter(chat => {
            if (!debouncedSearchQuery.trim()) return true;
            const query = debouncedSearchQuery.toLowerCase();
            if (chat.title.toLowerCase().includes(query)) return true;
            return chat.messages.some(m => m.content.toLowerCase().includes(query));
          });
          const pinnedChats = filteredChats.filter(c => c.pinned);
          const unpinnedChats = filteredChats.filter(c => !c.pinned);

          return (
            <>
              {pinnedChats.length > 0 && (
                <SidebarGroup className={isIncognito ? 'opacity-50 pointer-events-none' : ''}>
                  <SidebarGroupLabel className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pinned</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {pinnedChats.map((chat) => (
                        <SidebarMenuItem key={chat.id}>
                          <SidebarMenuButton
                            isActive={activeSessionId === chat.id}
                            className={`h-10 px-4 hover:bg-muted/50 rounded-xl transition-none group ${activeSessionId === chat.id
                                ? 'bg-[oklch(0.488_0.243_264.376)]/30 text-foreground font-semibold'
                                : (contrast === 'dark' ? 'text-black/70 hover:text-black font-medium' : 'text-muted-foreground hover:text-foreground')
                              }`}
                            onClick={() => !isIncognito && handleSwitchSession(chat.id)}
                            disabled={isIncognito}
                          >
                            {getChatIcon(activeSessionId === chat.id ? 'active' : chat.type)}
                            {editingSessionId === chat.id ? (
                              <Input
                                autoFocus
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onKeyDown={(e) => handleRenameKeyDown(e, chat.id)}
                                onBlur={() => handleRenameCommit(chat.id)}
                                className="h-7 text-sm px-2 py-0 border-primary/50"
                                onClick={(e) => e.preventDefault()}
                              />
                            ) : (
                              <span
                                className={`truncate text-sm font-medium flex-1 ${isAiNamed(chat.title) ? 'italic text-muted-foreground/80' : ''}`}
                                onDoubleClick={(e) => {
                                  if (isIncognito) return;
                                  e.preventDefault();
                                  setEditingSessionId(chat.id);
                                  setEditingTitle(chat.title);
                                }}
                              >
                                {chat.title}
                              </span>
                            )}
                            {!isIncognito && (
                              <div className="hidden group-hover:flex items-center gap-1 ml-auto">
                                <div role="button" className="h-6 w-6 text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors" onClick={(e) => handlePinChat(chat.id, e)}>
                                  <Pin className="h-3.5 w-3.5 fill-current" />
                                </div>
                                <div role="button" className="h-6 w-6 text-muted-foreground hover:text-destructive flex items-center justify-center transition-colors" onClick={(e) => handleDeleteChat(chat.id, e)}>
                                  <Trash2 className="h-3.5 w-3.5" />
                                </div>
                              </div>
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              )}
              {unpinnedChats.length > 0 && (
                <SidebarGroup className={isIncognito ? 'opacity-50 pointer-events-none' : ''}>
                  <SidebarGroupLabel className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {unpinnedChats.map((chat) => (
                        <SidebarMenuItem key={chat.id}>
                          <SidebarMenuButton
                            isActive={activeSessionId === chat.id}
                            className={`h-10 px-4 hover:bg-muted/50 rounded-xl transition-none group ${activeSessionId === chat.id
                                ? 'bg-[oklch(0.488_0.243_264.376)]/30 text-foreground font-semibold'
                                : (contrast === 'dark' ? 'text-black/70 hover:text-black font-medium' : 'text-muted-foreground hover:text-foreground')
                              }`}
                            onClick={() => !isIncognito && handleSwitchSession(chat.id)}
                            disabled={isIncognito}
                          >
                            {getChatIcon(activeSessionId === chat.id ? 'active' : chat.type)}
                            {editingSessionId === chat.id ? (
                              <Input
                                autoFocus
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onKeyDown={(e) => handleRenameKeyDown(e, chat.id)}
                                onBlur={() => handleRenameCommit(chat.id)}
                                className="h-7 text-sm px-2 py-0 border-primary/50"
                                onClick={(e) => e.preventDefault()}
                              />
                            ) : (
                              <span
                                className={`truncate text-sm font-medium flex-1 ${isAiNamed(chat.title) ? 'italic text-muted-foreground/80' : ''}`}
                                onDoubleClick={(e) => {
                                  if (isIncognito) return;
                                  e.preventDefault();
                                  setEditingSessionId(chat.id);
                                  setEditingTitle(chat.title);
                                }}
                              >
                                {chat.title}
                              </span>
                            )}
                            {!isIncognito && (
                              <div className="hidden group-hover:flex items-center gap-1 ml-auto">
                                <div role="button" className="h-6 w-6 text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors" onClick={(e) => handlePinChat(chat.id, e)}>
                                  <Pin className="h-3.5 w-3.5" />
                                </div>
                                <div role="button" className="h-6 w-6 text-muted-foreground hover:text-destructive flex items-center justify-center transition-colors" onClick={(e) => handleDeleteChat(chat.id, e)}>
                                  <Trash2 className="h-3.5 w-3.5" />
                                </div>
                              </div>
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              )}
            </>
          );
        })()}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-muted-foreground/10">
        <DropdownMenu>
          <DropdownMenuTrigger className={buttonVariants({ variant: "ghost", className: "w-full justify-start gap-3 h-12 px-2 rounded-xl hover:bg-muted/50 transition-colors" })}>
            <Avatar className="h-8 w-8 rounded-lg border border-muted-foreground/20">
              <AvatarImage src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces" alt="User" />
              <AvatarFallback className="rounded-lg bg-primary/10 text-primary">U</AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start flex-1 overflow-hidden">
              <span className="text-sm font-medium truncate w-full text-left">{profileName}</span>
              <span className="text-xs text-muted-foreground truncate w-full text-left">Pro Plan</span>
            </div>
            <div className="p-1.5 rounded-md hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60 transition-colors">
              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-lg border-muted-foreground/20">
            <DropdownMenuItem className="gap-2 p-2 cursor-pointer rounded-lg" onClick={() => setIsProfileOpen(true)}>
              <User className="h-4 w-4 text-muted-foreground" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 p-2 cursor-pointer rounded-lg" onClick={() => setIsSettingsOpen(true)}>
              <Settings className="h-4 w-4 text-muted-foreground" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 p-2 cursor-pointer rounded-lg text-destructive focus:text-destructive focus:bg-destructive/10" onClick={() => {
              setRecentChats([]);
              setMessages([]);
              setProfileName('Jane Doe');
              setProfileEmail('jane.doe@example.com');
              toast.success('Logged out');
            }}>
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>

      {/* Custom Edge Controller */}
      <TooltipProvider delayDuration={400}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="sidebar-rail-handle absolute right-[-8px] top-0 bottom-0 w-4 z-50 cursor-col-resize group/rail">
              <div 
                className="sidebar-edge-btn absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-10 bg-muted border border-muted-foreground/20 rounded-full flex items-center justify-center opacity-0 scale-90 transition-all duration-200 hover:bg-accent hover:border-primary/50 cursor-pointer shadow-md"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSidebar();
                }}
              >
                <ChevronLeft className={cn("h-3 w-3 text-muted-foreground transition-transform duration-300", state === "collapsed" && "rotate-180")} />
              </div>
              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-muted-foreground/10 group-hover/rail:bg-primary/30 transition-colors" />
            </div>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-popover/90 backdrop-blur-md border-white/10 px-3 py-2 shadow-2xl">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold flex items-center justify-between gap-4">
                Click to collapse <span className="opacity-50 font-mono text-[10px]">Ctrl+B</span>
              </span>
              <span className="text-[10px] text-muted-foreground">Drag to resize</span>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <SidebarRail className="opacity-0 pointer-events-none" />
    </Sidebar>
  );
};
