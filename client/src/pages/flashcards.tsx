import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

interface Flashcard {
  id: string;
  subject: string;
  front: string;
  back: string;
  difficulty: number;
  reviewCount: number;
  correctCount: number;
  nextReview: string;
}

export default function Flashcards() {
  const [currentCard, setCurrentCard] = useState<Flashcard | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [studyMode, setStudyMode] = useState<'review' | 'all'>('review');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: flashcards, isLoading } = useQuery<Flashcard[]>({
    queryKey: ["/api/flashcards"],
  });

  const { data: flashcardsDue } = useQuery<Flashcard[]>({
    queryKey: ["/api/flashcards/due"],
  });

  const updateFlashcardMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Flashcard> }) => {
      const response = await fetch(`/api/flashcards/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update flashcard');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards/due"] });
    },
  });

  const handleAnswer = (correct: boolean) => {
    if (!currentCard) return;

    const newReviewCount = currentCard.reviewCount + 1;
    const newCorrectCount = correct ? currentCard.correctCount + 1 : currentCard.correctCount;
    
    // Simple spaced repetition algorithm
    let nextReviewDays = 1;
    if (correct) {
      nextReviewDays = Math.min(30, Math.pow(2, currentCard.difficulty));
    } else {
      nextReviewDays = 1; // Review again tomorrow if incorrect
    }

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + nextReviewDays);

    updateFlashcardMutation.mutate({
      id: currentCard.id,
      updates: {
        reviewCount: newReviewCount,
        correctCount: newCorrectCount,
        nextReview: nextReview.toISOString(),
      }
    });

    // Move to next card
    const availableCards = studyMode === 'review' ? flashcardsDue : flashcards;
    const currentIndex = availableCards?.findIndex(card => card.id === currentCard.id) ?? -1;
    const nextIndex = (currentIndex + 1) % (availableCards?.length ?? 1);
    
    if (availableCards && availableCards[nextIndex]) {
      setCurrentCard(availableCards[nextIndex]);
      setShowAnswer(false);
    } else {
      setCurrentCard(null);
      toast({
        title: "Study session complete!",
        description: "Great job! Come back later for more reviews.",
      });
    }
  };

  const startStudySession = (mode: 'review' | 'all') => {
    setStudyMode(mode);
    const cards = mode === 'review' ? flashcardsDue : flashcards;
    if (cards && cards.length > 0) {
      setCurrentCard(cards[0]);
      setShowAnswer(false);
    }
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
    if (difficulty <= 3) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
    return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 2) return 'Easy';
    if (difficulty <= 3) return 'Medium';
    return 'Hard';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-8 w-16 mb-4" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Flashcards</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Review your flashcards and improve retention with spaced repetition.
        </p>
      </div>

      {/* Study Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Cards</h3>
              <i className="fas fa-layer-group text-blue-500"></i>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-total-cards">
              {flashcards?.length || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Due Today</h3>
              <i className="fas fa-clock text-orange-500"></i>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-cards-due">
              {flashcardsDue?.length || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Mastery Rate</h3>
              <i className="fas fa-chart-line text-green-500"></i>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-mastery-rate">
              {flashcards && flashcards.length > 0 
                ? Math.round(flashcards.reduce((acc, card) => acc + (card.reviewCount > 0 ? (card.correctCount / card.reviewCount) * 100 : 0), 0) / flashcards.length)
                : 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Study Session */}
      {currentCard ? (
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Badge variant="outline">{currentCard.subject}</Badge>
                <Badge className={getDifficultyColor(currentCard.difficulty)}>
                  {getDifficultyLabel(currentCard.difficulty)}
                </Badge>
              </CardTitle>
              <Button 
                variant="ghost" 
                onClick={() => setCurrentCard(null)}
                data-testid="button-close-study"
              >
                <i className="fas fa-times"></i>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="min-h-[300px] flex flex-col justify-center">
              <div className="text-center mb-8">
                <div className="text-lg font-medium text-gray-900 dark:text-white mb-6">
                  {showAnswer ? "Answer:" : "Question:"}
                </div>
                <div className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed">
                  {showAnswer ? currentCard.back : currentCard.front}
                </div>
              </div>

              {!showAnswer ? (
                <Button 
                  onClick={() => setShowAnswer(true)}
                  className="w-full bg-primary-500 hover:bg-primary-600"
                  data-testid="button-show-answer"
                >
                  Show Answer
                </Button>
              ) : (
                <div className="flex space-x-4">
                  <Button 
                    onClick={() => handleAnswer(false)}
                    variant="destructive"
                    className="flex-1"
                    data-testid="button-answer-incorrect"
                  >
                    <i className="fas fa-times mr-2"></i>
                    Incorrect
                  </Button>
                  <Button 
                    onClick={() => handleAnswer(true)}
                    className="flex-1 bg-green-500 hover:bg-green-600"
                    data-testid="button-answer-correct"
                  >
                    <i className="fas fa-check mr-2"></i>
                    Correct
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Study Options */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => startStudySession('review')}>
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-clock text-orange-600 dark:text-orange-400 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Review Due Cards</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Study cards that are due for review today
              </p>
              <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300">
                {flashcardsDue?.length || 0} cards due
              </Badge>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => startStudySession('all')}>
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-layer-group text-blue-600 dark:text-blue-400 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Study All Cards</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Review all available flashcards
              </p>
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                {flashcards?.length || 0} total cards
              </Badge>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Flashcard Library */}
      {flashcards && flashcards.length > 0 && !currentCard && (
        <Card>
          <CardHeader>
            <CardTitle>Your Flashcards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {flashcards.map((card) => (
                <div 
                  key={card.id} 
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="text-xs">
                      {card.subject}
                    </Badge>
                    <Badge className={getDifficultyColor(card.difficulty)}>
                      {getDifficultyLabel(card.difficulty)}
                    </Badge>
                  </div>
                  
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2 line-clamp-2">
                    {card.front}
                  </h4>
                  
                  <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                    <p>Reviews: {card.reviewCount}</p>
                    <p>Success: {card.reviewCount > 0 ? Math.round((card.correctCount / card.reviewCount) * 100) : 0}%</p>
                  </div>
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full mt-3"
                    onClick={() => {
                      setCurrentCard(card);
                      setShowAnswer(false);
                    }}
                    data-testid={`button-study-card-${card.id}`}
                  >
                    <i className="fas fa-play mr-2"></i>
                    Study
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!flashcards || flashcards.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <i className="fas fa-layer-group text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Flashcards Yet</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Upload documents or create flashcards manually to start studying.
            </p>
            <Button className="bg-primary-500 hover:bg-primary-600" data-testid="button-create-flashcards">
              <i className="fas fa-plus mr-2"></i>
              Create Flashcards
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
