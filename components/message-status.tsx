"use client"

import { Check, CheckCheck, Clock, AlertCircle, Send } from "lucide-react"
import { cn } from "@/lib/utils"

export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed"

interface MessageStatusProps {
  status: MessageStatus
  timestamp: Date
  className?: string
}

export function MessageStatus({ status, timestamp, className }: MessageStatusProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const getStatusIcon = () => {
    switch (status) {
      case "sending":
        return <Clock className="w-3 h-3 animate-pulse" />
      case "sent":
        return <Check className="w-3 h-3" />
      case "delivered":
        return <CheckCheck className="w-3 h-3" />
      case "read":
        return <CheckCheck className="w-3 h-3 text-blue-500" />
      case "failed":
        return <AlertCircle className="w-3 h-3 text-destructive" />
      default:
        return <Send className="w-3 h-3" />
    }
  }

  const getStatusText = () => {
    switch (status) {
      case "sending":
        return "Sending..."
      case "sent":
        return "Sent"
      case "delivered":
        return "Delivered"
      case "read":
        return "Read"
      case "failed":
        return "Failed"
      default:
        return ""
    }
  }

  return (
    <div className={cn("flex items-center gap-1 text-xs opacity-70", className)}>
      <span>{formatTime(timestamp)}</span>
      <div className="flex items-center gap-1" title={getStatusText()}>
        {getStatusIcon()}
      </div>
    </div>
  )
}
