export const calculateNextReviewDate = (accuracy: number): Date => {
  const now = new Date()
  
  if (accuracy < 50) {
    // Show daily
    now.setDate(now.getDate() + 1)
  } else if (accuracy <= 80) {
    // Show every 3 days
    now.setDate(now.getDate() + 3)
  } else {
    // Show weekly
    now.setDate(now.getDate() + 7)
  }
  
  return now
}

export const shouldShowWord = (lastReviewed: string | null, accuracy: number): boolean => {
  if (!lastReviewed) return true
  
  const lastReviewDate = new Date(lastReviewed)
  const nextReviewDate = calculateNextReviewDate(accuracy)
  
  return new Date() >= nextReviewDate
}