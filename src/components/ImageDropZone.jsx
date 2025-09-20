import { useState, useCallback, useRef } from 'react'
import { Upload, Image, Clipboard, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'

const ImageDropZone = ({ onImageDrop, isProcessing = false }) => {
  const [isDragOver, setIsDragOver] = useState(false)
  const [pasteSupported, setPasteSupported] = useState(true)
  const fileInputRef = useRef(null)

  // Handle drag events
  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    const imageFiles = files.filter(file => file.type.startsWith('image/'))
    
    if (imageFiles.length > 0) {
      onImageDrop(imageFiles[0])
    }
  }, [onImageDrop])

  // Handle file input
  const handleFileSelect = useCallback((e) => {
    const files = Array.from(e.target.files)
    if (files.length > 0) {
      onImageDrop(files[0])
    }
    // Reset input value to allow selecting the same file again
    e.target.value = ''
  }, [onImageDrop])

  // Handle paste events
  const handlePaste = useCallback(async (e) => {
    try {
      const items = Array.from(e.clipboardData.items)
      const imageItem = items.find(item => item.type.startsWith('image/'))
      
      if (imageItem) {
        const file = imageItem.getAsFile()
        if (file) {
          onImageDrop(file)
        }
      }
    } catch (error) {
      console.error('Paste error:', error)
      setPasteSupported(false)
    }
  }, [onImageDrop])

  // Trigger file input
  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
          ${isDragOver 
            ? 'border-primary bg-primary/5 scale-105' 
            : 'border-muted-foreground/25 hover:border-primary/50'
          }
          ${isProcessing ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onPaste={handlePaste}
        onClick={triggerFileInput}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            triggerFileInput()
          }
        }}
      >
        {isProcessing ? (
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Processing Image...</h3>
              <p className="text-muted-foreground">
                Extracting text using OCR technology
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="p-4 bg-primary/10 rounded-full">
                <Upload className="h-8 w-8 text-primary" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">
                Drop your screenshot here
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Drag and drop an image, paste from clipboard (Ctrl+V), or click to browse files
              </p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  triggerFileInput()
                }}
              >
                <Image className="h-4 w-4 mr-2" />
                Browse Files
              </Button>
              
              {pasteSupported && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    // Focus the drop zone to enable paste
                    e.currentTarget.parentElement.parentElement.focus()
                  }}
                >
                  <Clipboard className="h-4 w-4 mr-2" />
                  Paste (Ctrl+V)
                </Button>
              )}
            </div>
            
            <div className="text-xs text-muted-foreground">
              Supports PNG, JPEG, GIF, WebP formats
            </div>
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
      
      {pasteSupported && (
        <div className="mt-4 text-center">
          <p className="text-sm text-muted-foreground">
            💡 <strong>Pro tip:</strong> Take a screenshot (Windows: Win+Shift+S, Mac: Cmd+Shift+4) 
            and paste it directly here with Ctrl+V
          </p>
        </div>
      )}
    </div>
  )
}

export default ImageDropZone
