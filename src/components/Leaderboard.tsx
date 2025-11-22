'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Trophy, Medal, Award, Star, TrendingUp, Clock, Target, Filter } from 'lucide-react'

interface LeaderboardEntry {
  id: string
  score: number
  totalQuestions: number
  correctAnswers: number
  timeSpent: number
  category: string
  difficulty: string
  completedAt: string
}

interface LeaderboardProps {
  onClose?: () => void
}

export default function Leaderboard({ onClose }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [filteredEntries, setFilteredEntries] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState({
    category: 'all',
    difficulty: 'all',
    timeRange: 'all'
  })

  useEffect(() => {
    fetchLeaderboardData()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [entries, filter])

  const fetchLeaderboardData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/quiz-results')
      
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard data')
      }

      const data = await response.json()
      
      if (data.success && data.data?.sessions) {
        setEntries(data.data.sessions)
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
      // Set some mock data for demonstration
      setEntries([
        {
          id: '1',
          score: 95,
          totalQuestions: 20,
          correctAnswers: 19,
          timeSpent: 180,
          category: 'science',
          difficulty: 'hard',
          completedAt: new Date().toISOString()
        },
        {
          id: '2',
          score: 90,
          totalQuestions: 15,
          correctAnswers: 14,
          timeSpent: 120,
          category: 'geography',
          difficulty: 'medium',
          completedAt: new Date().toISOString()
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...entries]

    if (filter.category !== 'all') {
      filtered = filtered.filter(entry => entry.category === filter.category)
    }

    if (filter.difficulty !== 'all') {
      filtered = filtered.filter(entry => entry.difficulty === filter.difficulty)
    }

    // Sort by score (highest first), then by time (fastest first)
    filtered.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score
      }
      return a.timeSpent - b.timeSpent
    })

    setFilteredEntries(filtered.slice(0, 10)) // Top 10
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />
      default:
        return <span className="text-lg font-bold text-gray-600">#{rank}</span>
    }
  }

  const getPerformanceBadge = (score: number) => {
    if (score >= 90) return <Badge className="bg-green-100 text-green-800">Excellent</Badge>
    if (score >= 80) return <Badge className="bg-blue-100 text-blue-800">Great</Badge>
    if (score >= 70) return <Badge className="bg-yellow-100 text-yellow-800">Good</Badge>
    return <Badge className="bg-orange-100 text-orange-800">Fair</Badge>
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600'
      case 'medium': return 'text-yellow-600'
      case 'hard': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardContent className="p-8 text-center">
            <Trophy className="h-12 w-12 text-indigo-600 mx-auto mb-4 animate-pulse" />
            <h2 className="text-xl font-semibold mb-2">Loading Leaderboard</h2>
            <p className="text-gray-600">Fetching latest quiz results...</p>
            <div className="mt-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <div className="flex items-center justify-center mb-4">
            <Trophy className="h-12 w-12 text-yellow-500 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">Leaderboard</h1>
          </div>
          <p className="text-lg text-gray-600">Top performers across all quiz categories</p>
        </div>

        {/* Filters */}
        <Card className="mb-6 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <Select value={filter.category} onValueChange={(value) => setFilter(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="science">Science</SelectItem>
                    <SelectItem value="geography">Geography</SelectItem>
                    <SelectItem value="history">History</SelectItem>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="arts">Arts & Literature</SelectItem>
                    <SelectItem value="music">Music</SelectItem>
                    <SelectItem value="general">General Knowledge</SelectItem>
                    <SelectItem value="sports">Sports</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                <Select value={filter.difficulty} onValueChange={(value) => setFilter(prev => ({ ...prev, difficulty: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  onClick={() => setFilter({ category: 'all', difficulty: 'all', timeRange: 'all' })}
                  className="w-full"
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard Entries */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Top Performers</span>
              <Badge variant="secondary">
                {filteredEntries.length} Results
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredEntries.length === 0 ? (
              <div className="text-center py-8">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No quiz results found for the selected filters.</p>
                <p className="text-sm text-gray-500 mt-2">Be the first to complete a quiz in this category!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEntries.map((entry, index) => (
                  <div key={entry.id} className={`flex items-center justify-between p-4 rounded-lg border ${
                    index === 0 ? 'bg-yellow-50 border-yellow-200' :
                    index === 1 ? 'bg-gray-50 border-gray-200' :
                    index === 2 ? 'bg-amber-50 border-amber-200' :
                    'bg-white border-gray-200'
                  }`}>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-12 h-12">
                        {getRankIcon(index + 1)}
                      </div>
                      
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-semibold text-lg">{entry.score}%</span>
                          {getPerformanceBadge(entry.score)}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>{entry.correctAnswers}/{entry.totalQuestions} correct</span>
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {formatTime(entry.timeSpent)}
                          </span>
                          <span className={`capitalize ${getDifficultyColor(entry.difficulty)}`}>
                            {entry.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <Badge variant="outline" className="capitalize mb-1">
                        {entry.category}
                      </Badge>
                      <div className="text-xs text-gray-500">
                        {new Date(entry.completedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statistics Summary */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {filteredEntries.length > 0 ? Math.round(filteredEntries.reduce((acc, entry) => acc + entry.score, 0) / filteredEntries.length) : 0}%
              </div>
              <div className="text-sm text-gray-600">Average Score</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-4 text-center">
              <Star className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {filteredEntries.length > 0 ? Math.max(...filteredEntries.map(e => e.score)) : 0}%
              </div>
              <div className="text-sm text-gray-600">Highest Score</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur">
            <CardContent className="p-4 text-center">
              <Target className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {entries.length}
              </div>
              <div className="text-sm text-gray-600">Total Quizzes</div>
            </CardContent>
          </Card>
        </div>

        {/* Back Button */}
        {onClose && (
          <div className="mt-6 text-center">
            <Button onClick={onClose} variant="outline" size="lg">
              Back to Quiz
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}