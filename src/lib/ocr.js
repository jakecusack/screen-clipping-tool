import Tesseract from 'tesseract.js'
import CryptoJS from 'crypto-js'

/**
 * Extract text from an image using Tesseract.js OCR
 * @param {File|string} image - Image file or data URL
 * @param {Function} onProgress - Progress callback function
 * @returns {Promise<Object>} OCR result with text, confidence, and blocks
 */
export async function extractTextFromImage(image, onProgress = () => {}) {
  try {
    const startTime = Date.now()
    
    const result = await Tesseract.recognize(image, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          onProgress(Math.round(m.progress * 100))
        }
      }
    })
    
    const processingTime = Date.now() - startTime
    
    // Extract text blocks with bounding boxes
    const textBlocks = result.data.blocks.map(block => ({
      text: block.text.trim(),
      confidence: block.confidence,
      bbox: block.bbox,
      blockType: 'block'
    })).filter(block => block.text.length > 0)
    
    // Extract lines for more granular data
    const lines = result.data.lines.map(line => ({
      text: line.text.trim(),
      confidence: line.confidence,
      bbox: line.bbox,
      blockType: 'line'
    })).filter(line => line.text.length > 0)
    
    // Combine all text blocks
    const allBlocks = [...textBlocks, ...lines]
    
    // Convert to markdown format
    const markdown = convertToMarkdown(result.data.text)
    
    return {
      text: result.data.text.trim(),
      markdown: markdown,
      confidence: result.data.confidence,
      processingTime: processingTime,
      blocks: allBlocks,
      wordCount: result.data.words.length,
      language: 'eng'
    }
  } catch (error) {
    console.error('OCR Error:', error)
    throw new Error(`OCR processing failed: ${error.message}`)
  }
}

/**
 * Convert plain text to markdown format
 * @param {string} text - Plain text from OCR
 * @returns {string} Formatted markdown
 */
function convertToMarkdown(text) {
  if (!text || text.trim().length === 0) {
    return ''
  }
  
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0)
  
  if (lines.length === 0) {
    return ''
  }
  
  let markdown = ''
  
  // If first line looks like a title (short and potentially all caps or title case)
  if (lines.length > 1 && lines[0].length < 100 && 
      (lines[0] === lines[0].toUpperCase() || isLikelyTitle(lines[0]))) {
    markdown += `# ${lines[0]}\n\n`
    lines.shift()
  }
  
  // Process remaining lines
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    
    // Check if line looks like a heading
    if (line.length < 80 && isLikelyHeading(line)) {
      markdown += `## ${line}\n\n`
    } else {
      markdown += `${line}\n\n`
    }
  }
  
  return markdown.trim()
}

/**
 * Check if a line is likely a title
 */
function isLikelyTitle(line) {
  // Title case pattern or short line at the beginning
  const titleCasePattern = /^[A-Z][a-z]+(\s+[A-Z][a-z]+)*$/
  return titleCasePattern.test(line) || line.length < 50
}

/**
 * Check if a line is likely a heading
 */
function isLikelyHeading(line) {
  // Patterns that suggest a heading
  const headingPatterns = [
    /^[A-Z][A-Z\s]+$/, // ALL CAPS
    /^\d+\.\s/, // Numbered list
    /^[A-Z][a-z]+:/, // Colon ending
    /^[A-Z][a-z]+(\s+[A-Z][a-z]+)*$/ // Title case
  ]
  
  return headingPatterns.some(pattern => pattern.test(line))
}

/**
 * Generate SHA-256 hash for image deduplication
 * @param {File} file - Image file
 * @returns {Promise<string>} SHA-256 hash
 */
export async function generateImageHash(file) {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer)
    const hash = CryptoJS.SHA256(wordArray).toString()
    return hash
  } catch (error) {
    console.error('Hash generation error:', error)
    return null
  }
}

/**
 * Get image metadata
 * @param {File} file - Image file
 * @returns {Promise<Object>} Image metadata
 */
export async function getImageMetadata(file) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: file.size,
        type: file.type,
        name: file.name
      })
    }
    img.onerror = () => {
      resolve({
        width: 0,
        height: 0,
        size: file.size,
        type: file.type,
        name: file.name
      })
    }
    img.src = URL.createObjectURL(file)
  })
}

/**
 * Generate a title from extracted text
 * @param {string} text - Extracted text
 * @returns {string} Generated title
 */
export function generateTitle(text) {
  if (!text || text.trim().length === 0) {
    return 'Untitled Extraction'
  }
  
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0)
  
  if (lines.length === 0) {
    return 'Untitled Extraction'
  }
  
  // Use first line as title, truncate if too long
  let title = lines[0]
  if (title.length > 100) {
    title = title.substring(0, 97) + '...'
  }
  
  return title
}

/**
 * Auto-categorize content based on extracted text
 * @param {string} text - Extracted text
 * @returns {string} Suggested category
 */
export function categorizeContent(text) {
  if (!text) return 'general'
  
  const lowerText = text.toLowerCase()
  
  // Code patterns
  if (lowerText.includes('function') || lowerText.includes('class') || 
      lowerText.includes('import') || lowerText.includes('const') ||
      lowerText.includes('var') || lowerText.includes('let') ||
      lowerText.includes('def ') || lowerText.includes('public class')) {
    return 'code'
  }
  
  // Receipt/invoice patterns
  if (lowerText.includes('total') || lowerText.includes('receipt') ||
      lowerText.includes('invoice') || lowerText.includes('$') ||
      lowerText.includes('tax') || lowerText.includes('subtotal')) {
    return 'receipt'
  }
  
  // Document patterns
  if (lowerText.includes('document') || lowerText.includes('report') ||
      lowerText.includes('memo') || lowerText.includes('letter')) {
    return 'document'
  }
  
  return 'text'
}

/**
 * Generate suggested tags based on content
 * @param {string} text - Extracted text
 * @returns {Array<string>} Suggested tags
 */
export function generateTags(text) {
  if (!text) return []
  
  const lowerText = text.toLowerCase()
  const tags = []
  
  // Technical tags
  if (lowerText.includes('code') || lowerText.includes('function') || lowerText.includes('class')) {
    tags.push('code')
  }
  
  // Document tags
  if (lowerText.includes('document') || lowerText.includes('pdf')) {
    tags.push('document')
  }
  
  // Financial tags
  if (lowerText.includes('$') || lowerText.includes('total') || lowerText.includes('invoice')) {
    tags.push('receipt')
  }
  
  // Important content
  if (lowerText.includes('important') || lowerText.includes('urgent') || lowerText.includes('critical')) {
    tags.push('important')
  }
  
  // Default tag if no specific category found
  if (tags.length === 0) {
    tags.push('text')
  }
  
  return tags
}
