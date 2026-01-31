'use client'

import { Button } from '@/components/ui/button'
import { Printer } from 'lucide-react'

interface PrintButtonProps {
  disabled?: boolean
}

export default function PrintButton({ disabled = false }: PrintButtonProps) {
  const handlePrint = () => {
    window.print()
  }

  return (
    <Button
      onClick={handlePrint}
      disabled={disabled}
      variant="outline"
      size="sm"
      className="flex items-center gap-2 print:hidden"
      title="Print dashboard (Ctrl+P)"
    >
      <Printer className="w-4 h-4" />
      Print
    </Button>
  )
}
