import { ref, onMounted } from "vue";
import { getAllIssues } from "../api/issues";
import { getHotels } from "../api/hotels";

export function useDashboardData() {
  const issues = ref([]);
  const hotels = ref([]);

  const loading = ref(true);
  const error = ref("");

  async function loadDashboard() {
    loading.value = true;
    error.value = "";

    try {
      const [issuesData, hotelsData] = await Promise.all([
        getAllIssues(),
        getHotels(),
      ]);

      issues.value = issuesData;
      hotels.value = hotelsData;
    } catch (err) {
      error.value = "No se pudieron cargar los datos del cuadro de mando.";
    } finally {
      loading.value = false;
    }
  }

  onMounted(loadDashboard);

  return {
    issues,
    hotels,
    loading,
    error,
    loadDashboard,
  };
}
