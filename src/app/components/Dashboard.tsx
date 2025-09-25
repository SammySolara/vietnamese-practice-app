'use client'
import { useState, useEffect } from 'react'
import { supabase, Word } from '../../../lib/supabase'

export default function Dashboard() {
  const [todayReviewed, setTodayReviewed] = useState(0)
  const [totalWords, setTotalWords] = useState(0)
  const [pendingReviews, setPendingReviews] = useState(0)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      // Get total words
      const { count: total } = await supabase
        .from('words')
        .select('*', { count: 'exact', head: true })
      
      setTotalWords(total || 0)

      // Get today's reviewed count
      const today = new Date().toDateString()
      const { data: reviewedToday } = await supabase
        .from('words')
        .select('*')
        .gte('last_reviewed', today)
      
      setTodayReviewed(reviewedToday?.length || 0)

      // Calculate pending reviews (simplified logic)
      const { data: allWords } = await supabase
        .from('words')
        .select('*')
      
      if (allWords) {
        const pending = allWords.filter(word => {
          if (!word.last_reviewed) return true
          const daysSinceReview = Math.floor(
            (new Date().getTime() - new Date(word.last_reviewed).getTime()) / (1000 * 60 * 60 * 24)
          )
          
          if (word.accuracy < 50) return daysSinceReview >= 1
          if (word.accuracy <= 80) return daysSinceReview >= 3
          return daysSinceReview >= 7
        })
        setPendingReviews(pending.length)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const StatCard = ({ title, value, icon, color }: { title: string, value: number, icon: string, color: string }) => (
    <div className={`bg-white rounded-lg shadow-md p-6 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-2">Track your Vietnamese learning progress</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Words Reviewed Today"
          value={todayReviewed}
          icon="✅"
          color="border-l-4 border-green-500"
        />
        <StatCard
          title="Total Words"
          value={totalWords}
          icon="📚"
          color="border-l-4 border-blue-500"
        />
        <StatCard
          title="Pending Reviews"
          value={pendingReviews}
          icon="⏰"
          color="border-l-4 border-orange-500"
        />
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
            Start Flashcard Review
          </button>
          <button className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors">
            Take a Quiz
          </button>
          <button className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors">
            Add New Words
          </button>
          <button className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors">
            Review Difficult Words
          </button>
        </div>
      </div>
    </div>
  )
}