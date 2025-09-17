"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface TypingIndicatorProps {
  isVisible: boolean
  userName?: string
  userAvatar?: string
}

export function TypingIndicator({ isVisible, userName = "Assistant", userAvatar }: TypingIndicatorProps) {
  if (!isVisible) return null

  return (
    <div className="flex justify-start animate-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center gap-3 max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl rounded-lg p-3 bg-muted text-muted-foreground mr-4">
        <Avatar className="w-6 h-6">
          <AvatarImage src={userAvatar || "/placeholder.svg"} alt={userName} />
          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
            {userName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="flex items-center space-x-1">
          <span className="text-sm text-muted-foreground">{userName} is typing</span>
          <div className="flex space-x-1 ml-2">
            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
            <div
              className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
              style={{ animationDelay: "0.1s" }}
            ></div>
            <div
              className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  )
}
