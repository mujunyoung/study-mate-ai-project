"use client"

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { GradeSelector } from '@/components/ui/GradeSelector'
import { getUser, updateProfile } from '@/lib/supabase/auth'
import { User, GradeLevel } from '@/types'
import { Loader2, Save, User as UserIcon, Bell, Shield, CreditCard } from 'lucide-react'

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    gradeLevel: 'high' as GradeLevel,
    notifications: true,
    darkMode: false
  })

  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
    const userData = await getUser()
    if (userData) {
      setUser(userData)
      setFormData({
        name: userData.name,
        gradeLevel: userData.grade_level,
        notifications: true,
        darkMode: false
      })
    }
  }

  const handleSave = async () => {
    if (!user) return
    
    setIsLoading(true)
    try {
      await updateProfile({
        name: formData.name,
        grade_level: formData.gradeLevel
      })
      await loadUser()
    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col md:ml-64">
        <Header user={user} />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold">설정</h1>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  프로필 설정
                </CardTitle>
                <CardDescription>
                  개인 정보를 관리합니다
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">이메일</Label>
                  <Input
                    id="email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="name">이름</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>학년</Label>
                  <GradeSelector
                    value={formData.gradeLevel}
                    onValueChange={(value) => setFormData({ ...formData, gradeLevel: value })}
                  />
                </div>
                
                <Button onClick={handleSave} disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      저장 중...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      저장
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  알림 설정
                </CardTitle>
                <CardDescription>
                  알림 옵션을 관리합니다
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>과제 알림</Label>
                    <p className="text-sm text-muted-foreground">
                      과제 마감일이 다가오면 알림을 받습니다
                    </p>
                  </div>
                  <Switch
                    checked={formData.notifications}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, notifications: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  구독 관리
                </CardTitle>
                <CardDescription>
                  현재 구독 플랜을 확인합니다
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-semibold">무료 플랜</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      기본 기능을 무료로 이용 중입니다
                    </p>
                    <ul className="mt-2 space-y-1 text-sm">
                      <li>✓ AI 채팅 (일 50회)</li>
                      <li>✓ 문서 생성 (일 10개)</li>
                      <li>✓ 과제 관리</li>
                    </ul>
                  </div>
                  
                  <Button className="w-full">
                    프리미엄으로 업그레이드
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  보안 설정
                </CardTitle>
                <CardDescription>
                  계정 보안을 관리합니다
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline">
                  비밀번호 변경
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}