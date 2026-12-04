<template>
  <div class="space-y-6 max-w-7xl mx-auto py-2">
    <!-- Top Header -->
    <div
      class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b"
      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
    >
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
          <Sticker class="w-5 h-5" />
        </div>
        <div>
          <h1 class="text-xl sm:text-2xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
            Tính Giá Tem Nhãn Decal (Bế Demi)
          </h1>
          <p class="text-xs text-slate-400 mt-0.5">
            Vùng in 280×300mm (+2mm biên) • 18 bậc lũy tiến gồm VAT 8% • 10 chất liệu decal • Bảng so sánh mốc số lượng
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          @click="openTierModal"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
          :class="isDarkMode
            ? 'bg-[#1C2434] border-[#2E3A47] text-blue-400 hover:border-blue-400/60'
            : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'"
        >
          <BarChart3 class="w-4 h-4" />
          <span>Bảng 18 Bậc Tiền In</span>
        </button>

        <button
          type="button"
          @click="copyZaloQuote"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
          :class="copiedQuote
            ? 'bg-emerald-600 text-white'
            : 'bg-brand-gold text-slate-950 hover:brightness-105'"
        >
          <Check v-if="copiedQuote" class="w-4 h-4" />
          <Copy v-else class="w-4 h-4" />
          <span>{{ copiedQuote ? 'Đã Copy Báo Giá!' : 'Copy Báo Giá Zalo' }}</span>
        </button>

        <button
          type="button"
          @click="resetForm"
          class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer"
          :class="isDarkMode
            ? 'bg-[#1C2434] border-[#2E3A47] text-slate-300 hover:text-white'
            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'"
        >
          <RotateCcw class="w-3.5 h-3.5" />
          <span>Đặt lại</span>
        </button>
      </div>
    </div>

    <!-- Mode Switcher Tabs -->
    <div class="flex items-center gap-2 flex-wrap">
      <button
        type="button"
        @click="calcMode = 'advanced'"
        class="px-4 py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer"
        :class="calcMode === 'advanced'
          ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
          : (isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-slate-300 hover:text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50')"
      >
        ⚙️ Bình Tem Nâng Cao (5 Khổ + AVITECH / GRAPHTEC)
      </button>
      <button
        type="button"
        @click="calcMode = 'retail18'"
        class="px-4 py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer"
        :class="calcMode === 'retail18'
          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
          : (isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-slate-300 hover:text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50')"
      >
        📊 Bảng 18 Bậc Lũy Tiến (Khổ 280×300 & 9 Mốc SL)
      </button>
    </div>

    <!-- ===================================================================== -->
    <!-- MODE 1: CÔNG CỤ BÌNH TEM NHÃN NÂNG CAO (5 KHỔ + MÁY BẾ AVITECH) -->
    <!-- ===================================================================== -->
    <div v-if="calcMode === 'advanced'" class="space-y-5">
      <!-- Box 1: SỐ LƯỢNG, QUY CÁCH -->
      <div
        class="rounded-2xl border p-5 space-y-4 shadow-sm"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
      >
        <div class="text-xs font-black uppercase tracking-wider text-orange-500 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          SỐ LƯỢNG, QUY CÁCH
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Left side -->
          <div class="space-y-3.5">
            <div class="grid grid-cols-12 items-center gap-2">
              <label class="col-span-4 text-xs font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Số lượng tem</label>
              <div class="col-span-8">
                <input v-model.number="advForm.qty" type="number" min="1" step="100" class="w-full text-sm font-black rounded-xl px-3 py-2 border" :class="inputClass" />
              </div>
            </div>

            <div class="grid grid-cols-12 items-start gap-2">
              <label class="col-span-4 text-xs font-bold pt-2" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Hình dạng</label>
              <div class="col-span-8 grid grid-cols-3 gap-1.5">
                <button
                  v-for="sh in [
                    { id: 'circle', label: '⚪ Tròn' },
                    { id: 'square', label: '⬜ Vuông' },
                    { id: 'rect', label: '▬ Chữ nhật' },
                    { id: 'oval', label: '⬭ Oval' },
                    { id: 'complex', label: '✿ Phức tạp' }
                  ]"
                  :key="sh.id"
                  type="button"
                  @click="setAdvShape(sh.id)"
                  class="py-2 px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer"
                  :class="advForm.shape === sh.id
                    ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                    : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700')"
                >
                  {{ sh.label }}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-12 items-center gap-2">
              <label class="col-span-4 text-xs font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">
                Kích thước (mm)
              </label>
              <div class="col-span-8 flex items-center gap-2">
                <input v-model.number="advForm.w" @input="syncAdvSquare" type="number" min="3" placeholder="Ngang" class="w-full text-xs font-black rounded-xl px-3 py-2 border" :class="inputClass" />
                <template v-if="advForm.shape !== 'circle' && advForm.shape !== 'square'">
                  <span class="text-slate-400 font-bold">×</span>
                  <input v-model.number="advForm.h" type="number" min="3" placeholder="Cao" class="w-full text-xs font-black rounded-xl px-3 py-2 border" :class="inputClass" />
                </template>
              </div>
            </div>

            <div class="grid grid-cols-12 items-center gap-2">
              <label class="col-span-4 text-xs font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Loại decal</label>
              <div class="col-span-8">
                <select v-model="advForm.decalId" class="w-full text-xs font-bold rounded-xl px-3 py-2 border" :class="inputClass">
                  <option v-for="d in ADVANCED_DECAL_TYPES" :key="d.id" :value="d.id">{{ d.name }}</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Right side -->
          <div class="space-y-3.5 text-xs">
            <div class="grid grid-cols-12 items-center gap-2">
              <label class="col-span-4 font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">In lót trắng</label>
              <div class="col-span-8 flex items-center gap-4">
                <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" :value="true" v-model="advForm.whiteInk" class="accent-blue-600" /> Có</label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" :value="false" v-model="advForm.whiteInk" class="accent-blue-600" /> Không</label>
              </div>
            </div>

            <div class="grid grid-cols-12 items-center gap-2">
              <label class="col-span-4 font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Cán màng</label>
              <div class="col-span-8 flex items-center gap-4 flex-wrap">
                <label v-for="lam in ADVANCED_LAMINATION_TYPES" :key="lam.id" class="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" :value="lam.id" v-model="advForm.laminationId" class="accent-blue-600" />
                  <span>{{ lam.name }}</span>
                </label>
              </div>
            </div>

            <div class="grid grid-cols-12 items-center gap-2">
              <label class="col-span-4 font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Bế demi</label>
              <div class="col-span-8 flex items-center gap-4">
                <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" :value="true" v-model="advForm.dieCut" class="accent-blue-600" /> Có</label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" :value="false" v-model="advForm.dieCut" class="accent-blue-600" /> Không</label>
              </div>
            </div>

            <div class="grid grid-cols-12 items-center gap-2 p-3 rounded-xl border" :class="isDarkMode ? 'bg-[#24303F]/50 border-[#2E3A47]' : 'bg-slate-50 border-slate-200'">
              <label class="col-span-4 font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Cắt tờ</label>
              <div class="col-span-8 flex items-center gap-4">
                <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" :value="true" v-model="advForm.sheetCut" class="accent-blue-600" /> Có</label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" :value="false" v-model="advForm.sheetCut" class="accent-blue-600" /> Không</label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Box 2: TÙY CHỌN CHỪA LỀ MÁY BẾ -->
      <div
        class="rounded-2xl border p-5 space-y-4 shadow-sm"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
      >
        <div class="text-xs font-black uppercase tracking-wider text-orange-500 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          TÙY CHỌN CHỪA LỀ MÁY BẾ
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div class="space-y-3 text-xs">
            <div class="font-bold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">Loại máy sử dụng</div>
            <div class="space-y-1.5">
              <label v-for="m in Object.values(CUTTER_MACHINE_PRESETS)" :key="m.id" class="flex items-center gap-2 cursor-pointer">
                <input type="radio" :value="m.id" v-model="advForm.machineId" @change="onCutterMachineChange" class="accent-orange-600" />
                <span class="font-semibold">{{ m.name }}</span>
              </label>
            </div>
            <div class="pt-1">
              <label class="block font-bold mb-1" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Khoảng cách tem (mm)</label>
              <input v-model.number="advForm.gapMm" type="number" min="0" step="0.5" class="w-28 text-xs font-black rounded-xl px-3 py-2 border" :class="inputClass" />
            </div>
          </div>

          <!-- Sơ đồ 4 cạnh Đầu / Đuôi / Trái / Phải giống ảnh 2 -->
          <div class="rounded-2xl border border-dashed p-5 flex items-center justify-center" :class="isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/30' : 'border-slate-300 bg-slate-50/70'">
            <div class="grid grid-cols-3 gap-2 items-center justify-items-center">
              <div></div>
              <div class="text-center">
                <div class="text-[10px] font-bold text-slate-400 mb-1">Đầu (mm)</div>
                <input v-model.number="advForm.marginTop" type="number" min="0" class="w-16 text-center text-xs font-black rounded-lg px-2 py-1.5 border" :class="inputClass" />
              </div>
              <div></div>

              <div class="text-center">
                <div class="text-[10px] font-bold text-slate-400 mb-1">Trái</div>
                <input v-model.number="advForm.marginLeft" type="number" min="0" class="w-16 text-center text-xs font-black rounded-lg px-2 py-1.5 border" :class="inputClass" />
              </div>
              <div class="w-28 h-16 rounded-lg border-2 border-emerald-500 bg-emerald-500/5 flex items-center justify-center text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                Vùng bế tem
              </div>
              <div class="text-center">
                <div class="text-[10px] font-bold text-slate-400 mb-1">Phải</div>
                <input v-model.number="advForm.marginRight" type="number" min="0" class="w-16 text-center text-xs font-black rounded-lg px-2 py-1.5 border" :class="inputClass" />
              </div>

              <div></div>
              <div class="text-center">
                <div class="text-[10px] font-bold text-slate-400 mb-1">Đuôi (mm)</div>
                <input v-model.number="advForm.marginBottom" type="number" min="0" class="w-16 text-center text-xs font-black rounded-lg px-2 py-1.5 border" :class="inputClass" />
              </div>
              <div></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Box 3: KẾT QUẢ BÌNH TỰ ĐỘNG THAM KHẢO (5 KHỔ GIẤY) -->
      <div
        class="rounded-2xl border p-5 space-y-4 shadow-sm"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
      >
        <div class="text-xs font-black uppercase tracking-wider text-orange-500">
          KẾT QUẢ BÌNH TỰ ĐỘNG THAM KHẢO (5 KHỔ GIẤY)
        </div>

        <!-- 5 Sheet Tabs -->
        <div class="flex flex-wrap gap-2">
          <button
            v-for="item in advAllResults.sheets"
            :key="item.sheet.id"
            type="button"
            @click="selectedAdvSheetId = item.sheet.id"
            class="px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
            :class="activeAdvSheet.sheet.id === item.sheet.id
              ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
              : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300 hover:border-orange-500/50' : 'bg-orange-50/50 border-orange-200 text-orange-800 hover:bg-orange-100/70')"
          >
            {{ item.sheet.label }} ({{ item.itemsPerSheet }} tem/tờ)
            <span v-if="item.sheet.id === advAllResults.best.sheet.id" class="ml-1 text-[10px] opacity-90">★</span>
          </button>
        </div>

        <!-- Detail Card -->
        <div
          class="rounded-2xl border p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          :class="isDarkMode ? 'bg-[#24303F]/40 border-orange-500/30' : 'bg-white border-orange-300'"
        >
          <div class="lg:col-span-7 divide-y text-xs" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
            <div class="py-2 flex items-center justify-between">
              <span class="text-slate-400">- Số tem bình trên 1 tờ:</span>
              <strong class="text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ activeAdvSheet.itemsPerSheet }}</strong>
            </div>
            <div class="py-2 flex items-center justify-between">
              <span class="text-slate-400">- Số tờ decal cần:</span>
              <span class="px-2.5 py-0.5 rounded-lg border font-black" :class="isDarkMode ? 'border-[#2E3A47] bg-[#1C2434] text-white' : 'border-slate-200 bg-slate-50 text-slate-900'">
                {{ formatVnd(activeAdvSheet.sheetsNeeded) }} tờ
              </span>
            </div>
            <div class="py-2 flex items-center justify-between">
              <span class="text-slate-400">- Tiền decal:</span>
              <strong :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ formatVnd(activeAdvSheet.decalCost) }}đ</strong>
            </div>
            <div class="py-2 flex items-center justify-between">
              <span class="text-slate-400">- Tiền in ({{ activeAdvSheet.billableClicks }} click A4):</span>
              <strong :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ formatVnd(activeAdvSheet.printCost) }}đ</strong>
            </div>
            <div class="py-2 flex items-center justify-between">
              <span class="text-slate-400">- Tiền cán màng:</span>
              <strong :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ formatVnd(activeAdvSheet.laminationCost) }}đ</strong>
            </div>
            <div class="py-2 flex items-center justify-between">
              <span class="text-slate-400">- Tiền in lót trắng:</span>
              <strong :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ formatVnd(activeAdvSheet.whiteInkCost) }}đ</strong>
            </div>
            <div class="py-2 flex items-center justify-between">
              <span class="text-slate-400">- Tiền công bế ({{ CUTTER_MACHINE_PRESETS[advForm.machineId]?.name }}):</span>
              <strong :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ formatVnd(activeAdvSheet.dieCutCost) }}đ</strong>
            </div>
            <div class="py-2 flex items-center justify-between">
              <span class="text-slate-400">- Tiền cắt thành phẩm:</span>
              <strong :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ formatVnd(activeAdvSheet.sheetCutCost) }}đ</strong>
            </div>
            <div class="py-2 flex items-center justify-between text-amber-500 font-bold">
              <span>- Thuế VAT (8% trên {{ formatVnd(activeAdvSheet.subtotal) }}đ):</span>
              <span>+{{ formatVnd(activeAdvSheet.vatAmount) }}đ</span>
            </div>
          </div>

          <div class="lg:col-span-5 text-center lg:text-right space-y-4">
            <div>
              <div class="text-3xl sm:text-4xl font-black text-rose-600 dark:text-rose-400">
                {{ activeAdvSheet.unitPrice.toLocaleString('vi-VN') }}đ<span class="text-base font-bold">/tem</span>
              </div>
              <div class="text-2xl sm:text-3xl font-black text-rose-500 mt-1">
                {{ formatVnd(activeAdvSheet.totalWithVat) }}đ
              </div>
              <div class="text-[11px] text-slate-400 mt-1">
                Đã gồm VAT 8% • Khổ {{ activeAdvSheet.sheet.label }}
              </div>
            </div>

            <div class="flex flex-col sm:flex-row lg:flex-col gap-2">
              <button
                type="button"
                @click="copyAdvZaloQuote"
                class="w-full py-2.5 px-4 rounded-xl text-xs font-black bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer flex items-center justify-center gap-2"
              >
                <Check v-if="copiedQuote" class="w-4 h-4" />
                <Copy v-else class="w-4 h-4" />
                <span>{{ copiedQuote ? 'Đã Copy Báo Giá!' : 'Tạo & Copy Báo Giá Zalo' }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- REVIEW SƠ ĐỒ BÌNH TEM TRỰC QUAN (SVG) -->
        <div
          class="rounded-2xl border p-4 sm:p-5 space-y-3"
          :class="isDarkMode ? 'bg-[#18202E] border-[#2E3A47]' : 'bg-slate-50/80 border-slate-200'"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-xs font-black uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
                <Eye class="w-4 h-4" />
                <span>Review Sơ Đồ Bình Tem Tối Ưu Trên 1 Tờ ({{ activeAdvSheet.sheet.label }})</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-0.5">
                {{ advLayoutPreview.strategyLabel }} • Vùng bế {{ advLayoutPreview.uW }}×{{ advLayoutPreview.uH }} mm • Tận dụng {{ advLayoutPreview.utilPct }}% diện tích tờ
              </p>
            </div>
            <div class="flex items-center gap-2 text-[11px] font-bold">
              <span class="px-2.5 py-1 rounded-lg bg-orange-500/15 text-orange-500">
                {{ advLayoutPreview.count }} tem / tờ
              </span>
              <span class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                Khổ {{ advLayoutPreview.sheetW }}×{{ advLayoutPreview.sheetH }} mm
              </span>
            </div>
          </div>

          <div class="flex justify-center py-2">
            <svg
              :viewBox="`0 0 ${advLayoutPreview.sheetW} ${advLayoutPreview.sheetH}`"
              class="w-full max-w-[380px] max-h-[460px] rounded-lg shadow-md border bg-white"
              :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-300'"
            >
              <!-- Nền tờ giấy -->
              <rect x="0" y="0" :width="advLayoutPreview.sheetW" :height="advLayoutPreview.sheetH" fill="#ffffff" />

              <!-- 4 dấu mắt đọc máy bế (Registration marks) -->
              <g fill="#1e293b">
                <rect x="3" y="3" width="3" height="3" />
                <rect :x="advLayoutPreview.sheetW - 6" y="3" width="3" height="3" />
                <rect x="3" :y="advLayoutPreview.sheetH - 6" width="3" height="3" />
                <rect :x="advLayoutPreview.sheetW - 6" :y="advLayoutPreview.sheetH - 6" width="3" height="3" />
              </g>

              <!-- Vùng bế an toàn (chừa lề 4 cạnh) -->
              <rect
                :x="advLayoutPreview.margins.left"
                :y="advLayoutPreview.margins.top"
                :width="advLayoutPreview.uW"
                :height="advLayoutPreview.uH"
                fill="#f8fafc"
                stroke="#10b981"
                stroke-width="1"
                stroke-dasharray="4 3"
              />

              <!-- Các con tem -->
              <template v-if="advLayoutPreview.shape === 'circle'">
                <circle
                  v-for="(it, idx) in advLayoutPreview.items"
                  :key="idx"
                  :cx="it.cx"
                  :cy="it.cy"
                  :r="it.rx"
                  fill="#ffedd5"
                  stroke="#ea580c"
                  stroke-width="0.9"
                />
              </template>
              <template v-else-if="advLayoutPreview.shape === 'oval'">
                <ellipse
                  v-for="(it, idx) in advLayoutPreview.items"
                  :key="idx"
                  :cx="it.cx"
                  :cy="it.cy"
                  :rx="it.rx"
                  :ry="it.ry"
                  fill="#ffedd5"
                  stroke="#ea580c"
                  stroke-width="0.9"
                />
              </template>
              <template v-else>
                <rect
                  v-for="(it, idx) in advLayoutPreview.items"
                  :key="idx"
                  :x="it.x"
                  :y="it.y"
                  :width="it.w"
                  :height="it.h"
                  :rx="advLayoutPreview.shape === 'complex' ? 4 : 1.2"
                  fill="#ffedd5"
                  stroke="#ea580c"
                  stroke-width="0.9"
                  :stroke-dasharray="advLayoutPreview.shape === 'complex' ? '3 1.5' : undefined"
                />
              </template>
            </svg>
          </div>

          <p v-if="advLayoutPreview.truncated" class="text-[10px] text-center text-amber-500">
            * Số lượng tem quá lớn ({{ advLayoutPreview.count }} tem/tờ), sơ đồ hiển thị minh họa 600 tem đầu tiên để giữ mượt trình duyệt.
          </p>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- MODE 2: BẢNG 18 BẬC LŨY TIẾN (280×300mm & 9 MỐC SL) -->
    <!-- ===================================================================== -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- LEFT COLUMN: THÔNG SỐ ĐẦU VÀO (lg:col-span-5) -->
      <div class="lg:col-span-5 space-y-5">
        <!-- CARD 1: HÌNH DẠNG, KÍCH THƯỚC & SỐ LƯỢNG -->
        <div
          class="rounded-2xl border p-5 space-y-4 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <div class="flex items-center justify-between border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2">
              <Layers class="w-4 h-4" />
              <span>1. Kích Thước & Số Lượng Tem</span>
            </h2>
            <span class="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-rose-500/10 text-rose-500">
              {{ quote.imposition.itemsPerSheet }} con/tờ • {{ formatVnd(quote.imposition.sheetsNeeded) }} tờ
            </span>
          </div>

          <!-- Hình dạng tem -->
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="sh in [
                { id: 'square', label: '⬜ Vuông' },
                { id: 'circle', label: '⚪ Tròn' },
                { id: 'rect', label: '▬ Chữ nhật' }
              ]"
              :key="sh.id"
              type="button"
              @click="setShape(sh.id)"
              class="py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
              :class="form.shape === sh.id
                ? 'bg-brand-gold text-slate-950 border-brand-gold'
                : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700')"
            >
              {{ sh.label }}
            </button>
          </div>

          <!-- Preset kích thước nhanh -->
          <div class="flex flex-wrap gap-1">
            <button
              v-for="p in STICKER_SIZE_PRESETS"
              :key="p.label"
              type="button"
              @click="applySizePreset(p)"
              class="px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer"
              :class="form.w === p.w && form.h === p.h
                ? 'border-brand-gold bg-brand-gold/15 text-brand-gold'
                : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F] text-slate-300 hover:border-slate-500' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300')"
            >
              {{ p.label }}
            </button>
          </div>

          <!-- Ngang, Cao, Số lượng -->
          <div class="grid grid-cols-3 gap-2.5">
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">
                {{ form.shape === 'circle' ? 'Đường kính (mm)' : 'Chiều ngang (mm)' }}
              </label>
              <input v-model.number="form.w" @input="syncSquareDim" type="number" min="3" class="w-full text-xs font-black rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Chiều cao (mm)</label>
              <input
                v-model.number="form.h"
                :disabled="form.shape !== 'rect'"
                type="number"
                min="3"
                class="w-full text-xs font-black rounded-xl px-2.5 py-2 border disabled:opacity-60"
                :class="inputClass"
              />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Số lượng (tem)</label>
              <input v-model.number="form.qty" type="number" min="1" step="100" class="w-full text-xs font-black rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
          </div>

          <!-- Chọn nhanh SL -->
          <div class="flex flex-wrap gap-1">
            <button
              v-for="q in QUICK_MILESTONES"
              :key="q"
              type="button"
              @click="form.qty = q"
              class="px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer"
              :class="form.qty === q
                ? 'bg-brand-gold text-slate-950 border-brand-gold'
                : (isDarkMode ? 'border-[#2E3A47] text-slate-400 hover:text-white' : 'border-slate-200 text-slate-500 hover:bg-slate-100')"
            >
              {{ formatVnd(q) }}
            </button>
          </div>

          <!-- Thông số vùng in tờ -->
          <div class="grid grid-cols-3 gap-2 pt-2 border-t text-[10px]" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <div>
              <label class="block text-slate-400 mb-0.5">Vùng in W (mm)</label>
              <input v-model.number="form.sheetW" type="number" min="100" class="w-full rounded-lg px-2 py-1 border text-xs" :class="inputClass" />
            </div>
            <div>
              <label class="block text-slate-400 mb-0.5">Vùng in H (mm)</label>
              <input v-model.number="form.sheetH" type="number" min="100" class="w-full rounded-lg px-2 py-1 border text-xs" :class="inputClass" />
            </div>
            <div>
              <label class="block text-slate-400 mb-0.5">Biên cắt (+mm)</label>
              <input v-model.number="form.marginMm" type="number" min="0" step="0.5" class="w-full rounded-lg px-2 py-1 border text-xs" :class="inputClass" />
            </div>
          </div>
        </div>

        <!-- CARD 2: CHẤT LIỆU DECAL & CÁN MÀNG -->
        <div
          class="rounded-2xl border p-5 space-y-4 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <Sparkles class="w-4 h-4" />
            <span>2. Chất Liệu Decal & Cán Màng</span>
          </h2>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <button
              v-for="mat in DECAL_MATERIALS"
              :key="mat.id"
              type="button"
              @click="form.materialId = mat.id"
              class="px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-1"
              :class="form.materialId === mat.id
                ? 'border-rose-500 bg-rose-500/10'
                : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/50 hover:border-slate-500' : 'border-slate-200 bg-slate-50 hover:border-slate-300')"
            >
              <div class="min-w-0">
                <div class="text-[11px] font-bold truncate" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                  {{ mat.name }}
                </div>
                <div class="text-[9px] text-slate-400">
                  +{{ formatVnd(mat.pricePerSheet) }}đ/tờ
                  <span v-if="mat.allowWhiteInk" class="text-blue-500 font-bold"> • Phủ trắng</span>
                </div>
              </div>
            </button>
          </div>

          <!-- Cán màng -->
          <div>
            <label class="block text-[10px] font-semibold text-slate-400 mb-1.5">Cán màng bảo vệ</label>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="lam in LAMINATION_OPTIONS"
                :key="lam.id"
                type="button"
                @click="form.laminationId = lam.id"
                class="py-2 px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer"
                :class="form.laminationId === lam.id
                  ? 'bg-brand-gold text-slate-950 border-brand-gold'
                  : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700')"
              >
                <div>{{ lam.name }}</div>
                <div class="text-[9px] opacity-75">{{ lam.pricePerSheet > 0 ? `+${formatVnd(lam.pricePerSheet)}đ/tờ` : '0 đ' }}</div>
              </button>
            </div>
          </div>

          <!-- Phủ trắng (nếu chất liệu hỗ trợ) -->
          <div
            v-if="quote.material.allowWhiteInk"
            class="p-3 rounded-xl border flex items-center justify-between gap-2"
            :class="isDarkMode ? 'bg-blue-500/10 border-blue-500/25' : 'bg-blue-50 border-blue-200'"
          >
            <label class="flex items-center gap-2 text-xs font-bold cursor-pointer" :class="isDarkMode ? 'text-blue-200' : 'text-blue-900'">
              <input v-model="form.whiteInkEnabled" type="checkbox" class="accent-blue-600" />
              <span>In phủ trắng (lót trắng)</span>
            </label>
            <div v-if="form.whiteInkEnabled" class="flex items-center gap-1 text-[10px]">
              <input v-model.number="form.whiteInkFeePerSheet" type="number" min="0" step="500" class="w-20 rounded-lg px-2 py-1 border text-right font-bold" :class="inputClass" />
              <span class="text-slate-400">đ/tờ</span>
            </div>
          </div>
        </div>

        <!-- CARD 3: PHỤ THU & KHUYẾN MÃI -->
        <div
          class="rounded-2xl border p-5 space-y-3.5 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <Percent class="w-4 h-4" />
            <span>3. Phụ Thu & Giảm Giá</span>
          </h2>

          <div>
            <label class="block text-[10px] font-semibold text-slate-400 mb-1">Mã giảm giá (%)</label>
            <input v-model.number="form.discountPct" type="number" min="0" max="100" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2 border" :class="inputClass" />
          </div>

          <div class="space-y-1.5 pt-1 text-xs">
            <label class="flex items-center justify-between cursor-pointer py-1">
              <span :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Nhiều nội dung khác nhau cùng quy cách (+20%)</span>
              <input v-model="form.multiDesignSurcharge" type="checkbox" class="accent-amber-500" />
            </label>
            <label class="flex items-center justify-between cursor-pointer py-1">
              <span :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">In dữ liệu biến đổi / số nhảy / QR (+20%)</span>
              <input v-model="form.variableDataSurcharge" type="checkbox" class="accent-amber-500" />
            </label>
            <label class="flex items-center justify-between cursor-pointer py-1">
              <span :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">In đen trắng (máy Konica -15%)</span>
              <input v-model="form.blackWhiteDiscount" type="checkbox" class="accent-amber-500" />
            </label>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: KẾT QUẢ & BẢNG MỐC SỐ LƯỢNG (lg:col-span-7) -->
      <div class="lg:col-span-7 space-y-5 lg:sticky lg:top-24">
        <!-- 4 KPI Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="rounded-2xl border p-3.5" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
            <div class="text-[10px] font-bold uppercase text-slate-400">Bình bài</div>
            <div class="text-lg font-black mt-1" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
              {{ quote.imposition.itemsPerSheet }} con/tờ
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5">
              Cần in: <strong class="text-blue-500">{{ formatVnd(quote.imposition.sheetsNeeded) }} tờ</strong>
            </div>
          </div>

          <div class="rounded-2xl border p-3.5" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
            <div class="text-[10px] font-bold uppercase text-slate-400">Tiền in (VAT 8%)</div>
            <div class="text-base font-black text-blue-500 mt-1">
              {{ formatVnd(quote.basePrintWithVat) }} đ
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5">
              Phụ phí: +{{ formatVnd(quote.surchargesTotal) }} đ
            </div>
          </div>

          <div class="rounded-2xl border p-3.5" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
            <div class="text-[10px] font-bold uppercase text-slate-400">Đơn giá / tem</div>
            <div class="text-lg font-black text-rose-500 mt-1">
              {{ formatVnd(quote.unitPrice) }} đ
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5">
              {{ quote.w }}×{{ quote.h }}mm • {{ quote.material.name }}
            </div>
          </div>

          <div class="rounded-2xl border p-3.5 bg-emerald-500/10 border-emerald-500/30">
            <div class="text-[10px] font-bold uppercase text-emerald-500">Tổng thanh toán</div>
            <div class="text-lg font-black text-emerald-500 mt-1">
              {{ formatVnd(quote.finalAmount) }} đ
            </div>
            <div class="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">
              SL: {{ formatVnd(quote.qty) }} tem
            </div>
          </div>
        </div>

        <!-- Cảnh báo bế tem siêu nhỏ -->
        <div
          v-if="quote.smallCutFee > 0"
          class="rounded-2xl border px-4 py-3 text-xs flex items-center gap-2"
          :class="isDarkMode ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'"
        >
          <span>⚠️</span>
          <span>
            Mật độ tem đạt <strong>{{ quote.imposition.itemsPerSheet }} con/tờ (≥ 200 con/tờ)</strong> — hệ thống tự động cộng phụ phí bế tem nhỏ <strong>+500 đ/tờ</strong> (= {{ formatVnd(quote.smallCutFee) }} đ).
          </span>
        </div>

        <!-- Bảng chi tiết công thức -->
        <div
          class="rounded-2xl border overflow-hidden shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b font-bold" :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-blue-300' : 'bg-blue-50/70 border-blue-100 text-blue-900'">
                  <th class="py-3 px-4 text-center w-12">STT</th>
                  <th class="py-3 px-4 w-44">Hạng mục</th>
                  <th class="py-3 px-4">Diễn giải & Công thức</th>
                  <th class="py-3 px-4 text-right w-36">Thành tiền (VNĐ)</th>
                </tr>
              </thead>
              <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
                <tr>
                  <td class="py-3.5 px-4 text-center font-bold text-slate-400">1</td>
                  <td class="py-3.5 px-4 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">Tiền in cơ bản (VAT 8%)</td>
                  <td class="py-3.5 px-4">
                    <div class="font-bold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">
                      {{ formatVnd(quote.imposition.sheetsNeeded) }} tờ lũy tiến ({{ formatVnd(quote.basePrintBeforeVat) }} đ × 1,08)
                    </div>
                    <div class="text-[11px] text-slate-400 mt-0.5">
                      Vùng in {{ quote.imposition.sheetW }}×{{ quote.imposition.sheetH }}mm • Tem+biên {{ quote.imposition.wEff }}×{{ quote.imposition.hEff }}mm ({{ quote.imposition.cols }}×{{ quote.imposition.rows }} = {{ quote.imposition.itemsPerSheet }} con/tờ)
                    </div>
                  </td>
                  <td class="py-3.5 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    {{ formatVnd(quote.basePrintWithVat) }} đ
                  </td>
                </tr>

                <tr>
                  <td class="py-3.5 px-4 text-center font-bold text-slate-400">2</td>
                  <td class="py-3.5 px-4 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">Phụ phí chất liệu</td>
                  <td class="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                    {{ quote.material.name }}: {{ formatVnd(quote.imposition.sheetsNeeded) }} tờ × {{ formatVnd(quote.material.pricePerSheet) }} đ/tờ
                  </td>
                  <td class="py-3.5 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    {{ formatVnd(quote.decalCost) }} đ
                  </td>
                </tr>

                <tr>
                  <td class="py-3.5 px-4 text-center font-bold text-slate-400">3</td>
                  <td class="py-3.5 px-4 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">Phụ phí cán màng</td>
                  <td class="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                    {{ quote.lamination.name }}: {{ formatVnd(quote.imposition.sheetsNeeded) }} tờ × {{ formatVnd(quote.lamination.pricePerSheet) }} đ/tờ
                  </td>
                  <td class="py-3.5 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    {{ formatVnd(quote.laminationCost) }} đ
                  </td>
                </tr>

                <tr v-if="quote.smallCutFee > 0">
                  <td class="py-3 px-4 text-center font-bold text-amber-500">4</td>
                  <td class="py-3 px-4 font-bold text-amber-500">Phụ phí bế tem nhỏ</td>
                  <td class="py-3 px-4 text-amber-600 dark:text-amber-300">
                    {{ quote.imposition.itemsPerSheet }} con/tờ (≥ 200): {{ formatVnd(quote.imposition.sheetsNeeded) }} tờ × 500 đ/tờ
                  </td>
                  <td class="py-3 px-4 text-right font-black text-sm text-amber-500">
                    {{ formatVnd(quote.smallCutFee) }} đ
                  </td>
                </tr>

                <tr v-if="quote.whiteInkCost > 0">
                  <td class="py-3 px-4 text-center font-bold text-blue-500">+</td>
                  <td class="py-3 px-4 font-bold text-blue-500">Phụ phí in phủ trắng</td>
                  <td class="py-3 px-4 text-slate-400">
                    {{ formatVnd(quote.imposition.sheetsNeeded) }} tờ × {{ formatVnd(form.whiteInkFeePerSheet) }} đ/tờ
                  </td>
                  <td class="py-3 px-4 text-right font-black text-sm text-blue-500">
                    {{ formatVnd(quote.whiteInkCost) }} đ
                  </td>
                </tr>

                <tr v-if="quote.adjustedSubtotal !== quote.rawSubtotal" :class="isDarkMode ? 'bg-[#24303F]/60' : 'bg-slate-50'">
                  <td colspan="2" class="py-3 px-4 font-bold text-purple-500">Điều chỉnh biên độ / phụ thu</td>
                  <td class="py-3 px-4 text-[11px] text-slate-400">
                    Tổng tạm gốc {{ formatVnd(quote.rawSubtotal) }} đ → Sau điều chỉnh: {{ formatVnd(quote.adjustedSubtotal) }} đ
                  </td>
                  <td class="py-3 px-4 text-right font-black text-purple-500">
                    {{ quote.adjustedSubtotal >= quote.rawSubtotal ? '+' : '' }}{{ formatVnd(quote.adjustedSubtotal - quote.rawSubtotal) }} đ
                  </td>
                </tr>

                <tr v-if="quote.discountAmount > 0" :class="isDarkMode ? 'bg-amber-500/10' : 'bg-amber-50/70'">
                  <td colspan="2" class="py-3 px-4 font-bold text-amber-600 dark:text-amber-400">Giảm giá ({{ quote.discountPct }}%)</td>
                  <td class="py-3 px-4 text-amber-700 dark:text-amber-300">
                    {{ quote.discountPct }}% × {{ formatVnd(quote.totalAmount) }} đ
                  </td>
                  <td class="py-3 px-4 text-right font-black text-amber-600 dark:text-amber-400">
                    -{{ formatVnd(quote.discountAmount) }} đ
                  </td>
                </tr>

                <tr class="border-t-2 border-emerald-400" :class="isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50/80'">
                  <td colspan="2" class="py-4 px-4 font-black text-sm text-emerald-700 dark:text-emerald-400 uppercase">
                    TỔNG THANH TOÁN
                  </td>
                  <td class="py-4 px-4">
                    <div class="flex items-center gap-2 flex-wrap text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      <span>Đơn giá làm tròn:</span>
                      <span class="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 font-black text-sm">
                        {{ formatVnd(quote.unitPrice) }}
                      </span>
                      <span>đ/tem × {{ formatVnd(quote.qty) }} tem</span>
                    </div>
                  </td>
                  <td class="py-4 px-4 text-right font-black text-lg sm:text-xl text-emerald-600 dark:text-emerald-400">
                    {{ formatVnd(quote.finalAmount) }} đ
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- BẢNG ĐƠN GIÁ THEO MỐC SỐ LƯỢNG -->
        <div
          class="rounded-2xl border overflow-hidden shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <div class="px-4 py-3 border-b flex items-center justify-between flex-wrap gap-2" :class="isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/60' : 'border-slate-100 bg-slate-50/80'">
            <div>
              <h3 class="text-xs font-black uppercase tracking-wider text-blue-500">
                Bảng Đơn Giá Theo Mốc Số Lượng ({{ quote.w }}×{{ quote.h }}mm • {{ quote.imposition.itemsPerSheet }} con/tờ)
              </h3>
              <p class="text-[10px] text-slate-400">Bấm vào 1 mốc để áp nhanh số lượng đó</p>
            </div>
            <div class="inline-flex rounded-lg p-0.5 border text-[10px]" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
              <button
                type="button"
                @click="milestoneMode = 'quick'"
                class="px-2.5 py-1 rounded-md font-bold cursor-pointer"
                :class="milestoneMode === 'quick' ? 'bg-blue-600 text-white' : 'text-slate-400'"
              >
                9 mốc nhanh
              </button>
              <button
                type="button"
                @click="milestoneMode = 'full'"
                class="px-2.5 py-1 rounded-md font-bold cursor-pointer"
                :class="milestoneMode === 'full' ? 'bg-blue-600 text-white' : 'text-slate-400'"
              >
                19 mốc chi tiết
              </button>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-right border-collapse text-xs">
              <thead>
                <tr class="border-b text-[11px] font-bold text-slate-400" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
                  <th class="py-2.5 px-4 text-center">Số lượng</th>
                  <th class="py-2.5 px-3 text-center">Số tờ ($S$)</th>
                  <th class="py-2.5 px-3">Tiền in (VAT 8%)</th>
                  <th class="py-2.5 px-3">Phụ phí</th>
                  <th class="py-2.5 px-3">Đơn giá / tem</th>
                  <th class="py-2.5 px-4">Tổng tiền</th>
                </tr>
              </thead>
              <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
                <tr
                  v-for="row in milestoneRows"
                  :key="row.qty"
                  @click="form.qty = row.qty"
                  class="cursor-pointer transition-colors"
                  :class="form.qty === row.qty
                    ? (isDarkMode ? 'bg-emerald-500/15' : 'bg-emerald-50')
                    : (isDarkMode ? 'hover:bg-[#24303F]/60' : 'hover:bg-slate-50')"
                >
                  <td class="py-2.5 px-4 text-center font-black" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    {{ formatVnd(row.qty) }}
                  </td>
                  <td class="py-2.5 px-3 text-center text-slate-400">{{ formatVnd(row.sheets) }}</td>
                  <td class="py-2.5 px-3 text-slate-500 dark:text-slate-300">{{ formatVnd(row.basePrintWithVat) }} đ</td>
                  <td class="py-2.5 px-3 text-slate-500 dark:text-slate-300">{{ formatVnd(row.surchargesTotal) }} đ</td>
                  <td class="py-2.5 px-3 font-black text-rose-500">{{ formatVnd(row.unitPrice) }} đ</td>
                  <td class="py-2.5 px-4 font-black text-emerald-600 dark:text-emerald-400">{{ formatVnd(row.totalAmount) }} đ</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: Bảng 18 Bậc Tiền In Lũy Tiến -->
    <div
      v-if="showTierModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      @click.self="showTierModal = false"
    >
      <div
        class="w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
      >
        <div class="px-6 py-4 border-b flex items-center justify-between" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          <div>
            <h3 class="text-base sm:text-lg font-black" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
              Bảng 18 Bậc Tiền In Tem Nhãn Lũy Tiến
            </h3>
            <p class="text-xs text-slate-400 mt-0.5">
              Tiền in cơ bản = Tổng lũy tiến từng bậc × 1,08 (VAT 8%)
            </p>
          </div>
          <button
            type="button"
            @click="showTierModal = false"
            class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            :class="isDarkMode ? 'bg-[#24303F] text-slate-300' : 'bg-slate-100 text-slate-500'"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="overflow-y-auto px-6 py-4 flex-1 custom-scrollbar">
          <table class="w-full text-center border-collapse text-xs">
            <thead>
              <tr class="border-b font-bold" :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-blue-300' : 'bg-blue-50 border-blue-100 text-blue-900'">
                <th class="py-2.5 px-2">Bậc tờ</th>
                <th class="py-2.5 px-2 text-right">Chưa VAT (đ/tờ)</th>
                <th class="py-2.5 px-2 text-right">Gồm VAT 8%</th>
                <th class="py-2.5 px-2 text-right">Đơn này</th>
              </tr>
            </thead>
            <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
              <tr
                v-for="t in editableTiers"
                :key="t.id"
                :class="getTierRow(t.id) ? (isDarkMode ? 'bg-blue-500/10' : 'bg-blue-50/70') : ''"
              >
                <td class="py-2 px-2 font-bold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">
                  {{ t.to ? (t.from === t.to ? `Tờ ${t.from}` : `Tờ ${formatVnd(t.from)} – ${formatVnd(t.to)}`) : `Trên ${formatVnd(t.from - 1)} tờ` }}
                </td>
                <td class="py-2 px-2 text-right">
                  <input
                    v-if="isEditingTiers"
                    v-model.number="t.price"
                    type="number"
                    min="0"
                    step="100"
                    class="w-24 text-right rounded-lg px-2 py-1 border font-bold"
                    :class="inputClass"
                  />
                  <span v-else class="font-bold">{{ formatVnd(t.price) }} đ</span>
                </td>
                <td class="py-2 px-2 text-right font-bold text-blue-500">
                  {{ formatVnd(Math.round(t.price * 1.08)) }} đ
                </td>
                <td class="py-2 px-2 text-right text-[11px]">
                  <span v-if="getTierRow(t.id)" class="font-bold text-emerald-500">
                    {{ formatVnd(getTierRow(t.id).sheets) }} tờ = {{ formatVnd(getTierRow(t.id).costWithVat) }} đ
                  </span>
                  <span v-else class="text-slate-400">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="px-6 py-4 border-t flex items-center justify-between gap-2 flex-wrap" :class="isDarkMode ? 'border-[#2E3A47] bg-[#18202E]' : 'border-slate-100 bg-slate-50'">
          <div class="flex items-center gap-2">
            <button
              v-if="!isEditingTiers"
              type="button"
              @click="isEditingTiers = true"
              class="px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer"
              :class="isDarkMode ? 'border-[#2E3A47] text-slate-300' : 'border-slate-200 bg-white text-slate-700'"
            >
              Chỉnh sửa đơn giá
            </button>
            <template v-else>
              <button type="button" @click="saveTiers" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white cursor-pointer">
                Lưu bảng giá
              </button>
              <button type="button" @click="resetTiers" class="px-3 py-2 rounded-xl text-xs font-semibold text-amber-500 hover:underline cursor-pointer">
                Khôi phục mặc định
              </button>
            </template>
          </div>
          <button type="button" @click="showTierModal = false" class="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white cursor-pointer">
            Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Sticker, BarChart3, Copy, Check, RotateCcw, Layers, Sparkles, Percent, Eye, X } from 'lucide-vue-next'
