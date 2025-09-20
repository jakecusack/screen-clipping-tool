import { useState } from 'react'
import { Copy, Download, Save, Eye, EyeOff, FileText, Code2 } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { toast } from 'sonner'

const OCRResults = ({ 
  results, 
  imageUrl, 
  onSave, 
  isSaving = false,
  metadata = {},
  alreadySaved = false
}) => {
  const [showRawText, setShowRawText] = useState(false)
  const [activeTab, setActiveTab] = useState('markdown')

  if (!results) {
    return null
  }

  const handleCopy = async (text, type = 'text') => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${type} copied to clipboard!`)
    } catch (error) {
      console.error('Copy failed:', error)
      toast.error('Failed to copy to clipboard')
    }
  }

  const handleDownload = (text, filename, type = 'text/plain') => {
    try {
      const blob = new Blob([text], { type })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success(`${filename} downloaded!`)
    } catch (error) {
      console.error('Download failed:', error)
      toast.error('Failed to download file')
    }
  }

  const formatConfidence = (confidence) => {
    if (typeof confidence !== 'number') return 'N/A'
    return `${Math.round(confidence)}%`
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return 'bg-green-500'
    if (confidence >= 70) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header with metadata */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              OCR Results
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge 
                variant="secondary" 
                className={`${getConfidenceColor(results.confidence)} text-white`}
              >
                {formatConfidence(results.confidence)} confidence
              </Badge>
              <Badge variant="outline">
                {results.processingTime}ms
              </Badge>
              <Badge variant="outline">
                {results.wordCount} words
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium">File:</span>
              <p className="text-muted-foreground truncate">{metadata.name || 'Unknown'}</p>
            </div>
            <div>
              <span className="font-medium">Size:</span>
              <p className="text-muted-foreground">
                {metadata.width}×{metadata.height}px
              </p>
            </div>
            <div>
              <span className="font-medium">Format:</span>
              <p className="text-muted-foreground">{metadata.type || 'Unknown'}</p>
            </div>
            <div>
              <span className="font-medium">File Size:</span>
              <p className="text-muted-foreground">
                {metadata.size ? `${Math.round(metadata.size / 1024)}KB` : 'Unknown'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main content area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image preview */}
        <Card>
          <CardHeader>
            <CardTitle>Original Image</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <img 
                src={imageUrl} 
                alt="Processed screenshot" 
                className="w-full h-auto rounded-lg border shadow-sm max-h-96 object-contain"
              />
            </div>
          </CardContent>
        </Card>

        {/* Text results */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Extracted Text</CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRawText(!showRawText)}
                >
                  {showRawText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showRawText ? 'Hide' : 'Show'} Raw
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="markdown">
                  <FileText className="h-4 w-4 mr-2" />
                  Markdown
                </TabsTrigger>
                <TabsTrigger value="raw">
                  <Code2 className="h-4 w-4 mr-2" />
                  Raw Text
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="markdown" className="mt-4">
                <div className="space-y-4">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <pre className="whitespace-pre-wrap bg-muted p-4 rounded-lg text-sm">
                      {results.markdown || results.text}
                    </pre>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(results.markdown || results.text, 'Markdown')}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(
                        results.markdown || results.text, 
                        'extracted-text.md', 
                        'text/markdown'
                      )}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="raw" className="mt-4">
                <div className="space-y-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="whitespace-pre-wrap text-sm font-mono">
                      {results.text}
                    </pre>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(results.text, 'Raw text')}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(results.text, 'extracted-text.txt')}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Text blocks details (if available) */}
      {results.blocks && results.blocks.length > 0 && showRawText && (
        <Card>
          <CardHeader>
            <CardTitle>Text Blocks Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {results.blocks.map((block, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-muted rounded text-sm">
                  <span className="flex-1 truncate">{block.text}</span>
                  <div className="flex items-center gap-2 ml-2">
                    <Badge variant="outline" className="text-xs">
                      {formatConfidence(block.confidence)}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {block.blockType}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save button */}
      <div className="flex justify-center">
        {alreadySaved ? (
          <div className="flex items-center gap-4">
            <div className="flex items-center text-green-600">
              <Save className="h-4 w-4 mr-2" />
              <span className="font-medium">Saved to Database</span>
            </div>
            <Button 
              onClick={onSave}
              variant="outline"
              size="lg"
            >
              Process Another Image
            </Button>
          </div>
        ) : (
          <Button 
            onClick={onSave}
            disabled={isSaving}
            size="lg"
            className="min-w-32"
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save to Database
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  )
}

export default OCRResults
