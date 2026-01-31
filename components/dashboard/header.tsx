import { Bell, Settings, User, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import PrintButton from './print-button'
import { useTheme } from '@/hooks/use-theme'

export default function DashboardHeader() {
  const { theme, toggleMode } = useTheme()

  const getModeIcon = () => {
    if (theme.mode === 'light') return <Sun className="w-5 h-5" />
    if (theme.mode === 'dark') return <Moon className="w-5 h-5" />
    return <Sun className="w-5 h-5" />
  }

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-xs font-bold text-primary-foreground">TK</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Ticket Dashboard</h1>
            <p className="text-xs text-muted-foreground">Support Management System</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <PrintButton />
          <Button variant="ghost" size="icon" onClick={toggleMode} title="Toggle theme">
            {getModeIcon()}
          </Button>
          <Button variant="ghost" size="icon">
            <Bell className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <User className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
