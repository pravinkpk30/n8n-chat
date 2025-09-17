"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, FileText, Code } from "lucide-react"
import type { Message } from "@/app/page"
import type { ChatSession } from "@/components/sidebar"

interface ExportDialogProps {
  messages: Message[]
  chatSession?: ChatSession
  trigger?: React.ReactNode
}

type ExportFormat = "txt" | "json" | "html" | "csv"

export function ExportDialog({ messages, chatSession, trigger }: ExportDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [format, setFormat] = useState<ExportFormat>("txt")
  const [includeTimestamps, setIncludeTimestamps] = useState(true)
  const [includeFiles, setIncludeFiles] = useState(true)
  const [includeMetadata, setIncludeMetadata] = useState(false)

  const formatMessages = (format: ExportFormat) => {
    const chatTitle = chatSession?.title || "Chat Export"
    const exportDate = new Date().toISOString()

    switch (format) {
      case "txt":
        let txtContent = `${chatTitle}\n`
        txtContent += `Exported on: ${new Date().toLocaleString()}\n`
        txtContent += `Total messages: ${messages.length}\n`
        txtContent += "=".repeat(50) + "\n\n"

        messages.forEach((message) => {
          const timestamp = includeTimestamps ? `[${message.timestamp.toLocaleString()}] ` : ""
          const sender = message.isUser ? "You" : "Assistant"
          txtContent += `${timestamp}${sender}: ${message.content}\n`

          if (includeFiles && message.files?.length) {
            message.files.forEach((file) => {
              txtContent += `  📎 Attachment: ${file.name} (${file.type})\n`
            })
          }
          txtContent += "\n"
        })
        return txtContent

      case "json":
        const jsonData = {
          title: chatTitle,
          exportDate,
          messageCount: messages.length,
          messages: messages.map((msg) => ({
            id: msg.id,
            content: msg.content,
            isUser: msg.isUser,
            timestamp: msg.timestamp.toISOString(),
            ...(includeFiles &&
              msg.files && { files: msg.files.map((f) => ({ name: f.name, type: f.type, size: f.size })) }),
            ...(includeMetadata && { isError: msg.isError }),
          })),
        }
        return JSON.stringify(jsonData, null, 2)

      case "html":
        let htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${chatTitle}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { border-bottom: 2px solid #e5e7eb; padding-bottom: 20px; margin-bottom: 30px; }
        .message { margin-bottom: 20px; padding: 15px; border-radius: 8px; }
        .user { background-color: #3b82f6; color: white; margin-left: 20%; }
        .assistant { background-color: #f3f4f6; color: #374151; margin-right: 20%; }
        .timestamp { font-size: 0.8em; opacity: 0.7; margin-bottom: 5px; }
        .files { margin-top: 10px; font-size: 0.9em; }
        .file { background: rgba(0,0,0,0.1); padding: 5px 10px; border-radius: 4px; margin: 2px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>${chatTitle}</h1>
        <p>Exported on: ${new Date().toLocaleString()}</p>
        <p>Total messages: ${messages.length}</p>
    </div>
`
        messages.forEach((message) => {
          const messageClass = message.isUser ? "user" : "assistant"
          const sender = message.isUser ? "You" : "Assistant"

          htmlContent += `    <div class="message ${messageClass}">\n`
          if (includeTimestamps) {
            htmlContent += `        <div class="timestamp">${message.timestamp.toLocaleString()}</div>\n`
          }
          htmlContent += `        <strong>${sender}:</strong> ${message.content.replace(/\n/g, "<br>")}\n`

          if (includeFiles && message.files?.length) {
            htmlContent += `        <div class="files">\n`
            message.files.forEach((file) => {
              htmlContent += `            <div class="file">📎 ${file.name} (${file.type})</div>\n`
            })
            htmlContent += `        </div>\n`
          }
          htmlContent += `    </div>\n`
        })

        htmlContent += `</body>\n</html>`
        return htmlContent

      case "csv":
        let csvContent = "Timestamp,Sender,Message,Files\n"
        messages.forEach((message) => {
          const timestamp = message.timestamp.toISOString()
          const sender = message.isUser ? "User" : "Assistant"
          const content = `"${message.content.replace(/"/g, '""')}"`
          const files = message.files?.map((f) => f.name).join("; ") || ""
          csvContent += `${timestamp},${sender},${content},"${files}"\n`
        })
        return csvContent

      default:
        return ""
    }
  }

  const handleExport = () => {
    const content = formatMessages(format)
    const filename = `${chatSession?.title || "chat"}_${new Date().toISOString().split("T")[0]}.${format}`

    const blob = new Blob([content], {
      type:
        format === "json"
          ? "application/json"
          : format === "html"
            ? "text/html"
            : format === "csv"
              ? "text/csv"
              : "text/plain",
    })

    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setIsOpen(false)
  }

  const getFormatIcon = (format: ExportFormat) => {
    switch (format) {
      case "json":
        return <Code className="w-4 h-4" />
      case "html":
        return <Code className="w-4 h-4" />
      case "csv":
        return <FileText className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Chat
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Conversation
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="space-y-3">
            <Label className="text-sm font-medium">Export Format</Label>
            <RadioGroup value={format} onValueChange={(value) => setFormat(value as ExportFormat)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="txt" id="txt" />
                <Label htmlFor="txt" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="w-4 h-4" />
                  Plain Text (.txt)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="flex items-center gap-2 cursor-pointer">
                  <Code className="w-4 h-4" />
                  JSON (.json)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="html" id="html" />
                <Label htmlFor="html" className="flex items-center gap-2 cursor-pointer">
                  <Code className="w-4 h-4" />
                  HTML (.html)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="w-4 h-4" />
                  CSV (.csv)
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">Export Options</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox id="timestamps" checked={includeTimestamps} onCheckedChange={setIncludeTimestamps} />
                <Label htmlFor="timestamps" className="text-sm cursor-pointer">
                  Include timestamps
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="files" checked={includeFiles} onCheckedChange={setIncludeFiles} />
                <Label htmlFor="files" className="text-sm cursor-pointer">
                  Include file attachments info
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="metadata" checked={includeMetadata} onCheckedChange={setIncludeMetadata} />
                <Label htmlFor="metadata" className="text-sm cursor-pointer">
                  Include metadata (errors, IDs)
                </Label>
              </div>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-sm text-muted-foreground">
              <strong>{messages.length}</strong> messages will be exported
              {chatSession && (
                <>
                  {" "}
                  from <strong>"{chatSession.title}"</strong>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={messages.length === 0}>
            {getFormatIcon(format)}
            <span className="ml-2">Export</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
