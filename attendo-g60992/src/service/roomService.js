/**
 * Service pour la gestion des salles d'examen
 */
import { supabase } from '@/supabase'

/**
 * Récupère les salles d'examen d'une épreuve (correspond à loadData de EventRoomsView)
 * @param {string} eventId - ID de l'épreuve
 * @returns {Promise<Array>} Liste des salles d'examen avec occupation
 */
export async function getRoomsByEpreuve(eventId) {
  try {
    // Charger les salles d'examen
    const { data: roomsData, error: roomsError } = await supabase
      .from('examination_room')
      .select(`
        id,
        room,
        supervisor,
        room_info:room (
          label,
          capacity
        ),
        supervisor_info:teacher (
          acro,
          names
        )
      `)
      .eq('event', eventId)
      .order('room')

    if (roomsError) {
      console.error("Erreur requête examination_room:", roomsError)
      throw roomsError
    }

    // Transformer les données pour l'affichage
    const examinationRooms = roomsData?.map(room => ({
      id: room.id,
      name: room.room || 'Local non défini',
      capacity: room.room_info?.capacity || 0,
      occupancy: 0,
      supervisor: room.supervisor_info?.names || room.supervisor || 'Non assigné',
      room: room.room // Garder pour compatibilité
    })) || []

    // Charger l'occupation des salles
    for (const room of examinationRooms) {
      const { count, error: countError } = await supabase
        .from('examination')
        .select('id', { count: 'exact' })
        .eq('examination_room', room.id)

      if (countError) {
        console.warn(`Erreur lors du comptage des examens dans la salle ${room.room}:`, countError)
      }

      room.occupancy = count || 0
    }

    return examinationRooms
  } catch (error) {
    console.error("Erreur de chargement:", error)
    throw error
  }
}

/**
 * Récupère les salles disponibles pour une épreuve (non encore assignées)
 * @param {string} eventId - ID de l'épreuve
 * @param {Array} currentExaminationRooms - Salles déjà assignées à cette épreuve
 * @returns {Promise<Array>} Liste des salles disponibles
 */
export async function getAvailableRooms(eventId, currentExaminationRooms = []) {
  try {
    // 1. Récupérer toutes les salles
    const { data: allRooms, error: roomsError } = await supabase
      .from('room')
      .select('*')
      .order('label')

    if (roomsError) {
      throw roomsError
    }

    // 2. Récupérer les locaux déjà utilisés dans cette épreuve (logique originale)
    const usedRoomLabelsInThisEvent = currentExaminationRooms.map(room => room.room || room.name)

    // 3. Filtrer pour ne garder que les locaux non utilisés
    return allRooms?.filter(room => !usedRoomLabelsInThisEvent.includes(room.label)) || []
  } catch (error) {
    console.error("Erreur lors du chargement des salles disponibles:", error)
    throw error
  }
}

/**
 * Ajoute une salle à une épreuve (correspond à handleAddRoom de EventRoomsView)
 * @param {string} eventId - ID de l'épreuve
 * @param {string} roomLabel - Label de la salle à ajouter
 * @returns {Promise<Object>} La salle d'examen créée
 */
export async function addRoomToEpreuve(eventId, roomLabel) {
  try {
    // Vérifier d'abord que la salle existe dans la table room
    const { data: roomCheck, error: roomCheckError } = await supabase
      .from('room')
      .select('label, capacity')
      .eq('label', roomLabel)
      .single()

    if (roomCheckError || !roomCheck) {
      throw new Error(`La salle "${roomLabel}" n'existe pas dans la base de données`)
    }

    // Créer une nouvelle entrée dans examination_room
    const { data, error } = await supabase
      .from('examination_room')
      .insert([{
        event: eventId,
        room: roomLabel,
        supervisor: null // Sera configuré dans un écran ultérieur
      }])
      .select()

    if (error) {
      console.error("Erreur lors de l'ajout du local:", error)
      throw error
    }

    return data[0]
  } catch (error) {
    console.error("Erreur lors de l'ajout du local:", error)
    throw error
  }
}
