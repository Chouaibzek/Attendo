<template>
  <div>
    <!-- Fil d'Ariane -->
    <NavBreadcrumb />

    <!-- Titre -->
    <h1 class="text-2xl text-blue-500 my-4">
      Liste des épreuves de {{ ueName }} (session : {{ sessionName }})
    </h1>

    <!-- Chargement -->
    <LoadingMessage v-if="loading" message="Chargement des épreuves..." />

    <!-- Liste des épreuves -->
    <div v-else class="flex flex-wrap gap-4 mb-6">
      <EpreuveCard
        v-for="epreuve in epreuves"
        :key="epreuve.id"
        :label="epreuve.label"
        :to="`/sessions/${sessionId}/ue/${ueId}/event/${epreuve.id}`"
      />

      <EmptyState v-if="epreuves.length === 0" message="Aucune épreuve n'est définie pour cette UE" />
    </div>

    <!-- Ajout d'une épreuve -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Ajouter une épreuve</h2>

      <div class="flex items-center gap-2">
        <div class="border border-gray-300 px-4 py-2 bg-gray-100 rounded-l-md">
          Épreuve
        </div>

        <Input
          v-model="newEpreuveName"
          placeholder="Nom de l'épreuve"
          :disabled="isAdding"
          class="w-64"
        />

        <Button
          @click="handleAddEpreuve"
          :disabled="!newEpreuveName || isAdding"
          :loading="isAdding"
          text="Ajouter"
          variant="add"
          class="rounded-r-md"
        />
      </div>
    </div>

    <!-- Notification -->
    <Notification
      v-if="currentNotification"
      :message="currentNotification.message"
      :type="currentNotification.type"
      @close="currentNotification = null"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'
import EpreuveCard from '@/components/EpreuveCard.vue'
import LoadingMessage from '@/components/LoadingMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import Input from '@/components/Input.vue'
import Button from '@/components/Button.vue'
import Notification from '@/components/Notification.vue'
import { getSessionById } from '@/service/listSessionsService'
import { getEpreuvesByUe, addEpreuve, deleteEpreuve } from '@/service/epreuveService'

const route = useRoute()
const router = useRouter()

// État local
const sessionName = ref('')
const ueName = ref('')
const epreuves = ref([])
const newEpreuveName = ref('')
const isAdding = ref(false)
const loading = ref(false)
const currentNotification = ref(null)

// Computed
const sessionId = computed(() => route.params.sessionId)
const ueId = computed(() => route.params.ueId)

// Fonction pour afficher une notification
function showNotification(message, type = 'success') {
  currentNotification.value = { message, type }
  setTimeout(() => {
    currentNotification.value = null
  }, 3000)
}

// Charger les données
async function loadData() {
  loading.value = true
  try {
    // Charger les informations de la session
    const session = await getSessionById(sessionId.value)
    sessionName.value = session.label

    // Définir le nom de l'UE (directement depuis le paramètre)
    ueName.value = ueId.value

    // Charger les épreuves via le service
    epreuves.value = await getEpreuvesByUe(sessionId.value, ueId.value)

  } catch (error) {
    console.error("Erreur de chargement:", error)
    showNotification(`Erreur de chargement: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Ajouter une épreuve
async function handleAddEpreuve() {
  if (!newEpreuveName.value.trim()) {
    showNotification('Veuillez saisir le nom de l\'épreuve', 'error')
    return
  }

  isAdding.value = true
  try {
    const newEpreuve = await addEpreuve(sessionId.value, ueId.value, newEpreuveName.value.trim())

    // Ajouter à la liste locale
    epreuves.value.push(newEpreuve)
    newEpreuveName.value = ''
    showNotification('Épreuve créée avec succès!')

  } catch (error) {
    console.error("Erreur création épreuve:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    isAdding.value = false
  }
}

// Supprimer une épreuve
async function handleDeleteEpreuve(epreuveId) {
  if (!confirm('Êtes-vous sûr de vouloir supprimer cette épreuve ?')) {
    return
  }

  try {
    await deleteEpreuve(epreuveId)

    // Supprimer de la liste locale
    epreuves.value = epreuves.value.filter(e => e.id !== epreuveId)
    showNotification('Épreuve supprimée avec succès!')

  } catch (error) {
    console.error("Erreur suppression épreuve:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Initialisation
onMounted(() => {
  loadData()
})
</script>
