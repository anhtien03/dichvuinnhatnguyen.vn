<template>
  <div class="space-y-6 max-w-7xl mx-auto py-2">
    <!-- Top Header -->
    <div
      class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b"
      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
    >
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
          <Printer class="w-5 h-5" />
        </div>
        <div>
          <h1 class="text-xl sm:text-2xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
            Tính Giá In Offset Công Nghiệp
          </h1>
          <p class="text-xs text-slate-400 mt-0.5">
            Tự động bình bài 4 máy (SM52 → CD102) • 4 kỹ thuật in • Bù hao 2 tầng • So sánh Trọn gói vs Tách kẽm
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          @click="finishingPanelRef?.openConfigModal()"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
          :class="isDarkMode
            ? 'bg-[#1C2434] border-[#2E3A47] text-purple-400 hover:border-purple-400/60'
            : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100'"
        >
          <SlidersHorizontal class="w-4 h-4" />
          <span>Bảng Giá Thành Phẩm</span>
        </button>

        <button
          type="button"
          @click="copyZaloQuote"
          :disabled="!activeOption"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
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
      <!-- LEFT COLUMN: FORM THÔNG SỐ (lg:col-span-5) -->
      <div class="lg:col-span-5 space-y-5">
        <!-- CARD 1: QUY CÁCH SẢN PHẨM & KỸ THUẬT IN -->
        <div
          class="rounded-2xl border p-5 space-y-4 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <Layers class="w-4 h-4" />
            <span>1. Quy Cách Sản Phẩm & Kỹ Thuật In</span>
          </h2>

          <!-- Preset nhanh -->
          <div class="flex flex-wrap gap-1">
            <button
              v-for="preset in OFFSET_PRODUCT_PRESETS"
              :key="preset.label"
              type="button"
              @click="applyProductPreset(preset)"
              class="px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer"
              :class="form.ktpW === preset.w && form.ktpH === preset.h
                ? 'border-brand-gold bg-brand-gold/15 text-brand-gold'
                : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F] text-slate-300 hover:border-slate-500' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300')"
            >
              {{ preset.label }}
            </button>
          </div>

          <div>
            <label class="block text-[11px] font-bold mb-1" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
              Tên ấn phẩm
            </label>
            <input
              v-model="form.productName"
              type="text"
              placeholder="VD: Tờ rơi A4 C150, Hộp giấy Ivory 350..."
              class="w-full text-xs rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
              :class="inputClass"
            />
          </div>

          <!-- Kích thước & Số lượng -->
          <div class="grid grid-cols-3 gap-2.5">
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Ngang TP (mm)</label>
              <input v-model.number="form.ktpW" type="number" min="10" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Cao TP (mm)</label>
              <input v-model.number="form.ktpH" type="number" min="10" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Số lượng (SP)</label>
              <input v-model.number="form.qty" type="number" min="1" step="100" class="w-full text-xs font-black rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
          </div>

          <!-- Chọn nhanh SL -->
          <div class="flex flex-wrap gap-1">
            <button
              v-for="q in [500, 1000, 2000, 3000, 5000, 10000]"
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

          <!-- Số màu & Kỹ thuật in -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Số màu (Trước / Sau)</label>
              <div class="grid grid-cols-2 gap-1.5">
                <select v-model.number="form.colorsFront" class="text-xs font-bold rounded-xl px-2 py-2 border" :class="inputClass" title="Màu mặt trước">
                  <option :value="1">1 màu</option>
                  <option :value="2">2 màu</option>
                  <option :value="4">4 màu</option>
                  <option :value="5">5 màu</option>
                </select>
                <select v-model.number="form.colorsBack" class="text-xs font-bold rounded-xl px-2 py-2 border" :class="inputClass" title="Màu mặt sau">
                  <option :value="0">0 (1 mặt)</option>
                  <option :value="1">1 màu</option>
                  <option :value="2">2 màu</option>
                  <option :value="4">4 màu</option>
                  <option :value="5">5 màu</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Kỹ thuật bình in</label>
              <select v-model="form.method" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass">
                <option value="auto">Tự động tối ưu rẻ nhất</option>
                <option value="in_1_mat">In 1 mặt (1 bộ kẽm)</option>
                <option value="tu_tro_tay">Tự trở tay kê (Work & Turn)</option>
                <option value="tu_tro_nhip">Tự trở nhíp (Work & Tumble)</option>
                <option value="ab">In AB (2 bộ kẽm riêng)</option>
              </select>
            </div>
          </div>

          <!-- Tràn lề, Khe dao bế, Khóa thớ giấy -->
          <div class="grid grid-cols-3 gap-2.5 items-end">
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Tràn lề (mm)</label>
              <input v-model.number="form.bleed" type="number" step="0.5" min="0" class="w-full text-xs rounded-xl px-2.5 py-1.5 border" :class="inputClass" />
            </div>
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Khe bế (mm)</label>
              <input v-model.number="form.gutter" type="number" step="0.5" min="0" class="w-full text-xs rounded-xl px-2.5 py-1.5 border" :class="inputClass" />
            </div>
            <label class="flex items-center gap-1.5 text-[11px] font-semibold pb-1.5 cursor-pointer" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">
              <input v-model="form.enforceGrain" type="checkbox" class="accent-amber-500" />
              <span>Giữ thớ giấy</span>
            </label>
          </div>
        </div>

        <!-- CARD 2: MÁY IN & MÔ HÌNH GIÁ -->
        <div
          class="rounded-2xl border p-5 space-y-3.5 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <Printer class="w-4 h-4" />
            <span>2. Máy Offset & Mô Hình Tính Công In</span>
          </h2>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Chọn máy Offset</label>
              <select v-model="form.machineId" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass">
                <option value="auto">Tự quét 4 máy (rẻ nhất)</option>
                <option v-for="m in DEFAULT_MACHINE_PROFILES" :key="m.id" :value="m.id">
                  {{ m.name }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Mô hình tính công in</label>
              <select v-model="form.pricingModel" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass">
                <option value="package">Trọn gói bài in (Gia công)</option>
                <option value="itemized">Tách riêng Kẽm + Công in</option>
              </select>
            </div>
          </div>
        </div>

        <!-- CARD 3: GIẤY IN & BÙ HAO -->
        <div
          class="rounded-2xl border p-5 space-y-3.5 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <FileText class="w-4 h-4" />
            <span>3. Giấy In (65×86 / 70×100 / 79×109) & Bù Hao</span>
          </h2>

          <div>
            <label class="block text-[10px] text-slate-400 mb-1">Chất liệu giấy phổ biến</label>
            <select v-model="form.paperPresetId" @change="onPaperPresetChange" class="w-full text-xs rounded-xl px-3 py-2 border" :class="inputClass">
              <option v-for="p in OFFSET_PAPER_PRESETS" :key="p.id" :value="p.id">
                {{ p.name }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Cách tính tiền giấy</label>
              <select v-model="form.paperMode" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass">
                <option value="ton">Theo Giá tấn + gsm (Chuẩn)</option>
                <option value="sheet">Theo đơn giá từng khổ tờ lớn</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Hao hụt gia công (%)</label>
              <input v-model.number="form.finishingWastePct" type="number" step="0.5" min="0" max="20" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
          </div>

          <div v-if="form.paperMode === 'ton'" class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Định lượng (gsm)</label>
              <input v-model.number="form.gsm" type="number" step="10" min="50" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Giá 1 tấn (VNĐ/tấn)</label>
              <input v-model.number="form.pricePerTon" type="number" step="500000" min="0" class="w-full text-xs font-bold rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
          </div>

          <div v-else class="grid grid-cols-3 gap-2">
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Tờ 65×86 (đ)</label>
              <input v-model.number="form.pricesBySize['650x860']" type="number" step="100" min="0" class="w-full text-xs font-bold rounded-xl px-2 py-1.5 border" :class="inputClass" />
            </div>
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Tờ 70×100 (đ)</label>
              <input v-model.number="form.pricesBySize['700x1000']" type="number" step="100" min="0" class="w-full text-xs font-bold rounded-xl px-2 py-1.5 border" :class="inputClass" />
            </div>
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Tờ 79×109 (đ)</label>
              <input v-model.number="form.pricesBySize['790x1090']" type="number" step="100" min="0" class="w-full text-xs font-bold rounded-xl px-2 py-1.5 border" :class="inputClass" />
            </div>
          </div>
        </div>

        <!-- CARD 4: GIA CÔNG SAU IN, LỢI NHUẬN & VAT -->
        <div
          class="rounded-2xl border p-5 space-y-3.5 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <Scissors class="w-4 h-4" />
            <span>4. Gia Công Sau In, Lợi Nhuận & VAT</span>
          </h2>

          <!-- Cắt xả -->
          <div class="p-3 rounded-xl border space-y-2" :class="isDarkMode ? 'bg-[#24303F]/50 border-[#2E3A47]' : 'bg-slate-50 border-slate-200'">
            <label class="flex items-center justify-between cursor-pointer text-xs font-bold">
              <span :class="isDarkMode ? 'text-white' : 'text-slate-800'">Cắt xả & Xén thành phẩm</span>
              <input v-model="form.cuttingEnabled" type="checkbox" class="accent-amber-500" />
            </label>
            <div v-if="form.cuttingEnabled" class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Phí cơ bản (đ)</label>
                <input v-model.number="form.cuttingBaseFee" type="number" step="10000" min="0" class="w-full text-xs rounded-lg px-2 py-1 border" :class="inputClass" />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Đơn giá / tờ lớn (đ)</label>
                <input v-model.number="form.cuttingPerLargeSheet" type="number" step="50" min="0" class="w-full text-xs rounded-lg px-2 py-1 border" :class="inputClass" />
              </div>
            </div>
          </div>

          <!-- Cán màng -->
          <div class="p-3 rounded-xl border space-y-2" :class="isDarkMode ? 'bg-[#24303F]/50 border-[#2E3A47]' : 'bg-slate-50 border-slate-200'">
            <div class="flex items-center justify-between text-xs font-bold">
              <span :class="isDarkMode ? 'text-white' : 'text-slate-800'">Cán màng (tính theo m²)</span>
              <select v-model.number="form.laminationSides" class="text-[11px] rounded-lg px-2 py-1 border" :class="inputClass">
                <option :value="0">Không cán</option>
                <option :value="1">1 mặt</option>
                <option :value="2">2 mặt</option>
              </select>
            </div>
            <div v-if="form.laminationSides > 0" class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Đơn giá (đ/m²)</label>
                <input v-model.number="form.laminationRatePerM2" type="number" step="100" min="0" class="w-full text-xs rounded-lg px-2 py-1 border" :class="inputClass" />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Tối thiểu lô (đ)</label>
                <input v-model.number="form.laminationMinFee" type="number" step="10000" min="0" class="w-full text-xs rounded-lg px-2 py-1 border" :class="inputClass" />
              </div>
            </div>
          </div>

          <!-- Bế khuôn -->
          <div class="p-3 rounded-xl border space-y-2" :class="isDarkMode ? 'bg-[#24303F]/50 border-[#2E3A47]' : 'bg-slate-50 border-slate-200'">
            <label class="flex items-center justify-between cursor-pointer text-xs font-bold">
              <span :class="isDarkMode ? 'text-white' : 'text-slate-800'">Bế khuôn (Hộp / Túi / Tem)</span>
              <input v-model="form.dieCutEnabled" type="checkbox" class="accent-amber-500" />
            </label>
            <div v-if="form.dieCutEnabled" class="grid grid-cols-3 gap-2">
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Khuôn (đ)</label>
                <input v-model.number="form.dieCutMoldFee" type="number" step="50000" min="0" class="w-full text-xs rounded-lg px-2 py-1 border" :class="inputClass" />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">đ/lượt</label>
                <input v-model.number="form.dieCutPassRate" type="number" step="10" min="0" class="w-full text-xs rounded-lg px-2 py-1 border" :class="inputClass" />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Sàn (đ)</label>
                <input v-model.number="form.dieCutMinFee" type="number" step="10000" min="0" class="w-full text-xs rounded-lg px-2 py-1 border" :class="inputClass" />
              </div>
            </div>
          </div>

          <!-- Thành phẩm từ Bảng giá thành phẩm -->
          <div class="pt-2 border-t" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <FinishingCatalogPanel
              ref="finishingPanelRef"
              :qty="form.qty"
              :print-sheets="activeOption?.totalPrintSheets || 100"
              :sheet-area-m2="activeOption ? (activeOption.sheetW / 1000) * (activeOption.sheetH / 1000) : 0.25"
              :is-dark-mode="isDarkMode"
              @update:items="form.catalogFinishingItems = $event"
            />
          </div>

          <!-- Phí khác + Lợi nhuận + VAT -->
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Gia công khác / Thiết kế (đ)</label>
              <input v-model.number="form.otherFee" type="number" step="50000" min="0" class="w-full text-xs rounded-xl px-2.5 py-2 border" :class="inputClass" />
            </div>
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Lợi nhuận (%)</label>
              <div class="flex gap-1.5">
                <input v-model.number="form.profitPct" type="number" min="0" max="80" class="w-20 text-xs font-black rounded-xl px-2 py-2 border" :class="inputClass" />
                <select v-model="form.profitMode" class="flex-1 text-[11px] font-bold rounded-xl px-2 py-2 border" :class="inputClass">
                  <option value="markup">Markup (+%)</option>
                  <option value="margin">Margin (lãi ròng)</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-[10px] text-slate-400 mb-1">Thuế VAT</label>
            <div class="grid grid-cols-3 gap-1.5">
              <button
                v-for="rate in [0, 8, 10]"
                :key="rate"
                type="button"
                @click="form.vatPct = rate"
                class="py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
                :class="form.vatPct === rate
                  ? 'bg-brand-gold text-slate-950 border-brand-gold'
                  : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700')"
              >
                {{ rate }}%
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: KẾT QUẢ TỐI ƯU & SO SÁNH (lg:col-span-7) -->
      <div class="lg:col-span-7 space-y-5 lg:sticky lg:top-24">
        <div
          v-if="!activeOption"
          class="rounded-2xl border p-10 text-center text-xs text-slate-400"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          Không tìm thấy khổ máy phù hợp với kích thước thành phẩm đã nhập. Hãy kiểm tra lại kích thước hoặc chuyển sang chế độ Tự động quét 4 máy.
        </div>

        <template v-else>
          <!-- HERO SUMMARY BANNER (Giống giao diện bảng tím nổi bật) -->
          <div class="rounded-2xl overflow-hidden shadow-md bg-gradient-to-r from-[#3B1D8F] via-[#512DA8] to-[#6D28D9] text-white p-4 sm:p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/15">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold">
                <span>✨ TỰ ĐỘNG CHỌN TỐI ƯU:</span>
                <span class="text-amber-300 font-black">{{ activeOption.methodLabel }}</span>
                <span class="opacity-80">({{ activeOption.plateSets }} bộ khuôn • {{ activeOption.machineName }})</span>
              </div>
              <button
                type="button"
                @click="copyZaloQuote"
                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer shadow-sm"
              >
                <Check v-if="copiedQuote" class="w-3.5 h-3.5" />
                <Copy v-else class="w-3.5 h-3.5" />
                <span>{{ copiedQuote ? 'ĐÃ COPY BÁO GIÁ' : 'TẠO BÁO GIÁ' }}</span>
              </button>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 items-center">
              <div>
                <div class="text-[10px] uppercase tracking-wider text-purple-200 font-bold">Khổ thành phẩm</div>
                <div class="text-lg font-black mt-0.5 leading-tight">{{ form.ktpW }}×{{ form.ktpH }}</div>
                <div class="text-[10px] text-purple-200">mm</div>
              </div>

              <div>
                <div class="text-[10px] uppercase tracking-wider text-purple-200 font-bold">Số lượng</div>
                <div class="text-lg font-black mt-0.5 leading-tight">{{ formatVnd(form.qty) }}</div>
                <div class="text-[10px] text-purple-200">tờ thành phẩm</div>
              </div>

              <div>
                <div class="text-[10px] uppercase tracking-wider text-purple-200 font-bold">Dự toán tiền giấy</div>
                <div class="text-lg font-black text-amber-300 mt-0.5 leading-tight">{{ formatVnd(activeOption.costs.paperCost) }} đ</div>
                <div class="text-[10px] text-purple-200">{{ formatVnd(activeOption.bestLargeCut.paper.unitSheetCost) }}đ/tờ lớn</div>
              </div>

              <div>
                <div class="text-[10px] uppercase tracking-wider text-purple-200 font-bold">Khổ in tối ưu</div>
                <div class="text-lg font-black mt-0.5 leading-tight">{{ activeOption.sheetW }}×{{ activeOption.sheetH }}</div>
                <div class="text-[10px] text-purple-200">{{ activeOption.fitCount }} con/tờ • {{ activeOption.plateSets }} khuôn</div>
              </div>

              <div>
                <div class="text-[10px] uppercase tracking-wider text-purple-200 font-bold">Số tờ in</div>
                <div class="text-lg font-black mt-0.5 leading-tight">{{ formatVnd(activeOption.totalPrintSheets) }}</div>
                <div class="text-[10px] text-purple-200">{{ formatVnd(activeOption.netPrintSheets) }} + {{ formatVnd(activeOption.spoilage.totalSpoilage) }} bù hao</div>
              </div>

              <div class="rounded-xl bg-white/15 border border-white/20 p-2.5 text-center">
                <div class="text-[9px] uppercase tracking-wider text-purple-100 font-bold">Tờ lớn cần mua</div>
                <div class="text-2xl font-black text-white leading-tight mt-0.5">{{ formatVnd(activeOption.bestLargeCut.largeSheetsNeeded) }}</div>
                <div class="text-[10px] text-purple-100">tờ lớn ({{ activeOption.bestLargeCut.largeW }}×{{ activeOption.bestLargeCut.largeH }})</div>
              </div>
            </div>
          </div>

          <!-- 2 BẢNG SONG SONG: KHỔ BÌNH TỐI ƯU + CẮT TỪ KHỔ LỚN (Giống ảnh mẫu) -->
          <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <!-- Bảng 1: Khổ Bình Tối Ưu -->
            <div
              class="rounded-2xl border overflow-hidden shadow-sm"
              :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
            >
              <div class="px-4 py-3 border-b flex items-center gap-2.5" :class="isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/60' : 'border-slate-100 bg-slate-50/70'">
                <div class="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center text-sm shrink-0">📂</div>
                <div>
                  <div class="text-xs font-black" :class="isDarkMode ? 'text-white' : 'text-slate-900'">Khổ Bình Tối Ưu</div>
                  <div class="text-[10px] text-slate-400">Bấm vào dòng để đổi phương án máy & khuôn</div>
                </div>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr class="border-b text-slate-400 font-bold" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
                      <th class="py-2.5 px-3">Khổ bình (mm)</th>
                      <th class="py-2.5 px-2 text-center">con/tờ</th>
                      <th class="py-2.5 px-2">Phương pháp</th>
                      <th class="py-2.5 px-2 text-right">Số tờ in</th>
                      <th class="py-2.5 px-3 text-center">Loại</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
                    <tr
                      v-for="(opt, idx) in result.topOptions"
                      :key="opt.key"
                      @click="selectedOptionKey = opt.key"
                      class="cursor-pointer transition-colors"
                      :class="activeOption.key === opt.key
                        ? (isDarkMode ? 'bg-purple-500/15 border-l-4 border-l-purple-500' : 'bg-purple-50/80 border-l-4 border-l-purple-600')
                        : (isDarkMode ? 'hover:bg-[#24303F]/60' : 'hover:bg-slate-50')"
                    >
                      <td class="py-2.5 px-3">
                        <div class="font-black" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ opt.sheetW }}×{{ opt.sheetH }} mm</div>
                        <div class="text-[10px] text-slate-400">{{ opt.fitDesc }} • {{ opt.machineName.split(' ')[1] }}</div>
                      </td>
                      <td class="py-2.5 px-2 text-center font-black text-purple-600 dark:text-purple-400 text-xs">
                        {{ opt.fitCount }}
                      </td>
                      <td class="py-2.5 px-2">
                        <div class="font-semibold text-purple-700 dark:text-purple-300">{{ opt.plateSets }} khuôn</div>
                        <div class="text-[10px] text-slate-400 truncate max-w-[100px]">{{ opt.methodLabel.split(' (')[0] }}</div>
                      </td>
                      <td class="py-2.5 px-2 text-right font-bold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">
                        {{ formatVnd(opt.totalPrintSheets) }} tờ
                      </td>
                      <td class="py-2.5 px-3 text-center">
                        <span
                          v-if="idx === 0"
                          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-600 text-white whitespace-nowrap"
                        >
                          ★ Tốt nhất
                        </span>
                        <span
                          v-else
                          class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        >
                          OK
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Bảng 2: Cắt Từ Khổ Lớn -->
            <div
              class="rounded-2xl border overflow-hidden shadow-sm"
              :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
            >
              <div class="px-4 py-3 border-b flex items-center gap-2.5" :class="isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/60' : 'border-slate-100 bg-slate-50/70'">
                <div class="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-500 flex items-center justify-center text-sm shrink-0">✂️</div>
                <div>
                  <div class="text-xs font-black" :class="isDarkMode ? 'text-white' : 'text-slate-900'">Cắt Từ Khổ Lớn</div>
                  <div class="text-[10px] text-slate-400">Xả từ giấy ream / tờ lớn ({{ activeOption.sheetW }}×{{ activeOption.sheetH }}mm)</div>
                </div>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr class="border-b text-slate-400 font-bold" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
                      <th class="py-2.5 px-3">Khổ lớn (mm)</th>
                      <th class="py-2.5 px-2 text-center">Tờ/lớn</th>
                      <th class="py-2.5 px-2">Tận dụng</th>
                      <th class="py-2.5 px-2 text-right">Tờ lớn cần</th>
                      <th class="py-2.5 px-3 text-center">Xếp hạng</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
                    <tr
                      v-for="(cut, cIdx) in (activeOption.allLargeCuts || [activeOption.bestLargeCut])"
                      :key="`${cut.largeW}x${cut.largeH}`"
                      :class="cIdx === 0 ? (isDarkMode ? 'bg-emerald-500/10 border-l-4 border-l-emerald-500' : 'bg-emerald-50/60 border-l-4 border-l-emerald-500') : ''"
                    >
                      <td class="py-2.5 px-3">
                        <div class="font-black" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ cut.largeW }}×{{ cut.largeH }} mm</div>
                        <div class="text-[10px] text-slate-400">{{ cut.cutDesc }}</div>
                      </td>
                      <td class="py-2.5 px-2 text-center font-black text-purple-600 dark:text-purple-400 text-xs">
                        {{ cut.cutCount }}
                      </td>
                      <td class="py-2.5 px-2">
                        <div class="flex items-center gap-1.5">
                          <div class="w-10 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                            <div class="h-full bg-purple-600 rounded-full" :style="{ width: Math.min(100, cut.cutUtilPct) + '%' }"></div>
                          </div>
                          <span class="font-bold text-[10px]" :class="isDarkMode ? 'text-slate-200' : 'text-slate-700'">{{ cut.cutUtilPct }}%</span>
                        </div>
                      </td>
                      <td class="py-2.5 px-2 text-right">
                        <div class="font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">{{ formatVnd(cut.largeSheetsNeeded) }} tờ</div>
                        <div class="text-[10px] text-slate-400">{{ formatVnd(cut.paper.totalPaperCost) }}đ</div>
                      </td>
                      <td class="py-2.5 px-3 text-center">
                        <span
                          v-if="cIdx === 0"
                          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-600 text-white whitespace-nowrap"
                        >
                          ★ Tốt nhất
                        </span>
                        <span
                          v-else
                          class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        >
                          OK
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- So sánh nhanh 2 mô hình (Tách riêng vs Trọn gói) -->
          <div
            v-if="comparison.itemized.bestOption && comparison.package.bestOption"
            class="rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
            :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
          >
            <button
              type="button"
              @click="form.pricingModel = 'package'; selectedOptionKey = null"
              class="p-3 rounded-xl border text-left transition-all cursor-pointer"
              :class="form.pricingModel === 'package'
                ? 'border-blue-500 bg-blue-500/10'
                : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/40' : 'border-slate-200 bg-slate-50')"
            >
              <div class="flex items-center justify-between text-[11px] font-bold">
                <span :class="isDarkMode ? 'text-white' : 'text-slate-900'">Mô hình Trọn gói bài in</span>
                <span v-if="comparison.cheaperModel === 'package'" class="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500 text-white font-black">
                  RẺ HƠN {{ formatVnd(comparison.costDiff) }}đ
                </span>
              </div>
              <div class="text-sm font-black text-blue-500 mt-1">
                Vốn: {{ formatVnd(comparison.package.bestOption.costs.totalCost) }} đ
              </div>
              <div class="text-[10px] text-slate-400 mt-0.5">
                {{ comparison.package.bestOption.machineName }} • {{ comparison.package.bestOption.methodLabel }}
              </div>
            </button>

            <button
              type="button"
              @click="form.pricingModel = 'itemized'; selectedOptionKey = null"
              class="p-3 rounded-xl border text-left transition-all cursor-pointer"
              :class="form.pricingModel === 'itemized'
                ? 'border-blue-500 bg-blue-500/10'
                : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/40' : 'border-slate-200 bg-slate-50')"
            >
              <div class="flex items-center justify-between text-[11px] font-bold">
                <span :class="isDarkMode ? 'text-white' : 'text-slate-900'">Mô hình Tách Kẽm + Công in</span>
                <span v-if="comparison.cheaperModel === 'itemized'" class="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500 text-white font-black">
                  RẺ HƠN {{ formatVnd(comparison.costDiff) }}đ
                </span>
              </div>
              <div class="text-sm font-black text-blue-500 mt-1">
                Vốn: {{ formatVnd(comparison.itemized.bestOption.costs.totalCost) }} đ
              </div>
              <div class="text-[10px] text-slate-400 mt-0.5">
                {{ comparison.itemized.bestOption.machineName }} • {{ comparison.itemized.bestOption.methodLabel }}
              </div>
            </button>
          </div>

          <!-- Bảng bóc tách giá thành chi tiết -->
          <div
            class="rounded-2xl border overflow-hidden shadow-sm"
            :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
          >
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr
                    class="text-xs font-bold border-b"
                    :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-blue-300' : 'bg-blue-50/70 border-blue-100 text-blue-900'"
                  >
                    <th class="py-3.5 px-4 text-center w-12">STT</th>
                    <th class="py-3.5 px-4 w-44">Hạng mục chi phí</th>
                    <th class="py-3.5 px-4">Diễn giải & Thông số sản xuất</th>
                    <th class="py-3.5 px-4 text-right w-36">Thành tiền (VNĐ)</th>
                  </tr>
                </thead>
                <tbody class="divide-y text-xs" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
                  <!-- 1. Tiền giấy -->
                  <tr>
                    <td class="py-3.5 px-4 text-center font-bold text-slate-400">1</td>
                    <td class="py-3.5 px-4 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">Tiền giấy</td>
                    <td class="py-3.5 px-4">
                      <div class="font-bold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">
                        {{ formatVnd(activeOption.bestLargeCut.largeSheetsNeeded) }} tờ khổ {{ activeOption.bestLargeCut.largeW / 10 }}×{{ activeOption.bestLargeCut.largeH / 10 }}cm × {{ formatVnd(activeOption.bestLargeCut.paper.unitSheetCost) }} đ/tờ
                      </div>
                      <div class="text-[11px] text-slate-400 mt-1">
                        Xả {{ activeOption.bestLargeCut.cutCount }} tờ in/tờ lớn ({{ activeOption.bestLargeCut.cutDesc }}, tận dụng {{ activeOption.bestLargeCut.cutUtilPct }}%)
                        <span v-if="activeOption.bestLargeCut.paper.totalKg != null"> • Khối lượng: {{ activeOption.bestLargeCut.paper.totalKg }} kg</span>
                      </div>
                    </td>
                    <td class="py-3.5 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                      {{ formatVnd(activeOption.costs.paperCost) }} đ
                    </td>
                  </tr>

                  <!-- 2. Bản kẽm CTP -->
                  <tr>
                    <td class="py-3.5 px-4 text-center font-bold text-slate-400">2</td>
                    <td class="py-3.5 px-4 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">Bản kẽm (CTP)</td>
                    <td class="py-3.5 px-4">
                      <div class="font-bold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">
                        {{ activeOption.costs.plateCount }} bản kẽm ({{ activeOption.plateSets }} bộ khuôn)
                      </div>
                      <div class="text-[11px] text-slate-400 mt-1">
                        <span v-if="activeOption.costs.pricingModel === 'package'">
                          Đã bao gồm {{ activeOption.costs.includedPlatesInPackage }} bản kẽm CMYK trong gói bài in
                        </span>
                        <span v-else>
                          Tính tách riêng theo khổ máy {{ activeOption.machineName }}
                        </span>
                      </div>
                    </td>
                    <td class="py-3.5 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                      {{ formatVnd(activeOption.costs.plateCost) }} đ
                    </td>
                  </tr>

                  <!-- 3. Công in / Bài in Offset -->
                  <tr>
                    <td class="py-3.5 px-4 text-center font-bold text-slate-400">3</td>
                    <td class="py-3.5 px-4 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                      {{ activeOption.costs.pricingModel === 'package' ? 'Gói bài in Offset' : 'Công chạy máy in' }}
                    </td>
                    <td class="py-3.5 px-4">
                      <div class="font-bold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">
                        {{ formatVnd(activeOption.costs.totalImpressions) }} lượt in • Khổ bình {{ activeOption.sheetW }}×{{ activeOption.sheetH }}mm ({{ activeOption.fitCount }} con: {{ activeOption.fitDesc }})
                      </div>
                      <div class="text-[11px] text-slate-400 mt-1">
                        Tờ ròng: {{ formatVnd(activeOption.netPrintSheets) }} + Bù hao canh bài: {{ formatVnd(activeOption.spoilage.setupSheets) }} + Hao gia công: {{ formatVnd(activeOption.spoilage.finishingSpoilage) }} = <strong>{{ formatVnd(activeOption.totalPrintSheets) }} tờ in</strong>
                      </div>
                    </td>
                    <td class="py-3.5 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                      {{ formatVnd(activeOption.costs.pressCost) }} đ
                    </td>
                  </tr>

                  <!-- 4. Gia công sau in -->
                  <tr v-for="(fin, idx) in activeOption.costs.finishingBreakdown" :key="fin.name">
                    <td class="py-3 px-4 text-center font-bold text-emerald-500">{{ 4 + idx }}</td>
                    <td class="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">Gia công sau in</td>
                    <td class="py-3 px-4 text-emerald-700 dark:text-emerald-300 font-medium">{{ fin.name }}</td>
                    <td class="py-3 px-4 text-right font-black text-sm text-emerald-600 dark:text-emerald-400">
                      {{ formatVnd(fin.cost) }} đ
                    </td>
                  </tr>

                  <!-- TỔNG GIÁ VỐN -->
                  <tr :class="isDarkMode ? 'bg-[#24303F]/70' : 'bg-slate-50'">
                    <td colspan="2" class="py-3.5 px-4 font-black uppercase text-xs" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                      TỔNG GIÁ VỐN XƯỞNG
                    </td>
                    <td class="py-3.5 px-4 text-[11px] text-slate-400">
                      Giấy ({{ formatVnd(activeOption.costs.paperCost) }}đ) + Kẽm ({{ formatVnd(activeOption.costs.plateCost) }}đ) + In ({{ formatVnd(activeOption.costs.pressCost) }}đ) + GC ({{ formatVnd(activeOption.costs.finishingCost) }}đ)
                    </td>
                    <td class="py-3.5 px-4 text-right font-black text-sm text-amber-500">
                      {{ formatVnd(activeOption.costs.totalCost) }} đ
                    </td>
                  </tr>

                  <!-- Lợi nhuận & Giá bán chưa VAT -->
                  <tr>
                    <td colspan="2" class="py-3.5 px-4 font-bold text-blue-500">
                      Giá bán (Chưa VAT)
                    </td>
                    <td class="py-3.5 px-4 text-[11px] text-slate-400">
                      Lợi nhuận {{ form.profitPct }}% ({{ form.profitMode === 'margin' ? 'Margin' : 'Markup' }}): +{{ formatVnd(activeOption.costs.profitAmount) }} đ • Đơn giá: <strong class="text-blue-500">{{ formatVnd(activeOption.costs.unitPriceBeforeVat) }} đ/SP</strong>
                    </td>
                    <td class="py-3.5 px-4 text-right font-black text-base" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                      {{ formatVnd(activeOption.costs.sellingPriceBeforeVat) }} đ
                    </td>
                  </tr>

                  <!-- VAT -->
                  <tr v-if="form.vatPct > 0" :class="isDarkMode ? 'bg-amber-500/10' : 'bg-amber-50/70'">
                    <td colspan="2" class="py-3 px-4 font-bold text-amber-600 dark:text-amber-400">
                      Thuế VAT {{ form.vatPct }}%
                    </td>
                    <td class="py-3 px-4 text-amber-700 dark:text-amber-300">
                      {{ form.vatPct }}% × {{ formatVnd(activeOption.costs.sellingPriceBeforeVat) }} đ
                    </td>
                    <td class="py-3 px-4 text-right font-black text-sm text-amber-600 dark:text-amber-400">
                      {{ formatVnd(activeOption.costs.vatAmount) }} đ
                    </td>
                  </tr>

                  <!-- TỔNG THANH TOÁN -->
                  <tr class="border-t-2 border-emerald-400" :class="isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50/80'">
                    <td colspan="2" class="py-4 px-4 font-black text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 uppercase">
                      TỔNG THANH TOÁN {{ form.vatPct > 0 ? `(VAT ${form.vatPct}%)` : '(Chưa VAT)' }}
                    </td>
                    <td class="py-4 px-4">
                      <div class="flex items-center gap-2 flex-wrap text-xs font-bold text-emerald-800 dark:text-emerald-300">
                        <span>Đơn giá thành phẩm:</span>
                        <span class="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-black text-sm">
                          {{ formatVnd(activeOption.costs.unitPriceWithVat) }}
                        </span>
                        <span>đ/SP</span>
                      </div>
                    </td>
                    <td class="py-4 px-4 text-right font-black text-lg sm:text-xl text-emerald-600 dark:text-emerald-400">
                      {{ formatVnd(activeOption.costs.sellingPriceWithVat) }} đ
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- (Đã hiển thị Top phương án ngay trong bảng Khổ Bình Tối Ưu phía trên) -->
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Printer, Copy, Check, RotateCcw, Layers, FileText, Scissors, SlidersHorizontal } from 'lucide-vue-next'
import FinishingCatalogPanel from '../../components/admin/FinishingCatalogPanel.vue'
import { useAdminTheme } from '../../composables/useAdminTheme'
import {
  DEFAULT_MACHINE_PROFILES,
  OFFSET_PAPER_PRESETS,
  OFFSET_PRODUCT_PRESETS,
  calculateOffset,
  comparePricingModels,
  formatVnd
} from '../../utils/offsetPricing'

