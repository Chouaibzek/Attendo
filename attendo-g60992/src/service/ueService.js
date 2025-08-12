/**
 * Service pour la gestion des UE (Unités d'Enseignement)
 */
import { supabase } from '@/supabase'

/**
 * Récupère les UE d'une session (correspond à loadSessionUes de SessionMonthView)
 * @param {string} sessionId - ID de la session
 * @returns {Promise<Array>} Liste des UE de la session
 */
export async function getUesBySession(sessionId) {
  try {
    // Récupérer les UE de cette session via session_compo
    const { data, error } = await supabase
      .from('session_compo')
      .select(`
        id,
        ue,
        ue_info:ue (ue)
      `)
      .eq('session', sessionId)
      .order('ue')

    if (error) throw error

    // Transformer en format attendu
    return (data || []).map(item => ({
      id: item.id,
      ue_id: item.ue,
      ue_label: item.ue
    }))
  } catch (error) {
    console.error("Erreur chargement UE session:", error)
    throw error
  }
}

/**
 * Récupère toutes les UE disponibles (correspond à loadAvailableUes de SessionMonthView)
 * @returns {Promise<Array>} Liste de toutes les UE disponibles
 */
export async function getAvailableUeForSession() {
  try {
    // Récupérer toutes les UE depuis la table ue
    const { data, error } = await supabase
      .from('ue')
      .select('ue')
      .order('ue')

    if (error) throw error

    return (data || []).map(ue => ({
      id: ue.ue,
      label: ue.ue
    }))
  } catch (error) {
    console.error("Erreur chargement UE:", error)
    throw error
  }
}

/**
 * Ajoute une UE à une session (correspond à handleAddUe de SessionMonthView)
 * @param {string} sessionId - ID de la session
 * @param {string} ueId - ID de l'UE à ajouter
 * @returns {Promise<Object>} L'élément session_compo créé
 */
export async function addUeToSession(sessionId, ueId) {
  try {
    // Vérifier si l'UE existe déjà dans cette session
    const { data: existing } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', sessionId)
      .eq('ue', ueId)
      .maybeSingle()

    if (existing) {
      throw new Error("Cette UE est déjà dans la session")
    }

    // Ajouter l'UE à la session via session_compo
    const { data: newCompo, error: createError } = await supabase
      .from('session_compo')
      .insert([{
        session: sessionId,
        ue: ueId
      }])
      .select('*')

    if (createError) throw createError

    // Retourner l'élément créé dans le format attendu
    return {
      id: newCompo[0].id,
      ue_id: newCompo[0].ue,
      ue_label: newCompo[0].ue
    }
  } catch (error) {
    console.error("Erreur ajout UE:", error)
    throw error
  }
}
