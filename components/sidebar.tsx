"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Plus, Trash2, Settings, LogOut, ChevronRight, ChevronDown, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ChatSession {
  id: string
  title: string
  lastMessage: string
  timestamp: Date
  messageCount: number
}

interface SidebarProps {
  chatSessions: ChatSession[]
  currentChatId: string | null
  onNewChat: () => void
  onSelectChat: (chatId: string) => void
  onDeleteChat: (chatId: string) => void
  onClearAllHistory: () => void
  onSettings: () => void
  onLogout: () => void
}

export function Sidebar({
  chatSessions,
  currentChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onClearAllHistory,
  onSettings,
  onLogout,
}: SidebarProps) {
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(true)

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return "Today"
    if (days === 1) return "Yesterday"
    if (days < 7) return `${days} days ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="w-64 h-full bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col shadow-sm">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-900 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-700 rounded-xl flex items-center justify-center border border-slate-600">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xl text-white">NeuralChat</h1>
            <p className="text-xs text-slate-300">AI-Powered Assistant</p>
          </div>
        </div>
      </div>

      <div className="p-4">
        <Button
          onClick={onNewChat}
          className="w-full justify-start gap-2 bg-slate-800 hover:bg-slate-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          variant="default"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </Button>
      </div>

      {/* Chat History */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="px-4 pb-2 flex-shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
            className="w-full justify-between p-2 h-8 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <span>Chat History</span>
            {isHistoryExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>
        </div>

        {isHistoryExpanded && (
          <ScrollArea className="flex-1 min-h-0 px-2 overflow-auto">
            <div className="space-y-1 pb-4 min-w-0">
              {chatSessions.length === 0 ? (
                <div className="px-2 py-4 text-center text-sm text-slate-500 dark:text-slate-400">
                  No chat history yet
                </div>
              ) : (
                chatSessions.map((session) => (
                  <div
                    key={session.id}
                    className={cn(
                      "group relative rounded-lg p-3 cursor-pointer transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:shadow-sm hover:scale-[1.01] min-w-0",
                      currentChatId === session.id &&
                        "bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700",
                    )}
                    onClick={() => onSelectChat(session.id)}
                  >
                    <div className="flex items-start justify-between min-w-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 break-words">
                          {session.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 break-words mt-1">
                          {session.lastMessage}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            {formatTimestamp(session.timestamp)}
                          </span>
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            {session.messageCount} messages
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteChat(session.id)
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 h-6 w-6 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer flex-shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        )}

        {/* Clear All History */}
        {chatSessions.length > 0 && (
          <div className="px-4 pb-2 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAllHistory}
              className="w-full justify-start gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear Chat History
            </Button>
          </div>
        )}
      </div>

      <Separator className="bg-slate-200 dark:bg-slate-700" />

      {/* Bottom Menu */}
      <div className="p-4 space-y-1 bg-slate-50/50 dark:bg-slate-900/50">
        <Button
          variant="ghost"
          size="sm"
          onClick={onSettings}
          className="w-full justify-start gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Settings className="w-4 h-4" />
          Settings
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onLogout}
          className="w-full justify-start gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}
