import { supabase } from '../supabase'

/**
 * Récupère toutes les sessions depuis Supabase (correspond à loadSessions de SessionsView)
 * @returns {Promise<Array>} - Liste des sessions triées par ID décroissant
 */
export async function getSessions() {
  try {
    const { data, error } = await supabase
      .from('session')
      .select('*')
      .order('id', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Erreur chargement sessions:", error)
    throw error // Propager l'erreur pour que la vue puisse la gérer
  }
}

/**
 * Ajoute une nouvelle session (correspond à handleAddSession de SessionsView)
 * @param {string} sessionLabel - Nom de la session à ajouter
 * @returns {Promise<Object>} - Session créée
 */
export async function addSession(sessionLabel) {
  try {
    // Vérifier si la session existe déjà
    const { data: existingSession } = await supabase
      .from('session')
      .select('*')
      .eq('label', sessionLabel.trim())
      .maybeSingle()

    if (existingSession) {
      throw new Error("Cette session existe déjà")
    }

    // Ajouter la nouvelle session
    const { data: newSessionData, error: createError } = await supabase
      .from('session')
      .insert([{ label: sessionLabel.trim() }])
      .select()

    if (createError) throw createError

    return newSessionData[0]
  } catch (error) {
    console.error("Erreur ajout session:", error)
    throw error
  }
}

/**
 * Supprime une session par son ID
 * @param {number} id - ID de la session à supprimer
 * @returns {Promise<void>}
 */
export async function deleteSession(id) {
  try {
    const { error } = await supabase
      .from('session')  // 'session' au singulier
      .delete()
      .eq('id', id)

    if (error) throw error
  } catch (error) {
    console.error('Erreur lors de la suppression de la session:', error)
    throw error
  }
}

/**
 * Récupère la liste des mois ayant des sessions
 * @returns {Promise<Array<string>>} - Liste des mois
 */
export async function getSessionMonths() {
  try {
    const { data, error } = await supabase
      .from('session')  // 'session' au singulier
      .select('month')
      .order('month')

    if (error) throw error

    // Filtrer les mois uniques
    const uniqueMonths = [...new Set(data.map(session => session.month))]
    return uniqueMonths
  } catch (error) {
    console.error('Erreur lors de la récupération des mois:', error)
    return []
  }
}

/**
 * Récupère une session par son ID
 * @param {number} id - ID de la session
 * @returns {Promise<Object>} - Session trouvée
 */
export async function getSessionById(id) {
  try {
    const { data, error } = await supabase
      .from('session')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Erreur lors de la récupération de la session:', error)
    throw error
  }
}

/**
 * Met à jour une session
 * @param {number} id - ID de la session
 * @param {Object} updates - Données à mettre à jour
 * @returns {Promise<Object>} - Session mise à jour
 */
export async function updateSession(id, updates) {
  try {
    const { data, error } = await supabase
      .from('session')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) throw error
    return data[0]
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la session:', error)
    throw error
  }
}

/**
 * Récupère les statistiques des sessions
 * @returns {Promise<Object>} - Statistiques
 */
export async function getSessionStats() {
  try {
    const { count, error } = await supabase
      .from('session')
      .select('*', { count: 'exact' })

    if (error) throw error

    return {
      total: count || 0,
      // Ajoutez d'autres statistiques si nécessaire
    }
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error)
    return { total: 0 }
  }
}
