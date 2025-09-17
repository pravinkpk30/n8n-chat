"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Paperclip, X, FileText, ImageIcon, File, Video, Music, Archive, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export interface UploadedFile {
  id: string
  file: File
  name: string
  size: number
  type: string
  preview?: string
  uploadProgress?: number
  error?: string
}

interface FileUploadProps {
  onFilesSelected: (files: UploadedFile[]) => void
  onFileRemove: (fileId: string) => void
  uploadedFiles: UploadedFile[]
  maxFiles?: number
  maxFileSize?: number // in MB
  acceptedTypes?: string[]
  disabled?: boolean
}

const DEFAULT_ACCEPTED_TYPES = [
  "image/*",
  "text/*",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".zip",
  ".rar",
  "video/*",
  "audio/*",
]

export function FileUpload({
  onFilesSelected,
  onFileRemove,
  uploadedFiles,
  maxFiles = 5,
  maxFileSize = 10, // 10MB default
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  disabled = false,
}: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <ImageIcon className="w-4 h-4" />
    if (type.startsWith("video/")) return <Video className="w-4 h-4" />
    if (type.startsWith("audio/")) return <Music className="w-4 h-4" />
    if (type.includes("pdf")) return <FileText className="w-4 h-4" />
    if (type.includes("zip") || type.includes("rar")) return <Archive className="w-4 h-4" />
    return <File className="w-4 h-4" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const validateFile = (file: File): string | null => {
    if (file.size > maxFileSize * 1024 * 1024) {
      return `File size exceeds ${maxFileSize}MB limit`
    }

    const isAccepted = acceptedTypes.some((type) => {
      if (type.includes("*")) {
        const baseType = type.split("/")[0]
        return file.type.startsWith(baseType)
      }
      return file.type === type || file.name.toLowerCase().endsWith(type)
    })

    if (!isAccepted) {
      return "File type not supported"
    }

    return null
  }

  const processFiles = useCallback(
    (fileList: FileList) => {
      if (disabled) return

      const files = Array.from(fileList)
      const remainingSlots = maxFiles - uploadedFiles.length

      if (files.length > remainingSlots) {
        alert(`You can only upload ${remainingSlots} more file(s)`)
        return
      }

      const processedFiles: UploadedFile[] = []

      files.forEach((file) => {
        const error = validateFile(file)
        const fileId = Date.now().toString() + Math.random().toString(36).substr(2, 9)

        const uploadedFile: UploadedFile = {
          id: fileId,
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          error,
        }

        // Generate preview for images
        if (file.type.startsWith("image/") && !error) {
          const reader = new FileReader()
          reader.onload = (e) => {
            uploadedFile.preview = e.target?.result as string
            onFilesSelected([...processedFiles, uploadedFile])
          }
          reader.readAsDataURL(file)
        } else {
          processedFiles.push(uploadedFile)
        }
      })

      if (processedFiles.length > 0) {
        onFilesSelected(processedFiles)
      }
    },
    [disabled, maxFiles, uploadedFiles.length, onFilesSelected],
  )

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      processFiles(files)
    }
    // Reset input value to allow selecting the same file again
    event.target.value = ""
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
    if (!disabled) {
      setIsDragOver(true)
    }
  }

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    setIsDragOver(false)

    if (disabled) return

    const files = event.dataTransfer.files
    if (files) {
      processFiles(files)
    }
  }

  return (
    <div className="space-y-3">
      {/* File Upload Area */}
      <div
        className={cn(
          "relative border-2 border-dashed rounded-lg p-4 transition-colors",
          isDragOver && !disabled
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50",
          disabled && "opacity-50 cursor-not-allowed",
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedTypes.join(",")}
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled}
        />

        <div className="flex flex-col items-center justify-center text-center">
          <Paperclip className="w-8 h-8 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground mb-2">
            Drag and drop files here, or{" "}
            <Button
              variant="link"
              className="p-0 h-auto text-sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
            >
              browse
            </Button>
          </p>
          <p className="text-xs text-muted-foreground">
            Max {maxFiles} files, {maxFileSize}MB each
          </p>
        </div>
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            Attached Files ({uploadedFiles.length}/{maxFiles})
          </p>
          <div className="space-y-2">
            {uploadedFiles.map((file) => (
              <div
                key={file.id}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border bg-card",
                  file.error && "border-destructive bg-destructive/5",
                )}
              >
                {/* File Icon/Preview */}
                <div className="flex-shrink-0">
                  {file.preview ? (
                    <img
                      src={file.preview || "/placeholder.svg"}
                      alt={file.name}
                      className="w-10 h-10 rounded object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                      {getFileIcon(file.type)}
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                    {file.type && (
                      <Badge variant="secondary" className="text-xs">
                        {file.type.split("/")[1]?.toUpperCase() || "FILE"}
                      </Badge>
                    )}
                  </div>
                  {file.error && (
                    <div className="flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3 text-destructive" />
                      <p className="text-xs text-destructive">{file.error}</p>
                    </div>
                  )}
                  {file.uploadProgress !== undefined && file.uploadProgress < 100 && (
                    <Progress value={file.uploadProgress} className="mt-2 h-1" />
                  )}
                </div>

                {/* Remove Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onFileRemove(file.id)}
                  className="flex-shrink-0 h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                  disabled={disabled}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
