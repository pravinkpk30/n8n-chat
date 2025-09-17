"use client"

import { useState, useRef, useEffect } from "react"
import { ChatMessage } from "@/components/chat-message"
import { ChatInput, type MessageWithFiles } from "@/components/chat-input"
import { TypingIndicator } from "@/components/typing-indicator"
import { ExportDialog } from "@/components/export-dialog"
import { KeyboardShortcutsDialog } from "@/components/keyboard-shortcuts-dialog"
import { Sidebar } from "@/components/sidebar"
import { UserProfileDropdown } from "@/components/user-profile"
import { Button } from "@/components/ui/button"
import { Moon, Sun, Download, Keyboard } from "lucide-react"
import { useChatStorage } from "@/hooks/use-chat-storage"
import { useUserProfile } from "@/hooks/use-user-profile"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"
import type { UploadedFile } from "@/components/file-upload"

export interface Message {
  id: string
  content: string
  isUser: boolean
  timestamp: Date
  isError?: boolean
  files?: UploadedFile[]
}

export default function ChatPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [replyToMessage, setReplyToMessage] = useState<string | null>(null)
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatInputRef = useRef<HTMLTextAreaElement>(null)

  const {
    chatSessions,
    currentChatId,
    messages,
    saveMessages,
    saveCurrentChatId,
    loadMessagesForChat,
    createNewChat,
    updateChatSession,
    deleteChatSession,
    clearAllHistory,
  } = useChatStorage()

  const { userProfile, updateProfile } = useUserProfile()

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null
    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.classList.toggle("dark", savedTheme === "dark")
    }
  }, [])

  const shortcuts = useKeyboardShortcuts({
    shortcuts: [
      {
        key: "n",
        ctrlKey: true,
        action: handleNewChat,
        description: "Start new chat",
        category: "Navigation",
      },
      {
        key: "k",
        ctrlKey: true,
        action: () => document.querySelector<HTMLTextAreaElement>('[placeholder*="Type your message"]')?.focus(),
        description: "Focus message input",
        category: "Navigation",
      },
      {
        key: "e",
        ctrlKey: true,
        action: () => {
          const exportButton = document.querySelector("[data-export-trigger]") as HTMLButtonElement
          exportButton?.click()
        },
        description: "Export current chat",
        category: "Actions",
      },
      {
        key: "d",
        ctrlKey: true,
        action: toggleTheme,
        description: "Toggle dark/light mode",
        category: "Interface",
      },
      {
        key: "/",
        ctrlKey: true,
        action: () => {
          const shortcutsButton = document.querySelector("[data-shortcuts-trigger]") as HTMLButtonElement
          shortcutsButton?.click()
        },
        description: "Show keyboard shortcuts",
        category: "Help",
      },
      {
        key: "Escape",
        action: () => setReplyToMessage(null),
        description: "Cancel reply",
        category: "Actions",
      },
      {
        key: "ArrowUp",
        ctrlKey: true,
        action: () => {
          const currentIndex = chatSessions.findIndex((s) => s.id === currentChatId)
          if (currentIndex > 0) {
            handleSelectChat(chatSessions[currentIndex - 1].id)
          }
        },
        description: "Previous chat",
        category: "Navigation",
      },
      {
        key: "ArrowDown",
        ctrlKey: true,
        action: () => {
          const currentIndex = chatSessions.findIndex((s) => s.id === currentChatId)
          if (currentIndex < chatSessions.length - 1) {
            handleSelectChat(chatSessions[currentIndex + 1].id)
          }
        },
        description: "Next chat",
        category: "Navigation",
      },
    ],
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  useEffect(() => {
    // Set up ARIA live region for screen readers
    const liveRegion = document.createElement("div")
    liveRegion.setAttribute("aria-live", "polite")
    liveRegion.setAttribute("aria-atomic", "true")
    liveRegion.className = "sr-only"
    liveRegion.id = "chat-announcements"
    document.body.appendChild(liveRegion)

    return () => {
      const existingRegion = document.getElementById("chat-announcements")
      if (existingRegion) {
        document.body.removeChild(existingRegion)
      }
    }
  }, [])

  // Announce new messages to screen readers
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1]
      const liveRegion = document.getElementById("chat-announcements")
      if (liveRegion && !lastMessage.isUser) {
        liveRegion.textContent = `New message from assistant: ${lastMessage.content}`
      }
    }
  }, [messages])

  const handleSendMessage = async (messageData: MessageWithFiles) => {
    const { text, files } = messageData

    let finalText = text
    if (replyToMessage) {
      finalText = `Replying to: "${replyToMessage.substring(0, 50)}${replyToMessage.length > 50 ? "..." : ""}"\n\n${text}`
      setReplyToMessage(null)
    }

    setIsLoading(true)
    setIsTyping(true)

    const userMessage: Message = {
      id: Date.now().toString(),
      content: finalText,
      isUser: true,
      timestamp: new Date(),
      files: files.length > 0 ? files : undefined,
    }

    const updatedMessages = [...messages, userMessage]
    saveMessages(updatedMessages)

    setTimeout(() => {
      if (isLoading) {
        setIsTyping(true)
      }
    }, 500)

    let chatId = currentChatId
    if (messages.length === 0 && !currentChatId) {
      const titleText = text || (files.length > 0 ? `File: ${files[0].name}` : "New Chat")
      chatId = createNewChat(titleText)
    }

    try {
      const generateUUID = () => {
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0
          const v = c == "x" ? r : (r & 0x3) | 0x8
          return v.toString(16)
        })
      }

      const payload = {
        action: "sendMessage",
        sessionId: generateUUID(),
        chatInput: finalText,
      }

      // Add files to payload if present
      if (files.length > 0) {
        payload.files = files.map((file) => ({
          name: file.name,
          type: file.type,
          size: file.size,
          data: file.preview || null,
        }))
      }

      console.log("[v0] Sending request to API proxy:", {
        url: "/api/chat",
        method: "POST",
        payload: payload,
      })

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      console.log("[v0] Response status:", response.status)
      console.log("[v0] Response headers:", Object.fromEntries(response.headers.entries()))

      if (!response.ok) {
        const errorData = await response.json()
        console.log("[v0] Error response body:", errorData)
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log("[v0] Response data:", data)
      
      // Simulate typing delay
      const minTypingTime = 800 // Minimum time to show typing indicator (ms)
      const startTime = Date.now()
      
      // Process the response
      await new Promise((resolve) => {
        const timeElapsed = Date.now() - startTime
        const remainingTime = Math.max(0, minTypingTime - timeElapsed)
        setTimeout(resolve, remainingTime)
      })

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.output || data.reply || data.response || data.message || data.text || "No response received",
        isUser: false,
        timestamp: new Date(),
      }

      const finalMessages = [...updatedMessages, botMessage]
      saveMessages(finalMessages, chatId)

      if (chatId) {
        updateChatSession(chatId, {
          lastMessage: botMessage.content,
          messageCount: finalMessages.length,
        })
      }
      
      // Hide typing indicator after message is processed
      setIsTyping(false)
    } catch (error) {
      console.error("[v0] API Error:", error)
      setIsTyping(false)

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `Failed to send message: ${error instanceof Error ? error.message : "Unknown error"}. Please try again.`,
        isUser: false,
        timestamp: new Date(),
        isError: true,
      }

      const finalMessages = [...updatedMessages, errorMessage]
      saveMessages(finalMessages, chatId)
    } finally {
      setIsLoading(false)
      // Don't set isTyping to false here - it's handled in the success/error cases
    }
  }

  const handleRetry = (messageId: string) => {
    const messageIndex = messages.findIndex((msg) => msg.id === messageId)
    if (messageIndex > 0) {
      const previousUserMessage = messages[messageIndex - 1]
      if (previousUserMessage.isUser) {
        const filteredMessages = messages.filter((msg) => msg.id !== messageId)
        saveMessages(filteredMessages)
        handleSendMessage({
          text: previousUserMessage.content,
          files: previousUserMessage.files || [],
        })
      }
    }
  }

  const handleReply = (content: string) => {
    setReplyToMessage(content)
    // Focus the input after setting reply
    setTimeout(() => {
      const input = document.querySelector<HTMLTextAreaElement>('[placeholder*="Type your message"]')
      input?.focus()
    }, 100)
  }

  function handleNewChat() {
    saveMessages([])
    saveCurrentChatId(null)
    setReplyToMessage(null)
  }

  const handleSelectChat = (chatId: string) => {
    console.log("[v0] Selecting chat:", chatId)

    // First, set the current chat ID
    saveCurrentChatId(chatId)

    // Then load the messages for this chat
    const chatMessages = loadMessagesForChat(chatId)

    // Clear any reply context
    setReplyToMessage(null)

    // Additional debugging to track state changes
    console.log("[v0] Chat selected:", chatId, "Messages loaded:", chatMessages.length)
    console.log(
      "[v0] Messages content:",
      chatMessages.map((m) => ({ id: m.id, content: m.content.substring(0, 50) })),
    )

    // Force a re-render by updating the messages state directly if needed
    setTimeout(() => {
      const currentMessages = loadMessagesForChat(chatId)
      console.log("[v0] Delayed check - Messages count:", currentMessages.length)
    }, 100)
  }

  const handleDeleteChat = (chatId: string) => {
    deleteChatSession(chatId)
  }

  const handleClearAllHistory = () => {
    clearAllHistory()
  }

  const handleSettings = () => {
    console.log("Settings clicked")
  }

  const handleLogout = () => {
    clearAllHistory()
    localStorage.clear()
    console.log("Logout clicked - all data cleared")
  }

  function toggleTheme() {
    const newTheme = theme === "dark" ? "light" : "dark"
    setTheme(newTheme)
    localStorage.setItem("theme", newTheme)
    document.documentElement.classList.toggle("dark", newTheme === "dark")
  }

  const currentChat = chatSessions.find((s) => s.id === currentChatId)

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        chatSessions={chatSessions}
        currentChatId={currentChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onClearAllHistory={handleClearAllHistory}
        onSettings={handleSettings}
        onLogout={handleLogout}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M8 12C8 9.79086 9.79086 8 12 8C14.2091 8 16 9.79086 16 12C16 14.2091 14.2091 16 12 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 8V4M12 16V20M8 12H4M20 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="12" cy="12" r="2" fill="currentColor"/>
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
                NeuralChat
                {currentChatId && (
                  <span className="text-sm font-normal text-muted-foreground">
                    • {chatSessions.find((s) => s.id === currentChatId)?.title || "Chat"}
                  </span>
                )}
              </h1>
              <p className="text-sm text-muted-foreground">
                {isTyping ? "Assistant is thinking..." : "AI-powered neural network assistant"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ExportDialog
              messages={messages}
              chatSession={currentChat}
              trigger={
                <Button variant="outline" size="sm" data-export-trigger>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              }
            />
            <KeyboardShortcutsDialog
              shortcuts={shortcuts}
              trigger={
                <Button variant="outline" size="sm" data-shortcuts-trigger>
                  <Keyboard className="w-4 h-4 mr-2" />
                  Shortcuts
                </Button>
              }
            />
            <Button variant="outline" size="sm" onClick={toggleTheme} className="p-2 bg-transparent">
              {theme === "dark" ? <Sun className="w-4 w-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <UserProfileDropdown
              user={userProfile}
              onUpdateProfile={updateProfile}
              onSettings={handleSettings}
              onLogout={handleLogout}
            />
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4" role="log" aria-label="Chat messages">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <p className="text-lg mb-2">Welcome to NeuralChat</p>
                <p className="text-sm">Start a conversation with your AI assistant by typing a message or uploading files.</p>
                <p className="text-xs mt-4 text-muted-foreground">
                  Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Ctrl + /</kbd> to see keyboard shortcuts
                </p>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onRetry={message.isError ? () => handleRetry(message.id) : undefined}
                onReply={handleReply}
              />
            ))
          )}

          <TypingIndicator isVisible={isTyping} userName="Assistant" />

          <div ref={messagesEndRef} />
        </div>

        {/* Reply Context */}
        {replyToMessage && (
          <div className="px-4 py-2 bg-muted/50 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground">Replying to:</p>
                <p className="text-sm truncate">{replyToMessage}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReplyToMessage(null)}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                aria-label="Cancel reply"
              >
                ×
              </Button>
            </div>
          </div>
        )}

        {/* Chat Input */}
        <div className="border-t border-border bg-card p-4">
          <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
        </div>
      </div>
    </div>
  )
}
