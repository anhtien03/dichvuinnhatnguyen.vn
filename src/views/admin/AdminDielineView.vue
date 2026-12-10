<template>
  <div class="space-y-5 max-w-7xl mx-auto py-2">
    <!-- Header -->
    <div
      class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b"
      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
    >
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
          <Scissors class="w-5 h-5" />
        </div>
        <div>
          <h1 class="text-xl sm:text-2xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
            Tạo Khuôn Bế Bao Bì 1:1 (Dieline)
          </h1>
          <p class="text-xs text-slate-400 mt-0.5">
            Dựng bản trải phẳng chuẩn mm • Xuất SVG 1:1 (Illustrator / Corel) &amp; DXF (máy cắt khuôn laser) • Đẩy khổ sang Báo giá Offset
          </p>
        </div>
      </div>

      <button
        type="button"
        @click="resetDefaults"
        class="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer"
        :class="isDarkMode
          ? 'bg-[#1C2434] border-[#2E3A47] text-slate-300 hover:text-white'
          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        <span>Đặt lại mẫu chuẩn</span>
      </button>
    </div>

    <!-- Main Form Card (Bố cục chuẩn như công cụ Tạo Khuôn 1:1) -->
    <div
      class="rounded-2xl border p-5 space-y-5 shadow-sm"
      :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
    >
      <!-- Row 1: 7 thông số chính -->
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div class="col-span-2 sm:col-span-2 lg:col-span-1">
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Kiểu khuôn</label>
          <select
            v-model="form.type"
            @change="onTypeChange"
            class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border"
            :class="inputClass"
          >
            <option v-for="t in DIELINE_TYPES" :key="t.id" :value="t.id">{{ t.label }}</option>
          </select>
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Rộng mặt chính (mm)</label>
          <input v-model.number="form.w" type="number" min="20" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Hông / sâu (mm)</label>
          <input v-model.number="form.d" type="number" min="0" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Cao thành phẩm (mm)</label>
          <input v-model.number="form.h" type="number" min="20" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Tai dán (mm)</label>
          <input v-model.number="form.glueFlap" type="number" min="5" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Bleed tham chiếu</label>
          <input v-model.number="form.bleed" type="number" min="0" step="0.5" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Lưỡi gài (mm)</label>
          <input v-model.number="form.tuckTongue" type="number" min="0" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>
      </div>

      <!-- Row 2: 5 thông số bổ sung -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">
            {{ form.type === 'folder' ? 'Cao tay gấp (mm)' : 'Gập miệng túi (mm)' }}
          </label>
          <input v-model.number="form.topFold" type="number" min="0" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Chồng đáy (mm)</label>
          <input v-model.number="form.bottomOverlap" type="number" min="0" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Đường kính lỗ / cao quai (mm)</label>
          <input v-model.number="form.holeDia" type="number" min="0" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Khoảng cách 2 lỗ / rộng quai (mm)</label>
          <input v-model.number="form.holeSpacing" type="number" min="0" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <div>
          <label class="block text-[11px] font-bold mb-1" :class="labelClass">Độ dày giấy (ghi chú, mm)</label>
          <input v-model.number="form.paperThickness" type="number" min="0" step="0.05" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border" :class="inputClass" />
        </div>

        <!-- Tùy chọn tách 2 mảnh ghép cho túi giấy lớn -->
        <div v-if="form.type === 'shopping_bag' || form.type === 'diecut_bag'" class="flex items-end">
          <label
            class="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer select-none"
            :class="form.splitTwoPieces
              ? 'border-blue-500 bg-blue-500/10 text-blue-500'
              : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F] text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-700')"
          >
            <input type="checkbox" v-model="form.splitTwoPieces" class="accent-blue-600" />
            <span>Tách túi 2 mảnh ghép</span>
          </label>
        </div>
      </div>

      <!-- Smart split warning for oversized bags -->
      <div
        v-if="dieline.suggestSplit"
        class="px-4 py-2.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2"
        :class="isDarkMode ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-800'"
      >
        <span>
          <strong>Lưu ý khổ máy:</strong> Khổ trải 1 mảnh ({{ dieline.flatW }} mm) vượt khổ máy Offset 79×109cm (1020 mm). Xưởng thực tế nên tách thành <strong>2 mảnh ghép</strong>.
        </span>
        <button
          type="button"
          @click="form.splitTwoPieces = true"
          class="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px] hover:bg-amber-400 cursor-pointer"
        >
          Bật tách 2 mảnh ngay
        </button>
      </div>

      <!-- Action Buttons Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="regenerateFlash"
            class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all cursor-pointer"
          >
            <Sparkles class="w-3.5 h-3.5" />
            <span>Tạo khuôn</span>
          </button>

          <button
            type="button"
            @click="downloadSvg"
            class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer"
            :class="isDarkMode
              ? 'bg-[#24303F] border-[#2E3A47] text-slate-200 hover:border-blue-400'
              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'"
          >
            <Download class="w-3.5 h-3.5 text-rose-500" />
            <span>Xuất SVG 1:1</span>
          </button>

          <button
            type="button"
            @click="downloadDxf"
            class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer"
            :class="isDarkMode
              ? 'bg-[#24303F] border-[#2E3A47] text-slate-200 hover:border-blue-400'
              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'"
          >
            <FileCode2 class="w-3.5 h-3.5 text-sky-500" />
            <span>Xuất DXF</span>
          </button>

          <button
            type="button"
            @click="sendToOffsetQuote"
            class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-brand-gold hover:brightness-105 text-slate-950 shadow-sm transition-all cursor-pointer"
          >
            <Calculator class="w-3.5 h-3.5" />
            <span>Đưa khổ vào báo giá</span>
          </button>
        </div>

        <!-- Summary Badges -->
        <div class="flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span class="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-500">
            Khổ phôi: {{ dieline.flatW }} × {{ dieline.flatH }} mm
          </span>
          <span class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500">
            Kèm Bleed: {{ dieline.bleedW }} × {{ dieline.bleedH }} mm
          </span>
          <span v-if="dieline.pieceCount > 1" class="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500">
            ×2 mảnh / túi
          </span>
        </div>
      </div>

      <!-- Layer Toggles & Zoom Controls -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t text-[11px]"
        :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'"
      >
        <div class="flex flex-wrap items-center gap-4 font-semibold">
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" v-model="layers.cut" class="accent-red-600" />
            <span class="w-4 border-t-2 border-red-600"></span>
            <span :class="labelClass">Đường cắt bế (CUT)</span>
          </label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" v-model="layers.crease" class="accent-sky-600" />
            <span class="w-4 border-t-2 border-dashed border-sky-500"></span>
            <span :class="labelClass">Đường cấn gấp (CREASE)</span>
          </label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" v-model="layers.bleed" class="accent-rose-400" />
            <span class="w-4 border-t-2 border-rose-300"></span>
            <span :class="labelClass">Tràn lề (BLEED {{ dieline.bleed }}mm)</span>
          </label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" v-model="layers.dims" class="accent-slate-500" />
            <span :class="labelClass">Hiện kích thước</span>
          </label>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            @click="zoom = Math.max(50, zoom - 15)"
            class="px-2 py-1 rounded-lg border text-xs font-bold cursor-pointer"
            :class="isDarkMode ? 'border-[#2E3A47] text-slate-300' : 'border-slate-200 text-slate-600'"
          >−</button>
          <span class="w-11 text-center font-mono font-bold text-slate-400">{{ zoom }}%</span>
          <button
            type="button"
            @click="zoom = Math.min(200, zoom + 15)"
            class="px-2 py-1 rounded-lg border text-xs font-bold cursor-pointer"
            :class="isDarkMode ? 'border-[#2E3A47] text-slate-300' : 'border-slate-200 text-slate-600'"
          >+</button>
        </div>
      </div>

      <!-- Interactive SVG Dieline Canvas -->
      <div
        class="rounded-2xl border overflow-auto p-4 sm:p-6 flex justify-center items-center min-h-[380px] transition-all"
        :class="[
          isDarkMode ? 'bg-[#f8fafc] border-[#2E3A47]' : 'bg-slate-50/70 border-slate-200',
          justGenerated ? 'ring-2 ring-blue-500/40' : ''
        ]"
      >
        <svg
          :viewBox="svgViewBox"
          :style="{ width: `${zoom}%`, maxWidth: '100%', maxHeight: '540px' }"
          class="bg-white rounded-lg shadow-xs border border-slate-200/80"
        >
          <!-- Layer BLEED -->
          <rect
            v-if="layers.bleed && dieline.bleed > 0"
            :x="-dieline.bleed"
            :y="-dieline.bleed"
            :width="dieline.bleedW"
            :height="dieline.bleedH"
            fill="none"
            stroke="#fb7185"
            stroke-opacity="0.55"
            :stroke-width="strokeW * 0.85"
          />

          <!-- Layer CREASE (Đường cấn nét đứt xanh) -->
          <g v-if="layers.crease" stroke="#0284c7" :stroke-width="strokeW" :stroke-dasharray="`${strokeW * 4.5} ${strokeW * 3}`" fill="none">
            <line
              v-for="(el, i) in dieline.crease"
              :key="'cr-' + i"
              :x1="el.x1"
              :y1="el.y1"
              :x2="el.x2"
              :y2="el.y2"
            />
          </g>

          <!-- Layer CUT (Đường cắt nét liền đỏ) -->
          <g v-if="layers.cut" stroke="#dc2626" :stroke-width="strokeW * 1.15" fill="none">
            <template v-for="(el, i) in dieline.cut" :key="'ct-' + i">
              <line v-if="el.type === 'line'" :x1="el.x1" :y1="el.y1" :x2="el.x2" :y2="el.y2" />
              <circle v-else-if="el.type === 'circle'" :cx="el.cx" :cy="el.cy" :r="el.r" />
            </template>
          </g>

          <!-- Dimension Labels -->
          <g v-if="layers.dims" fill="#475569" font-weight="700" :font-size="labelFontSize" text-anchor="middle">
            <text :x="dieline.flatW / 2" :y="-dieline.bleed - labelFontSize * 0.65">
              Rộng trải phẳng: {{ dieline.flatW }} mm (Kèm bleed: {{ dieline.bleedW }} mm)
            </text>
            <text :x="dieline.flatW / 2" :y="dieline.flatH + dieline.bleed + labelFontSize * 1.35">
              Cao trải phẳng: {{ dieline.flatH }} mm • {{ dieline.typeLabel }} • Giấy {{ dieline.paperThickness }}mm
            </text>
          </g>
        </svg>
      </div>

      <p class="text-[11px] text-slate-400">
        {{ dieline.summaryNote }} — File SVG 1:1 mở trực tiếp bằng Adobe Illustrator / CorelDRAW đúng kích thước mm; file DXF có sẵn 3 layer <code class="font-mono">CUT / CREASE / BLEED</code> cho máy cắt khuôn laser.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Scissors, RotateCcw, Sparkles, Download, FileCode2, Calculator } from 'lucide-vue-next'
