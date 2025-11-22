import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const {
      score,
      totalQuestions,
      correctAnswers,
      timeSpent,
      category,
      difficulty,
      answers,
      questions
    } = await request.json()

    // Validate required fields
    if (!score || !totalQuestions || !category || !difficulty) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create quiz session record
    const quizSession = await db.quizSession.create({
      data: {
        score,
        totalQuestions,
        correctAnswers,
        timeSpent,
        category,
        difficulty,
        completedAt: new Date(),
        answers: answers || [],
        // Store question data for review (optional, can be stored separately)
        questionData: questions ? JSON.stringify(questions) : null
      }
    })

    return NextResponse.json({
      success: true,
      sessionId: quizSession.id,
      message: 'Quiz results saved successfully'
    })

  } catch (error) {
    console.error('Error saving quiz results:', error)
    return NextResponse.json(
      { error: 'Failed to save quiz results' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')
    const limit = parseInt(searchParams.get('limit') || '10')

    const whereClause: any = {}
    if (category) whereClause.category = category
    if (difficulty) whereClause.difficulty = difficulty

    // Get quiz sessions with optional filtering
    const quizSessions = await db.quizSession.findMany({
      where: whereClause,
      orderBy: { completedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        score: true,
        totalQuestions: true,
        correctAnswers: true,
        timeSpent: true,
        category: true,
        difficulty: true,
        completedAt: true
      }
    })

    // Calculate statistics
    const totalSessions = await db.quizSession.count()
    const averageScore = await db.quizSession.aggregate({
      _avg: { score: true }
    })

    return NextResponse.json({
      success: true,
      data: {
        sessions: quizSessions,
        statistics: {
          totalSessions,
          averageScore: Math.round(averageScore._avg.score || 0)
        }
      }
    })

  } catch (error) {
    console.error('Error fetching quiz results:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quiz results' },
      { status: 500 }
    )
  }
}