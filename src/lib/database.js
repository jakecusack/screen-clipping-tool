import { supabase } from './supabase.js'

/**
 * Save OCR extraction to database
 * @param {Object} extractionData - OCR extraction data
 * @returns {Promise<Object>} Saved extraction record
 */
export async function saveExtraction(extractionData) {
  try {
    const { data, error } = await supabase
      .table('ocr_extractions')
      .insert([extractionData])
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return data
  } catch (error) {
    console.error('Database save error:', error)
    throw new Error(`Failed to save extraction: ${error.message}`)
  }
}

/**
 * Save text blocks to database
 * @param {string} extractionId - Parent extraction ID
 * @param {Array} blocks - Text blocks array
 * @returns {Promise<Array>} Saved text blocks
 */
export async function saveTextBlocks(extractionId, blocks) {
  try {
    const blocksData = blocks.map(block => ({
      extraction_id: extractionId,
      text_content: block.text,
      confidence: block.confidence,
      bbox_x: block.bbox?.x0 || 0,
      bbox_y: block.bbox?.y0 || 0,
      bbox_width: block.bbox ? (block.bbox.x1 - block.bbox.x0) : 0,
      bbox_height: block.bbox ? (block.bbox.y1 - block.bbox.y0) : 0,
      block_type: block.blockType || 'text'
    }))
    
    const { data, error } = await supabase
      .table('ocr_text_blocks')
      .insert(blocksData)
      .select()
    
    if (error) {
      throw error
    }
    
    return data
  } catch (error) {
    console.error('Text blocks save error:', error)
    throw new Error(`Failed to save text blocks: ${error.message}`)
  }
}

/**
 * Get all extractions with pagination
 * @param {number} page - Page number (0-based)
 * @param {number} limit - Number of records per page
 * @param {string} orderBy - Order by field
 * @returns {Promise<Object>} Extractions data with pagination info
 */
export async function getExtractions(page = 0, limit = 20, orderBy = 'created_at') {
  try {
    const start = page * limit
    const end = start + limit - 1
    
    const { data, error, count } = await supabase
      .table('ocr_extractions')
      .select('*', { count: 'exact' })
      .order(orderBy, { ascending: false })
      .range(start, end)
    
    if (error) {
      throw error
    }
    
    return {
      data: data || [],
      count: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit)
    }
  } catch (error) {
    console.error('Get extractions error:', error)
    throw new Error(`Failed to fetch extractions: ${error.message}`)
  }
}

/**
 * Get extraction by ID with text blocks
 * @param {string} id - Extraction ID
 * @returns {Promise<Object>} Extraction with text blocks
 */
export async function getExtractionById(id) {
  try {
    const { data: extraction, error: extractionError } = await supabase
      .table('ocr_extractions')
      .select('*')
      .eq('id', id)
      .single()
    
    if (extractionError) {
      throw extractionError
    }
    
    const { data: textBlocks, error: blocksError } = await supabase
      .table('ocr_text_blocks')
      .select('*')
      .eq('extraction_id', id)
      .order('created_at')
    
    if (blocksError) {
      throw blocksError
    }
    
    return {
      ...extraction,
      text_blocks: textBlocks || []
    }
  } catch (error) {
    console.error('Get extraction by ID error:', error)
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
    const { data, error } = await supabase
      .table('ocr_extractions')
      .select('*')
      .textSearch('search_vector', query)
      .limit(limit)
      .order('created_at', { ascending: false })
    
    if (error) {
      throw error
    }
    
    return data || []
  } catch (error) {
    console.error('Search error:', error)
    throw new Error(`Search failed: ${error.message}`)
  }
}

/**
 * Get all tags with usage counts
 * @returns {Promise<Array>} Tags array
 */
export async function getTags() {
  try {
    const { data, error } = await supabase
      .table('tags')
      .select('*')
      .order('usage_count', { ascending: false })
    
    if (error) {
      throw error
    }
    
    return data || []
  } catch (error) {
    console.error('Get tags error:', error)
    throw new Error(`Failed to fetch tags: ${error.message}`)
  }
}

/**
 * Get all projects with extraction counts
 * @returns {Promise<Array>} Projects array
 */
export async function getProjects() {
  try {
    const { data, error } = await supabase
      .table('projects')
      .select('*')
      .order('extraction_count', { ascending: false })
    
    if (error) {
      throw error
    }
    
    return data || []
  } catch (error) {
    console.error('Get projects error:', error)
    throw new Error(`Failed to fetch projects: ${error.message}`)
  }
}

/**
 * Delete extraction and associated text blocks
 * @param {string} id - Extraction ID
 * @returns {Promise<boolean>} Success status
 */
export async function deleteExtraction(id) {
  try {
    // Text blocks will be deleted automatically due to CASCADE
    const { error } = await supabase
      .table('ocr_extractions')
      .delete()
      .eq('id', id)
    
    if (error) {
      throw error
    }
    
    return true
  } catch (error) {
    console.error('Delete extraction error:', error)
    throw new Error(`Failed to delete extraction: ${error.message}`)
  }
}

/**
 * Update extraction metadata
 * @param {string} id - Extraction ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated extraction
 */
export async function updateExtraction(id, updates) {
  try {
    const { data, error } = await supabase
      .table('ocr_extractions')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return data
  } catch (error) {
    console.error('Update extraction error:', error)
    throw new Error(`Failed to update extraction: ${error.message}`)
  }
}

/**
 * Get extraction statistics
 * @returns {Promise<Object>} Statistics object
 */
export async function getStatistics() {
  try {
    // Get total extractions count
    const { count: totalExtractions, error: countError } = await supabase
      .table('ocr_extractions')
      .select('*', { count: 'exact', head: true })
    
    if (countError) {
      throw countError
    }
    
    // Get extractions by category
    const { data: categoryStats, error: categoryError } = await supabase
      .table('ocr_extractions')
      .select('category')
      .not('category', 'is', null)
    
    if (categoryError) {
      throw categoryError
    }
    
    // Count by category
    const categoryCounts = {}
    categoryStats.forEach(item => {
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1
    })
    
    // Get recent extractions (last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    
    const { count: recentCount, error: recentError } = await supabase
      .table('ocr_extractions')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo.toISOString())
    
    if (recentError) {
      throw recentError
    }
    
    return {
      totalExtractions: totalExtractions || 0,
      recentExtractions: recentCount || 0,
      categoryCounts,
      lastUpdated: new Date().toISOString()
    }
  } catch (error) {
    console.error('Get statistics error:', error)
    throw new Error(`Failed to fetch statistics: ${error.message}`)
  }
}