import { useAdminTheme } from '../../composables/useAdminTheme'
import {
  DECAL_MATERIALS,
  LAMINATION_OPTIONS,
  STICKER_SIZE_PRESETS,
  QUICK_MILESTONES,
  FULL_MILESTONES,
  CUTTER_MACHINE_PRESETS,
  ADVANCED_DECAL_TYPES,
  ADVANCED_LAMINATION_TYPES,
  loadStickerTiers,
  saveStickerTiers,
  resetStickerTiers,
  calculateStickerQuote,
  calculateAdvancedStickerAllSheets,
  generateStickerLayout,
  buildMilestoneTable,
  formatVnd
} from '../../utils/stickerPricing'

const { isDarkMode } = useAdminTheme()

const inputClass = computed(() =>
  isDarkMode.value
    ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
)

const tiers = ref(loadStickerTiers())
const editableTiers = ref([])
const showTierModal = ref(false)
const isEditingTiers = ref(false)
const copiedQuote = ref(false)
const milestoneMode = ref('quick')
const calcMode = ref('advanced')
const selectedAdvSheetId = ref('')

function createDefaultAdvForm() {
  return {
    qty: 1000,
    shape: 'circle',
    w: 30,
    h: 30,
    decalId: 'nhua_mo_nmst',
    whiteInk: false,
    laminationId: 'glossy',
    dieCut: true,
    sheetCut: false,
    machineId: 'avitech',
    gapMm: 2,
    marginTop: 8,
    marginBottom: 8,
    marginLeft: 8,
    marginRight: 8,
    vatRate: 8
  }
}

