/**
 * Service pour la gestion des épreuves
 */
import { supabase } from '@/supabase'

/**
 * Récupère les épreuves d'une UE dans une session (correspond à loadData de UeEpreuvesView)
 * @param {string} sessionId - ID de la session
 * @param {string} ueId - ID de l'UE
 * @returns {Promise<Array>} Liste des épreuves
 */
export async function getEpreuvesByUe(sessionId, ueId) {
  try {
    // D'abord, trouver le session_compo correspondant
    const { data: sessionCompoData, error: sessionCompoError } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', sessionId)
      .eq('ue', ueId)
      .single()

    if (sessionCompoError) throw sessionCompoError

    // Ensuite, charger les épreuves liées à ce session_compo
    const { data, error } = await supabase
      .from('event')
      .select('*')
      .eq('session_compo', sessionCompoData.id)
      .order('label')

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Erreur de chargement:", error)
    throw error
  }
}

/**
 * Ajoute une nouvelle épreuve à une UE dans une session (correspond à handleAddEpreuve de UeEpreuvesView)
 * @param {string} sessionId - ID de la session
 * @param {string} ueId - ID de l'UE
 * @param {string} eventLabel - Nom de l'épreuve
 * @returns {Promise<Object>} L'épreuve créée
 */
export async function addEpreuve(sessionId, ueId, eventLabel) {
  try {
    // D'abord, trouver le session_compo correspondant
    const { data: sessionCompoData, error: sessionCompoError } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', sessionId)
      .eq('ue', ueId)
      .single()

    if (sessionCompoError) throw sessionCompoError

    // Vérifier si l'épreuve existe déjà
    const { data: existing } = await supabase
      .from('event')
      .select('*')
      .eq('session_compo', sessionCompoData.id)
      .eq('label', eventLabel)
      .maybeSingle()

    if (existing) {
      throw new Error('Cette épreuve existe déjà pour cette UE')
    }

    // Créer la nouvelle épreuve
    const { data, error } = await supabase
      .from('event')
      .insert([{
        session_compo: sessionCompoData.id,
        label: eventLabel
      }])
      .select()

    if (error) throw error
    return data[0]
  } catch (error) {
    console.error("Erreur création épreuve:", error)
    throw error
  }
}

/**
 * Supprime une épreuve (correspond à handleDeleteEpreuve de UeEpreuvesView)
 * @param {string} epreuveId - ID de l'épreuve à supprimer
 * @returns {Promise<void>}
 */
export async function deleteEpreuve(epreuveId) {
  try {
    const { error } = await supabase
      .from('event')
      .delete()
      .eq('id', epreuveId)

    if (error) throw error
  } catch (error) {
    console.error("Erreur suppression épreuve:", error)
    throw error
  }
}
