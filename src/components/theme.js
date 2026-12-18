"use client"

import {faLightbulb, faLightbulbOn} from "@fortawesome/pro-light-svg-icons"
import {useEffect, useState} from "react"

import {Icon} from "./icon"
import {Select} from "./select"

const storageKey = "theme"

const useTheme = () => {
  const [theme, setTheme] = useState("dark")

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "dark")
  }, [])

  const switchTheme = (next) => {
    document.documentElement.dataset.theme = next
    setTheme(next)
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // Private mode: the theme just does not persist
    }
  }

  return [theme, switchTheme]
}

// Both icons are in the markup so the server render matches the saved theme
export const ThemeToggle = () => {
  const [theme, switchTheme] = useTheme()

  return (
    <button
      type="button"
      aria-label="Theme"
      className="flex w-[30px] cursor-pointer items-center justify-center"
      onClick={() => switchTheme(theme === "dark" ? "light" : "dark")}
    >
      <span className="light:hidden">
        <Icon icon={faLightbulb} className="text-5" />
      </span>
      <span className="hidden light:inline">
        <Icon icon={faLightbulbOn} className="text-5" />
      </span>
    </button>
  )
}

export const ThemeSelect = ({children}) => {
  const [theme, switchTheme] = useTheme()

  return (
    <Select value={theme} onChange={(e) => switchTheme(e.target.value)}>
      {children}
    </Select>
  )
}
