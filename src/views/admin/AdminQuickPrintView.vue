<template>
  <div class="space-y-6 max-w-7xl mx-auto py-2">
    <!-- Top Header -->
    <div
      class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b"
      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
    >
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-brand-gold/15 text-brand-gold flex items-center justify-center shrink-0">
          <Zap class="w-5 h-5" />
        </div>
        <div>
          <h1 class="text-xl sm:text-2xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
            Tính Giá In Nhanh (Kỹ Thuật Số)
          </h1>
          <p class="text-xs text-slate-400 mt-0.5">
            Tính tự động Tiền giấy + Click A4 lũy tiến (15 bậc) + Cắt thành phẩm & gia công sau in + VAT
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
          <span>Bảng Giá Click Lũy Tiến</span>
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
          title="Đặt lại thông số mặc định"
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
        <!-- Card 1: Quy cách sản phẩm & Bình bài -->
        <div
          class="rounded-2xl border p-5 space-y-4 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <div class="flex items-center justify-between border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2">
              <Layers class="w-4 h-4" />
              <span>1. Quy Cách & Bình Bài</span>
            </h2>
            <span class="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-500">
              {{ effectiveItemsPerSheet }} con / tờ
            </span>
          </div>

          <!-- Tên ấn phẩm -->
          <div>
            <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
              Tên ấn phẩm (dùng khi copy báo giá)
            </label>
            <input
              v-model="form.productName"
              type="text"
              placeholder="VD: Namecard, Tem nhãn decal, Tờ rơi A5..."
              class="w-full text-xs rounded-xl px-3 py-2.5 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
              :class="inputClass"
            />
          </div>

          <!-- Khổ tờ in máy nhanh -->
          <div>
            <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
              Khổ tờ in máy nhanh
            </label>
            <select
              v-model="form.sheetSizeId"
              @change="onSheetSizeChange"
              class="w-full text-xs rounded-xl px-3 py-2.5 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
              :class="inputClass"
            >
              <option v-for="sheet in SHEET_SIZE_PRESETS" :key="sheet.id" :value="sheet.id">
                {{ sheet.label }}
              </option>
            </select>
          </div>

          <!-- Chế độ bình bài -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <label class="text-[11px] font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
                Cách tính số con / tờ in
              </label>
              <div class="inline-flex rounded-lg p-0.5 border text-[11px]" :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47]' : 'bg-slate-100 border-slate-200'">
                <button
                  type="button"
                  @click="form.impositionMode = 'auto'"
                  class="px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer"
                  :class="form.impositionMode === 'auto' ? 'bg-brand-gold text-slate-950 shadow-xs' : 'text-slate-400'"
                >
                  Theo kích thước
                </button>
                <button
                  type="button"
                  @click="form.impositionMode = 'manual'"
                  class="px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer"
                  :class="form.impositionMode === 'manual' ? 'bg-brand-gold text-slate-950 shadow-xs' : 'text-slate-400'"
                >
                  Nhập tay con/tờ
                </button>
              </div>
            </div>

            <!-- Auto imposition -->
            <div v-if="form.impositionMode === 'auto'" class="space-y-2.5">
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="preset in PRODUCT_SIZE_PRESETS"
                  :key="preset.label"
                  type="button"
                  @click="applySizePreset(preset)"
                  class="px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer"
                  :class="form.itemW === preset.w && form.itemH === preset.h
                    ? 'border-brand-gold bg-brand-gold/15 text-brand-gold'
                    : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F] text-slate-300 hover:border-slate-500' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300')"
                >
                  {{ preset.label }}
                </button>
              </div>

              <div class="grid grid-cols-3 gap-2.5">
                <div>
                  <label class="block text-[10px] font-semibold text-slate-400 mb-1">Rộng (cm)</label>
                  <input
                    v-model.number="form.itemW"
                    type="number"
                    step="0.1"
                    min="0.5"
                    class="w-full text-xs rounded-xl px-2.5 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                    :class="inputClass"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-semibold text-slate-400 mb-1">Cao (cm)</label>
                  <input
                    v-model.number="form.itemH"
                    type="number"
                    step="0.1"
                    min="0.5"
                    class="w-full text-xs rounded-xl px-2.5 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                    :class="inputClass"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-semibold text-slate-400 mb-1">Tràn lề (cm)</label>
                  <input
                    v-model.number="form.gapCm"
                    type="number"
                    step="0.05"
                    min="0"
                    class="w-full text-xs rounded-xl px-2.5 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                    :class="inputClass"
                  />
                </div>
              </div>

              <p class="text-[11px] text-slate-400">
                Bình tối ưu: <strong class="text-emerald-500">{{ autoImposition.cols }} × {{ autoImposition.rows }} = {{ autoImposition.count }} con/tờ</strong>
                <span v-if="autoImposition.rotated"> (đã xoay 90°)</span>
              </p>
            </div>

            <!-- Manual imposition -->
            <div v-else>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Số con xếp trên 1 tờ in</label>
              <input
                v-model.number="form.manualItemsPerSheet"
                type="number"
                min="1"
                class="w-full text-xs rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                :class="inputClass"
              />
            </div>
          </div>

          <!-- Số lượng đặt & Số mặt in -->
          <div class="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
                Số lượng đặt (con)
              </label>
              <input
                v-model.number="form.quantity"
                type="number"
                min="1"
                class="w-full text-sm font-black rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                :class="inputClass"
              />
              <div class="flex flex-wrap gap-1 mt-1.5">
                <button
                  v-for="qty in [1, 24, 100, 200, 500, 1000]"
                  :key="qty"
                  type="button"
                  @click="form.quantity = qty"
                  class="px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer transition-colors"
                  :class="form.quantity === qty
                    ? 'bg-brand-gold text-slate-950 border-brand-gold'
                    : (isDarkMode ? 'border-[#2E3A47] text-slate-400 hover:text-white' : 'border-slate-200 text-slate-500 hover:bg-slate-100')"
                >
                  {{ formatVnd(qty) }}
                </button>
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
                Số mặt in
              </label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  @click="form.sides = 1"
                  class="py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
                  :class="form.sides === 1
                    ? 'bg-brand-gold text-slate-950 border-brand-gold'
                    : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700')"
                >
                  1 mặt
                </button>
                <button
                  type="button"
                  @click="form.sides = 2"
                  class="py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
                  :class="form.sides === 2
                    ? 'bg-brand-gold text-slate-950 border-brand-gold'
                    : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700')"
                >
                  2 mặt
                </button>
              </div>
              <div class="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <label class="block text-[10px] text-slate-400 mb-0.5">HS Click A4</label>
                  <input
                    v-model.number="form.clickFactor"
                    type="number"
                    step="0.1"
                    min="0.5"
                    class="w-full text-xs rounded-lg px-2 py-1 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                    :class="inputClass"
                  />
                </div>
                <div>
                  <label class="block text-[10px] text-slate-400 mb-0.5">Bù hao (tờ)</label>
                  <input
                    v-model.number="form.wasteSheets"
                    type="number"
                    min="0"
                    class="w-full text-xs rounded-lg px-2 py-1 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                    :class="inputClass"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card 2: Giấy in -->
        <div
          class="rounded-2xl border p-5 space-y-3.5 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <FileText class="w-4 h-4" />
            <span>2. Giấy In & Tỷ Lệ Xả</span>
          </h2>

          <div>
            <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
              Chọn loại giấy
            </label>
            <select
              v-model="form.paperPresetId"
              @change="onPaperPresetChange"
              class="w-full text-xs rounded-xl px-3 py-2.5 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
              :class="inputClass"
            >
              <option v-for="paper in DEFAULT_PAPER_PRESETS" :key="paper.id" :value="paper.id">
                {{ paper.name }} — {{ formatVnd(paper.largeSheetPrice) }} đ
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Đơn giá 1 tờ lớn (VNĐ)</label>
              <input
                v-model.number="form.largeSheetPrice"
                type="number"
                min="0"
                class="w-full text-xs font-bold rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                :class="inputClass"
              />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Tỷ lệ xả (tờ in / tờ lớn)</label>
              <input
                v-model.number="form.cutRatio"
                type="number"
                min="1"
                class="w-full text-xs font-bold rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                :class="inputClass"
              />
            </div>
          </div>
        </div>

        <!-- Card 3: Gia công & VAT -->
        <div
          class="rounded-2xl border p-5 space-y-4 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <Scissors class="w-4 h-4" />
            <span>3. Gia Công Sau In & Thuế VAT</span>
          </h2>

          <!-- Cắt thành phẩm -->
          <div class="p-3 rounded-xl border space-y-2.5" :class="isDarkMode ? 'bg-[#24303F]/60 border-[#2E3A47]' : 'bg-slate-50 border-slate-200'">
            <label class="flex items-center justify-between cursor-pointer">
              <span class="text-xs font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-800'">
                Cắt thành phẩm (xén máy)
              </span>
              <input v-model="form.cutEnabled" type="checkbox" class="w-4 h-4 accent-amber-500 cursor-pointer" />
            </label>

            <div v-if="form.cutEnabled" class="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <label class="block text-[10px] text-slate-400 mb-1">Đơn giá cắt (đ/tờ)</label>
                <input
                  v-model.number="form.cutPricePerSheet"
                  type="number"
                  min="0"
                  class="w-full text-xs rounded-lg px-2.5 py-1.5 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                  :class="inputClass"
                />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-1">Giá lô tối thiểu (đ)</label>
                <input
                  v-model.number="form.cutMinBatchPrice"
                  type="number"
                  min="0"
                  step="5000"
                  class="w-full text-xs rounded-lg px-2.5 py-1.5 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                  :class="inputClass"
                />
              </div>
            </div>
          </div>

          <!-- Gia công thêm (Cán màng / Bế / Cấn) -->
          <div class="space-y-2">
            <!-- Cán màng -->
            <div class="p-3 rounded-xl border space-y-2" :class="isDarkMode ? 'bg-[#24303F]/40 border-[#2E3A47]' : 'bg-slate-50/70 border-slate-200'">
              <label class="flex items-center justify-between cursor-pointer">
                <span class="text-xs font-semibold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-700'">
                  Cán màng nhiệt (bóng / mờ)
                </span>
                <input v-model="form.laminationEnabled" type="checkbox" class="w-4 h-4 accent-amber-500 cursor-pointer" />
              </label>
              <div v-if="form.laminationEnabled" class="space-y-2 pt-1">
                <div class="grid grid-cols-3 gap-2">
                  <select v-model="form.laminationMode" class="text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass">
                    <option value="click">Theo Click A4</option>
                    <option value="sheet">Theo tờ in</option>
                  </select>
                  <select v-model="form.laminationType" class="text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass">
                    <option value="matte">Màng mờ</option>
                    <option value="glossy">Màng bóng</option>
                  </select>
                  <select v-model.number="form.laminationSides" class="text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass">
                    <option :value="1">1 mặt</option>
                    <option :value="2">2 mặt</option>
                  </select>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block text-[10px] text-slate-400 mb-0.5">
                      {{ form.laminationMode === 'click' ? 'Đơn giá (đ/click A4)' : 'Đơn giá (đ/tờ/mặt)' }}
                    </label>
                    <input v-model.number="form.laminationPricePerSheet" type="number" min="0" class="w-full text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass" />
                  </div>
                  <div>
                    <label class="block text-[10px] text-slate-400 mb-0.5">Tối thiểu (đ)</label>
                    <input v-model.number="form.laminationMinPrice" type="number" min="0" step="5000" class="w-full text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Bế demi -->
            <div class="p-3 rounded-xl border space-y-2" :class="isDarkMode ? 'bg-[#24303F]/40 border-[#2E3A47]' : 'bg-slate-50/70 border-slate-200'">
              <label class="flex items-center justify-between cursor-pointer">
                <span class="text-xs font-semibold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-700'">
                  Bế demi (tem nhãn decal)
                </span>
                <input v-model="form.dieCutEnabled" type="checkbox" class="w-4 h-4 accent-amber-500 cursor-pointer" />
              </label>
              <div v-if="form.dieCutEnabled" class="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label class="block text-[10px] text-slate-400 mb-0.5">Đơn giá bế (đ/tờ)</label>
                  <input v-model.number="form.dieCutPricePerSheet" type="number" min="0" class="w-full text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass" />
                </div>
                <div>
                  <label class="block text-[10px] text-slate-400 mb-0.5">Tối thiểu (đ)</label>
                  <input v-model.number="form.dieCutMinPrice" type="number" min="0" step="5000" class="w-full text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass" />
                </div>
              </div>
            </div>

            <!-- Cấn gấp -->
            <div class="p-3 rounded-xl border space-y-2" :class="isDarkMode ? 'bg-[#24303F]/40 border-[#2E3A47]' : 'bg-slate-50/70 border-slate-200'">
              <label class="flex items-center justify-between cursor-pointer">
                <span class="text-xs font-semibold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-700'">
                  Cấn giữa / Cấn đường gấp
                </span>
                <input v-model="form.creaseEnabled" type="checkbox" class="w-4 h-4 accent-amber-500 cursor-pointer" />
              </label>
              <div v-if="form.creaseEnabled" class="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label class="block text-[10px] text-slate-400 mb-0.5">Đơn giá cấn (đ/tờ)</label>
                  <input v-model.number="form.creasePricePerSheet" type="number" min="0" class="w-full text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass" />
                </div>
                <div>
                  <label class="block text-[10px] text-slate-400 mb-0.5">Tối thiểu (đ)</label>
                  <input v-model.number="form.creaseMinPrice" type="number" min="0" step="5000" class="w-full text-[11px] rounded-lg px-2 py-1.5 border" :class="inputClass" />
                </div>
              </div>
            </div>
          </div>

          <!-- Phí khác & VAT -->
          <div class="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Phí thiết kế / khác (VNĐ)</label>
              <input
                v-model.number="form.otherFee"
                type="number"
                min="0"
                step="10000"
                class="w-full text-xs rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                :class="inputClass"
              />
            </div>

            <div>
              <label class="block text-[10px] font-semibold text-slate-400 mb-1">Thuế VAT</label>
              <div class="grid grid-cols-3 gap-1.5">
                <button
                  v-for="rate in [0, 8, 10]"
                  :key="rate"
                  type="button"
                  @click="form.vatRate = rate"
                  class="py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
                  :class="form.vatRate === rate
                    ? 'bg-brand-gold text-slate-950 border-brand-gold'
                    : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700')"
                >
                  {{ rate }}%
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: BẢNG KẾT QUẢ CHI TIẾT (lg:col-span-7) -->
      <div class="lg:col-span-7 space-y-5 lg:sticky lg:top-24">
        <!-- Quick Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="rounded-2xl border p-3.5" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Số tờ in</div>
            <div class="text-lg font-black mt-1" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
              {{ formatVnd(quote.totalPrintSheets) }} tờ
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5">
              {{ quote.itemsPerSheet }} con/tờ<span v-if="quote.wasteSheets > 0"> (+{{ quote.wasteSheets }} hao)</span>
            </div>
          </div>

          <div class="rounded-2xl border p-3.5" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Click A4 quy đổi</div>
            <div class="text-lg font-black text-blue-500 mt-1">
              {{ formatVnd(quote.billableClicks) }} click
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5">
              BQ: {{ formatVnd(quote.clickUnitPrice) }} đ (Bậc 1–{{ quote.activeTier?.id }})
            </div>
          </div>

          <div class="rounded-2xl border p-3.5" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Đơn giá / con</div>
            <div class="text-lg font-black text-emerald-500 mt-1">
              {{ formatVnd(quote.unitPriceAfterVat) }} đ
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5">
              {{ quote.vatRate > 0 ? `Đã gồm VAT ${quote.vatRate}%` : 'Chưa VAT' }}
            </div>
          </div>

          <div class="rounded-2xl border p-3.5 bg-emerald-500/10 border-emerald-500/30">
            <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Tổng thanh toán</div>
            <div class="text-lg font-black text-emerald-500 mt-1">
              {{ formatVnd(quote.grandTotal) }} đ
            </div>
            <div class="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">
              SL: {{ formatVnd(quote.quantity) }} con
            </div>
          </div>
        </div>

        <!-- Gợi ý tối ưu chẵn tờ in -->
        <div
          v-if="quote.quantity < quote.maxItemsInSheets"
          class="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          :class="isDarkMode ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'"
        >
          <div class="flex items-start gap-2.5 text-xs">
            <Sparkles class="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <strong>Gợi ý tối ưu:</strong> {{ formatVnd(quote.netPrintSheets) }} tờ in xếp được tối đa
              <strong>{{ formatVnd(quote.maxItemsInSheets) }} con</strong>. In từ
              <strong>{{ formatVnd(quote.quantity) }}</strong> đến <strong>{{ formatVnd(quote.maxItemsInSheets) }} con</strong>
              có cùng tổng tiền <strong>{{ formatVnd(quote.grandTotal) }} đ</strong>
              (nếu lấy đủ {{ formatVnd(quote.maxItemsInSheets) }} con thì đơn giá chỉ còn
              <strong class="text-emerald-600 dark:text-emerald-400">{{ formatVnd(quote.unitPriceIfFullSheet) }} đ/con</strong>).
            </div>
          </div>
          <button
            type="button"
            @click="form.quantity = quote.maxItemsInSheets"
            class="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shrink-0 cursor-pointer"
          >
            Lấy chẵn {{ formatVnd(quote.maxItemsInSheets) }} con
          </button>
        </div>

        <!-- Bảng chi tiết tính giá (giống ảnh tham chiếu) -->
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
                  <th class="py-3.5 px-4 text-center w-14">STT</th>
                  <th class="py-3.5 px-4 w-44">Hạng mục chi phí</th>
                  <th class="py-3.5 px-4">Diễn giải & Công thức chi tiết</th>
                  <th class="py-3.5 px-4 text-right w-36">Thành tiền (VNĐ)</th>
                </tr>
              </thead>
              <tbody class="divide-y text-xs" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
                <!-- 1. Tiền giấy -->
                <tr>
                  <td class="py-4 px-4 text-center font-bold text-slate-400">1</td>
                  <td class="py-4 px-4 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    Tiền giấy
                  </td>
                  <td class="py-4 px-4">
                    <div class="font-bold" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">
                      {{ formatVnd(quote.totalPrintSheets) }} {{ selectedPaperLabel }} × {{ formatVnd(quote.largeSheetPrice) }} đ/tờ
                    </div>
                    <div class="text-[11px] text-slate-400 mt-1">
                      Tờ in: {{ formatVnd(quote.totalPrintSheets) }} | Tỷ lệ xả: {{ quote.cutRatio }} | Tờ lớn: {{ formatVnd(quote.largeSheetsNeeded) }} × {{ formatVnd(quote.largeSheetPrice) }} đ
                    </div>
                  </td>
                  <td class="py-4 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    {{ formatVnd(quote.paperCost) }} đ
                  </td>
                </tr>

                <!-- 2. Tiền in (Click) -->
                <tr>
                  <td class="py-4 px-4 text-center font-bold text-slate-400">2</td>
                  <td class="py-4 px-4 font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    Tiền in (Click)
                  </td>
                  <td class="py-4 px-4">
                    <div class="font-bold flex items-center gap-2 flex-wrap" :class="isDarkMode ? 'text-slate-100' : 'text-slate-800'">
                      <span>{{ formatVnd(quote.billableClicks) }} Click A4 × {{ formatVnd(quote.clickUnitPrice) }} đ/click</span>
                      <button
                        type="button"
                        @click="openTierModal"
                        class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 cursor-pointer"
                      >
                        Xem bậc giá
                      </button>
                    </div>
                    <div class="text-[11px] text-slate-400 mt-1">
                      Lượt in: {{ formatVnd(quote.printPasses) }} ({{ formatVnd(quote.totalPrintSheets) }} tờ × {{ quote.sides }} mặt) | System click: {{ formatVnd(quote.printPasses) }} × HS {{ quote.clickFactor }} (= {{ quote.rawSystemClicks }})
                    </div>
                  </td>
                  <td class="py-4 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    {{ formatVnd(quote.printCost) }} đ
                  </td>
                </tr>

                <!-- 3. Tiền cắt thành phẩm -->
                <tr v-if="quote.cutEnabled">
                  <td class="py-4 px-4 text-center font-bold text-emerald-600">3</td>
                  <td class="py-4 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                    Tiền cắt thành phẩm
                  </td>
                  <td class="py-4 px-4 text-emerald-700 dark:text-emerald-300 font-semibold">
                    Cắt thành phẩm ({{ formatVnd(quote.itemsPerSheet) }} con/tờ):
                    {{ formatVnd(quote.netPrintSheets) }} tờ in × {{ formatVnd(quote.cutPricePerSheet) }} đ/tờ = {{ formatVnd(quote.cutCost) }} đ
                    <span v-if="quote.cutMinApplied">
                      (Tính giá lô tối thiểu: {{ formatVnd(quote.cutMinBatchPrice) }} đ)
                    </span>
                  </td>
                  <td class="py-4 px-4 text-right font-black text-sm text-emerald-600 dark:text-emerald-400">
                    {{ formatVnd(quote.cutCost) }} đ
                  </td>
                </tr>

                <!-- Gia công bổ sung -->
                <tr v-for="(item, idx) in quote.extraFinishing" :key="item.key">
                  <td class="py-3.5 px-4 text-center font-bold text-slate-400">
                    {{ (quote.cutEnabled ? 4 : 3) + idx }}
                  </td>
                  <td class="py-3.5 px-4 font-bold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">
                    {{ item.title }}
                  </td>
                  <td class="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                    {{ item.detail }}
                  </td>
                  <td class="py-3.5 px-4 text-right font-black text-sm" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    {{ formatVnd(item.cost) }} đ
                  </td>
                </tr>

                <!-- TỔNG TIỀN (Chưa VAT) -->
                <tr :class="isDarkMode ? 'bg-[#24303F]/70' : 'bg-slate-50/90'">
                  <td colspan="2" class="py-4 px-4 font-black text-xs uppercase" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    TỔNG TIỀN (Chưa VAT)
                  </td>
                  <td class="py-4 px-4">
                    <div class="text-[11px] text-slate-400">
                      Giấy ({{ formatVnd(quote.paperCost) }} đ) + In ({{ formatVnd(quote.printCost) }} đ)<span v-if="quote.cutEnabled"> + Cắt TP ({{ formatVnd(quote.cutCost) }} đ)</span><span v-if="quote.extraFinishingTotal > 0"> + Gia công khác ({{ formatVnd(quote.extraFinishingTotal) }} đ)</span>
                    </div>
                    <div class="text-xs font-bold text-blue-600 dark:text-blue-400 mt-1">
                      Đơn giá sản phẩm (chưa VAT): {{ formatVnd(quote.unitPriceBeforeVat) }} đ/con
                    </div>
                  </td>
                  <td class="py-4 px-4 text-right font-black text-base" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
                    {{ formatVnd(quote.subtotal) }} đ
                  </td>
                </tr>

                <!-- Thuế VAT -->
                <tr v-if="quote.vatRate > 0" :class="isDarkMode ? 'bg-amber-500/10' : 'bg-amber-50/70'">
                  <td colspan="2" class="py-3.5 px-4 font-bold text-amber-600 dark:text-amber-400">
                    Thuế VAT {{ quote.vatRate }}%
                  </td>
                  <td class="py-3.5 px-4 text-amber-700 dark:text-amber-300 font-medium">
                    {{ quote.vatRate }}% × {{ formatVnd(quote.subtotal) }} đ (Tổng tiền trước thuế)
                  </td>
                  <td class="py-3.5 px-4 text-right font-black text-sm text-amber-600 dark:text-amber-400">
                    {{ formatVnd(quote.vatAmount) }} đ
                  </td>
                </tr>

                <!-- TỔNG THANH TOÁN -->
                <tr
                  class="border-t-2 border-emerald-400"
                  :class="isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50/80'"
                >
                  <td colspan="2" class="py-4 px-4 font-black text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 uppercase">
                    TỔNG THANH TOÁN {{ quote.vatRate > 0 ? `(VAT ${quote.vatRate}%)` : '(Chưa VAT)' }}
                  </td>
                  <td class="py-4 px-4">
                    <div class="flex items-center gap-2 flex-wrap text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      <span>Đơn giá 1 sản phẩm {{ quote.vatRate > 0 ? `(VAT ${quote.vatRate}%)` : '' }}:</span>
                      <span class="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-black text-sm">
                        {{ formatVnd(quote.unitPriceAfterVat) }}
                      </span>
                      <span>đ/con</span>
                    </div>
                  </td>
                  <td class="py-4 px-4 text-right font-black text-lg sm:text-xl text-emerald-600 dark:text-emerald-400">
                    {{ formatVnd(quote.grandTotal) }} đ
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Phân bổ tỷ trọng chi phí -->
        <div
          class="rounded-2xl border p-4 space-y-2.5"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <div class="flex items-center justify-between text-xs font-bold">
            <span :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Tỷ trọng chi phí (trước VAT)</span>
            <span class="text-slate-400">Tổng: {{ formatVnd(quote.subtotal) }} đ</span>
          </div>
          <div class="w-full h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
            <div
              class="bg-amber-400 h-full transition-all"
              :style="{ width: costShare.paper + '%' }"
              :title="`Tiền giấy: ${costShare.paper}%`"
            ></div>
            <div
              class="bg-blue-500 h-full transition-all"
              :style="{ width: costShare.print + '%' }"
              :title="`Tiền in: ${costShare.print}%`"
            ></div>
            <div
              class="bg-emerald-500 h-full transition-all"
              :style="{ width: costShare.finishing + '%' }"
              :title="`Gia công: ${costShare.finishing}%`"
            ></div>
          </div>
          <div class="flex items-center gap-4 flex-wrap text-[11px] text-slate-400">
            <span class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              Giấy: <strong :class="isDarkMode ? 'text-white' : 'text-slate-800'">{{ costShare.paper }}%</strong>
            </span>
            <span class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              In (Click): <strong :class="isDarkMode ? 'text-white' : 'text-slate-800'">{{ costShare.print }}%</strong>
            </span>
            <span class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              Gia công: <strong :class="isDarkMode ? 'text-white' : 'text-slate-800'">{{ costShare.finishing }}%</strong>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: Bảng Giá Click In Nhanh Lũy Tiến -->
    <div
      v-if="showTierModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      @click.self="showTierModal = false"
    >
      <div
        class="w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
      >
        <!-- Modal Header -->
        <div class="px-6 py-4 border-b flex items-center justify-between" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          <div>
            <h3 class="text-base sm:text-lg font-black flex items-center gap-2" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
              <BarChart3 class="w-5 h-5 text-blue-500" />
              <span>Bảng Giá Click In Nhanh Lũy Tiến</span>
            </h3>
            <p class="text-xs text-slate-400 mt-0.5">
              Tính theo tổng số trang/lượt click A4 quy đổi
            </p>
          </div>
          <button
            type="button"
            @click="showTierModal = false"
            class="w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
            :class="isDarkMode ? 'bg-[#24303F] text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Modal Body (Table 15 tiers) -->
        <div class="overflow-y-auto px-6 py-4 flex-1 custom-scrollbar space-y-4">
          <div
            class="rounded-xl border px-3.5 py-2.5 text-[11px] flex items-center justify-between flex-wrap gap-2"
            :class="isDarkMode ? 'bg-blue-500/10 border-blue-500/25 text-blue-200' : 'bg-blue-50 border-blue-200 text-blue-900'"
          >
            <span>
              Đơn hiện tại: <strong>{{ formatVnd(quote.billableClicks) }} click A4</strong> (tính lũy tiến cộng dồn từng bậc)
            </span>
            <span>
              Tổng in: <strong>{{ formatVnd(quote.printCost) }} đ</strong> (~{{ formatVnd(quote.clickUnitPrice) }} đ/click)
            </span>
          </div>

          <table class="w-full text-center border-collapse">
            <thead>
              <tr
                class="text-xs font-bold border-b"
                :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-blue-300' : 'bg-blue-50/80 border-blue-100 text-blue-950'"
              >
                <th class="py-3 px-2 rounded-tl-xl">STT</th>
                <th class="py-3 px-2">Từ trang</th>
                <th class="py-3 px-2">Đến trang</th>
                <th class="py-3 px-2 text-right">Đơn giá (VNĐ)</th>
                <th class="py-3 px-2 text-right rounded-tr-xl">Đơn này</th>
              </tr>
            </thead>
            <tbody class="divide-y text-xs" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
              <tr
                v-for="tier in editableTiers"
                :key="tier.id"
                class="transition-colors"
                :class="getTierBreakdown(tier.id)
                  ? (isDarkMode ? 'bg-blue-500/10' : 'bg-blue-50/70')
                  : ''"
              >
                <td class="py-2.5 px-2 font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">
                  {{ tier.id }}
                </td>
                <td class="py-2.5 px-2 font-medium" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">
                  {{ formatVnd(tier.from) }}
                </td>
                <td class="py-2.5 px-2 font-medium" :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'">
                  {{ tier.to ? formatVnd(tier.to) : 'Trở lên' }}
                </td>
                <td class="py-2.5 px-2 text-right">
                  <input
                    v-if="isEditingTiers"
                    v-model.number="tier.price"
                    type="number"
                    min="0"
                    step="50"
                    class="w-24 text-right text-xs font-black rounded-lg px-2 py-1 border focus:outline-none focus:ring-1 focus:ring-blue-500"
                    :class="inputClass"
                  />
                  <span v-else class="font-black text-blue-600 dark:text-blue-400">
                    {{ formatVnd(tier.price) }} đ
                  </span>
                </td>
                <td class="py-2.5 px-2 text-right text-[11px]">
                  <span v-if="getTierBreakdown(tier.id)" class="font-bold text-emerald-600 dark:text-emerald-400">
                    {{ formatVnd(getTierBreakdown(tier.id).clicks) }}c = {{ formatVnd(getTierBreakdown(tier.id).cost) }} đ
                  </span>
                  <span v-else class="text-slate-400">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Modal Footer -->
        <div
          class="px-6 py-4 border-t flex items-center justify-between gap-2 flex-wrap"
          :class="isDarkMode ? 'border-[#2E3A47] bg-[#18202E]' : 'border-slate-100 bg-slate-50/70'"
        >
          <div class="flex items-center gap-2">
            <button
              v-if="!isEditingTiers"
              type="button"
              @click="isEditingTiers = true"
              class="px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors"
              :class="isDarkMode ? 'border-[#2E3A47] text-slate-300 hover:text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'"
            >
              Chỉnh sửa đơn giá
            </button>
            <template v-else>
              <button
                type="button"
                @click="saveTiers"
                class="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
              >
                Lưu bảng giá
              </button>
              <button
                type="button"
                @click="resetTiersToDefault"
                class="px-3 py-2 rounded-xl text-xs font-semibold text-amber-500 hover:underline cursor-pointer"
              >
                Khôi phục mặc định
              </button>
            </template>
          </div>

          <button
            type="button"
            @click="showTierModal = false"
            class="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import {
  Zap,
  BarChart3,
  Copy,
  Check,
  RotateCcw,
  Layers,
  FileText,
  Scissors,
  Sparkles,
  X
} from 'lucide-vue-next'
import { useAdminTheme } from '../../composables/useAdminTheme'
import {
  DEFAULT_CLICK_TIERS,
  DEFAULT_PAPER_PRESETS,
  SHEET_SIZE_PRESETS,
  PRODUCT_SIZE_PRESETS,
  calculateItemsPerSheet,
  calculateQuickPrintQuote,
  formatVnd
} from '../../utils/quickPrintPricing'

