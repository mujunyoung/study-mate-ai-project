'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { GradeLevel } from '@/lib/llm/ollama-client';
import gradeManager, { GradeProfile } from '@/lib/gradeSystem/gradeManager';
import contentFilter from '@/lib/gradeSystem/contentFilters';
import vocabularyAdjuster from '@/lib/gradeSystem/vocabularyAdjuster';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  GraduationCap,
  BookOpen,
  School,
  Settings,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Target,
  Brain,
  Zap,
  FileText,
  MessageSquare,
  Globe,
  BarChart3
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface GradeSelectorProps {
  currentGrade: GradeLevel;
  onGradeChange: (grade: GradeLevel) => void;
  onSettingsChange?: (settings: GradeSettings) => void;
  showAdvanced?: boolean;
  disabled?: boolean;
}

export interface GradeSettings {
  grade: GradeLevel;
  autoDetect: boolean;
  vocabularyLevel: 'basic' | 'intermediate' | 'advanced' | 'academic';
  sentenceComplexity: 'simple' | 'moderate' | 'complex' | 'sophisticated';
  maxSentenceLength: number;
  citationStyle: 'none' | 'simple' | 'APA' | 'MLA';
  includeExamples: boolean;
  useEmojis: boolean;
  useVisualAids: boolean;
}

const gradeIcons = {
  middle: <School className="w-5 h-5" />,
  high: <BookOpen className="w-5 h-5" />,
  university: <GraduationCap className="w-5 h-5" />
};

const gradeColors = {
  middle: 'bg-blue-500',
  high: 'bg-purple-500',
  university: 'bg-green-500'
};