import { useAdminTheme } from '../../composables/useAdminTheme'
import {
  DIELINE_TYPES,
  getDefaultParamsForType,
  generateDieline,
  exportDielineSvg,
  exportDielineDxf
} from '../../utils/dielineGenerator'

const { isDarkMode } = useAdminTheme()
const router = useRouter()

const inputClass = computed(() =>
  isDarkMode.value
    ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
)

const labelClass = computed(() =>
  isDarkMode.value ? 'text-slate-300' : 'text-slate-700'
)

const form = reactive(getDefaultParamsForType('shopping_bag'))
const zoom = ref(100)
const justGenerated = ref(false)
const layers = reactive({
  cut: true,
  crease: true,
  bleed: true,
  dims: true
})

const dieline = computed(() => generateDieline(form))

const maxDim = computed(() => Math.max(dieline.value.flatW, dieline.value.flatH, 100))
const strokeW = computed(() => Math.max(0.5, Number((maxDim.value / 750).toFixed(2))))
const labelFontSize = computed(() => Math.max(8, Number((maxDim.value / 52).toFixed(1))))

const svgViewBox = computed(() => {
  const b = dieline.value.bleed || 0
  const padX = b + maxDim.value * 0.04
  const padY = b + labelFontSize.value * 2.4
  const w = dieline.value.flatW + padX * 2
  const h = dieline.value.flatH + padY * 2
  return `${(-padX).toFixed(1)} ${(-padY).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`
})

