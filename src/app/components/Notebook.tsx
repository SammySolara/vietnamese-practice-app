'use client'
import { useState, useEffect } from 'react'
import { supabase, Word } from '../../../lib/supabase'

export default function Notebook() {
  const [words, setWords] = useState<Word[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingWord, setEditingWord] = useState<Word | null>(null)
  const [formData, setFormData] = useState({
    vietnamese: '',
    english: '',
    type: 'vocab' as 'vocab' | 'grammar' | 'phrase',
    notes: ''
  })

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
      setWords(data || [])
    } catch (error) {
      console.error('Error fetching words:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      if (editingWord) {
        // Update existing word
        const { error } = await supabase
          .from('words')
          .update(formData)
          .eq('id', editingWord.id)
        
        if (error) throw error
      } else {
        // Add new word
        const { error } = await supabase
          .from('words')
          .insert([{ ...formData, accuracy: 0 }])
        
        if (error) throw error
      }
      
      setFormData({ vietnamese: '', english: '', type: 'vocab', notes: '' })
      setShowAddForm(false)
      setEditingWord(null)
      fetchWords()
    } catch (error) {
      console.error('Error saving word:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this word?')) return
    
    try {
      const { error } = await supabase
        .from('words')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      fetchWords()
    } catch (error) {
      console.error('Error deleting word:', error)
    }
  }

  const handleEdit = (word: Word) => {
    setEditingWord(word)
    setFormData({
      vietnamese: word.vietnamese,
      english: word.english,
      type: word.type,
      notes: word.notes || ''
    })
    setShowAddForm(true)
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'vocab': return 'bg-blue-100 text-blue-800'
      case 'grammar': return 'bg-green-100 text-green-800'
      case 'phrase': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Notebook</h2>
          <p className="text-gray-600 mt-2">Manage your Vietnamese vocabulary</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Word
        </button>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {editingWord ? 'Edit Word' : 'Add New Word'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vietnamese Word
                </label>
                <input
                  type="text"
                  value={formData.vietnamese}
                  onChange={(e) => setFormData({ ...formData, vietnamese: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  English Meaning
                </label>
                <input
                  type="text"
                  value={formData.english}
                  onChange={(e) => setFormData({ ...formData, english: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="vocab">Vocabulary</option>
                <option value="grammar">Grammar</option>
                <option value="phrase">Phrase</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              />
            </div>
            
            <div className="flex space-x-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                {editingWord ? 'Update' : 'Add'} Word
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false)
                  setEditingWord(null)
                  setFormData({ vietnamese: '', english: '', type: 'vocab', notes: '' })
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Words List */}
      <div className="grid grid-cols-1 gap-4">
        {words.map((word) => (
          <div key={word.id} className="bg-white rounded-lg shadow-md p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-800">{word.vietnamese}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(word.type)}`}>
                    {word.type}
                  </span>
                </div>
                <p className="text-gray-600 mb-2">{word.english}</p>
                {word.notes && (
                  <p className="text-sm text-gray-500 italic">{word.notes}</p>
                )}
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                  <span>Accuracy: {word.accuracy}%</span>
                  {word.last_reviewed && (
                    <span>Last reviewed: {new Date(word.last_reviewed).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(word)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(word.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {words.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">No words yet</h3>
          <p className="text-gray-500">Add your first Vietnamese word to get started!</p>
        </div>
      )}
    </div>
  )
}