export function GradeSelector({
  currentGrade,
  onGradeChange,
  onSettingsChange,
  showAdvanced = false,
  disabled = false
}: GradeSelectorProps) {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(currentGrade);
  const [gradeProfile, setGradeProfile] = useState<GradeProfile>(
    gradeManager.getGradeProfile(currentGrade)
  );
  const [settings, setSettings] = useState<GradeSettings>({
    grade: currentGrade,
    autoDetect: true,
    vocabularyLevel: gradeProfile.characteristics.vocabularyLevel,
    sentenceComplexity: gradeProfile.characteristics.sentenceComplexity,
    maxSentenceLength: gradeProfile.characteristics.maxSentenceLength,
    citationStyle: gradeProfile.characteristics.citationStyle as 'none' | 'simple' | 'APA' | 'MLA',
    includeExamples: gradeProfile.characteristics.includeExamples,
    useEmojis: gradeProfile.contentGuidelines.useEmojis,
    useVisualAids: gradeProfile.contentGuidelines.useVisualAids
  });
  const [showCustomSettings, setShowCustomSettings] = useState(false);
  const [contentAnalysis, setContentAnalysis] = useState<{
    readability: number;
    appropriate: boolean;
    issues: string[];
  } | null>(null);

  useEffect(() => {
    const profile = gradeManager.getGradeProfile(selectedGrade);
    setGradeProfile(profile);
    
    // Update settings based on new profile
    setSettings(prev => ({
      ...prev,
      grade: selectedGrade,
      vocabularyLevel: profile.characteristics.vocabularyLevel,
      sentenceComplexity: profile.characteristics.sentenceComplexity,
      maxSentenceLength: profile.characteristics.maxSentenceLength,
      citationStyle: profile.characteristics.citationStyle as 'none' | 'simple' | 'APA' | 'MLA',
      includeExamples: profile.characteristics.includeExamples,
      useEmojis: profile.contentGuidelines.useEmojis,
      useVisualAids: profile.contentGuidelines.useVisualAids
    }));
  }, [selectedGrade]);

  const handleGradeSelect = useCallback((grade: GradeLevel) => {
    setSelectedGrade(grade);
    gradeManager.setGrade(grade, !settings.autoDetect);
    onGradeChange(grade);
    
    if (onSettingsChange) {
      onSettingsChange({ ...settings, grade });
    }
  }, [settings, onGradeChange, onSettingsChange]);

  const handleSettingChange = useCallback(<K extends keyof GradeSettings>(
    key: K,
    value: GradeSettings[K]
  ) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    if (key === 'autoDetect') {
      gradeManager.setAutoDetect(value as boolean);
    }
    
    if (onSettingsChange) {
      onSettingsChange(newSettings);
    }
  }, [settings, onSettingsChange]);

  const analyzeContent = useCallback((content: string) => {
    const appropriate = gradeManager.isContentAppropriate(content, selectedGrade);
    const vocabCheck = vocabularyAdjuster.isVocabularyAppropriate(content, selectedGrade);
    
    setContentAnalysis({
      readability: vocabularyAdjuster.calculateReadability
        ? vocabularyAdjuster.calculateReadability(content)
        : 50,
      appropriate: appropriate && vocabCheck.appropriate,
      issues: vocabCheck.issues
    });
  }, [selectedGrade]);

  return (
    <TooltipProvider>
      <div className="space-y-4">
        {/* Main Grade Selection */}
        <div className="grid grid-cols-3 gap-4">
          {(['middle', 'high', 'university'] as GradeLevel[]).map((grade) => {
            const profile = gradeManager.getGradeProfile(grade);
            const isSelected = selectedGrade === grade;
            
            return (
              <Card
                key={grade}
                className={`
                  cursor-pointer transition-all duration-200
                  ${isSelected ? 'ring-2 ring-primary shadow-lg scale-105' : 'hover:shadow-md hover:scale-102'}
                  ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                `}
                onClick={() => !disabled && handleGradeSelect(grade)}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-lg">
                    <div className="flex items-center gap-2">
                      {gradeIcons[grade]}
                      {profile.name}
                    </div>
                    {isSelected && (
                      <CheckCircle className="w-5 h-5 text-primary" />
                    )}
                  </CardTitle>
                  <CardDescription className="text-sm">
                    {profile.ageRange}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    {profile.description}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {grade === 'middle' && (
                      <>
                        <Badge variant="secondary" className="text-xs">
                          <Sparkles className="w-3 h-3 mr-1" />
                          이모지
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          <Target className="w-3 h-3 mr-1" />
                          예시 중심
                        </Badge>
                      </>
                    )}
                    {grade === 'high' && (
                      <>
                        <Badge variant="secondary" className="text-xs">
                          <Brain className="w-3 h-3 mr-1" />
                          균형잡힌
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          <FileText className="w-3 h-3 mr-1" />
                          인용 포함
                        </Badge>
                      </>
                    )}
                    {grade === 'university' && (
                      <>
                        <Badge variant="secondary" className="text-xs">
                          <GraduationCap className="w-3 h-3 mr-1" />
                          학술적
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          <Globe className="w-3 h-3 mr-1" />
                          전문 용어
                        </Badge>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Grade Profile Details */}
        <Collapsible open={showCustomSettings} onOpenChange={setShowCustomSettings}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
              <span className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                고급 설정
              </span>
              {showCustomSettings ? <ChevronUp /> : <ChevronDown />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4">
            <Tabs defaultValue="general" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="general">일반</TabsTrigger>
                <TabsTrigger value="content">콘텐츠</TabsTrigger>
                <TabsTrigger value="sources">자료</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-4">
                <div className="space-y-4">
                  {/* Auto-detect */}
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-detect" className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      자동 수준 감지
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="w-3 h-3 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>콘텐츠를 분석하여 적절한 학년 수준을 자동으로 결정합니다.</p>
                        </TooltipContent>
                      </Tooltip>
                    </Label>
                    <Switch
                      id="auto-detect"
                      checked={settings.autoDetect}
                      onCheckedChange={(checked) => handleSettingChange('autoDetect', checked)}
                      disabled={disabled}
                    />
                  </div>

                  {/* Vocabulary Level */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      어휘 수준
                    </Label>
                    <RadioGroup
                      value={settings.vocabularyLevel}
                      onValueChange={(value) => 
                        handleSettingChange('vocabularyLevel', value as GradeSettings['vocabularyLevel'])
                      }
                      disabled={disabled}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="basic" id="vocab-basic" />
                        <Label htmlFor="vocab-basic">기초</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="intermediate" id="vocab-intermediate" />
                        <Label htmlFor="vocab-intermediate">중급</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="advanced" id="vocab-advanced" />
                        <Label htmlFor="vocab-advanced">고급</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="academic" id="vocab-academic" />
                        <Label htmlFor="vocab-academic">학술</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Sentence Length */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      문장 최대 길이: {settings.maxSentenceLength}단어
                    </Label>
                    <Slider
                      value={[settings.maxSentenceLength]}
                      onValueChange={([value]) => handleSettingChange('maxSentenceLength', value)}
                      min={10}
                      max={50}
                      step={5}
                      disabled={disabled}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="content" className="space-y-4">
                <div className="space-y-4">
                  {/* Citation Style */}
                  <div className="space-y-2">
                    <Label>인용 형식</Label>
                    <RadioGroup
                      value={settings.citationStyle}
                      onValueChange={(value) => 
                        handleSettingChange('citationStyle', value as GradeSettings['citationStyle'])
                      }
                      disabled={disabled}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="none" id="cite-none" />
                        <Label htmlFor="cite-none">없음</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="simple" id="cite-simple" />
                        <Label htmlFor="cite-simple">간단한 형식</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="APA" id="cite-apa" />
                        <Label htmlFor="cite-apa">APA</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="MLA" id="cite-mla" />
                        <Label htmlFor="cite-mla">MLA</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Content Options */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="include-examples">예시 포함</Label>
                      <Switch
                        id="include-examples"
                        checked={settings.includeExamples}
                        onCheckedChange={(checked) => handleSettingChange('includeExamples', checked)}
                        disabled={disabled}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="use-emojis">이모지 사용</Label>
                      <Switch
                        id="use-emojis"
                        checked={settings.useEmojis}
                        onCheckedChange={(checked) => handleSettingChange('useEmojis', checked)}
                        disabled={disabled}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="use-visual">시각 자료 추천</Label>
                      <Switch
                        id="use-visual"
                        checked={settings.useVisualAids}
                        onCheckedChange={(checked) => handleSettingChange('useVisualAids', checked)}
                        disabled={disabled}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="sources" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium mb-2 block">추천 자료</Label>
                    <div className="flex flex-wrap gap-2">
                      {gradeProfile.characteristics.preferredSources.map((source, idx) => (
                        <Badge key={idx} variant="default" className="text-xs">
                          {source}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  {gradeProfile.characteristics.avoidSources.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium mb-2 block">제외 자료</Label>
                      <div className="flex flex-wrap gap-2">
                        {gradeProfile.characteristics.avoidSources.map((source, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {source}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CollapsibleContent>
        </Collapsible>

        {/* Content Analysis (if content provided) */}
        {contentAnalysis && (
          <Alert variant={contentAnalysis.appropriate ? "default" : "destructive"}>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>콘텐츠 분석</AlertTitle>
            <AlertDescription className="space-y-2 mt-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                <span>읽기 난이도: {contentAnalysis.readability.toFixed(0)}/100</span>
                <Progress value={contentAnalysis.readability} className="w-20" />
              </div>
              {!contentAnalysis.appropriate && (
                <div className="space-y-1">
                  <p className="text-sm font-medium">개선 필요:</p>
                  <ul className="text-sm space-y-1">
                    {contentAnalysis.issues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-1">
                        <span className="text-yellow-600">•</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        {/* Recommendations */}
        {showAdvanced && (
          <div className="bg-muted/30 p-4 rounded-lg space-y-3">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Info className="w-4 h-4" />
              {gradeProfile.name} 작성 가이드
            </h4>
            <div className="grid gap-2 text-sm text-muted-foreground">
              <div>• 문장 길이: 최대 {gradeProfile.characteristics.maxSentenceLength}단어</div>
              <div>• 단락 길이: 최대 {gradeProfile.contentGuidelines.maxParagraphLength}단어</div>
              <div>• 전체 길이: 최대 {gradeProfile.contentGuidelines.maxWordCount}단어</div>
              <div>• 목표 읽기 점수: {gradeProfile.assessmentCriteria.readabilityScore}/100</div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

export default GradeSelector;