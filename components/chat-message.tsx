"use client"

import type { Message } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageStatus, type MessageStatus as MessageStatusType } from "@/components/message-status"
import {
  RefreshCw,
  AlertCircle,
  Download,
  FileText,
  ImageIcon,
  File,
  Video,
  Music,
  Archive,
  Eye,
  Copy,
  Reply,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "@/hooks/use-toast"

interface ChatMessageProps {
  message: Message
  onRetry?: () => void
  onReply?: (content: string) => void
}

export function ChatMessage({ message, onRetry, onReply }: ChatMessageProps) {
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <ImageIcon className="w-4 h-4" />
    if (type.startsWith("video/")) return <Video className="w-4 h-4" />
    if (type.startsWith("audio/")) return <Music className="w-4 h-4" />
    if (type.includes("pdf")) return <FileText className="w-4 h-4" />
    if (type.includes("zip") || type.includes("rar")) return <Archive className="w-4 h-4" />
    return <File className="w-4 h-4" />
  }

  const handleFileDownload = (file: any) => {
    const url = URL.createObjectURL(file.file)
    const a = document.createElement("a")
    a.href = url
    a.download = file.name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleImagePreview = (preview: string) => {
    setPreviewImage(preview)
  }

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(message.content)
    toast({
      title: "Copied to clipboard",
      description: "Message content has been copied to your clipboard.",
    })
  }

  const handleReplyToMessage = () => {
    if (onReply) {
      onReply(message.content)
    }
  }

  const getMessageStatus = (): MessageStatusType => {
    if (message.isError) return "failed"
    if (message.isUser) {
      // Simulate status progression for user messages
      const now = Date.now()
      const messageTime = message.timestamp.getTime()
      const timeDiff = now - messageTime

      if (timeDiff < 1000) return "sending"
      if (timeDiff < 3000) return "sent"
      if (timeDiff < 10000) return "delivered"
      return "read"
    }
    return "delivered" // Bot messages are always delivered
  }

  return (
    <>
      <div
        className={cn(
          "group flex w-full animate-in slide-in-from-bottom-2 duration-300",
          message.isUser ? "justify-end" : "justify-start",
        )}
      >
        <div
          className={cn(
            "max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl rounded-xl p-4 relative ml-4 mr-4 transition-all duration-200",
            message.isError
              ? "bg-red-50 dark:bg-red-950 text-red-900 dark:text-red-100 border border-red-200 dark:border-red-800"
              : message.isUser
                ? "bg-blue-600 text-white shadow-md" // User message style
                : "bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 text-foreground border border-blue-100 dark:border-blue-800/50 shadow-sm backdrop-blur-sm",
          )}
        >
          <div className="absolute -top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-1 bg-background border rounded-md shadow-sm p-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyMessage}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                title="Copy message"
              >
                <Copy className="w-3 h-3" />
              </Button>
              {!message.isUser && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReplyToMessage}
                  className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                  title="Reply to message"
                >
                  <Reply className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {!message.isUser && !message.isError && (
              <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-medium">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                </svg>
                Assistant
              </div>
            )}
            {/* File attachments display */}
            {message.files && message.files.length > 0 && (
              <div className="space-y-2">
                {message.files.map((file) => (
                  <div
                    key={file.id}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded border",
                      message.isUser
                        ? "bg-primary-foreground/10 border-primary-foreground/20"
                        : "bg-background border-border",
                    )}
                  >
                    <div className="flex-shrink-0">
                      {file.preview ? (
                        <div className="relative">
                          <img
                            src={file.preview || "/placeholder.svg"}
                            alt={file.name}
                            className="w-12 h-12 rounded object-cover cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => handleImagePreview(file.preview!)}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute inset-0 w-full h-full p-0 opacity-0 hover:opacity-100 bg-black/50 text-white transition-opacity"
                            onClick={() => handleImagePreview(file.preview!)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <div
                          className={cn(
                            "w-12 h-12 rounded flex items-center justify-center",
                            message.isUser ? "bg-primary-foreground/20" : "bg-muted",
                          )}
                        >
                          {getFileIcon(file.type)}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium truncate",
                          message.isUser ? "text-white" : "text-foreground",
                        )}
                      >
                        {file.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className={cn("text-xs", message.isUser ? "text-white/70" : "text-muted-foreground")}>
                          {formatFileSize(file.size)}
                        </p>
                        {file.type && (
                          <Badge variant={message.isUser ? "secondary" : "outline"} className="text-xs">
                            {file.type.split("/")[1]?.toUpperCase() || "FILE"}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFileDownload(file)}
                      className={cn(
                        "flex-shrink-0 h-8 w-8 p-0",
                        message.isUser
                          ? "text-white/70 hover:text-white hover:bg-white/10"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                      title="Download file"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Message Text */}
            {message.content && (
              <p
                className={cn(
                  "text-sm leading-relaxed whitespace-pre-wrap break-words",
                  message.isUser
                    ? "text-white"
                    : message.isError
                      ? "text-red-900 dark:text-red-100"
                      : "text-foreground",
                )}
              >
                {message.content}
              </p>
            )}

            <div className="flex items-center justify-between">
              {message.isUser ? (
                <MessageStatus status={getMessageStatus()} timestamp={message.timestamp} />
              ) : (
                <span
                  className={cn(
                    "text-xs opacity-70",
                    message.isError ? "text-red-800 dark:text-red-200" : "text-muted-foreground",
                  )}
                >
                  {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              )}

              {message.isError && onRetry && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRetry}
                  className={cn(
                    "h-6 px-2 text-xs",
                    "text-red-900 dark:text-red-100 hover:bg-red-100 dark:hover:bg-red-900",
                  )}
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Retry
                </Button>
              )}
            </div>

            {message.isError && (
              <div className={cn("flex items-center gap-1 text-xs", "text-red-900 dark:text-red-100")}>
                <AlertCircle className="h-3 w-3" />
                <span>Message failed to send</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Preview Dialog */}
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>Image Preview</DialogTitle>
          </DialogHeader>
          <div className="p-6 pt-0">
            {previewImage && (
              <img
                src={previewImage || "/placeholder.svg"}
                alt="Preview"
                className="w-full h-auto max-h-[70vh] object-contain rounded"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