const advForm = reactive(createDefaultAdvForm())

const advAllResults = computed(() => calculateAdvancedStickerAllSheets(advForm))

const activeAdvSheet = computed(() => {
  if (selectedAdvSheetId.value) {
    const found = advAllResults.value.sheets.find(s => s.sheet.id === selectedAdvSheetId.value)
    if (found) return found
  }
  return advAllResults.value.best
})

const advLayoutPreview = computed(() => {
  const sheet = activeAdvSheet.value.sheet
  return generateStickerLayout({
    sheetW: sheet.widthMm,
    sheetH: sheet.heightMm,
    marginTop: advForm.marginTop,
    marginBottom: advForm.marginBottom,
    marginLeft: advForm.marginLeft,
    marginRight: advForm.marginRight,
    w: advForm.w,
    h: advForm.h,
    gap: advForm.gapMm,
    shape: advForm.shape
  })
})

function setAdvShape(sh) {
  advForm.shape = sh
  if (sh === 'circle' || sh === 'square') {
    advForm.h = advForm.w
  }
}

function syncAdvSquare() {
  if (advForm.shape === 'circle' || advForm.shape === 'square') {
    advForm.h = advForm.w
  }
}

function onCutterMachineChange() {
  const preset = CUTTER_MACHINE_PRESETS[advForm.machineId]
  if (!preset || advForm.machineId === 'custom') return
  advForm.marginTop = preset.margins.top
  advForm.marginBottom = preset.margins.bottom
  advForm.marginLeft = preset.margins.left
  advForm.marginRight = preset.margins.right
}

