import { supabase } from '../supabase'

/**
 * Récupère les sessions depuis Supabase
 * @param {string} month - Mois à filtrer (optionnel)
 * @returns {Promise<Array>} - Liste des sessions
 */
export async function getSessions(month = null) {
  try {
    let query = supabase.from('session').select('*')  // 'session' au singulier

    // Filtre par mois si fourni
    if (month) {
      query = query.eq('month', month.toLowerCase())
    }

    // Tri par date décroissante
    query = query.order('date', { ascending: false })

    const { data, error } = await query

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Erreur lors de la récupération des sessions:', error)
    return []
  }
}

/**
 * Ajoute une nouvelle session dans la base de données
 * @param {Object} session - Session à ajouter (title, month, date)
 * @returns {Promise<Object>} - Session ajoutée
 */
export async function addSession(session) {
  console.log("Service: tentative d'ajout", session);
  try {
    // Adapter les données au format attendu par la table
    const sessionToInsert = {
      label: session.title || session.label // Utiliser le title comme label
    };

    const { data, error } = await supabase
      .from('session')
      .insert([sessionToInsert])
      .select();

    if (error) {
      console.error("Erreur Supabase:", error);
      throw error;
    }
    console.log("Service: session ajoutée avec succès", data);
    return data[0];
  } catch (error) {
    console.error('Service: erreur lors de l\'ajout:', error);
    throw error;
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
