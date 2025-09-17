"use client"

import { useState, useEffect } from "react"
import type { UserProfile } from "@/components/user-profile"

const STORAGE_KEY = "chatflow_user_profile"

const DEFAULT_PROFILE: UserProfile = {
  id: "1",
  name: "John Doe",
  email: "john.doe@example.com",
  joinDate: new Date("2024-01-15"),
}

export function useUserProfile() {
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE)

  // Load profile from localStorage on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(STORAGE_KEY)
      if (savedProfile) {
        const profile = JSON.parse(savedProfile)
        setUserProfile({
          ...profile,
          joinDate: new Date(profile.joinDate),
        })
      }
    } catch (error) {
      console.error("Error loading user profile from localStorage:", error)
    }
  }, [])

  // Save profile to localStorage
  const updateProfile = (updates: Partial<UserProfile>) => {
    const updatedProfile = { ...userProfile, ...updates }
    setUserProfile(updatedProfile)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProfile))
  }

  // Reset profile to default
  const resetProfile = () => {
    const newProfile = { ...DEFAULT_PROFILE, joinDate: new Date() }
    setUserProfile(newProfile)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProfile))
  }

  return {
    userProfile,
    updateProfile,
    resetProfile,
  }
}