async function copyAdvZaloQuote() {
  const s = activeAdvSheet.value
  const decal = ADVANCED_DECAL_TYPES.find(d => d.id === advForm.decalId)
  const lam = ADVANCED_LAMINATION_TYPES.find(l => l.id === advForm.laminationId)
  const dim = advForm.shape === 'circle' ? `Tròn Ø${advForm.w}mm` : `${advForm.w}×${advForm.h}mm`
  const lines = [
    `BÁO GIÁ IN TEM NHÃN DECAL - NHẬT NGUYÊN`,
    `• Kích thước: ${dim} (${s.itemsPerSheet} tem/tờ, ${s.sheetsNeeded} tờ khổ ${s.sheet.label})`,
    `• Số lượng: ${formatVnd(advForm.qty)} tem`,
    `• Chất liệu: ${decal?.name || 'Decal'} | Cán màng: ${lam?.name || 'Không'}`,
    `• Đơn giá: ${s.unitPrice.toLocaleString('vi-VN')} đ/tem (đã gồm VAT 8%)`,
    `=> TỔNG THANH TOÁN: ${formatVnd(s.totalWithVat)} đ`
  ]
  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    copiedQuote.value = true
    setTimeout(() => { copiedQuote.value = false }, 2200)
  } catch {
    // ignore
  }
}