function onTypeChange() {
  Object.assign(form, getDefaultParamsForType(form.type))
}

function resetDefaults() {
  Object.assign(form, getDefaultParamsForType(form.type))
  zoom.value = 100
}

function regenerateFlash() {
  justGenerated.value = true
  setTimeout(() => { justGenerated.value = false }, 450)
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function makeFileSlug() {
  return `khuon-${form.type}-${form.w}x${form.d}x${form.h}mm`
}

function downloadSvg() {
  const svg = exportDielineSvg(dieline.value)
  triggerDownload(svg, `${makeFileSlug()}.svg`, 'image/svg+xml;charset=utf-8')
}

function downloadDxf() {
  const dxf = exportDielineDxf(dieline.value)
  triggerDownload(dxf, `${makeFileSlug()}.dxf`, 'application/dxf;charset=utf-8')
}

function sendToOffsetQuote() {
  const d = dieline.value
  const label = `${d.typeLabel} ${form.w}×${form.d}×${form.h}mm${d.pieceCount > 1 ? ' (Ghép 2 mảnh)' : ''}`
  router.push({
    path: '/he-thong-admin/tinh-gia-in-offset',
    query: {
      ktpW: Math.round(d.flatW),
      ktpH: Math.round(d.flatH),
      bleed: d.bleed,
      name: label,
      pieces: d.pieceCount
    }
  })
}
</script>
