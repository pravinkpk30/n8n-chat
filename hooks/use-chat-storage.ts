"use client"

import { useState, useEffect } from "react"
import type { Message } from "@/app/page"
import type { ChatSession } from "@/components/sidebar"

const STORAGE_KEYS = {
  CHAT_SESSIONS: "neuralchat_sessions",
  CURRENT_CHAT: "neuralchat_current_chat",
  ALL_MESSAGES: "neuralchat_all_messages",
}

export function useChatStorage() {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([])
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem(STORAGE_KEYS.CHAT_SESSIONS)
      const savedCurrentChat = localStorage.getItem(STORAGE_KEYS.CURRENT_CHAT)

      if (savedSessions) {
        const sessions = JSON.parse(savedSessions).map((session: any) => ({
          ...session,
          timestamp: new Date(session.timestamp),
        }))
        setChatSessions(sessions)
      }

      if (savedCurrentChat) {
        setCurrentChatId(savedCurrentChat)
        const chatMessages = loadMessagesForChatSync(savedCurrentChat)
        setMessages(chatMessages)
      }
    } catch (error) {
      console.error("Error loading chat data from localStorage:", error)
    }
  }, [])

  const loadMessagesForChatSync = (chatId: string): Message[] => {
    try {
      const allMessages = JSON.parse(localStorage.getItem(STORAGE_KEYS.ALL_MESSAGES) || "{}")
      const chatMessages = allMessages[chatId] || []
      return chatMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }))
    } catch (error) {
      console.error("Error loading messages for chat:", error)
      return []
    }
  }

  // Save chat sessions to localStorage
  const saveChatSessions = (sessions: ChatSession[]) => {
    setChatSessions(sessions)
    localStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(sessions))
  }

  // Save current chat ID to localStorage
  const saveCurrentChatId = (chatId: string | null) => {
    setCurrentChatId(chatId)
    if (chatId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_CHAT, chatId)
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_CHAT)
    }
  }

  const saveMessages = (msgs: Message[], chatId?: string) => {
    setMessages(msgs)
    const chatKey = chatId || currentChatId
    if (chatKey) {
      try {
        const allMessages = JSON.parse(localStorage.getItem(STORAGE_KEYS.ALL_MESSAGES) || "{}")
        allMessages[chatKey] = msgs
        localStorage.setItem(STORAGE_KEYS.ALL_MESSAGES, JSON.stringify(allMessages))
      } catch (error) {
        console.error("Error saving messages:", error)
      }
    }
  }

  // Load messages for a specific chat
  const loadMessagesForChat = (chatId: string): Message[] => {
    try {
      const chatMessages = loadMessagesForChatSync(chatId)
      console.log("[v0] Loading messages for chat", chatId, "- Found:", chatMessages.length, "messages")

      // Force state update
      setMessages([...chatMessages])

      // Additional debugging
      if (chatMessages.length === 0) {
        console.log("[v0] No messages found for chat", chatId)
        const allMessages = JSON.parse(localStorage.getItem(STORAGE_KEYS.ALL_MESSAGES) || "{}")
        console.log("[v0] All stored messages:", Object.keys(allMessages))
        console.log("[v0] Messages for this chat ID:", allMessages[chatId])
      }

      return chatMessages
    } catch (error) {
      console.error("[v0] Error loading messages for chat:", chatId, error)
      setMessages([])
      return []
    }
  }

  // Create a new chat session
  const createNewChat = (firstMessage: string): string => {
    const newChatId = Date.now().toString()
    const title = firstMessage.length > 30 ? firstMessage.substring(0, 30) + "..." : firstMessage

    const newSession: ChatSession = {
      id: newChatId,
      title,
      lastMessage: firstMessage,
      timestamp: new Date(),
      messageCount: 1,
    }

    const updatedSessions = [newSession, ...chatSessions]
    saveChatSessions(updatedSessions)
    saveCurrentChatId(newChatId)

    return newChatId
  }

  // Update an existing chat session
  const updateChatSession = (chatId: string, updates: Partial<ChatSession>) => {
    const updatedSessions = chatSessions.map((session) =>
      session.id === chatId ? { ...session, ...updates, timestamp: new Date() } : session,
    )
    saveChatSessions(updatedSessions)
  }

  // Delete a chat session
  const deleteChatSession = (chatId: string) => {
    const updatedSessions = chatSessions.filter((session) => session.id !== chatId)
    saveChatSessions(updatedSessions)

    // Remove messages for this chat
    try {
      const allMessages = JSON.parse(localStorage.getItem(STORAGE_KEYS.ALL_MESSAGES) || "{}")
      delete allMessages[chatId]
      localStorage.setItem(STORAGE_KEYS.ALL_MESSAGES, JSON.stringify(allMessages))
    } catch (error) {
      console.error("Error deleting chat messages:", error)
    }

    if (currentChatId === chatId) {
      saveCurrentChatId(null)
      setMessages([])
    }
  }

  // Clear all chat history
  const clearAllHistory = () => {
    saveChatSessions([])
    saveCurrentChatId(null)
    setMessages([])
    localStorage.removeItem(STORAGE_KEYS.ALL_MESSAGES)
  }

  return {
    chatSessions,
    currentChatId,
    messages,
    saveChatSessions,
    saveCurrentChatId,
    saveMessages,
    loadMessagesForChat,
    createNewChat,
    updateChatSession,
    deleteChatSession,
    clearAllHistory,
  }
}