function createDefaultForm() {
  return {
    shape: 'square',
    w: 50,
    h: 50,
    qty: 1000,
    sheetW: 280,
    sheetH: 300,
    marginMm: 2,
    materialId: 'decal_giay',
    laminationId: 'matte',
    whiteInkEnabled: false,
    whiteInkFeePerSheet: 0,
    discountPct: 0,
    multiDesignSurcharge: false,
    variableDataSurcharge: false,
    blackWhiteDiscount: false
  }
}

const form = reactive(createDefaultForm())

const quote = computed(() => calculateStickerQuote(form, tiers.value))

const milestoneRows = computed(() =>
  buildMilestoneTable(
    form,
    milestoneMode.value === 'full' ? FULL_MILESTONES : QUICK_MILESTONES,
    tiers.value
  )
)

function setShape(sh) {
  form.shape = sh
  if (sh !== 'rect') {
    form.h = form.w
  }
}

function syncSquareDim() {
  if (form.shape !== 'rect') {
    form.h = form.w
  }
}

function applySizePreset(p) {
  form.shape = p.shape
  form.w = p.w
  form.h = p.h
}

function getTierRow(id) {
  return quote.value.tierBreakdown.find(b => b.id === id) || null
}

function openTierModal() {
  editableTiers.value = tiers.value.map(t => ({ ...t }))
  isEditingTiers.value = false
  showTierModal.value = true
}

