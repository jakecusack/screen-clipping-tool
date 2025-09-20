import { Progress } from '@/components/ui/progress.jsx'
import { Card, CardContent } from '@/components/ui/card.jsx'
import { Loader2, Eye, FileText, Database } from 'lucide-react'

const ProgressIndicator = ({ 
  stage = 'idle', 
  progress = 0, 
  message = '' 
}) => {
  const stages = {
    idle: { icon: null, label: 'Ready', color: 'text-muted-foreground' },
    processing: { icon: Eye, label: 'Processing Image', color: 'text-blue-500' },
    ocr: { icon: FileText, label: 'Extracting Text', color: 'text-orange-500' },
    saving: { icon: Database, label: 'Saving to Database', color: 'text-green-500' },
    complete: { icon: null, label: 'Complete', color: 'text-green-600' }
  }

  const currentStage = stages[stage] || stages.idle

  if (stage === 'idle') {
    return null
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            {currentStage.icon ? (
              <currentStage.icon className={`h-5 w-5 ${currentStage.color} animate-pulse`} />
            ) : (
              <Loader2 className={`h-5 w-5 ${currentStage.color} animate-spin`} />
            )}
            <div className="flex-1">
              <h3 className={`font-medium ${currentStage.color}`}>
                {currentStage.label}
              </h3>
              {message && (
                <p className="text-sm text-muted-foreground mt-1">
                  {message}
                </p>
              )}
            </div>
          </div>
          
          {stage === 'ocr' && progress > 0 && (
            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground text-center">
                {progress}% complete
              </p>
            </div>
          )}
          
          {stage === 'processing' && (
            <div className="space-y-2">
              <Progress value={100} className="h-2 animate-pulse" />
              <p className="text-xs text-muted-foreground text-center">
                Preparing image for OCR...
              </p>
            </div>
          )}
          
          {stage === 'saving' && (
            <div className="space-y-2">
              <Progress value={100} className="h-2 animate-pulse" />
              <p className="text-xs text-muted-foreground text-center">
                Storing results in database...
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default ProgressIndicator
