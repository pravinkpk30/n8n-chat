"use client"

import type React from "react"

import { useState, useRef, type KeyboardEvent } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { FileUpload, type UploadedFile } from "@/components/file-upload"
import { Send, Paperclip, X } from "lucide-react"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"

export interface MessageWithFiles {
  text: string
  files: UploadedFile[]
}

interface ChatInputProps {
  onSendMessage: (message: MessageWithFiles) => void
  disabled?: boolean
}

export function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
  const [message, setMessage] = useState("")
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [showFileUpload, setShowFileUpload] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    const trimmedMessage = message.trim()
    const validFiles = uploadedFiles.filter((file) => !file.error)

    if ((trimmedMessage || validFiles.length > 0) && !disabled) {
      onSendMessage({
        text: trimmedMessage,
        files: validFiles,
      })
      setMessage("")
      setUploadedFiles([])
      setShowFileUpload(false)

      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto"
      }
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)

    // Auto-resize textarea
    const textarea = e.target
    textarea.style.height = "auto"
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px"
  }

  const handleFilesSelected = (newFiles: UploadedFile[]) => {
    setUploadedFiles((prev) => [...prev, ...newFiles])
  }

  const handleFileRemove = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== fileId))
  }

  const toggleFileUpload = () => {
    setShowFileUpload(!showFileUpload)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) {
      setIsDragOver(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    if (disabled) return

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      const fileArray = Array.from(files)
      const processedFiles: UploadedFile[] = fileArray.map((file) => ({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        file,
        name: file.name,
        size: file.size,
        type: file.type,
      }))

      setUploadedFiles((prev) => [...prev, ...processedFiles])
      setShowFileUpload(true)
    }
  }

  const hasContent = message.trim() || uploadedFiles.some((file) => !file.error)

  return (
    <div
      className={`space-y-3 ${isDragOver ? "bg-primary/5 border-2 border-dashed border-primary rounded-lg p-2" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* File Upload Section */}
      <Collapsible open={showFileUpload} onOpenChange={setShowFileUpload}>
        <CollapsibleContent>
          <div className="border rounded-lg p-4 bg-muted/30">
            <FileUpload
              onFilesSelected={handleFilesSelected}
              onFileRemove={handleFileRemove}
              uploadedFiles={uploadedFiles}
              disabled={disabled}
              maxFiles={5}
              maxFileSize={10}
            />
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Main Input Area */}
      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-2">
          {/* File attachment indicator */}
          {uploadedFiles.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded px-2 py-1">
              <Paperclip className="w-3 h-3" />
              <span>{uploadedFiles.length} file(s) attached</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setUploadedFiles([])}
                className="h-4 w-4 p-0 ml-auto text-muted-foreground hover:text-destructive"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          )}

          <div className="flex items-end gap-2">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder={
                isDragOver
                  ? "Drop files here or type your message..."
                  : "Type your message... (Press Enter to send, Shift+Enter for new line)"
              }
              disabled={disabled}
              className="min-h-[44px] max-h-[120px] resize-none"
              rows={1}
            />

            {/* File Upload Toggle Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleFileUpload}
              disabled={disabled}
              className="h-11 px-3 bg-transparent hover:cursor-pointer"
              title="Attach files"
            >
              <Paperclip className="h-4 w-4" />
              <span className="sr-only">Attach files</span>
            </Button>
          </div>
        </div>

        {/* Send Button */}
        <Button onClick={handleSend} disabled={!hasContent || disabled} size="sm" className="h-11 px-3">
          <Send className="h-4 w-4" />
          <span className="sr-only">Send message</span>
        </Button>
      </div>
    </div>
  )
}