const { isDarkMode } = useAdminTheme()

const inputClass = computed(() =>
  isDarkMode.value
    ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
)

const copiedQuote = ref(false)
const selectedOptionKey = ref(null)
const finishingPanelRef = ref(null)

function createDefaultForm() {
  return {
    productName: 'Tờ rơi A4 Couche 150gsm',
    ktpW: 210,
    ktpH: 297,
    qty: 2000,
    colorsFront: 4,
    colorsBack: 4,
    method: 'auto',
    bleed: 1.5,
    gutter: 0,
    enforceGrain: false,
    machineId: 'auto',
    pricingModel: 'package',
    paperPresetId: 'c150',
    paperMode: 'ton',
    stockType: 'couche',
    gsm: 150,
    pricePerTon: 32000000,
    pricesBySize: {
      '650x860': 2700,
      '700x1000': 3400,
      '790x1090': 4200
    },
    finishingWastePct: 2,
    cuttingEnabled: true,
    cuttingBaseFee: 50000,
    cuttingPerLargeSheet: 200,
    laminationSides: 0,
    laminationRatePerM2: 1800,
    laminationMinFee: 150000,
    dieCutEnabled: false,
    dieCutMoldFee: 250000,
    dieCutPassRate: 150,
    dieCutMinFee: 150000,
    otherFeeLabel: 'Thiết kế / Gia công khác',
    otherFee: 0,
    catalogFinishingItems: [],
    profitPct: 20,
    profitMode: 'markup',
    vatPct: 8
  }
}

