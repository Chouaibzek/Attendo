<template>
  <div class="session-month">
    <div class="head">
      <NavBreadcrumb />
      <h1 class="text-3xl text-blue-500 my-4">{{ monthName || 'Session' }}</h1>
    </div>

    <!-- Liste des UE -->
    <div class="bg-white rounded-lg shadow-md mb-6">
      <div class="bg-gray-800 text-white py-2 px-4 font-semibold">
        UE DE LA SESSION
      </div>

      <div class="divide-y divide-gray-200">
        <LoadingMessage v-if="loading" message="Chargement des UE..." />
        <EmptyState v-else-if="sessionUes.length === 0" message="Aucune UE dans cette session" />
        <SessionCard
          v-else
          v-for="ue in sessionUes"
          :key="ue.id"
          :label="ue.ue_label || ue.label"
          :to="`/sessions/${monthId}/ue/${ue.ue_id || ue.id}`"
        />
      </div>
    </div>

    <!-- Formulaire d'ajout d'UE -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Ajouter une UE à la session</h2>

      <div class="flex items-center gap-2">
        <div class="border border-gray-300 px-4 py-2 bg-gray-100 rounded-l-md">
          UE
        </div>

        <Select
          v-model="selectedUe"
          :options="ueOptions"
          placeholder="Sélectionner une UE"
          :disabled="isAdding"
          class="border border-gray-300 px-4 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />

        <Button
          @click="handleAddUe"
          :disabled="!selectedUe || isAdding"
          :loading="isAdding"
          text="Ajouter"
          variant="primary"
          class="rounded-r-md"
        >
        </Button>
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
import { useRoute } from 'vue-router'
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'
import SessionCard from '@/components/SessionCard.vue'
import LoadingMessage from '@/components/LoadingMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import Select from '@/components/Select.vue'
import Button from '@/components/Button.vue'
import Notification from '@/components/Notification.vue'
import { supabase } from '@/supabase'

const route = useRoute()

// État local
const monthName = ref('')
const sessionUes = ref([])
const availableUes = ref([])
const selectedUe = ref('')
const isAdding = ref(false)
const loading = ref(false)
const currentNotification = ref(null)

// Computed
const monthId = computed(() => route.params.id || route.params.month)
const ueOptions = computed(() =>
  availableUes.value.map(ue => ({
    value: ue.id,
    label: ue.label
  }))
)

// Fonction pour afficher une notification
function showNotification(message, type = 'success') {
  currentNotification.value = { message, type }
  setTimeout(() => {
    currentNotification.value = null
  }, 3000)
}

// Charger les informations de la session
async function loadSessionInfo() {
  try {
    const { data, error } = await supabase
      .from('session')
      .select('label')
      .eq('id', monthId.value)
      .single()

    if (error) throw error
    monthName.value = data.label
  } catch (error) {
    console.error("Erreur chargement session:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Charger les UE de la session
async function loadSessionUes() {
  loading.value = true
  try {
    // Récupérer les UE de cette session via session_compo
    const { data, error } = await supabase
      .from('session_compo')
      .select(`
        id,
        ue,
        ue_info:ue (ue)
      `)
      .eq('session', monthId.value)
      .order('ue')

    if (error) throw error

    // Transformer en format attendu
    sessionUes.value = (data || []).map(item => ({
      id: item.id,
      ue_id: item.ue,
      ue_label: item.ue
    }))
  } catch (error) {
    console.error("Erreur chargement UE session:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Charger les UE disponibles
async function loadAvailableUes() {
  try {
    // Récupérer toutes les UE depuis la table ue
    const { data, error } = await supabase
      .from('ue')
      .select('ue')
      .order('ue')

    if (error) throw error

    availableUes.value = (data || []).map(ue => ({
      id: ue.ue,
      label: ue.ue
    }))
  } catch (error) {
    console.error("Erreur chargement UE:", error)
    showNotification(`Erreur de chargement des UE: ${error.message}`, 'error')
  }
}

// Ajouter une UE à la session
async function handleAddUe() {
  if (!selectedUe.value) {
    showNotification('Veuillez sélectionner une UE', 'error')
    return
  }

  isAdding.value = true
  try {
    // Vérifier si l'UE existe déjà dans cette session
    const { data: existing } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', monthId.value)
      .eq('ue', selectedUe.value)
      .maybeSingle()

    if (existing) {
      showNotification("Cette UE est déjà dans la session", 'error')
      return
    }

    // Ajouter l'UE à la session via session_compo
    const { data: newCompo, error: createError } = await supabase
      .from('session_compo')
      .insert([{
        session: monthId.value,
        ue: selectedUe.value
      }])
      .select('*')

    if (createError) throw createError

    // Ajouter à la liste locale
    const newItem = {
      id: newCompo[0].id,
      ue_id: newCompo[0].ue,
      ue_label: newCompo[0].ue
    }
    sessionUes.value.unshift(newItem)

    // Réinitialiser le formulaire
    selectedUe.value = ''

    showNotification("UE ajoutée avec succès!")
  } catch (error) {
    console.error("Erreur ajout UE:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    isAdding.value = false
  }
}

// Charger les données au montage
onMounted(async () => {
  await Promise.all([
    loadSessionInfo(),
    loadSessionUes(),
    loadAvailableUes()
  ])
})
</script>
