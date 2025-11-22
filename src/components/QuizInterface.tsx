'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Clock, ChevronRight, ChevronLeft, Brain, CheckCircle, XCircle, Timer } from 'lucide-react'

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  category: string
  difficulty: string
}

interface QuizState {
  questions: Question[]
  currentIndex: number
  answers: number[]
  timeRemaining: number
  isCompleted: boolean
  startTime: number
}

interface QuizInterfaceProps {
  category: string
  difficulty: string
  questionCount: number
  timePerQuestion: number
  onQuizComplete: (results: QuizResults) => void
  onBackToHome: () => void
}

interface QuizResults {
  score: number
  totalQuestions: number
  correctAnswers: number
  timeSpent: number
  category: string
  difficulty: string
  answers: number[]
  questions: Question[]
}

export default function QuizInterface({
  category,
  difficulty,
  questionCount,
  timePerQuestion,
  onQuizComplete,
  onBackToHome
}: QuizInterfaceProps) {
  const [quizState, setQuizState] = useState<QuizState>({
    questions: [],
    currentIndex: 0,
    answers: [],
    timeRemaining: timePerQuestion,
    isCompleted: false,
    startTime: Date.now()
  })
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Generate questions using API
  const generateQuestions = useCallback(async (): Promise<Question[]> => {
    try {
      const response = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category,
          difficulty,
          count: questionCount
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate questions')
      }

      const data = await response.json()
      
      if (!data.success || !data.questions) {
        throw new Error('Invalid response from server')
      }

      return data.questions
    } catch (error) {
      console.error('Error generating questions:', error)
      
      // Fallback to mock questions if API fails
      const mockQuestions: Question[] = [
        {
          id: '1',
          question: 'What is the capital of France?',
          options: ['London', 'Berlin', 'Paris', 'Madrid'],
          correctAnswer: 2,
          explanation: 'Paris has been the capital of France since 987 AD.',
          category: 'geography',
          difficulty: 'easy'
        },
        {
          id: '2',
          question: 'Which planet is known as the Red Planet?',
          options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
          correctAnswer: 1,
          explanation: 'Mars appears red due to iron oxide (rust) on its surface.',
          category: 'science',
          difficulty: 'easy'
        },
        {
          id: '3',
          question: 'Who painted the Mona Lisa?',
          options: ['Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Michelangelo'],
          correctAnswer: 2,
          explanation: 'Leonardo da Vinci painted the Mona Lisa between 1503 and 1519.',
          category: 'arts',
          difficulty: 'medium'
        }
      ]

      // Generate more questions if needed
      const questions: Question[] = []
      for (let i = 0; i < questionCount; i++) {
        const baseQuestion = mockQuestions[i % mockQuestions.length]
        questions.push({
          ...baseQuestion,
          id: `q${i + 1}`,
          question: `${baseQuestion.question} ${i >= mockQuestions.length ? `(${i + 1})` : ''}`
        })
      }

      return questions
    }
  }, [category, difficulty, questionCount])

  // Initialize quiz
  useEffect(() => {
    const initializeQuiz = async () => {
      try {
        setIsLoading(true)
        const questions = await generateQuestions()
        setQuizState(prev => ({
          ...prev,
          questions,
          answers: new Array(questions.length).fill(-1),
          timeRemaining: timePerQuestion
        }))
      } catch (err) {
        setError('Failed to load questions. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }

    initializeQuiz()
  }, [generateQuestions, timePerQuestion])

  // Timer effect
  useEffect(() => {
    if (quizState.isCompleted || timePerQuestion === 0 || isLoading) return

    const timer = setInterval(() => {
      setQuizState(prev => {
        if (prev.timeRemaining <= 1) {
          // Time's up, move to next question or complete quiz
          if (prev.currentIndex < prev.questions.length - 1) {
            return {
              ...prev,
              currentIndex: prev.currentIndex + 1,
              timeRemaining: timePerQuestion,
              answers: [...prev.answers]
            }
          } else {
            // Quiz completed
            return {
              ...prev,
              isCompleted: true,
              timeRemaining: 0
            }
          }
        }
        return {
          ...prev,
          timeRemaining: prev.timeRemaining - 1
        }
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [quizState.isCompleted, timePerQuestion, isLoading])

  const currentQuestion = quizState.questions[quizState.currentIndex]

  const handleAnswerSelect = (answerIndex: number) => {
    if (showExplanation) return
    setSelectedAnswer(answerIndex)
  }

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return

    const newAnswers = [...quizState.answers]
    newAnswers[quizState.currentIndex] = selectedAnswer
    
    setShowExplanation(true)
    
    setQuizState(prev => ({
      ...prev,
      answers: newAnswers
    }))
  }

  const handleNextQuestion = () => {
    if (quizState.currentIndex < quizState.questions.length - 1) {
      setQuizState(prev => ({
        ...prev,
        currentIndex: prev.currentIndex + 1,
        timeRemaining: timePerQuestion
      }))
      setSelectedAnswer(null)
      setShowExplanation(false)
    } else {
      // Complete quiz
      completeQuiz()
    }
  }

  const handlePreviousQuestion = () => {
    if (quizState.currentIndex > 0) {
      setQuizState(prev => ({
        ...prev,
        currentIndex: prev.currentIndex - 1,
        timeRemaining: timePerQuestion
      }))
      setSelectedAnswer(quizState.answers[quizState.currentIndex - 1])
      setShowExplanation(quizState.answers[quizState.currentIndex - 1] !== -1)
    }
  }

  const completeQuiz = () => {
    const timeSpent = Math.floor((Date.now() - quizState.startTime) / 1000)
    const correctAnswers = quizState.answers.filter((answer, index) => 
      answer === quizState.questions[index]?.correctAnswer
    ).length
    
    const results: QuizResults = {
      score: Math.round((correctAnswers / quizState.questions.length) * 100),
      totalQuestions: quizState.questions.length,
      correctAnswers,
      timeSpent,
      category,
      difficulty,
      answers: quizState.answers,
      questions: quizState.questions
    }

    onQuizComplete(results)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Brain className="h-12 w-12 text-indigo-600 mx-auto mb-4 animate-pulse" />
            <h2 className="text-xl font-semibold mb-2">Generating Quiz Questions</h2>
            <p className="text-gray-600">Creating personalized questions for you...</p>
            <div className="mt-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Oops! Something went wrong</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={onBackToHome}>Back to Home</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!currentQuestion) {
    return null
  }

  const progress = ((quizState.currentIndex + 1) / quizState.questions.length) * 100
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Button variant="outline" onClick={onBackToHome}>
              ← Back to Home
            </Button>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="capitalize">
                {category}
              </Badge>
              <Badge variant="secondary" className="capitalize">
                {difficulty}
              </Badge>
            </div>
          </div>

          {/* Progress */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Question {quizState.currentIndex + 1} of {quizState.questions.length}
              </span>
              <span className="text-sm font-medium text-gray-700">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>

        {/* Timer */}
        {timePerQuestion > 0 && (
          <div className="mb-6">
            <Card className={`border-l-4 ${
              quizState.timeRemaining <= 10 ? 'border-l-red-500 bg-red-50' : 'border-l-green-500 bg-green-50'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Timer className={`h-5 w-5 mr-2 ${
                      quizState.timeRemaining <= 10 ? 'text-red-600' : 'text-green-600'
                    }`} />
                    <span className={`font-medium ${
                      quizState.timeRemaining <= 10 ? 'text-red-700' : 'text-green-700'
                    }`}>
                      Time Remaining
                    </span>
                  </div>
                  <span className={`text-2xl font-bold ${
                    quizState.timeRemaining <= 10 ? 'text-red-700' : 'text-green-700'
                  }`}>
                    {quizState.timeRemaining}s
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Question Card */}
        <Card className="mb-6 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">
              {currentQuestion.question}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={selectedAnswer?.toString()}
              onValueChange={(value) => handleAnswerSelect(parseInt(value))}
              disabled={showExplanation}
            >
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label
                    htmlFor={`option-${index}`}
                    className={`flex-1 cursor-pointer p-3 rounded-lg border transition-colors ${
                      showExplanation
                        ? index === currentQuestion.correctAnswer
                          ? 'bg-green-50 border-green-200 text-green-800'
                          : selectedAnswer === index
                          ? 'bg-red-50 border-red-200 text-red-800'
                          : 'bg-gray-50 border-gray-200'
                        : selectedAnswer === index
                        ? 'bg-indigo-50 border-indigo-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                      {option}
                      {showExplanation && index === currentQuestion.correctAnswer && (
                        <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />
                      )}
                      {showExplanation && selectedAnswer === index && index !== currentQuestion.correctAnswer && (
                        <XCircle className="h-5 w-5 text-red-600 ml-auto" />
                      )}
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>

            {/* Explanation */}
            {showExplanation && (
              <div className={`mt-4 p-4 rounded-lg ${
                isCorrect ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'
              }`}>
                <div className="flex items-start">
                  {isCorrect ? (
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                  ) : (
                    <Brain className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  )}
                  <div>
                    <p className={`font-medium mb-1 ${
                      isCorrect ? 'text-green-800' : 'text-blue-800'
                    }`}>
                      {isCorrect ? 'Correct!' : 'Explanation'}
                    </p>
                    <p className="text-sm text-gray-700">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePreviousQuestion}
            disabled={quizState.currentIndex === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          <div className="flex space-x-2">
            {!showExplanation ? (
              <Button
                onClick={handleSubmitAnswer}
                disabled={selectedAnswer === null}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Submit Answer
              </Button>
            ) : (
              <Button
                onClick={handleNextQuestion}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {quizState.currentIndex < quizState.questions.length - 1 ? (
                  <>
                    Next Question
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </>
                ) : (
                  'Complete Quiz'
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}