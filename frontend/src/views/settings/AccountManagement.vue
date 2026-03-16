<template>
  <div class="bg-white rounded-2xl p-6 shadow-sm animation-fade-in flex flex-col min-h-[400px]">
    <h3 class="text-lg font-bold text-gray-800 border-b pb-3 mb-6 flex-shrink-0">账号安全设置</h3>
    <p class="text-sm text-gray-500 mb-6 flex-shrink-0">
      管理你当前登录的教师账号密码和在线状态登录信息。若遗忘了密码只能通过向管理员索要的激活码寻回。
    </p>

    <div class="space-y-4 max-w-2xl w-full mx-auto md:mx-0 flex-1">
      <button
        @click="isChangePasswordModalOpen = true"
        class="w-full flex items-center justify-between p-5 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 text-gray-800 rounded-2xl hover:shadow-md hover:from-white hover:to-gray-50 transition-all group"
      >
        <span class="flex items-center gap-4 text-left">
          <div class="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
            🔑
          </div>
          <div>
            <div class="font-bold text-lg">修改我的登录密码</div>
            <div class="text-sm text-gray-500 mt-0.5">需要输入旧密码，请妥善保管新密码</div>
          </div>
        </span>
        <span class="text-gray-300 group-hover:text-accent group-hover:translate-x-1 transition-all">❯</span>
      </button>

      <button
        @click="logout"
        class="w-full flex items-center justify-between p-5 bg-red-50/50 border border-red-100 text-red-800 rounded-2xl hover:bg-red-50 hover:shadow-md transition-all group"
      >
        <span class="flex items-center gap-4 text-left">
          <div class="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-xl text-red-500 group-hover:scale-110 transition-transform">
            🚪
          </div>
          <div>
            <div class="font-bold text-lg">安全退出系统登录</div>
            <div class="text-sm text-red-400 mt-0.5">下次访问大厅将需重新输入账号验证身份</div>
          </div>
        </span>
        <span class="text-red-200 group-hover:text-red-500 group-hover:translate-x-1 transition-all">❯</span>
      </button>
    </div>
    <div class="mt-auto pt-6 text-center text-gray-300 text-sm flex-shrink-0 font-mono">
      🐾 班级宠物屋 V1.0 - 为教育和激励打造
    </div>

    <!-- 修改密码弹窗 -->
    <ChangePasswordModal
      v-if="isChangePasswordModalOpen"
      :show="isChangePasswordModalOpen"
      @close="isChangePasswordModalOpen = false"
    />
  </div>
</template>

<script setup>
import { useAccountManagement } from '../../composables/useAccountManagement'
import ChangePasswordModal from '../../components/ChangePasswordModal.vue'

const { isChangePasswordModalOpen, logout } = useAccountManagement()
</script>

<style scoped>
.animation-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateX(10px); }
  to { opacity: 1; transform: translateX(0); }
}
</style>
