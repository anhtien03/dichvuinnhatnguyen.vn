<template>
  <div class="space-y-3">
    <!-- Header bar -->
    <div class="flex items-center justify-between gap-2 flex-wrap">
      <div class="text-[11px] font-black uppercase tracking-wider text-purple-500 flex items-center gap-1.5">
        <SlidersHorizontal class="w-3.5 h-3.5" />
        <span>Thành phẩm theo bảng giá xưởng</span>
      </div>
      <button
        type="button"
        @click="openConfigModal"
        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer"
        :class="isDarkMode
          ? 'bg-[#24303F] border-[#2E3A47] text-blue-400 hover:border-blue-400/60'
          : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'"
      >
        <Settings class="w-3 h-3" />
        <span>Cấu hình bảng giá ({{ catalog.length }} mục)</span>
      </button>
    </div>

    <!-- Add finishing selector -->
    <div class="flex gap-2">
      <select
        v-model="pendingAddId"
        class="flex-1 text-xs rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
        :class="inputClass"
      >
        <option value="">+ Chọn thêm công đoạn thành phẩm...</option>
        <optgroup v-for="(items, groupName) in groupedCatalog" :key="groupName" :label="groupName">
          <option v-for="item in items" :key="item.id" :value="item.id">
            {{ item.name }} (Lô {{ formatVnd(item.batchMin) }}đ)
          </option>
        </optgroup>
      </select>
      <button
        type="button"
        @click="addSelectedItem"
        :disabled="!pendingAddId"
        class="px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-40 cursor-pointer shrink-0"
      >
        Thêm
      </button>
    </div>

    <!-- Active selected items -->
    <div v-if="computedItems.length > 0" class="space-y-2">
      <div
        v-for="(entry, idx) in selectedEntries"
        :key="entry.uid"
        class="p-3 rounded-xl border space-y-2"
        :class="isDarkMode ? 'bg-[#24303F]/50 border-[#2E3A47]' : 'bg-purple-50/40 border-purple-200/70'"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
            {{ getCatalogItem(entry.id)?.name }}
          </span>
          <div class="flex items-center gap-2">
            <span class="text-xs font-black text-purple-600 dark:text-purple-400">
              {{ formatVnd(computedItems[idx]?.cost || 0) }} đ
            </span>
            <button
              type="button"
              @click="removeEntry(idx)"
              class="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
              title="Xóa công đoạn này"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- Contextual controls -->
        <div class="flex flex-wrap items-center gap-2 text-[11px]">
          <template v-if="getCatalogItem(entry.id)?.calcType === 'm2'">
            <label class="text-slate-400">Số mặt:</label>
            <select v-model.number="entry.sides" class="rounded-lg px-2 py-1 border text-[11px]" :class="inputClass">
              <option :value="1">1 mặt</option>
              <option :value="2">2 mặt</option>
            </select>
          </template>

          <template v-else-if="['pass_mold_cm2', 'foil_cm2'].includes(getCatalogItem(entry.id)?.calcType)">
            <label class="text-slate-400">Diện tích khuôn (cm²):</label>
            <input v-model.number="entry.areaCm2" type="number" min="1" class="w-20 rounded-lg px-2 py-1 border text-[11px] font-bold" :class="inputClass" />
          </template>

          <template v-else-if="getCatalogItem(entry.id)?.calcType === 'envelope'">
            <label class="inline-flex items-center gap-1 cursor-pointer">
              <input v-model="entry.glueFlap" type="checkbox" class="accent-purple-600" />
              <span>Keo nắp (+{{ formatVnd(getCatalogItem(entry.id)?.glueFlapPrice) }}đ)</span>
            </label>
            <label class="inline-flex items-center gap-1 cursor-pointer">
              <input v-model="entry.window" type="checkbox" class="accent-purple-600" />
              <span>Cửa sổ kiếng (+{{ formatVnd(getCatalogItem(entry.id)?.windowPrice) }}đ)</span>
            </label>
          </template>

          <template v-else-if="getCatalogItem(entry.id)?.calcType === 'corner'">
            <label class="text-slate-400">Số góc / SP:</label>
            <input v-model.number="entry.cornersPerItem" type="number" min="1" max="8" class="w-16 rounded-lg px-2 py-1 border text-[11px] font-bold" :class="inputClass" />
          </template>

          <template v-else-if="getCatalogItem(entry.id)?.calcType === 'book_page'">
            <label class="text-slate-400">Số trang:</label>
            <input v-model.number="entry.pages" type="number" min="4" step="4" class="w-16 rounded-lg px-2 py-1 border text-[11px] font-bold" :class="inputClass" />
            <select v-model="entry.sizeId" class="rounded-lg px-2 py-1 border text-[11px]" :class="inputClass">
              <option v-for="s in SIZE_MULTIPLIERS" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </template>

          <template v-else-if="getCatalogItem(entry.id)?.calcType === 'tiered_size'">
            <select v-model="entry.sizeId" class="rounded-lg px-2 py-1 border text-[11px]" :class="inputClass">
              <option v-for="s in SIZE_MULTIPLIERS" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </template>

          <template v-else-if="getCatalogItem(entry.id)?.calcType === 'tiered_spiral'">
            <select v-model="entry.spiralSizeId" class="rounded-lg px-2 py-1 border text-[11px]" :class="inputClass">
              <option v-for="s in SPIRAL_SIZE_MULTIPLIERS" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </template>

          <template v-else-if="getCatalogItem(entry.id)?.calcType === 'tiered_positions'">
            <label class="text-slate-400">Số vị trí dán:</label>
            <input v-model.number="entry.positions" type="number" min="1" max="10" class="w-16 rounded-lg px-2 py-1 border text-[11px] font-bold" :class="inputClass" />
          </template>
        </div>

        <div class="text-[10px] text-slate-400">
          {{ computedItems[idx]?.detail }}
        </div>
      </div>
    </div>

    <!-- MODAL CẤU HÌNH BẢNG GIÁ THÀNH PHẨM -->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      @click.self="showModal = false"
    >
      <div
        class="w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
      >
        <div class="px-6 py-4 border-b flex items-center justify-between gap-3" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          <div>
            <h3 class="text-base sm:text-lg font-black" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
              Cấu Hình Bảng Giá Gia Công Thành Phẩm
            </h3>
            <p class="text-xs text-slate-400 mt-0.5">
              Dùng chung cho cả Tính Giá In Nhanh & Tính Giá In Offset • Công thức: max(Khối lượng × Đơn giá, Giá 1 lô) + Khuôn
            </p>
          </div>
          <button
            type="button"
            @click="showModal = false"
            class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            :class="isDarkMode ? 'bg-[#24303F] text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Group filter -->
        <div class="px-6 py-2.5 border-b flex items-center gap-1.5 flex-wrap" :class="isDarkMode ? 'border-[#2E3A47] bg-[#18202E]' : 'border-slate-100 bg-slate-50'">
          <button
            type="button"
            @click="activeGroupFilter = 'ALL'"
            class="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
            :class="activeGroupFilter === 'ALL' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-blue-500'"
          >
            Tất cả ({{ editableCatalog.length }})
          </button>
          <button
            v-for="g in groupNames"
            :key="g"
            type="button"
            @click="activeGroupFilter = g"
            class="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
            :class="activeGroupFilter === g ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-blue-500'"
          >
            {{ g }}
          </button>
        </div>

        <!-- Table -->
        <div class="overflow-y-auto px-6 py-4 flex-1 custom-scrollbar">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b font-bold" :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-rose-400' : 'bg-rose-50/70 border-rose-100 text-rose-700'">
                <th class="py-3 px-3">Thành phẩm</th>
                <th class="py-3 px-3 w-36 text-right">Giá 1 lô (VNĐ)</th>
                <th class="py-3 px-3 w-48 text-right">Đơn giá / Bậc giá</th>
                <th class="py-3 px-3">Ghi chú</th>
              </tr>
            </thead>
            <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
              <tr v-for="item in filteredEditableCatalog" :key="item.id">
                <td class="py-2.5 px-3 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                  <div>{{ item.name }}</div>
                  <div class="text-[10px] font-normal text-slate-400">{{ item.group }}</div>
                </td>
                <td class="py-2.5 px-3 text-right">
                  <input
                    v-if="isEditing"
                    v-model.number="item.batchMin"
                    type="number"
                    min="0"
                    step="10000"
                    class="w-28 text-right rounded-lg px-2 py-1 border font-bold"
                    :class="inputClass"
                  />
                  <span v-else class="font-bold">{{ item.batchMin > 0 ? formatVnd(item.batchMin) + ' đ' : '—' }}</span>
                </td>
                <td class="py-2.5 px-3 text-right">
                  <template v-if="item.tiers && item.tiers.length">
                    <div class="space-y-1 text-[11px]">
                      <div v-for="(t, ti) in item.tiers" :key="ti" class="flex items-center justify-end gap-1.5">
                        <span class="text-slate-400">{{ t.from }}{{ t.to ? `–${t.to}` : '+' }}:</span>
                        <input
                          v-if="isEditing"
                          v-model.number="t.price"
                          type="number"
                          min="0"
                          step="100"
                          class="w-20 text-right rounded px-1.5 py-0.5 border font-bold text-[11px]"
                          :class="inputClass"
                        />
                        <span v-else class="font-bold text-blue-500">{{ formatVnd(t.price) }}đ</span>
                      </div>
                    </div>
                  </template>
                  <template v-else>
                    <div class="flex items-center justify-end gap-1">
                      <input
                        v-if="isEditing"
                        v-model.number="item.unitPrice"
                        type="number"
                        min="0"
                        class="w-24 text-right rounded-lg px-2 py-1 border font-bold"
                        :class="inputClass"
                      />
                      <span v-else class="font-bold text-blue-600 dark:text-blue-400">
                        {{ formatVnd(item.unitPrice) }} {{ item.unitLabel }}
                      </span>
                    </div>
                    <div v-if="item.moldRateCm2" class="text-[10px] text-amber-500 mt-0.5">
                      Khuôn:
                      <input
                        v-if="isEditing"
                        v-model.number="item.moldRateCm2"
                        type="number"
                        min="0"
                        step="50"
                        class="w-16 text-right rounded px-1 border text-[10px]"
                        :class="inputClass"
                      />
                      <span v-else>{{ formatVnd(item.moldRateCm2) }}đ/cm²</span>
                    </div>
                  </template>
                </td>
                <td class="py-2.5 px-3 text-[11px] text-slate-400">
                  {{ item.note }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Modal footer -->
        <div class="px-6 py-4 border-t flex items-center justify-between gap-2 flex-wrap" :class="isDarkMode ? 'border-[#2E3A47] bg-[#18202E]' : 'border-slate-100 bg-slate-50'">
          <div class="flex items-center gap-2">
            <button
              v-if="!isEditing"
              type="button"
              @click="isEditing = true"
              class="px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer"
              :class="isDarkMode ? 'border-[#2E3A47] text-slate-300 hover:text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'"
            >
              Chỉnh sửa bảng giá
            </button>
            <template v-else>
              <button type="button" @click="saveConfig" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer">
                Lưu bảng giá
              </button>
              <button type="button" @click="resetConfig" class="px-3 py-2 rounded-xl text-xs font-semibold text-amber-500 hover:underline cursor-pointer">
                Khôi phục mặc định
              </button>
            </template>
          </div>
          <button type="button" @click="showModal = false" class="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
            Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { SlidersHorizontal, Settings, X } from 'lucide-vue-next'
import {
  SIZE_MULTIPLIERS,
  SPIRAL_SIZE_MULTIPLIERS,
  loadFinishingCatalog,
  saveFinishingCatalog,
  resetFinishingCatalog,
  calculateFinishingItemCost
} from '../../utils/finishingPricing'

const props = defineProps({
  qty: { type: Number, default: 1 },
  printSheets: { type: Number, default: 1 },
  sheetAreaM2: { type: Number, default: 0.0624 },
  isDarkMode: { type: Boolean, default: false }
})

const emit = defineEmits(['update:items'])

const inputClass = computed(() =>
  props.isDarkMode
    ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500'
    : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
)

const catalog = ref(loadFinishingCatalog())
const editableCatalog = ref([])
const selectedEntries = ref([])
const pendingAddId = ref('')
const showModal = ref(false)
const isEditing = ref(false)
const activeGroupFilter = ref('ALL')

let uidCounter = 1

const groupedCatalog = computed(() => {
  const groups = {}
  for (const item of catalog.value) {
    if (!groups[item.group]) groups[item.group] = []
    groups[item.group].push(item)
  }
  return groups
})

const groupNames = computed(() => Object.keys(groupedCatalog.value))

const filteredEditableCatalog = computed(() => {
  if (activeGroupFilter.value === 'ALL') return editableCatalog.value
  return editableCatalog.value.filter(i => i.group === activeGroupFilter.value)
})

function getCatalogItem(id) {
  return catalog.value.find(i => i.id === id)
}

function addSelectedItem() {
  if (!pendingAddId.value) return
  selectedEntries.value.push({
    uid: uidCounter++,
    id: pendingAddId.value,
    sides: 1,
    areaCm2: 20,
    glueFlap: false,
    window: false,
    cornersPerItem: 4,
    pages: 16,
    sizeId: 'a4_portrait',
    spiralSizeId: 'a5',
    positions: 1
  })
  pendingAddId.value = ''
}

function removeEntry(index) {
  selectedEntries.value.splice(index, 1)
}

const computedItems = computed(() => {
  const ctx = {
    qty: props.qty,
    printSheets: props.printSheets,
    sheetAreaM2: props.sheetAreaM2
  }
  return selectedEntries.value
    .map(entry => {
      const item = getCatalogItem(entry.id)
      if (!item) return null
      return calculateFinishingItemCost(item, entry, ctx)
    })
    .filter(Boolean)
})

watch(
  computedItems,
  val => {
    emit('update:items', val)
  },
  { immediate: true, deep: true }
)

function openConfigModal() {
  editableCatalog.value = JSON.parse(JSON.stringify(catalog.value))
  isEditing.value = false
  activeGroupFilter.value = 'ALL'
  showModal.value = true
}

function saveConfig() {
  catalog.value = JSON.parse(JSON.stringify(editableCatalog.value))
  saveFinishingCatalog(catalog.value)
  isEditing.value = false
}

function resetConfig() {
  const fresh = resetFinishingCatalog()
  catalog.value = fresh
  editableCatalog.value = JSON.parse(JSON.stringify(fresh))
  isEditing.value = false
}

function formatVnd(n) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(n) || 0))
}

defineExpose({ openConfigModal, clearAll: () => { selectedEntries.value = [] } })
</script>
