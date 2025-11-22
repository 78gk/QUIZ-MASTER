'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { 
  Trophy, 
  Share2, 
  Download, 
  RefreshCw, 
  Home, 
  Clock, 
  CheckCircle, 
  XCircle,
  Brain,
  Star,
  TrendingUp,
  Award,
  Target
} from 'lucide-react'

interface QuizResults {
  score: number
  totalQuestions: number
  correctAnswers: number
  timeSpent: number
  category: string
  difficulty: string
  answers: number[]
  questions: Array<{
    id: string
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
    category: string
    difficulty: string
  }>
}

interface QuizResultsProps {
  results: QuizResults
  onRetakeQuiz: () => void
  onBackToHome: () => void
}

export default function QuizResults({ results, onRetakeQuiz, onBackToHome }: QuizResultsProps) {
  const [showDetails, setShowDetails] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  const percentage = results.score
  const timeInMinutes = Math.floor(results.timeSpent / 60)
  const timeInSeconds = results.timeSpent % 60
  
  // Save results to database
  const saveResults = async () => {
    try {
      setIsSaving(true)
      const response = await fetch('/api/quiz-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(results)
      })

      if (!response.ok) {
        throw new Error('Failed to save results')
      }

      const data = await response.json()
      console.log('Results saved:', data)
    } catch (error) {
      console.error('Error saving results:', error)
    } finally {
      setIsSaving(false)
    }
  }

  // Save results when component mounts
  React.useEffect(() => {
    saveResults()
  }, [])
  
  // Determine performance level
  const getPerformanceLevel = () => {
    if (percentage >= 90) return { level: 'Excellent', color: 'text-green-600', bg: 'bg-green-100', icon: Trophy }
    if (percentage >= 80) return { level: 'Great', color: 'text-blue-600', bg: 'bg-blue-100', icon: Star }
    if (percentage >= 70) return { level: 'Good', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: TrendingUp }
    if (percentage >= 60) return { level: 'Fair', color: 'text-orange-600', bg: 'bg-orange-100', icon: Target }
    return { level: 'Keep Practicing', color: 'text-red-600', bg: 'bg-red-100', icon: Brain }
  }
  
  const performance = getPerformanceLevel()
  const PerformanceIcon = performance.icon

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleShare = async () => {
    const shareText = `I just scored ${results.score}% on a ${results.difficulty} ${results.category} quiz! 🧠✨`
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'QuizMaster Pro Results',
          text: shareText,
          url: window.location.href
        })
      } catch (err) {
        console.log('Error sharing:', err)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareText)
      alert('Results copied to clipboard!')
    }
  }

  const handleDownloadResults = () => {
    const resultsData = {
      quizResults: results,
      completedAt: new Date().toISOString(),
      performanceLevel: performance.level
    }
    
    const dataStr = JSON.stringify(resultsData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `quiz-results-${Date.now()}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <div className="flex items-center justify-center mb-4">
            <PerformanceIcon className={`h-12 w-12 ${performance.color} mr-3`} />
            <h1 className="text-4xl font-bold text-gray-900">Quiz Complete!</h1>
          </div>
          <p className="text-lg text-gray-600">Here's how you performed</p>
        </div>

        {/* Main Results Card */}
        <Card className="mb-6 shadow-xl bg-white">
          <CardContent className="p-8">
            {/* Score Display */}
            <div className="text-center mb-8">
              <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${performance.bg} mb-4`}>
                <div className="text-center">
                  <div className={`text-4xl font-bold ${performance.color}`}>
                    {percentage}%
                  </div>
                  <div className={`text-sm font-medium ${performance.color}`}>
                    {performance.level}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {results.correctAnswers}/{results.totalQuestions}
                  </div>
                  <div className="text-sm text-gray-600">Correct Answers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {formatTime(results.timeSpent)}
                  </div>
                  <div className="text-sm text-gray-600">Time Taken</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {Math.round(results.correctAnswers / (results.timeSpent / 60))} Q/min
                  </div>
                  <div className="text-sm text-gray-600">Speed</div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Performance</span>
                <span>{percentage}%</span>
              </div>
              <Progress 
                value={percentage} 
                className={`h-3 ${
                  percentage >= 90 ? 'text-green-500' :
                  percentage >= 80 ? 'text-blue-500' :
                  percentage >= 70 ? 'text-yellow-500' :
                  percentage >= 60 ? 'text-orange-500' : 'text-red-500'
                }`}
              />
            </div>

            {/* Quiz Info */}
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              <Badge variant="secondary" className="capitalize">
                {results.category}
              </Badge>
              <Badge variant="secondary" className="capitalize">
                {results.difficulty}
              </Badge>
              <Badge variant="outline">
                {results.totalQuestions} Questions
              </Badge>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <Button onClick={onRetakeQuiz} variant="outline" className="flex items-center justify-center">
                <RefreshCw className="h-4 w-4 mr-2" />
                Retake Quiz
              </Button>
              <Button onClick={onBackToHome} variant="outline" className="flex items-center justify-center">
                <Home className="h-4 w-4 mr-2" />
                New Quiz
              </Button>
              <Button onClick={handleShare} variant="outline" className="flex items-center justify-center">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button onClick={handleDownloadResults} variant="outline" className="flex items-center justify-center">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Results */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Question Review</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
              >
                {showDetails ? 'Hide' : 'Show'} Details
              </Button>
            </div>
          </CardHeader>
          
          {showDetails && (
            <CardContent className="space-y-4">
              {results.questions.map((question, index) => {
                const userAnswer = results.answers[index]
                const isCorrect = userAnswer === question.correctAnswer
                
                return (
                  <div key={question.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <span className="font-medium text-gray-900 mr-2">
                            Question {index + 1}
                          </span>
                          {isCorrect ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                        <p className="text-gray-800">{question.question}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <span className="font-medium text-gray-600 w-20">Your answer:</span>
                        <span className={isCorrect ? 'text-green-700' : 'text-red-700'}>
                          {userAnswer !== -1 ? question.options[userAnswer] : 'Not answered'}
                        </span>
                      </div>
                      {!isCorrect && (
                        <div className="flex items-center">
                          <span className="font-medium text-gray-600 w-20">Correct:</span>
                          <span className="text-green-700">
                            {question.options[question.correctAnswer]}
                          </span>
                        </div>
                      )}
                      <div className="mt-2 p-2 bg-blue-50 rounded text-blue-800">
                        <span className="font-medium">Explanation: </span>
                        {question.explanation}
                      </div>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          )}
        </Card>

        {/* Achievement Badges */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4 text-center">Achievements</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {percentage >= 90 && (
              <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                <CardContent className="p-4 text-center">
                  <Trophy className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-yellow-800">Perfect Score</div>
                </CardContent>
              </Card>
            )}
            {results.timeSpent < results.totalQuestions * 15 && (
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <CardContent className="p-4 text-center">
                  <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-purple-800">Speed Demon</div>
                </CardContent>
              </Card>
            )}
            {results.correctAnswers === results.totalQuestions && (
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-4 text-center">
                  <Award className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-green-800">All Correct</div>
                </CardContent>
              </Card>
            )}
            {results.difficulty === 'hard' && percentage >= 70 && (
              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                <CardContent className="p-4 text-center">
                  <Brain className="h-8 w-8 text-red-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-red-800">Tough Cookie</div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}