const TIER_STORAGE_KEY = 'nhatnguyen_quick_print_click_tiers_v1'

const { isDarkMode } = useAdminTheme()

const inputClass = computed(() =>
  isDarkMode.value
    ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
)

function loadSavedTiers() {
  try {
    const raw = localStorage.getItem(TIER_STORAGE_KEY)
    if (!raw) return DEFAULT_CLICK_TIERS.map(t => ({ ...t }))
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CLICK_TIERS.map(t => ({ ...t }))
}

const clickTiers = ref(loadSavedTiers())
const editableTiers = ref(clickTiers.value.map(t => ({ ...t })))
const showTierModal = ref(false)
const isEditingTiers = ref(false)
const copiedQuote = ref(false)

function createDefaultForm() {
  return {
    productName: 'Thẻ / Namecard in nhanh',
    sheetSizeId: '32x43',
    impositionMode: 'auto',
    itemW: 5,
    itemH: 9,
    gapCm: 0.1,
    manualItemsPerSheet: 24,
    quantity: 1,
    sides: 1,
    clickFactor: 1.8,
    wasteSheets: 0,
    paperPresetId: 'c300-sra3',
    largeSheetPrice: 1198,
    cutRatio: 1,
    cutEnabled: true,
    cutPricePerSheet: 710,
    cutMinBatchPrice: 30000,
    laminationEnabled: false,
    laminationMode: 'click',
    laminationType: 'matte',
    laminationSides: 1,
    laminationPricePerSheet: 455,
    laminationMinPrice: 30000,
    dieCutEnabled: false,
    dieCutPricePerSheet: 3000,
    dieCutMinPrice: 50000,
    creaseEnabled: false,
    creasePricePerSheet: 500,
    creaseMinPrice: 30000,
    otherFeeLabel: 'Phí thiết kế / chỉnh file',
    otherFee: 0,
    vatRate: 8
  }
}

const form = reactive(createDefaultForm())

const selectedSheetPreset = computed(() =>
  SHEET_SIZE_PRESETS.find(s => s.id === form.sheetSizeId) || SHEET_SIZE_PRESETS[0]
)

const selectedPaperPreset = computed(() =>
  DEFAULT_PAPER_PRESETS.find(p => p.id === form.paperPresetId) || DEFAULT_PAPER_PRESETS[0]
)

const selectedPaperLabel = computed(() =>
  form.cutRatio === 1 ? 'tờ in có sẵn' : `tờ in (xả ${form.cutRatio})`
)

const autoImposition = computed(() =>
  calculateItemsPerSheet(
    selectedSheetPreset.value.printW,
    selectedSheetPreset.value.printH,
    form.itemW,
    form.itemH,
    form.gapCm
  )
)

const effectiveItemsPerSheet = computed(() =>
  form.impositionMode === 'auto'
    ? autoImposition.value.count
    : Math.max(1, Math.floor(Number(form.manualItemsPerSheet) || 1))
)

const quote = computed(() =>
  calculateQuickPrintQuote(
    {
      ...form,
      itemsPerSheet: effectiveItemsPerSheet.value
    },
    clickTiers.value
  )
)

const costShare = computed(() => {
  const total = quote.value.subtotal || 1
  const paper = Math.round((quote.value.paperCost / total) * 100)
  const print = Math.round((quote.value.printCost / total) * 100)
  const finishing = Math.max(0, 100 - paper - print)
  return { paper, print, finishing }
})

function onSheetSizeChange() {
  form.clickFactor = selectedSheetPreset.value.clickFactor
}

function onPaperPresetChange() {
  const preset = selectedPaperPreset.value
  form.largeSheetPrice = preset.largeSheetPrice
  form.cutRatio = preset.cutRatio
}

function applySizePreset(preset) {
  form.itemW = preset.w
  form.itemH = preset.h
  if (preset.sheetSizeId) {
    form.sheetSizeId = preset.sheetSizeId
    const sheet = SHEET_SIZE_PRESETS.find(s => s.id === preset.sheetSizeId)
    if (sheet) {
      form.clickFactor = sheet.clickFactor
    }
  }
}

function getTierBreakdown(tierId) {
  return quote.value.clickBreakdown?.find(b => b.id === tierId) || null
}

function resetForm() {
  Object.assign(form, createDefaultForm())
}

function openTierModal() {
  editableTiers.value = clickTiers.value.map(t => ({ ...t }))
  isEditingTiers.value = false
  showTierModal.value = true
}

function saveTiers() {
  clickTiers.value = editableTiers.value.map(t => ({
    ...t,
    price: Math.max(0, Math.round(Number(t.price) || 0))
  }))
  try {
    localStorage.setItem(TIER_STORAGE_KEY, JSON.stringify(clickTiers.value))
  } catch {
    // ignore storage errors
  }
  isEditingTiers.value = false
}

function resetTiersToDefault() {
  editableTiers.value = DEFAULT_CLICK_TIERS.map(t => ({ ...t }))
  clickTiers.value = DEFAULT_CLICK_TIERS.map(t => ({ ...t }))
  try {
    localStorage.removeItem(TIER_STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
  isEditingTiers.value = false
}

async function copyZaloQuote() {
  const q = quote.value
  const lines = [
    `BÁO GIÁ IN NHANH - NHẬT NGUYÊN`,
    `• Sản phẩm: ${form.productName || 'Ấn phẩm in nhanh'}`,
    `• Số lượng: ${formatVnd(q.quantity)} con (${formatVnd(q.totalPrintSheets)} tờ in, ${q.itemsPerSheet} con/tờ)`,
    `• Quy cách: In ${q.sides} mặt | ${selectedPaperPreset.value.name}`,
    `• Tiền giấy: ${formatVnd(q.paperCost)} đ`,
    `• Tiền in (${formatVnd(q.billableClicks)} Click A4 × ${formatVnd(q.clickUnitPrice)} đ): ${formatVnd(q.printCost)} đ`
  ]

  if (q.cutEnabled) {
    lines.push(`• Cắt thành phẩm: ${formatVnd(q.cutCost)} đ`)
  }
  for (const extra of q.extraFinishing) {
    lines.push(`• ${extra.title}: ${formatVnd(extra.cost)} đ`)
  }

  lines.push(`• Tổng trước VAT: ${formatVnd(q.subtotal)} đ`)
  if (q.vatRate > 0) {
    lines.push(`• Thuế VAT (${q.vatRate}%): ${formatVnd(q.vatAmount)} đ`)
  }
  lines.push(`=> TỔNG THANH TOÁN: ${formatVnd(q.grandTotal)} đ (${formatVnd(q.unitPriceAfterVat)} đ/con)`)

  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    copiedQuote.value = true
    setTimeout(() => {
      copiedQuote.value = false
    }, 2200)
  } catch {
    // fallback if clipboard unavailable
  }
}
</script>
