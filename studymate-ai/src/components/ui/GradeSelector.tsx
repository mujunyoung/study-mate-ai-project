"use client"

import { GradeLevel } from '@/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { GraduationCap } from 'lucide-react'

interface GradeSelectorProps {
  value: GradeLevel
  onValueChange: (value: GradeLevel) => void
}

export function GradeSelector({ value, onValueChange }: GradeSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <GraduationCap className="h-4 w-4 text-muted-foreground" />
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="w-[120px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="middle">중학생</SelectItem>
          <SelectItem value="high">고등학생</SelectItem>
          <SelectItem value="university">대학생</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}