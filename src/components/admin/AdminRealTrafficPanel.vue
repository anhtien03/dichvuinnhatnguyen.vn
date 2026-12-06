<template>
  <div
    class="rounded-2xl border p-5 sm:p-6 shadow-sm space-y-5"
    :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47]' : 'bg-white border-slate-200'"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
      <div>
        <div class="flex items-center gap-2 flex-wrap">
          <h2 class="text-base font-bold flex items-center gap-2" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
            <Activity class="w-4 h-4 text-emerald-500" />
            <span>Thống Kê Lượt Xem Thật &amp; Chuyển Đổi Website</span>
          </h2>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500">
            Lọc Bot • Bỏ Admin • Chống F5 30 phút
          </span>
        </div>
        <p class="text-xs mt-1" :class="isDarkMode ? 'text-slate-400' : 'text-slate-500'">
          Đo trực tiếp từ trang khách hàng (không tính lượt nhân viên thao tác trên Admin)
        </p>
      </div>

      <div class="flex items-center gap-1.5">
        <button
          v-for="opt in [
            { label: '7 ngày', value: 7 },
            { label: '30 ngày', value: 30 },
            { label: '90 ngày', value: 90 }
          ]"
          :key="opt.value"
          type="button"
          @click="changeDays(opt.value)"
          class="px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer"
          :class="selectedDays === opt.value
            ? 'bg-emerald-600 border-emerald-600 text-white'
            : (isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-slate-300 hover:border-slate-500' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100')"
        >
          {{ opt.label }}
        </button>
        <button
          type="button"
          @click="fetchSummary"
          :disabled="loading"
          class="p-1.5 rounded-lg border transition-all cursor-pointer disabled:opacity-50"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-slate-300 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'"
          title="Làm mới số liệu"
        >
          <RefreshCw class="w-4 h-4" :class="loading ? 'animate-spin' : ''" />
        </button>
      </div>
    </div>

    <!-- Migration notice if backend table not yet migrated -->
    <div
      v-if="!migrated && !loading"
      class="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-600 dark:text-amber-400 font-semibold"
    >
      Bảng lưu lượt xem thật chưa được khởi tạo trên server. Chạy <code class="font-mono px-1 py-0.5 rounded bg-black/10">php artisan migrate --force</code> trên VPS để bắt đầu ghi nhận.
    </div>

    <!-- 6 KPI Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
      <div class="p-3.5 rounded-xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50 border-slate-200/80'">
        <div class="flex items-center justify-between text-[11px] font-bold text-slate-400">
          <span>Lượt xem thật</span>
          <Eye class="w-3.5 h-3.5 text-emerald-500" />
        </div>
        <div class="text-xl font-black mt-1" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
          {{ fmt(summary.total_views) }}
        </div>
        <div class="text-[10px] text-emerald-500 font-semibold mt-0.5">
          Hôm nay: {{ fmt(summary.today_views) }}
        </div>
      </div>

      <div class="p-3.5 rounded-xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50 border-slate-200/80'">
        <div class="flex items-center justify-between text-[11px] font-bold text-slate-400">
          <span>Khách duy nhất</span>
          <Users class="w-3.5 h-3.5 text-blue-500" />
        </div>
        <div class="text-xl font-black mt-1" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
          {{ fmt(summary.unique_visitors) }}
        </div>
        <div class="text-[10px] text-blue-500 font-semibold mt-0.5">
          Hôm nay: {{ fmt(summary.today_unique) }}
        </div>
      </div>

      <div class="p-3.5 rounded-xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50 border-slate-200/80'">
        <div class="flex items-center justify-between text-[11px] font-bold text-slate-400">
          <span>Click Zalo</span>
          <MessageCircle class="w-3.5 h-3.5 text-sky-500" />
        </div>
        <div class="text-xl font-black mt-1 text-sky-500">
          {{ fmt(summary.events.click_zalo) }}
        </div>
        <div class="text-[10px] text-slate-400 mt-0.5">Sự kiện click_zalo</div>
      </div>

      <div class="p-3.5 rounded-xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50 border-slate-200/80'">
        <div class="flex items-center justify-between text-[11px] font-bold text-slate-400">
          <span>Click Hotline</span>
          <PhoneCall class="w-3.5 h-3.5 text-amber-500" />
        </div>
        <div class="text-xl font-black mt-1 text-amber-500">
          {{ fmt(summary.events.click_hotline) }}
        </div>
        <div class="text-[10px] text-slate-400 mt-0.5">Sự kiện click_hotline</div>
      </div>

      <div class="p-3.5 rounded-xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50 border-slate-200/80'">
        <div class="flex items-center justify-between text-[11px] font-bold text-slate-400">
          <span>Bấm Tính giá</span>
          <Calculator class="w-3.5 h-3.5 text-purple-500" />
        </div>
        <div class="text-xl font-black mt-1 text-purple-500">
          {{ fmt(summary.events.calculate_price) }}
        </div>
        <div class="text-[10px] text-slate-400 mt-0.5">calculate_price</div>
      </div>

      <div class="p-3.5 rounded-xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50 border-slate-200/80'">
        <div class="flex items-center justify-between text-[11px] font-bold text-slate-400">
          <span>Gửi Báo giá</span>
          <Send class="w-3.5 h-3.5 text-rose-500" />
        </div>
        <div class="text-xl font-black mt-1 text-rose-500">
          {{ fmt(summary.events.submit_quote) }}
        </div>
        <div class="text-[10px] text-slate-400 mt-0.5">submit_quote</div>
      </div>
    </div>

    <!-- Daily Trend Bars (14 ngày gần nhất) -->
    <div v-if="summary.daily_trend.length" class="pt-1">
      <div class="flex items-center justify-between text-[11px] font-bold mb-2" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
        <span>Xu hướng lượt xem thật theo ngày</span>
        <span class="text-slate-400 font-medium">Cột cao nhất: {{ fmt(maxDailyViews) }} lượt</span>
      </div>
      <div class="flex items-end gap-1.5 h-24 px-2 pt-3 pb-1 rounded-xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50 border-slate-200/70'">
        <div
          v-for="d in summary.daily_trend"
          :key="d.date"
          class="flex-1 flex flex-col items-center justify-end h-full gap-1 group"
          :title="`${d.label}: ${d.views} lượt xem (${d.unique_visitors} khách duy nhất)`"
        >
          <div class="w-full flex items-end justify-center flex-1">
            <div
              class="w-full max-w-[26px] rounded-t-md bg-emerald-500/80 group-hover:bg-emerald-500 transition-all"
              :style="{ height: `${Math.max(6, Math.round((d.views / Math.max(1, maxDailyViews)) * 100))}%` }"
            ></div>
          </div>
          <span class="text-[9px] font-semibold text-slate-400">{{ d.label }}</span>
        </div>
      </div>
    </div>

    <!-- 2 Tables: Top Viewed Pages & Top Calculated Products -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Top Pages -->
      <div class="rounded-xl border overflow-hidden" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50/70 border-slate-200'">
        <div class="px-4 py-3 border-b flex items-center justify-between" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200/80'">
          <h3 class="text-xs font-extrabold uppercase tracking-wider" :class="isDarkMode ? 'text-white' : 'text-slate-800'">
            Top Trang / Sản Phẩm Xem Nhiều Nhất
          </h3>
          <span class="text-[10px] text-slate-400 font-semibold">Views / Unique</span>
        </div>
        <div v-if="summary.top_pages.length" class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-200/70'">
          <div
            v-for="(p, idx) in summary.top_pages"
            :key="p.path"
            class="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
          >
            <div class="min-w-0 flex items-center gap-2.5">
              <span class="w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center shrink-0"
                :class="idx < 3 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-slate-500/10 text-slate-400'">
                {{ idx + 1 }}
              </span>
              <div class="min-w-0">
                <div class="font-bold truncate" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'" :title="p.entity_title">
                  {{ p.entity_title }}
                </div>
                <div class="text-[10px] text-slate-400 font-mono truncate">{{ p.path }}</div>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-black text-emerald-500">{{ fmt(p.views) }}</div>
              <div class="text-[10px] text-slate-400">{{ fmt(p.unique_visitors) }} khách</div>
            </div>
          </div>
        </div>
        <div v-else class="px-4 py-8 text-center text-xs text-slate-400 italic">
          Chưa có lượt xem khách hàng nào được ghi nhận trong {{ selectedDays }} ngày qua.
        </div>
      </div>

      <!-- Top Calculated Products -->
      <div class="rounded-xl border overflow-hidden" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-slate-50/70 border-slate-200'">
        <div class="px-4 py-3 border-b flex items-center justify-between" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200/80'">
          <h3 class="text-xs font-extrabold uppercase tracking-wider" :class="isDarkMode ? 'text-white' : 'text-slate-800'">
            Top Sản Phẩm Được Tính Giá Nhiều Nhất
          </h3>
          <span class="text-[10px] text-slate-400 font-semibold">Lượt tính / Khách</span>
        </div>
        <div v-if="summary.top_calculated_products.length" class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-200/70'">
          <div
            v-for="(item, idx) in summary.top_calculated_products"
            :key="item.entity_slug"
            class="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
          >
            <div class="min-w-0 flex items-center gap-2.5">
              <span class="w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center shrink-0"
                :class="idx < 3 ? 'bg-purple-500/15 text-purple-500' : 'bg-slate-500/10 text-slate-400'">
                {{ idx + 1 }}
              </span>
              <div class="min-w-0">
                <div class="font-bold truncate" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'" :title="item.entity_title">
                  {{ item.entity_title }}
                </div>
                <div class="text-[10px] text-slate-400 font-mono truncate">{{ item.path }}</div>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-black text-purple-500">{{ fmt(item.calc_count) }} lượt</div>
              <div class="text-[10px] text-slate-400">{{ fmt(item.unique_users) }} khách</div>
            </div>
          </div>
        </div>
        <div v-else class="px-4 py-8 text-center text-xs text-slate-400 italic">
          Chưa có lượt bấm tính giá nào trong {{ selectedDays }} ngày qua.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Activity, Eye, Users, MessageCircle, PhoneCall, Calculator, Send, RefreshCw } from 'lucide-vue-next'
import { api } from '../../services/api'

defineProps({
  isDarkMode: {
    type: Boolean,
    default: false
  }
})

const selectedDays = ref(30)
const loading = ref(false)
const migrated = ref(true)
const summary = ref({
  days: 30,
  total_views: 0,
  unique_visitors: 0,
  today_views: 0,
  today_unique: 0,
  events: {
    click_zalo: 0,
    click_hotline: 0,
    calculate_price: 0,
    submit_quote: 0
  },
  daily_trend: [],
  top_pages: [],
  top_calculated_products: []
})

const maxDailyViews = computed(() =>
  Math.max(0, ...summary.value.daily_trend.map(d => Number(d.views) || 0))
)

function fmt(val) {
  return new Intl.NumberFormat('vi-VN').format(Number(val) || 0)
}

async function fetchSummary() {
  loading.value = true
  try {
    const res = await api.getAdminAnalyticsSummary(selectedDays.value)
    migrated.value = res?.migrated !== false
    if (res?.data) {
      summary.value = res.data
    }
  } catch (err) {
    console.error('Failed to load real traffic summary', err)
  } finally {
    loading.value = false
  }
}

function changeDays(days) {
  selectedDays.value = days
  fetchSummary()
}

onMounted(fetchSummary)
</script>
