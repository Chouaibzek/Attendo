<template>
  <div>

    <!-- Fil d'Ariane personnalisé -->
    <div class="text-sm text-blue-400 mb-4">
      <router-link to="/" class="hover:underline">Accueil</router-link>
      <span class="mx-2 text-blue-300">></span>
      <router-link to="/sessions" class="hover:underline">sessions</router-link>
      <span class="mx-2 text-blue-300">></span>
      <router-link :to="`/sessions/${currentSessionId}`" class="hover:underline">session</router-link>
      <span class="mx-2 text-blue-300">></span>
      <span class="text-gray-500">ue</span>
    </div>

    <!-- Titre -->
    <h1 class="text-2xl text-blue-500 my-4">
      Liste des épreuves de {{ ueName }} (session : {{ sessionName }})
    </h1>

    <!-- Chargement -->
    <div v-if="loading" class="text-center py-10">
      <p class="text-gray-500">Chargement en cours...</p>
    </div>

    <!-- Liste des épreuves -->
    <div v-else class="flex flex-wrap gap-4 mb-6">
      <!-- Dans le v-for des épreuves, ajoutez un lien -->
<div
  v-for="epreuve in epreuves"
  :key="epreuve.id"
  class="w-48 h-48 bg-gray-100 rounded-md shadow-md flex flex-col items-center justify-center hover:bg-gray-50 transition-colors"
>
  <router-link
    :to="`/sessions/${sessionId}/ue/${ueId}/event/${epreuve.id}`"
    class="text-gray-700 font-medium text-lg"
  >
    {{ epreuve.label }}
  </router-link>
</div>

      <p v-if="epreuves.length === 0" class="text-gray-500 italic">
        Aucune épreuve n'est définie pour cette UE
      </p>
    </div>

    <!-- Ajout d'une épreuve -->
    <div class="mb-6">
      <h2 class="text-xl text-gray-700 mb-4 font-normal">Ajouter une épreuve</h2>

      <div class="flex items-center gap-4">
        <div class="flex items-center">
          <label for="intitule" class="mr-2 text-gray-700">Intitulé :</label>
          <input
            type="text"
            id="intitule"
            v-model="newEpreuve"
            placeholder="bilan, projet, examen..."
            class="border border-gray-300 rounded py-2 px-3 w-64"
          />
        </div>

        <button
          @click="addEpreuve"
          class="bg-white border border-gray-300 rounded px-5 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
          :disabled="!newEpreuve.trim()"
        >
          Créer
        </button>
      </div>
    </div>

    <!-- Message de notification -->
    <div v-if="notification"
         :class="[
           'fixed bottom-4 right-4 px-4 py-2 rounded shadow-lg transition-opacity duration-300',
           notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
         ]">
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/supabase'

const route = useRoute()
const router = useRouter()
const debug = ref(true) // Mettre à false en production

// Paramètres de route - version corrigée pour gérer les cas où les ID sont indéfinis
const currentSessionId = computed(() => {
  // Utiliser either id ou sessionId du paramètre route selon ce qui est disponible
  return route.params.sessionId || route.params.id || null;
})

const currentUeId = computed(() => {
  // Utiliser either ueId ou ue du paramètre route selon ce qui est disponible
  return route.params.ueId || route.params.ue || null;
})

// Utiliser des références séparées pour les valeurs qui seront utilisées dans les requêtes
// Cela permet de les définir correctement avant de les utiliser
const sessionId = ref(null)
const ueId = ref(null)

// État
const sessionName = ref('Session')
const ueName = ref('UE')
const sessionCompoId = ref(null) // ID de la liaison session_compo
const epreuves = ref([])
const newEpreuve = ref('')
const loading = ref(true)
const notification = ref(null)

// Afficher une notification
function showNotification(message, type = 'success') {
  notification.value = { message, type }
  setTimeout(() => {
    notification.value = null
  }, 3000)
}

// Vérifier et configurer les paramètres au démarrage
function setupParams() {
  console.log("Paramètres de route complets:", route.params);

  // Définir sessionId et ueId à partir des paramètres de route
  sessionId.value = currentSessionId.value;
  ueId.value = currentUeId.value;

  console.log("Paramètres configurés:", {
    sessionId: sessionId.value,
    ueId: ueId.value
  });

  // AJOUTEZ CE CODE ICI - vérification pour "undefined" comme chaîne
  if (sessionId.value === "undefined") {
    console.error("ID de session est 'undefined'");
    showNotification("Erreur: URL invalide - redirection vers la liste des sessions", 'error');
    router.push('/sessions');
    return false;
  }

  // Vérifier si les paramètres requis sont présents
  if (!sessionId.value) {
    console.error("ID de session manquant");
    showNotification("Erreur: URL invalide - ID de session manquant", 'error');
    router.push('/sessions');
    return false;
  }

  if (!ueId.value) {
    console.error("ID d'UE manquant");
    showNotification("Erreur: URL invalide - ID d'UE manquant", 'error');
    router.push(`/sessions/${sessionId.value}`);
    return false;
  }

  // Utiliser les valeurs des paramètres pour les noms par défaut
  sessionName.value = `Session ${sessionId.value}`;
  ueName.value = ueId.value;

  return true;
}

