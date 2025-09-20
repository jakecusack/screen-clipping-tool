import { useState, useEffect } from 'react'
import { Toaster, toast } from 'sonner'
import { Scissors, History, Settings, Github } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import ImageDropZone from './components/ImageDropZone.jsx'
import OCRResults from './components/OCRResults.jsx'
import ProgressIndicator from './components/ProgressIndicator.jsx'
import { processImageWithAPI, getImageMetadata } from './lib/api.js'
import './App.css'

function App() {
  const [currentImage, setCurrentImage] = useState(null)
  const [imageUrl, setImageUrl] = useState(null)
  const [ocrResults, setOcrResults] = useState(null)
  const [imageMetadata, setImageMetadata] = useState({})
  const [processing, setProcessing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [stage, setStage] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)

  // Handle image drop/paste/upload
  const handleImageDrop = async (file) => {
    try {
      setProcessing(true)
      setStage('processing')
      setProgress(0)
      setOcrResults(null)
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file')
        return
      }
      
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image file is too large. Please select a file smaller than 10MB.')
        return
      }
      
      // Create object URL for preview
      const url = URL.createObjectURL(file)
      setImageUrl(url)
      setCurrentImage(file)
      
      // Get image metadata
      const metadata = await getImageMetadata(file)
      setImageMetadata(metadata)
      
      // Start OCR processing
      setStage('ocr')
      toast.info('Starting OCR processing...')
      
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90))
      }, 200)
      
      const results = await processImageWithAPI(file, {
        sessionId: sessionId,
        projectName: 'default'
      })
      
      clearInterval(progressInterval)
      setProgress(100)
      
      setOcrResults(results)
      setStage('complete')
      toast.success('Text extraction completed!')
      
    } catch (error) {
      console.error('Image processing error:', error)
      toast.error(`Failed to process image: ${error.message}`)
      setStage('idle')
    } finally {
      setProcessing(false)
    }
  }

  // Results are already saved to database by the backend
  const handleSave = async () => {
    if (!ocrResults) {
      toast.error('No results available')
      return
    }
    
    // Since the backend already saved the results, just show success and reset
    toast.success('Results have been saved to database!')
    
    // Reset for next image
    setTimeout(() => {
      setCurrentImage(null)
      setImageUrl(null)
      setOcrResults(null)
      setImageMetadata({})
      setStage('idle')
      setProgress(0)
    }, 1500)
  }

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl)
      }
    }
  }, [imageUrl])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+V for paste
      if (e.ctrlKey && e.key === 'v') {
        // Let the drop zone handle paste events
        return
      }
      
      // Escape to reset
      if (e.key === 'Escape') {
        if (currentImage) {
          setCurrentImage(null)
          setImageUrl(null)
          setOcrResults(null)
          setImageMetadata({})
          setStage('idle')
          setProgress(0)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentImage])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Scissors className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Screen Clipping Tool</h1>
                <p className="text-sm text-muted-foreground">
                  Extract text from screenshots with OCR
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <History className="h-4 w-4 mr-2" />
                History
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4 mr-2" />
                  GitHub
                </a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Instructions */}
          {!currentImage && (
            <Card className="animate-fade-in-up">
              <CardHeader>
                <CardTitle>How to Use</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">
                      1
                    </div>
                    <div>
                      <h3 className="font-medium">Take a Screenshot</h3>
                      <p className="text-muted-foreground">
                        Use Windows+Shift+S (Windows) or Cmd+Shift+4 (Mac) to capture any screen content
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">
                      2
                    </div>
                    <div>
                      <h3 className="font-medium">Paste or Drop</h3>
                      <p className="text-muted-foreground">
                        Paste with Ctrl+V or drag and drop your image into the area below
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">
                      3
                    </div>
                    <div>
                      <h3 className="font-medium">Extract & Save</h3>
                      <p className="text-muted-foreground">
                        Watch as OCR extracts the text and save it to your database
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Progress indicator */}
          <ProgressIndicator 
            stage={stage} 
            progress={progress}
            message={stage === 'ocr' ? 'Analyzing image and extracting text...' : ''}
          />

          {/* Image drop zone */}
          {!currentImage && (
            <div className="animate-fade-in-up">
              <ImageDropZone 
                onImageDrop={handleImageDrop}
                isProcessing={processing}
              />
            </div>
          )}

          {/* OCR Results */}
          {ocrResults && imageUrl && (
            <div className="animate-fade-in-up">
              <OCRResults
                results={ocrResults}
                imageUrl={imageUrl}
                metadata={imageMetadata}
                onSave={handleSave}
                isSaving={saving}
                alreadySaved={true}
              />
            </div>
          )}

          {/* Footer info */}
          <div className="text-center text-sm text-muted-foreground">
            <p>
              Powered by Tesseract.js OCR • Data stored securely in Supabase • 
              <span className="ml-1">
                Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Esc</kbd> to reset
              </span>
            </p>
          </div>
        </div>
      </main>

      {/* Toast notifications */}
      <Toaster 
        position="bottom-right"
        theme="dark"
        richColors
        closeButton
      />
    </div>
  )
}

export default App
