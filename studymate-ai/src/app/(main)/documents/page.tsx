"use client"

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PPTGenerator } from '@/components/documents/PPTGenerator'
import { ReportGenerator } from '@/components/documents/ReportGenerator'
import { LetterGenerator } from '@/components/documents/LetterGenerator'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { Presentation, FileText, Mail, BookOpen } from 'lucide-react'
import { AcademicSearch } from '@/components/academic/AcademicSearch'

export default function DocumentsPage() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col md:ml-64">
        <Header user={null} />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">문서 생성</h1>
            
            <Tabs defaultValue="ppt" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="ppt" className="gap-2">
                  <Presentation className="h-4 w-4" />
                  PPT
                </TabsTrigger>
                <TabsTrigger value="report" className="gap-2">
                  <FileText className="h-4 w-4" />
                  보고서
                </TabsTrigger>
                <TabsTrigger value="letter" className="gap-2">
                  <Mail className="h-4 w-4" />
                  편지
                </TabsTrigger>
                <TabsTrigger value="academic" className="gap-2">
                  <BookOpen className="h-4 w-4" />
                  학술검색
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="ppt" className="mt-6">
                <PPTGenerator />
              </TabsContent>
              
              <TabsContent value="report" className="mt-6">
                <ReportGenerator />
              </TabsContent>
              
              <TabsContent value="letter" className="mt-6">
                <LetterGenerator />
              </TabsContent>
              
              <TabsContent value="academic" className="mt-6">
                <AcademicSearch />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}