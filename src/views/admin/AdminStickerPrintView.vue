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

    <!-- Main 2-Column Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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

        <!-- CARD 3: BIÊN ĐỘ, PHỤ THU & KHUYẾN MÃI -->
        <div
          class="rounded-2xl border p-5 space-y-3.5 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <Percent class="w-4 h-4" />
            <span>3. Biên Độ Giá, Phụ Thu & Giảm Giá</span>
          </h2>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="text-[10px] font-semibold text-slate-400">Biên độ tăng giá (%)</label>
                <button
                  type="button"
                  @click="form.markupPct = form.markupPct === 10 ? 0 : 10"
                  class="text-[10px] font-bold text-blue-500 hover:underline cursor-pointer"
                >
                  {{ form.markupPct === 10 ? 'Về 0%' : '+10%' }}
                </button>
              </div>
              <input v-model.number="form.markupPct" type="number" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2 border" :class="inputClass" />
            </div>

            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Mã giảm giá (%)</label>
              <input v-model.number="form.discountPct" type="number" min="0" max="100" step="1" class="w-full text-xs font-bold rounded-xl px-3 py-2 border" :class="inputClass" />
            </div>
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
import { Sticker, BarChart3, Copy, Check, RotateCcw, Layers, Sparkles, Percent, X } from 'lucide-vue-next'
import { useAdminTheme } from '../../composables/useAdminTheme'
import {
  DECAL_MATERIALS,
  LAMINATION_OPTIONS,
  STICKER_SIZE_PRESETS,
  QUICK_MILESTONES,
  FULL_MILESTONES,
  loadStickerTiers,
  saveStickerTiers,
  resetStickerTiers,
  calculateStickerQuote,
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
    markupPct: 0,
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
