'use client'
import { useState, useEffect } from 'react'
import { supabase, Word } from '../../../lib/supabase'

type QuizQuestion = {
  word: Word
  options: string[]
  correctAnswer: string
  type: 'multiple-choice' | 'fill-in-blank'
}

export default function Quiz() {
  const [words, setWords] = useState<Word[]>([])
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [userAnswer, setUserAnswer] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [quizStarted, setQuizStarted] = useState(false)

  useEffect(() => {
    fetchWords()
  }, [])

  const fetchWords = async () => {
    try {
      const { data, error } = await supabase
        .from('words')
        .select('*')
      
      if (error) throw error
      setWords(data || [])
    } catch (error) {
      console.error('Error fetching words:', error)
    }
  }

  const generateQuestion = (): QuizQuestion => {
    const randomWord = words[Math.floor(Math.random() * words.length)]
    const questionType = Math.random() > 0.5 ? 'multiple-choice' : 'fill-in-blank'
    
    if (questionType === 'multiple-choice') {
      // Generate multiple choice options
      const otherWords = words.filter(w => w.id !== randomWord.id)
      const wrongOptions = otherWords
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(w => w.english)
      
      const options = [randomWord.english, ...wrongOptions].sort(() => Math.random() - 0.5)
      
      return {
        word: randomWord,
        options,
        correctAnswer: randomWord.english,
        type: 'multiple-choice'
      }
    } else {
      // Fill in the blank
      return {
        word: randomWord,
        options: [],
        correctAnswer: randomWord.english.toLowerCase().trim(),
        type: 'fill-in-blank'
      }
    }
  }

  const startQuiz = () => {
    if (words.length === 0) return
    setQuizStarted(true)
    setCurrentQuestion(generateQuestion())
    setScore({ correct: 0, total: 0 })
  }

  const submitAnswer = async () => {
    if (!currentQuestion) return
    
    const answer = currentQuestion.type === 'multiple-choice' ? selectedAnswer : userAnswer
    const correct = currentQuestion.type === 'multiple-choice' 
      ? answer === currentQuestion.correctAnswer
      : answer.toLowerCase().trim() === currentQuestion.correctAnswer
    
    setIsCorrect(correct)
    setShowResult(true)
    
    // Update score
    setScore(prev => ({
      correct: prev.correct + (correct ? 1 : 0),
      total: prev.total + 1
    }))
    
    // Update word accuracy in database
    try {
      const newAccuracy = correct 
        ? Math.min(100, currentQuestion.word.accuracy + 10)
        : Math.max(0, currentQuestion.word.accuracy - 10)
      
      await supabase
        .from('words')
        .update({ 
          accuracy: newAccuracy,
          last_reviewed: new Date().toISOString()
        })
        .eq('id', currentQuestion.word.id)
    } catch (error) {
      console.error('Error updating word accuracy:', error)
    }
  }

  const nextQuestion = () => {
    setCurrentQuestion(generateQuestion())
    setSelectedAnswer('')
    setUserAnswer('')
    setShowResult(false)
  }

  const endQuiz = () => {
    setQuizStarted(false)
    setCurrentQuestion(null)
    setShowResult(false)
    setSelectedAnswer('')
    setUserAnswer('')
  }

  if (!quizStarted) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Quiz Mode</h2>
          <p className="text-gray-600 mt-2">Test your Vietnamese vocabulary knowledge</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">🎯</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Ready to start?</h3>
          <p className="text-gray-600 mb-6">
            You have {words.length} words available for quiz.
          </p>
          <button
            onClick={startQuiz}
            disabled={words.length === 0}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Start Quiz
          </button>
        </div>
      </div>
    )
  }

  if (!currentQuestion) return null

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Quiz</h2>
          <p className="text-gray-600 mt-2">
            Score: {score.correct}/{score.total}
          </p>
        </div>
        <button
          onClick={endQuiz}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          End Quiz
        </button>
      </div>

      {/* Question */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            What does this mean in English?
          </h3>
          <div className="text-4xl font-bold text-blue-600 mb-2">
            {currentQuestion.word.vietnamese}
          </div>
          <div className="text-sm text-gray-500">
            Type: {currentQuestion.word.type}
          </div>
        </div>

        {/* Multiple Choice */}
        {currentQuestion.type === 'multiple-choice' && (
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => setSelectedAnswer(option)}
                disabled={showResult}
                className={`w-full p-4 text-left rounded-lg border-2 transition-colors ${
                  showResult
                    ? option === currentQuestion.correctAnswer
                      ? 'border-green-500 bg-green-50 text-green-800'
                      : option === selectedAnswer && !isCorrect
                      ? 'border-red-500 bg-red-50 text-red-800'
                      : 'border-gray-200 bg-gray-50'
                    : selectedAnswer === option
                    ? 'border-blue-500 bg-blue-50 text-blue-800'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {/* Fill in the blank */}
        {currentQuestion.type === 'fill-in-blank' && (
          <div className="space-y-4">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              disabled={showResult}
              placeholder="Type your answer here..."
              className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
            />
            {showResult && (
              <div className={`p-4 rounded-lg ${isCorrect ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                <strong>Correct answer:</strong> {currentQuestion.correctAnswer}
              </div>
            )}
          </div>
        )}

        {/* Submit/Next buttons */}
        <div className="mt-6 flex justify-center">
          {!showResult ? (
            <button
              onClick={submitAnswer}
              disabled={
                (currentQuestion.type === 'multiple-choice' && !selectedAnswer) ||
                (currentQuestion.type === 'fill-in-blank' && !userAnswer.trim())
              }
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Submit Answer
            </button>
          ) : (
            <div className="text-center space-y-4">
              <div className={`text-2xl font-bold ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                {isCorrect ? '✅ Correct!' : '❌ Incorrect'}
              </div>
              <button
                onClick={nextQuestion}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Next Question
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Progress */}
      {score.total > 0 && (
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Accuracy</span>
            <span>{Math.round((score.correct / score.total) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${(score.correct / score.total) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}