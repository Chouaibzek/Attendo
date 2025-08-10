import { supabase } from '../supabase'

/**
 * Service pour la gestion des salles d'examen
 * Centralise la logique métier existante liée aux salles et à leur assignation aux épreuves
 */

/**
 * Récupère les salles assignées à une épreuve spécifique
 * @param {number} eventId - ID de l'épreuve
 * @returns {Promise<Array>} - Liste des salles avec leurs détails
 */
export async function getRoomsByEpreuve(eventId) {
  try {
    const { data, error } = await supabase
      .from('examination_room')
      .select(`
        id,
        room,
        supervisor,
        room_info:room (
          label,
          capacity
        ),
        teacher_info:teacher (
          names
        )
      `)
      .eq('event', eventId)

    if (error) throw error

    // Transformer les données pour l'affichage
    return data?.map(room => ({
      id: room.id,
      name: room.room || room.room_info?.label || 'Local',
      capacity: room.room_info?.capacity || 0,
      supervisor: room.teacher_info?.names || room.supervisor || 'Non assigné',
      occupancy: 0 // Calculé dynamiquement si nécessaire
    })) || []
  } catch (error) {
    console.error('Erreur lors de la récupération des salles de l\'épreuve:', error)
    throw error
  }
}

/**
 * Récupère toutes les salles disponibles (non encore assignées à l'épreuve)
 * @param {number} eventId - ID de l'épreuve
 * @returns {Promise<Array>} - Liste des salles disponibles
 */
export async function getAvailableRooms(eventId) {
  try {
    // 1. Récupérer toutes les salles
    const { data: allRooms, error: roomsError } = await supabase
      .from('room')
      .select('*')
      .order('label')

    if (roomsError) throw roomsError

    // 2. Récupérer les salles déjà utilisées dans cette épreuve
    const { data: usedRooms, error: usedError } = await supabase
      .from('examination_room')
      .select('room')
      .eq('event', eventId)

    if (usedError) throw usedError

    const usedRoomLabels = usedRooms?.map(room => room.room) || []

    // 3. Filtrer pour ne garder que les salles non utilisées
    return allRooms?.filter(room => !usedRoomLabels.includes(room.label)) || []
  } catch (error) {
    console.error('Erreur lors du chargement des salles disponibles:', error)
    throw error
  }
}

/**
 * Ajoute une salle à une épreuve
 * @param {number} eventId - ID de l'épreuve
 * @param {string} roomLabel - Label de la salle à ajouter
 * @returns {Promise<Object>} - Données de l'assignation créée
 */
export async function addRoomToEpreuve(eventId, roomLabel) {
  try {
    if (!roomLabel) {
      throw new Error('Le label de la salle est requis')
    }

    // Vérifier si la salle n'est pas déjà assignée
    const { data: existing, error: checkError } = await supabase
      .from('examination_room')
      .select('id')
      .eq('event', eventId)
      .eq('room', roomLabel)
      .single()

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw checkError
    }

    if (existing) {
      throw new Error('Cette salle est déjà assignée à l\'épreuve')
    }

    // Créer l'assignation
    const { data, error } = await supabase
      .from('examination_room')
      .insert([{
        event: eventId,
        room: roomLabel,
        supervisor: null // Sera configuré ultérieurement
      }])
      .select()

    if (error) throw error
    return data[0]
  } catch (error) {
    console.error('Erreur lors de l\'ajout de la salle à l\'épreuve:', error)
    throw error
  }
}
