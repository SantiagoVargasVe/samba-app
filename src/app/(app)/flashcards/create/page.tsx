'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSRS } from '../../../../hooks/useSRS';
import FlashCard from '../../../../components/FlashCard';

export default function CreateCardPage() {
  const router = useRouter();
  const { createCard } = useSRS();

  const [frontText, setFrontText] = useState('');
  const [backText, setBackText] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewFlipped, setPreviewFlipped] = useState(false);

  const parseTags = (input: string): string[] => {
    return input
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      const trimmedFront = frontText.trim();
      const trimmedBack = backText.trim();

      if (!trimmedFront || !trimmedBack) {
        setError('Both Portuguese text and Spanish translation are required.');
        return;
      }

      setIsSubmitting(true);
      try {
        const tags = parseTags(tagsInput);
        const result = await createCard(trimmedFront, trimmedBack, tags);
        if (result) {
          setIsSuccess(true);
        } else {
          setError('Failed to create card. Please try again.');
        }
      } catch (err) {
        console.error('Create card error:', err);
        setError('An error occurred while creating the card.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [frontText, backText, tagsInput, createCard],
  );

  const handleCreateAnother = () => {
    setFrontText('');
    setBackText('');
    setTagsInput('');
    setIsSuccess(false);
    setError(null);
    setPreviewFlipped(false);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FAFAFA' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.push('/flashcards')}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
            style={{ backgroundColor: '#F3F4F6' }}
            aria-label="Back to flashcards"
          >
            <svg className="w-5 h-5" style={{ color: '#374151' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold" style={{ color: '#1A1A2E' }}>
            Create Flashcard
          </h1>
        </div>

        {/* Success state */}
        {isSuccess ? (
          <div
            className="rounded-2xl p-8 text-center"
            style={{ backgroundColor: '#FFFFFF', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
              style={{ backgroundColor: '#27AE6018' }}
            >
              <svg className="w-8 h-8" style={{ color: '#27AE60' }} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-1" style={{ color: '#1A1A2E' }}>
              Card Created!
            </h2>
            <p className="text-sm mb-6" style={{ color: '#6B7280' }}>
              Your flashcard has been added to the library and your deck.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleCreateAnother}
                className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90"
                style={{ backgroundColor: '#E85D26', color: '#FFFFFF' }}
              >
                Create Another
              </button>
              <button
                onClick={() => router.push('/flashcards')}
                className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90"
                style={{ backgroundColor: '#F3F4F6', color: '#374151' }}
              >
                Back to Deck
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Live card preview */}
            <div className="mb-6">
              <p className="text-xs font-medium mb-2" style={{ color: '#6B7280' }}>
                Preview
              </p>
              <FlashCard
                frontText={frontText || 'Portuguese text...'}
                backText={backText || 'Spanish translation...'}
                isFlipped={previewFlipped}
                onFlip={() => setPreviewFlipped((f) => !f)}
              />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div
                className="rounded-2xl p-5 space-y-5"
                style={{ backgroundColor: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
              >
                {/* Portuguese text */}
                <div>
                  <label
                    htmlFor="front-text"
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: '#1A1A2E' }}
                  >
                    Portuguese Text <span style={{ color: '#EB5757' }}>*</span>
                  </label>
                  <input
                    id="front-text"
                    type="text"
                    value={frontText}
                    onChange={(e) => setFrontText(e.target.value)}
                    placeholder="e.g., Bom dia"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                    style={{
                      backgroundColor: '#FAFAFA',
                      border: '1px solid #E5E7EB',
                      color: '#1A1A2E',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#E85D26';
                      e.currentTarget.style.boxShadow = '0 0 0 2px #E85D2630';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#E5E7EB';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>

                {/* Spanish translation */}
                <div>
                  <label
                    htmlFor="back-text"
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: '#1A1A2E' }}
                  >
                    Spanish Translation <span style={{ color: '#EB5757' }}>*</span>
                  </label>
                  <input
                    id="back-text"
                    type="text"
                    value={backText}
                    onChange={(e) => setBackText(e.target.value)}
                    placeholder="e.g., Buenos dias"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                    style={{
                      backgroundColor: '#FAFAFA',
                      border: '1px solid #E5E7EB',
                      color: '#1A1A2E',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#E85D26';
                      e.currentTarget.style.boxShadow = '0 0 0 2px #E85D2630';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#E5E7EB';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>

                {/* Tags */}
                <div>
                  <label
                    htmlFor="tags"
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: '#1A1A2E' }}
                  >
                    Tags <span className="font-normal" style={{ color: '#9CA3AF' }}>(optional, comma-separated)</span>
                  </label>
                  <input
                    id="tags"
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="e.g., greetings, basics, phase1"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                    style={{
                      backgroundColor: '#FAFAFA',
                      border: '1px solid #E5E7EB',
                      color: '#1A1A2E',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#E85D26';
                      e.currentTarget.style.boxShadow = '0 0 0 2px #E85D2630';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#E5E7EB';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  {/* Tag preview chips */}
                  {parseTags(tagsInput).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {parseTags(tagsInput).map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: '#2D9CDB14', color: '#2D9CDB' }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Error message */}
                {error && (
                  <p className="text-sm font-medium" style={{ color: '#EB5757' }}>
                    {error}
                  </p>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting || !frontText.trim() || !backText.trim()}
                  className="w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#E85D26' }}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span
                        className="w-4 h-4 border-2 rounded-full animate-spin"
                        style={{ borderColor: '#FFFFFF60', borderTopColor: '#FFFFFF' }}
                      />
                      Creating...
                    </span>
                  ) : (
                    'Create & Add to Library'
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
