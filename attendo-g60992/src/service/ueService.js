import { supabase } from '../supabase'

/**
 * Service pour la gestion des Unités d'Enseignement (UE)
 * Centralise toute la logique métier liée aux UE et à leur association aux sessions
 */

/**
 * Récupère toutes les UE disponibles dans le système
 * @returns {Promise<Array>} - Liste de toutes les UE
 */
export async function getAllUe() {
  try {
    const { data, error } = await supabase
      .from('ue')
      .select('*')
      .order('label', { ascending: true })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Erreur lors de la récupération des UE:', error)
    throw error
  }
}

/**
 * Récupère les UE associées à une session spécifique
 * @param {number} sessionId - ID de la session
 * @returns {Promise<Array>} - Liste des UE de la session avec leurs détails
 */
export async function getUesBySession(sessionId) {
  try {
    const { data, error } = await supabase
      .from('session_compo')
      .select(`
        id,
        ue:ue_id (
          id,
          label,
          description
        )
      `)
      .eq('session_id', sessionId)

    if (error) throw error

    // Transformer les données pour avoir un format plus simple
    return data?.map(item => ({
      id: item.ue.id,
      label: item.ue.label,
      description: item.ue.description,
      session_compo_id: item.id
    })) || []
  } catch (error) {
    console.error('Erreur lors de la récupération des UE de la session:', error)
    throw error
  }
}

/**
 * Récupère les UE disponibles pour une session (non encore associées)
 * @param {number} sessionId - ID de la session
 * @returns {Promise<Array>} - Liste des UE disponibles
 */
export async function getAvailableUeForSession(sessionId) {
  try {
    // Récupérer les UE déjà associées à la session
    const { data: associatedUe, error: associatedError } = await supabase
      .from('session_compo')
      .select('ue_id')
      .eq('session_id', sessionId)

    if (associatedError) throw associatedError

    const associatedUeIds = associatedUe?.map(item => item.ue_id) || []

    // Récupérer toutes les UE non associées
    let query = supabase
      .from('ue')
      .select('*')
      .order('label', { ascending: true })

    if (associatedUeIds.length > 0) {
      query = query.not('id', 'in', `(${associatedUeIds.join(',')})`)
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Erreur lors de la récupération des UE disponibles:', error)
    throw error
  }
}

/**
 * Ajoute une UE à une session
 * @param {number} sessionId - ID de la session
 * @param {number} ueId - ID de l'UE à ajouter
 * @returns {Promise<Object>} - Données de l'association créée
 */
export async function addUeToSession(sessionId, ueId) {
  try {
    // Vérifier que l'association n'existe pas déjà
    const { data: existing, error: checkError } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', sessionId)
      .eq('ue', ueId)
      .single()

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw checkError
    }

    if (existing) {
      throw new Error('Cette UE est déjà associée à la session')
    }

    // Créer l'association
    const { data, error } = await supabase
      .from('session_compo')
      .insert([{
        session: sessionId,
        ue: ueId
      }])
      .select(`
        id,
        ue:ue (
          id,
          label,
          description
        )
      `)

    if (error) throw error
    return data[0]
  } catch (error) {
    console.error('Erreur lors de l\'ajout de l\'UE à la session:', error)
    throw error
  }
}

/**
 * Supprime une UE d'une session
 * @param {number} sessionId - ID de la session
 * @param {number} ueId - ID de l'UE à supprimer
 * @returns {Promise<void>}
 */
export async function removeUeFromSession(sessionId, ueId) {
  try {
    const { error } = await supabase
      .from('session_compo')
      .delete()
      .eq('session_id', sessionId)
      .eq('ue_id', ueId)

    if (error) throw error
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'UE de la session:', error)
    throw error
  }
}

/**
 * Récupère une UE spécifique par son ID
 * @param {number} ueId - ID de l'UE
 * @returns {Promise<Object>} - Données de l'UE
 */
export async function getUeById(ueId) {
  try {
    const { data, error } = await supabase
      .from('ue')
      .select('*')
      .eq('id', ueId)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'UE:', error)
    throw error
  }
}
