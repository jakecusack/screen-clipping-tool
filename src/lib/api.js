/**
 * API client for OCR backend services
 */

const API_BASE_URL = '/api/ocr'

/**
 * Process image using backend OCR API
 * @param {File} imageFile - Image file to process
 * @param {Object} options - Additional options
 * @returns {Promise<Object>} OCR results
 */
export async function processImageWithAPI(imageFile, options = {}) {
  try {
    const formData = new FormData()
    formData.append('image', imageFile)
    
    // Add optional parameters
    if (options.sessionId) {
      formData.append('session_id', options.sessionId)
    }
    if (options.projectName) {
      formData.append('project_name', options.projectName)
    }
    
    const response = await fetch(`${API_BASE_URL}/process`, {
      method: 'POST',
      body: formData
    })
    
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `HTTP ${response.status}`)
    }
    
    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'OCR processing failed')
    }
    
    return {
      text: result.text,
      markdown: result.markdown,
      confidence: result.confidence,
      processingTime: result.processing_time,
      wordCount: result.word_count,
      title: result.title,
      category: result.category,
      tags: result.tags,
      extractionId: result.extraction_id,
      metadata: result.metadata,
      blocksCount: result.blocks_count
    }
    
  } catch (error) {
    console.error('API OCR Error:', error)
    throw new Error(`OCR processing failed: ${error.message}`)
  }
}

/**
 * Get list of extractions
 * @param {number} page - Page number (0-based)
 * @param {number} limit - Number of items per page
 * @returns {Promise<Object>} Extractions list
 */
export async function getExtractions(page = 0, limit = 20) {
  try {
    const response = await fetch(`${API_BASE_URL}/extractions?page=${page}&limit=${limit}`)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch extractions')
    }
    
    return result
    
  } catch (error) {
    console.error('Get extractions error:', error)
    throw new Error(`Failed to fetch extractions: ${error.message}`)
  }
}

/**
 * Get specific extraction by ID
 * @param {string} extractionId - Extraction ID
 * @returns {Promise<Object>} Extraction details
 */
export async function getExtraction(extractionId) {
  try {
    const response = await fetch(`${API_BASE_URL}/extractions/${extractionId}`)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch extraction')
    }
    
    return result.data
    
  } catch (error) {
    console.error('Get extraction error:', error)
    throw new Error(`Failed to fetch extraction: ${error.message}`)
  }
}

/**
 * Search extractions by text content
 * @param {string} query - Search query
 * @param {number} limit - Number of results
 * @returns {Promise<Array>} Search results
 */
export async function searchExtractions(query, limit = 20) {
  try {
    const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}&limit=${limit}`)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'Search failed')
    }
    
    return result.data
    
  } catch (error) {
    console.error('Search error:', error)
    throw new Error(`Search failed: ${error.message}`)
  }
}

/**
 * Get extraction statistics
 * @returns {Promise<Object>} Statistics
 */
export async function getStatistics() {
  try {
    const response = await fetch(`${API_BASE_URL}/stats`)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch statistics')
    }
    
    return {
      totalExtractions: result.total_extractions,
      recentExtractions: result.recent_extractions,
      categoryCounts: result.category_counts,
      lastUpdated: result.last_updated
    }
    
  } catch (error) {
    console.error('Get statistics error:', error)
    throw new Error(`Failed to fetch statistics: ${error.message}`)
  }
}

/**
 * Generate image hash for deduplication (client-side utility)
 * @param {File} file - Image file
 * @returns {Promise<string>} SHA-256 hash
 */
export async function generateImageHash(file) {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
    return hashHex
  } catch (error) {
    console.error('Hash generation error:', error)
    return null
  }
}

/**
 * Get image metadata (client-side utility)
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
