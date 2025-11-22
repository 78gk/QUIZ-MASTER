'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Clock, Trophy, Brain, Zap, BookOpen, Globe, Code, Palette, Music } from 'lucide-react'
import QuizInterface from '@/components/QuizInterface'
import QuizResults from '@/components/QuizResults'
import Leaderboard from '@/components/Leaderboard'

const categories = [
  { id: 'science', name: 'Science', icon: Brain, color: 'bg-green-500' },
  { id: 'history', name: 'History', icon: Clock, color: 'bg-amber-500' },
  { id: 'geography', name: 'Geography', icon: Globe, color: 'bg-blue-500' },
  { id: 'technology', name: 'Technology', icon: Code, color: 'bg-purple-500' },
  { id: 'arts', name: 'Arts & Literature', icon: Palette, color: 'bg-pink-500' },
  { id: 'music', name: 'Music', icon: Music, color: 'bg-indigo-500' },
  { id: 'general', name: 'General Knowledge', icon: BookOpen, color: 'bg-gray-500' },
  { id: 'sports', name: 'Sports', icon: Trophy, color: 'bg-orange-500' }
]

const difficulties = [
  { id: 'easy', name: 'Easy', description: 'Perfect for beginners', color: 'bg-green-100 text-green-800' },
  { id: 'medium', name: 'Medium', description: 'Test your knowledge', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'hard', name: 'Hard', description: 'Challenge yourself', color: 'bg-red-100 text-red-800' }
]

export default function QuizApp() {
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [questionCount, setQuestionCount] = useState(10)
  const [timePerQuestion, setTimePerQuestion] = useState(30)
  const [isStarting, setIsStarting] = useState(false)
  const [currentView, setCurrentView] = useState<'home' | 'quiz' | 'results' | 'leaderboard'>('home')
  const [quizResults, setQuizResults] = useState(null)

  const handleStartQuiz = () => {
    if (!selectedCategory || !selectedDifficulty) return
    
    setIsStarting(true)
    setTimeout(() => {
      setIsStarting(false)
      setCurrentView('quiz')
    }, 1000)
  }

  const handleQuizComplete = (results: any) => {
    setQuizResults(results)
    setCurrentView('results')
  }

  const handleBackToHome = () => {
    setCurrentView('home')
    setQuizResults(null)
  }

  const handleRetakeQuiz = () => {
    setCurrentView('quiz')
  }

  // Show different views based on current state
  if (currentView === 'quiz') {
    return (
      <QuizInterface
        category={selectedCategory}
        difficulty={selectedDifficulty}
        questionCount={questionCount}
        timePerQuestion={timePerQuestion}
        onQuizComplete={handleQuizComplete}
        onBackToHome={handleBackToHome}
      />
    )
  }

  if (currentView === 'results' && quizResults) {
    return (
      <QuizResults
        results={quizResults}
        onRetakeQuiz={handleRetakeQuiz}
        onBackToHome={handleBackToHome}
      />
    )
  }

  if (currentView === 'leaderboard') {
    return (
      <Leaderboard onClose={() => setCurrentView('home')} />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <div className="flex items-center justify-center mb-4">
            <Brain className="h-12 w-12 text-indigo-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">QuizMaster Pro</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-4">
            Test your knowledge with AI-generated questions across various categories and difficulty levels
          </p>
          <Button 
            onClick={() => setCurrentView('leaderboard')}
            variant="outline"
            size="sm"
            className="mb-4"
          >
            <Trophy className="h-4 w-4 mr-2" />
            View Leaderboard
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-4 flex items-center">
              <Trophy className="h-8 w-8 text-yellow-500 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Total Quizzes</p>
                <p className="text-2xl font-bold text-gray-900">1,234</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-4 flex items-center">
              <Zap className="h-8 w-8 text-purple-500 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Questions Generated</p>
                <p className="text-2xl font-bold text-gray-900">45.2K</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-4 flex items-center">
              <Brain className="h-8 w-8 text-green-500 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Average Score</p>
                <p className="text-2xl font-bold text-gray-900">78%</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Quiz Setup */}
        <Card className="bg-white/90 backdrop-blur shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Start Your Quiz</CardTitle>
            <CardDescription className="text-center">
              Choose a category and difficulty level to begin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Category Selection */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Select Category</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {categories.map((category) => {
                  const Icon = category.icon
                  return (
                    <Button
                      key={category.id}
                      variant={selectedCategory === category.id ? 'default' : 'outline'}
                      className={`h-auto p-4 flex flex-col items-center space-y-2 transition-all ${
                        selectedCategory === category.id 
                          ? 'ring-2 ring-indigo-500 bg-indigo-50 border-indigo-200' 
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      <div className={`p-2 rounded-lg ${category.color} bg-opacity-20`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-sm font-medium">{category.name}</span>
                    </Button>
                  )
                })}
              </div>
            </div>

            {/* Difficulty Selection */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Select Difficulty</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {difficulties.map((difficulty) => (
                  <Card
                    key={difficulty.id}
                    className={`cursor-pointer transition-all ${
                      selectedDifficulty === difficulty.id
                        ? 'ring-2 ring-indigo-500 bg-indigo-50 border-indigo-200'
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedDifficulty(difficulty.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{difficulty.name}</h4>
                        <Badge className={difficulty.color}>{difficulty.id}</Badge>
                      </div>
                      <p className="text-sm text-gray-600">{difficulty.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Quiz Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Questions
                </label>
                <Select defaultValue="10" onValueChange={(value) => setQuestionCount(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 Questions</SelectItem>
                    <SelectItem value="10">10 Questions</SelectItem>
                    <SelectItem value="15">15 Questions</SelectItem>
                    <SelectItem value="20">20 Questions</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time Limit
                </label>
                <Select defaultValue="30" onValueChange={(value) => setTimePerQuestion(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 seconds per question</SelectItem>
                    <SelectItem value="30">30 seconds per question</SelectItem>
                    <SelectItem value="60">60 seconds per question</SelectItem>
                    <SelectItem value="0">No time limit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Start Button */}
            <div className="flex justify-center pt-4">
              <Button
                size="lg"
                disabled={!selectedCategory || !selectedDifficulty || isStarting}
                onClick={handleStartQuiz}
                className="px-8 py-3 text-lg font-semibold bg-indigo-600 hover:bg-indigo-700"
              >
                {isStarting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Generating Quiz...
                  </div>
                ) : (
                  'Start Quiz'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Features Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-6 text-center">
              <Brain className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">AI-Powered Questions</h3>
              <p className="text-gray-600 text-sm">
                Dynamically generated questions that adapt to your knowledge level
              </p>
            </CardContent>
          </Card>
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-6 text-center">
              <Clock className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Timed Challenges</h3>
              <p className="text-gray-600 text-sm">
                Test your speed and accuracy with customizable time limits
              </p>
            </CardContent>
          </Card>
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-6 text-center">
              <Trophy className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Track Progress</h3>
              <p className="text-gray-600 text-sm">
                Monitor your improvement and compete with others on leaderboards
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}