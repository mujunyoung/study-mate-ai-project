"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Calendar as CalendarIcon, Clock, CheckCircle2, Circle, AlertCircle, Trash2 } from 'lucide-react'
import { Task } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface TaskManagerProps {
  userId?: string
}

export function TaskManager({ userId }: TaskManagerProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority'],
    due_date: undefined as Date | undefined,
    status: 'pending' as Task['status']
  })

  const supabase = createClient()

  useEffect(() => {
    if (userId) {
      loadTasks()
    }
  }, [userId])

  const loadTasks = async () => {
    if (!userId) return
    
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error('Error loading tasks:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!userId || !formData.title) return

    try {
      if (editingTask) {
        const { error } = await (supabase as any)
          .from('tasks')
          .update({
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            due_date: formData.due_date?.toISOString(),
            status: formData.status
          })
          .eq('id', editingTask.id)

        if (error) throw error
      } else {
        const { error } = await (supabase as any)
          .from('tasks')
          .insert({
            user_id: userId,
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            due_date: formData.due_date?.toISOString(),
            status: formData.status
          })

        if (error) throw error
      }

      await loadTasks()
      setIsDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error saving task:', error)
    }
  }

  const deleteTask = async (taskId: string) => {
    try {
      const { error } = await (supabase as any)
        .from('tasks')
        .delete()
        .eq('id', taskId)

      if (error) throw error
      await loadTasks()
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  const updateTaskStatus = async (taskId: string, status: Task['status']) => {
    try {
      const { error } = await (supabase as any)
        .from('tasks')
        .update({ status })
        .eq('id', taskId)

      if (error) throw error
      await loadTasks()
    } catch (error) {
      console.error('Error updating task status:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      due_date: undefined,
      status: 'pending'
    })
    setEditingTask(null)
  }

  const openEditDialog = (task: Task) => {
    setEditingTask(task)
    setFormData({
      title: task.title,
      description: task.description,
      priority: task.priority,
      due_date: task.due_date ? new Date(task.due_date) : undefined,
      status: task.status
    })
    setIsDialogOpen(true)
  }

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500'
      case 'high': return 'bg-orange-500'
      case 'medium': return 'bg-yellow-500'
      case 'low': return 'bg-green-500'
    }
  }

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case 'in_progress': return <Clock className="h-5 w-5 text-blue-500" />
      default: return <Circle className="h-5 w-5 text-gray-400" />
    }
  }

  const tasksByStatus = {
    pending: tasks.filter(t => t.status === 'pending'),
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    completed: tasks.filter(t => t.status === 'completed')
  }

  if (!userId) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">로그인이 필요합니다</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-muted-foreground">
            전체 {tasks.length}개 | 완료 {tasksByStatus.completed.length}개
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setIsDialogOpen(true) }}>
              <Plus className="mr-2 h-4 w-4" />
              새 과제
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTask ? '과제 수정' : '새 과제 추가'}</DialogTitle>
              <DialogDescription>
                과제 정보를 입력하세요
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">제목</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="과제 제목"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">설명</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="과제 설명"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>우선순위</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value: Task['priority']) => 
                      setFormData({ ...formData, priority: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">낮음</SelectItem>
                      <SelectItem value="medium">보통</SelectItem>
                      <SelectItem value="high">높음</SelectItem>
                      <SelectItem value="urgent">긴급</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>상태</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: Task['status']) => 
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">대기중</SelectItem>
                      <SelectItem value="in_progress">진행중</SelectItem>
                      <SelectItem value="completed">완료</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>마감일</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.due_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.due_date ? (
                        format(formData.due_date, 'PPP', { locale: ko })
                      ) : (
                        <span>날짜 선택</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.due_date}
                      onSelect={(date) => setFormData({ ...formData, due_date: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  취소
                </Button>
                <Button onClick={handleSubmit}>
                  {editingTask ? '수정' : '추가'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">대기중</CardTitle>
            <CardDescription>{tasksByStatus.pending.length}개</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {tasksByStatus.pending.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => openEditDialog(task)}
                onDelete={() => deleteTask(task.id)}
                onStatusChange={(status) => updateTaskStatus(task.id, status)}
                getPriorityColor={getPriorityColor}
                getStatusIcon={getStatusIcon}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">진행중</CardTitle>
            <CardDescription>{tasksByStatus.in_progress.length}개</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {tasksByStatus.in_progress.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => openEditDialog(task)}
                onDelete={() => deleteTask(task.id)}
                onStatusChange={(status) => updateTaskStatus(task.id, status)}
                getPriorityColor={getPriorityColor}
                getStatusIcon={getStatusIcon}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">완료</CardTitle>
            <CardDescription>{tasksByStatus.completed.length}개</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {tasksByStatus.completed.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => openEditDialog(task)}
                onDelete={() => deleteTask(task.id)}
                onStatusChange={(status) => updateTaskStatus(task.id, status)}
                getPriorityColor={getPriorityColor}
                getStatusIcon={getStatusIcon}
              />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function TaskCard({ 
  task, 
  onEdit, 
  onDelete, 
  onStatusChange,
  getPriorityColor,
  getStatusIcon
}: {
  task: Task
  onEdit: () => void
  onDelete: () => void
  onStatusChange: (status: Task['status']) => void
  getPriorityColor: (priority: Task['priority']) => string
  getStatusIcon: (status: Task['status']) => React.ReactElement
}) {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onEdit}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              {getStatusIcon(task.status)}
              <h4 className="font-medium line-clamp-1">{task.title}</h4>
            </div>
            {task.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                {task.description}
              </p>
            )}
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={cn("text-xs", getPriorityColor(task.priority), "text-white")}>
                {task.priority === 'urgent' ? '긴급' : 
                 task.priority === 'high' ? '높음' :
                 task.priority === 'medium' ? '보통' : '낮음'}
              </Badge>
              {task.due_date && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <CalendarIcon className="h-3 w-3" />
                  {format(new Date(task.due_date), 'MM/dd')}
                </span>
              )}
            </div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}