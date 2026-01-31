'use client'

import { Moon, Sun, Monitor, Palette } from 'lucide-react'
import { useTheme, type ColorScheme } from '@/hooks/use-theme'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'

const COLOR_SCHEMES: { name: ColorScheme; label: string; color: string }[] = [
  { name: 'blue', label: 'Blue', color: 'bg-blue-500' },
  { name: 'purple', label: 'Purple', color: 'bg-purple-500' },
  { name: 'green', label: 'Green', color: 'bg-green-500' },
  { name: 'red', label: 'Red', color: 'bg-red-500' },
  { name: 'orange', label: 'Orange', color: 'bg-orange-500' },
  { name: 'slate', label: 'Slate', color: 'bg-slate-500' },
]

export function ThemeSelector() {
  const { theme, toggleMode, setColorScheme, resolvedMode } = useTheme()

  const getModeIcon = () => {
    if (theme.mode === 'light') return <Sun className="w-4 h-4" />
    if (theme.mode === 'dark') return <Moon className="w-4 h-4" />
    return <Monitor className="w-4 h-4" />
  }

  const getModeLabel = () => {
    if (theme.mode === 'light') return 'Light'
    if (theme.mode === 'dark') return 'Dark'
    return 'System'
  }

  return (
    <div className="flex items-center gap-2">
      {/* Mode Toggle */}
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleMode}
        title={`Theme: ${getModeLabel()}`}
        className="w-9 h-9 p-0"
      >
        {getModeIcon()}
      </Button>

      {/* Color Scheme Selector */}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            title="Color scheme"
            className="w-9 h-9 p-0"
          >
            <Palette className="w-4 h-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-3" align="end">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Color Scheme</h4>
            <div className="grid grid-cols-3 gap-2">
              {COLOR_SCHEMES.map(scheme => (
                <button
                  key={scheme.name}
                  onClick={() => {
                    setColorScheme(scheme.name)
                    // Force a visual update by flashing the button
                    const btn = event?.currentTarget
                    if (btn) btn.style.opacity = '0.5'
                    setTimeout(() => {
                      if (btn) btn.style.opacity = '1'
                    }, 100)
                  }}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-lg border-2 transition-all ${
                    theme.colorScheme === scheme.name
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-md ${scheme.color}`} />
                  <span className="text-xs text-muted-foreground">{scheme.label}</span>
                </button>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
