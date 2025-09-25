'use client'
import { useState, useEffect } from 'react'
import { supabase, Word } from '../../../lib/supabase'
import { shouldShowWord } from '../../../lib/spacedRepetition'

export default function Flashcards() {
  const [words, setWords] = useState<Word[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [showVietnamese, setShowVietnamese] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWords()
  }, [])

  const fetchWords = async () => {
    try {
      const { data, error } = await supabase
        .from('words')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      // Filter words that need review based on spaced repetition
      const wordsToReview = (data || []).filter(word => 
        shouldShowWord(word.last_reviewed, word.accuracy)
      )
      
      setWords(shuffleArray(wordsToReview))
      setLoading(false)
    } catch (error) {
      console.error('Error fetching words:', error)
      setLoading(false)
    }
  }

  const shuffleArray = (array: Word[]) => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const nextCard = () => {
    setCurrentIndex((prev) => (prev + 1) % words.length)
    setIsFlipped(false)
  }

  const previousCard = () => {
    setCurrentIndex((prev) => (prev - 1 + words.length) % words.length)
    setIsFlipped(false)
  }

  const currentWord = words[currentIndex]

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-600">Loading flashcards...</div>
      </div>
    )
  }

  if (words.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎉</div>
        <h3 className="text-lg font-medium text-gray-600 mb-2">All caught up!</h3>
        <p className="text-gray-500">No words need review right now. Check back later!</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Flashcards</h2>
          <p className="text-gray-600 mt-2">Review your Vietnamese vocabulary</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-600">
            {currentIndex + 1} of {words.length}
          </div>
          <button
            onClick={() => setShowVietnamese(!showVietnamese)}
            className="bg-gray-200 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-300 transition-colors text-sm"
          >
            {showVietnamese ? 'Show English First' : 'Show Vietnamese First'}
          </button>
        </div>
      </div>

      {/* Flashcard */}
      <div className="flex justify-center">
        <div 
          className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md h-64 flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <div className="text-center">
            {!isFlipped ? (
              <>
                <div className="text-2xl font-bold text-gray-800 mb-2">
                  {showVietnamese ? currentWord.vietnamese : currentWord.english}
                </div>
                <div className="text-sm text-gray-500">Click to flip</div>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold text-blue-600 mb-2">
                  {showVietnamese ? currentWord.english : currentWord.vietnamese}
                </div>
                <div className="text-sm text-gray-500 mb-2">
                  Type: {currentWord.type}
                </div>
                {currentWord.notes && (
                  <div className="text-xs text-gray-400 italic">
                    {currentWord.notes}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={previousCard}
          className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Previous
        </button>
        <button
          onClick={() => setIsFlipped(!isFlipped)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {isFlipped ? 'Hide Answer' : 'Show Answer'}
        </button>
        <button
          onClick={nextCard}
          className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Next
        </button>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all"
          style={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
        />
      </div>
    </div>
  )
}