// Récupérer l'ID de la liaison session_compo de manière robuste
async function getSessionCompoId() {
  if (!sessionId.value || !ueId.value) {
    console.error("Session ID ou UE ID manquant, impossible de récupérer session_compo");
    return null;
  }

  console.log("Recherche session_compo pour session:", sessionId.value, "et UE:", ueId.value);

  try {
    // Vérifier si la relation existe déjà
    const { data, error: fetchError } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', sessionId.value)
      .eq('ue', ueId.value);

    if (fetchError) {
      console.error("Erreur lors de la recherche de session_compo:", fetchError);
      throw fetchError;
    }

    // Si on a trouvé un résultat
    if (data && data.length > 0) {
      console.log("session_compo ID trouvé:", data[0].id);
      return data[0].id;
    }

    // Si la relation n'existe pas, la créer
    console.log("Aucune session_compo trouvée, création d'une nouvelle relation");
    const { data: newData, error: insertError } = await supabase
      .from('session_compo')
      .insert([{
        session: sessionId.value,
        ue: ueId.value
      }])
      .select();

    if (insertError) {
      console.error("Erreur création session_compo:", insertError);
      throw insertError;
    }

    if (newData && newData.length > 0) {
      console.log("Nouvelle session_compo ID créée:", newData[0].id);
      return newData[0].id;
    } else {
      throw new Error("Aucun ID retourné après création de session_compo");
    }
  } catch (error) {
    console.error("Erreur lors de la récupération/création de session_compo:", error);
    showNotification(`Erreur: ${error.message}`, 'error');
    return null;
  }
}

// Charger les détails de l'UE et ses épreuves
async function loadUeDetails() {
  loading.value = true;

  // Vérifier que les paramètres sont correctement configurés
  if (!setupParams()) {
    loading.value = false;
    return;
  }

  try {
    // 1. Charger les détails de la session
    const { data: sessionData, error: sessionError } = await supabase
      .from('session')
      .select('label')
      .eq('id', sessionId.value)
      .single();

    if (sessionError) {
      console.error("Erreur lors de la récupération des détails de la session:", sessionError);
      // On continue avec le nom par défaut déjà défini
    } else if (sessionData) {
      sessionName.value = sessionData.label;
      console.log("Nom de session récupéré:", sessionName.value);
    }

    // 2. Récupérer le nom de l'UE si nécessaire (ici, on utilise déjà le code de l'UE)
    // ueName.value est déjà défini avec ueId.value

    // 3. Récupérer l'ID de la liaison session_compo
    const compoId = await getSessionCompoId();

    if (!compoId) {
      console.error("Impossible de récupérer l'ID session_compo");
      showNotification("Erreur: Impossible de récupérer les données de liaison session-UE", 'error');
      loading.value = false;
      return;
    }

    sessionCompoId.value = compoId;
    console.log("ID session_compo récupéré et assigné:", sessionCompoId.value);

    // 4. Charger les épreuves pour cette liaison session_compo
    await loadEpreuves();
  } catch (error) {
    console.error("Erreur chargement détails:", error);
    showNotification(`Erreur: ${error.message}`, 'error');
  } finally {
    loading.value = false;
  }
}

// Charger les épreuves
async function loadEpreuves() {
  if (!sessionCompoId.value) {
    console.error("ID session_compo manquant, impossible de charger les épreuves");
    return;
  }

  try {
    console.log("Chargement des épreuves pour session_compo ID:", sessionCompoId.value);

    // Récupérer les épreuves pour cette liaison session_compo
    const { data, error } = await supabase
      .from('event')
      .select('*')
      .eq('session_compo', sessionCompoId.value);

    if (error) {
      console.error("Erreur chargement épreuves:", error);
      throw error;
    }

    epreuves.value = data || [];
    console.log("Épreuves chargées:", epreuves.value);
  } catch (error) {
    console.error("Erreur chargement épreuves:", error);
    showNotification(`Erreur: ${error.message}`, 'error');
  }
}

// Ajouter une épreuve
async function addEpreuve() {
  if (!newEpreuve.value.trim()) {
    showNotification("Veuillez saisir un intitulé", "error");
    return;
  }

  if (!sessionCompoId.value) {
    // Essayer de récupérer ou créer l'ID session_compo si manquant
    const compoId = await getSessionCompoId();
    if (!compoId) {
      showNotification("Erreur: impossible d'ajouter une épreuve, identifiant manquant", "error");
      return;
    }
    sessionCompoId.value = compoId;
  }

  try {
    console.log("Ajout d'une épreuve pour session_compo:", sessionCompoId.value);

    // Insérer l'épreuve dans la table event
    const { data, error } = await supabase
      .from('event')
      .insert([{
        label: newEpreuve.value.trim(),
        session_compo: sessionCompoId.value,
        completed: false // Valeur par défaut
      }])
      .select();

    if (error) throw error;

    // Ajouter à la liste locale
    if (data && data.length > 0) {
      epreuves.value.push(data[0]);
      console.log("Épreuve ajoutée:", data[0]);
    }

    // Réinitialiser le formulaire
    newEpreuve.value = '';

    showNotification("Épreuve ajoutée avec succès");
  } catch (error) {
    console.error("Erreur ajout épreuve:", error);
    showNotification(`Erreur: ${error.message}`, 'error');
  }
}

// Initialisation
onMounted(() => {
  console.log("UeEpreuvesView monté. Paramètres de route:", route.params);
  loadUeDetails();
})
</script>
