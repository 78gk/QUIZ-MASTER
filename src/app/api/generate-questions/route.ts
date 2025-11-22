import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

export async function POST(request: NextRequest) {
  try {
    const { category, difficulty, count = 10 } = await request.json()

    if (!category || !difficulty) {
      return NextResponse.json(
        { error: 'Category and difficulty are required' },
        { status: 400 }
      )
    }

    const zai = await ZAI.create()

    const prompt = `Generate ${count} multiple choice questions for a ${difficulty} ${category} quiz. 

For each question, provide:
1. A clear question text
2. 4 answer options (A, B, C, D)
3. The correct answer index (0-3)
4. A brief explanation

Format as JSON array:
[
  {
    "question": "Question text here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 2,
    "explanation": "Brief explanation of why this is correct"
  }
]

Make sure questions are appropriate for ${difficulty} difficulty level and cover various topics within ${category}.`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an educational content creator specializing in quiz questions. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No content received from AI')
    }

    // Parse the AI response
    let questions
    try {
      // Extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      if (!jsonMatch) {
        throw new Error('No JSON found in response')
      }
      questions = JSON.parse(jsonMatch[0])
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      throw new Error('Failed to parse generated questions')
    }

    // Validate and format questions
    const formattedQuestions = questions.map((q: any, index: number) => ({
      id: `q_${Date.now()}_${index}`,
      question: q.question,
      options: Array.isArray(q.options) ? q.options : [q.option1, q.option2, q.option3, q.option4],
      correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
      explanation: q.explanation || 'No explanation provided',
      category,
      difficulty
    }))

    return NextResponse.json({
      success: true,
      questions: formattedQuestions
    })

  } catch (error) {
    console.error('Error generating questions:', error)
    return NextResponse.json(
      { error: 'Failed to generate questions' },
      { status: 500 }
    )
  }
}