const form = reactive(createDefaultForm())

const engineInput = computed(() => ({
  ktpW: form.ktpW,
  ktpH: form.ktpH,
  qty: form.qty,
  colorsFront: form.colorsFront,
  colorsBack: form.colorsBack,
  method: form.method,
  bleed: form.bleed,
  gutter: form.gutter,
  enforceGrain: form.enforceGrain,
  machineId: form.machineId,
  pricingModel: form.pricingModel,
  finishingWastePct: form.finishingWastePct,
  paperPricing: {
    mode: form.paperMode,
    stockType: form.stockType,
    gsm: form.gsm,
    pricePerTon: form.pricePerTon,
    pricesBySize: form.pricesBySize
  },
  finishing: {
    cuttingEnabled: form.cuttingEnabled,
    cuttingBaseFee: form.cuttingBaseFee,
    cuttingPerLargeSheet: form.cuttingPerLargeSheet,
    laminationSides: form.laminationSides,
    laminationRatePerM2: form.laminationRatePerM2,
    laminationMinFee: form.laminationMinFee,
    dieCutEnabled: form.dieCutEnabled,
    dieCutMoldFee: form.dieCutMoldFee,
    dieCutPassRate: form.dieCutPassRate,
    dieCutMinFee: form.dieCutMinFee,
    otherFeeLabel: form.otherFeeLabel,
    otherFee: form.otherFee,
    catalogFinishingItems: form.catalogFinishingItems
  },
  profitPct: form.profitPct,
  profitMode: form.profitMode,
  vatPct: form.vatPct
}))