function saveTiers() {
  tiers.value = editableTiers.value.map(t => ({ ...t, price: Math.max(0, Math.round(Number(t.price) || 0)) }))
  saveStickerTiers(tiers.value)
  isEditingTiers.value = false
}

function resetTiers() {
  const fresh = resetStickerTiers()
  tiers.value = fresh
  editableTiers.value = fresh.map(t => ({ ...t }))
  isEditingTiers.value = false
}

function resetForm() {
  Object.assign(form, createDefaultForm())
  Object.assign(advForm, createDefaultAdvForm())
  selectedAdvSheetId.value = ''
}

async function copyZaloQuote() {
  const q = quote.value
  const shapeLabel = q.shape === 'circle' ? `Tròn Ø${q.w}mm` : `${q.w} × ${q.h}mm`
  const lines = [
    `BÁO GIÁ IN TEM NHÃN DECAL - NHẬT NGUYÊN`,
    `• Kích thước: ${shapeLabel} (${q.imposition.itemsPerSheet} con/tờ, ${formatVnd(q.imposition.sheetsNeeded)} tờ in)`,
    `• Số lượng: ${formatVnd(q.qty)} tem`,
    `• Chất liệu: ${q.material.name} | ${q.lamination.name}`,
    `• Đơn giá: ${formatVnd(q.unitPrice)} đ/tem`
  ]
  if (q.discountAmount > 0) {
    lines.push(`• Giảm giá (${q.discountPct}%): -${formatVnd(q.discountAmount)} đ`)
  }
  lines.push(`=> TỔNG THANH TOÁN: ${formatVnd(q.finalAmount)} đ`)

  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    copiedQuote.value = true
    setTimeout(() => {
      copiedQuote.value = false
    }, 2200)
  } catch {
    // ignore
  }
}
</script>
