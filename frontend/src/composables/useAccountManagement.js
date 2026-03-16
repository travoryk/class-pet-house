import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

export function useAccountManagement() {
  const router = useRouter()
  const authStore = useAuthStore()
  const isChangePasswordModalOpen = ref(false)

  function logout() {
    authStore.logout()
    router.push('/login')
  }

  return {
    isChangePasswordModalOpen,
    logout,
  }
}