const result = computed(() => calculateOffset(engineInput.value))
const comparison = computed(() => comparePricingModels(engineInput.value))

const activeOption = computed(() => {
  if (selectedOptionKey.value) {
    const found = result.value.topOptions.find(o => o.key === selectedOptionKey.value)
    if (found) return found
  }
  return result.value.bestOption
})

function onPaperPresetChange() {
  const p = OFFSET_PAPER_PRESETS.find(item => item.id === form.paperPresetId)
  if (!p) return
  form.stockType = p.stockType
  form.gsm = p.gsm
  form.pricePerTon = p.pricePerTon
}

function applyProductPreset(preset) {
  form.productName = preset.label
  form.ktpW = preset.w
  form.ktpH = preset.h
  form.qty = preset.qty
  form.colorsFront = preset.colorsFront
  form.colorsBack = preset.colorsBack
  form.paperPresetId = preset.paperId
  onPaperPresetChange()
  selectedOptionKey.value = null
}

function resetForm() {
  Object.assign(form, createDefaultForm())
  selectedOptionKey.value = null
  finishingPanelRef.value?.clearAll()
}

async function copyZaloQuote() {
  const opt = activeOption.value
  if (!opt) return
  const lines = [
    `BÁO GIÁ IN OFFSET - NHẬT NGUYÊN`,
    `• Sản phẩm: ${form.productName || 'Ấn phẩm in Offset'}`,
    `• Kích thước: ${form.ktpW} × ${form.ktpH} mm | SL: ${formatVnd(form.qty)} SP`,
    `• Chất liệu: ${form.stockType.toUpperCase()} ${form.gsm}gsm | In ${form.colorsFront}/${form.colorsBack} màu`,
    `• Phương án: ${opt.machineName} (${opt.methodLabel})`,
    `• Tổng chưa VAT: ${formatVnd(opt.costs.sellingPriceBeforeVat)} đ (${formatVnd(opt.costs.unitPriceBeforeVat)} đ/SP)`
  ]
  if (form.vatPct > 0) {
    lines.push(`• Thuế VAT (${form.vatPct}%): ${formatVnd(opt.costs.vatAmount)} đ`)
  }
  lines.push(`=> TỔNG THANH TOÁN: ${formatVnd(opt.costs.sellingPriceWithVat)} đ (${formatVnd(opt.costs.unitPriceWithVat)} đ/SP)`)

  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    copiedQuote.value = true
    setTimeout(() => {
      copiedQuote.value = false
    }, 2200)
  } catch {
    // ignore clipboard errors
  }
}
</script>
