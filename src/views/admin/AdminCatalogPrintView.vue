<template>
  <div class="space-y-6 max-w-7xl mx-auto py-2">
    <!-- Top Header -->
    <div
      class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b"
      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
    >
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-brand-gold/15 text-brand-gold flex items-center justify-center shrink-0">
          <BookOpen class="w-5 h-5" />
        </div>
        <div>
          <h1 class="text-xl sm:text-2xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
            Tính Giá Catalog / Brochure
          </h1>
          <p class="text-xs text-slate-400 mt-0.5">
            Tự động quy đổi tờ A4 • Giá giấy theo GSM • Bảng Click lũy tiến 15 bậc • Cán màng bìa • 4 kiểu đóng cuốn
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          @click="isConfigModalOpen = true"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
          :class="isDarkMode
            ? 'bg-[#1C2434] border-[#2E3A47] text-blue-400 hover:border-blue-400/60'
            : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'"
        >
          <Settings2 class="w-4 h-4" />
          <span>Bảng Giá Giấy & Đóng Cuốn</span>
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
      <!-- LEFT COLUMN: INPUT FORM -->
      <div class="lg:col-span-5 space-y-5">
        <!-- CARD 1: QUY CÁCH CHUNG -->
        <div
          class="rounded-2xl border p-5 space-y-4 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <div class="flex items-center justify-between border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold flex items-center gap-2">
              <Layers class="w-4 h-4" />
              <span>1. Quy Cách Catalog</span>
            </h2>
            <span class="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-400">
              Hệ số khổ ×{{ quote.factor }}
            </span>
          </div>

          <!-- Số lượng -->
          <div>
            <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
              Số lượng đặt (cuốn)
            </label>
            <input
              v-model.number="form.quantity"
              type="number"
              min="1"
              class="w-full text-sm font-black rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
              :class="inputClass"
            />
            <div class="flex flex-wrap gap-1.5 mt-1.5">
              <button
                v-for="q in [3, 5, 10, 20, 50, 100, 200]"
                :key="q"
                type="button"
                @click="form.quantity = q"
                class="px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer transition-colors"
                :class="form.quantity === q
                  ? 'bg-brand-gold text-slate-950 border-brand-gold'
                  : (isDarkMode ? 'border-[#2E3A47] text-slate-400 hover:text-white' : 'border-slate-200 text-slate-500 hover:bg-slate-100')"
              >
                {{ q }} cuốn
              </button>
            </div>
          </div>

          <!-- Khổ giấy -->
          <div>
            <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
              Khổ thành phẩm
            </label>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="s in CATALOG_SIZE_OPTIONS"
                :key="s.id"
                type="button"
                @click="form.sizeId = s.id"
                class="px-3 py-2 rounded-xl text-xs font-bold border text-left transition-all cursor-pointer"
                :class="form.sizeId === s.id
                  ? 'bg-brand-gold/15 border-brand-gold text-brand-gold'
                  : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300 hover:border-slate-500' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400')"
              >
                <div>{{ s.shortLabel }}</div>
                <div class="text-[10px] font-normal opacity-75">Hệ số {{ s.factor }}× A4</div>
              </button>
            </div>
          </div>

          <!-- Tổng số trang -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="text-[11px] font-bold" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
                Tổng số trang (gồm 4 trang bìa)
              </label>
              <span class="text-[10px] text-slate-400">
                4 trang bìa + <b class="text-sky-400">{{ quote.innerPagesPerBook }} trang ruột</b>
              </span>
            </div>
            <input
              v-model.number="form.totalPages"
              type="number"
              min="8"
              step="4"
              class="w-full text-sm font-black rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
              :class="inputClass"
            />
            <div class="flex flex-wrap gap-1 mt-1.5">
              <button
                v-for="p in CATALOG_PAGE_PRESETS"
                :key="p"
                type="button"
                @click="form.totalPages = p"
                class="px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer transition-colors"
                :class="form.totalPages === p
                  ? 'bg-sky-500 text-white border-sky-500'
                  : (isDarkMode ? 'border-[#2E3A47] text-slate-400 hover:text-white' : 'border-slate-200 text-slate-500 hover:bg-slate-100')"
              >
                {{ p }} tr
              </button>
            </div>
          </div>
        </div>

        <!-- CARD 2: GIẤY BÌA, GIẤY RUỘT & CÁN MÀNG -->
        <div
          class="rounded-2xl border p-5 space-y-4 shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <h2 class="text-xs font-black uppercase tracking-wider text-brand-gold border-b pb-2.5 flex items-center gap-2" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <FileText class="w-4 h-4" />
            <span>2. Giấy In & Cán Màng Bìa</span>
          </h2>

          <div class="grid grid-cols-2 gap-3">
            <!-- Giấy bìa -->
            <div>
              <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
                Định lượng bìa (GSM)
              </label>
              <select v-model.number="form.coverGsm" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border focus:outline-none focus:ring-1 focus:ring-brand-gold" :class="inputClass">
                <option v-for="g in CATALOG_COVER_GSM_OPTIONS" :key="g" :value="g">
                  {{ g }} GSM ({{ formatVnd(paperPricesA4[g]) }} đ/tờ)
                </option>
              </select>
            </div>

            <!-- Giấy ruột -->
            <div>
              <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
                Định lượng ruột (GSM)
              </label>
              <select v-model.number="form.innerGsm" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border focus:outline-none focus:ring-1 focus:ring-brand-gold" :class="inputClass">
                <option v-for="g in CATALOG_INNER_GSM_OPTIONS" :key="g" :value="g">
                  {{ g }} GSM ({{ formatVnd(paperPricesA4[g]) }} đ/tờ)
                </option>
              </select>
            </div>
          </div>

          <!-- Cán màng bìa -->
          <div>
            <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
              Cán màng bìa
            </label>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="l in CATALOG_LAMINATION_OPTIONS"
                :key="l.id"
                type="button"
                @click="form.laminationMode = l.id"
                class="px-2 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer"
                :class="form.laminationMode === l.id
                  ? 'bg-brand-gold/15 border-brand-gold text-brand-gold'
                  : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300 hover:border-slate-500' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400')"
              >
                {{ l.shortLabel }}
              </button>
            </div>
          </div>

          <!-- Đóng cuốn -->
          <div>
            <label class="block text-[11px] font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
              Gia công đóng cuốn
            </label>
            <select v-model="form.bindingId" class="w-full text-xs font-bold rounded-xl px-3 py-2.5 border focus:outline-none focus:ring-1 focus:ring-brand-gold" :class="inputClass">
              <option v-for="b in bindingOptions" :key="b.id" :value="b.id">
                {{ b.label }} (tối thiểu {{ formatVnd(b.minPrice) }} đ)
              </option>
            </select>
            <p class="text-[10px] text-slate-400 mt-1">{{ quote.bindingOpt?.note }}</p>
          </div>

          <!-- Bù hao & VAT -->
          <div class="grid grid-cols-2 gap-3 pt-2 border-t" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <div>
              <label class="block text-[11px] font-bold mb-1" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
                Bù hao in ruột (%)
              </label>
              <input
                v-model.number="form.innerWastePct"
                type="number"
                min="0"
                max="100"
                class="w-full text-xs font-bold rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold"
                :class="inputClass"
              />
            </div>

            <div>
              <label class="block text-[11px] font-bold mb-1" :class="isDarkMode ? 'text-slate-300' : 'text-slate-600'">
                Thuế VAT (%)
              </label>
              <select v-model.number="form.vatRate" class="w-full text-xs font-bold rounded-xl px-3 py-2 border focus:outline-none focus:ring-1 focus:ring-brand-gold" :class="inputClass">
                <option :value="0">Không VAT (0%)</option>
                <option :value="8">VAT 8%</option>
                <option :value="10">VAT 10%</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: QUOTE RESULT & BREAKDOWN -->
      <div class="lg:col-span-7 space-y-5">
        <!-- Result Card -->
        <div
          class="rounded-2xl border overflow-hidden shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <!-- Header -->
          <div class="px-5 py-4 flex items-center justify-between border-b" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <div class="flex items-center gap-2 text-sm font-black uppercase tracking-wide" :class="isDarkMode ? 'text-white' : 'text-slate-800'">
              <PieChart class="w-4 h-4 text-sky-500" />
              <span>Kết Quả Báo Giá Catalog</span>
            </div>
            <button
              type="button"
              @click="createErpOrder"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-all cursor-pointer"
            >
              <Receipt class="w-3.5 h-3.5" />
              <span>Tạo Báo Giá / Đơn</span>
            </button>
          </div>

          <!-- Blue Summary Banner -->
          <div class="p-4 sm:p-5">
            <div class="rounded-2xl bg-gradient-to-r from-[#1e3a70] to-[#284b8c] text-white px-5 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center shadow-lg">
              <div>
                <div class="text-[10px] font-bold uppercase tracking-wider text-blue-200">Số lượng</div>
                <div class="text-lg sm:text-xl font-black mt-0.5">{{ formatVnd(quote.qty) }} cuốn</div>
              </div>
              <div class="sm:border-l sm:border-white/20">
                <div class="text-[10px] font-bold uppercase tracking-wider text-blue-200">Quy cách</div>
                <div class="text-sm sm:text-base font-black mt-1">{{ quote.sizeOpt.shortLabel }} - {{ quote.totalPages }} trang</div>
              </div>
              <div class="sm:border-l sm:border-white/20">
                <div class="text-[10px] font-bold uppercase tracking-wider text-blue-200">Đơn giá / cuốn</div>
                <div class="text-lg sm:text-xl font-black mt-0.5">{{ formatVnd(quote.unitPriceWithVat) }} đ</div>
              </div>
              <div class="sm:border-l sm:border-white/20">
                <div class="text-[10px] font-bold uppercase tracking-wider text-blue-200">Tổng đơn hàng</div>
                <div class="text-lg sm:text-xl font-black text-amber-300 mt-0.5">{{ formatVnd(quote.totalWithVat) }} đ</div>
              </div>
            </div>
          </div>

          <!-- Breakdown Table -->
          <div class="overflow-x-auto">
            <table class="w-full text-xs">
              <thead>
                <tr class="border-y text-[11px] font-bold" :class="isDarkMode ? 'bg-[#24303F]/60 border-[#2E3A47] text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'">
                  <th class="text-left py-2.5 px-5">Hạng mục</th>
                  <th class="text-right py-2.5 px-5">Giá thành</th>
                </tr>
              </thead>
              <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]/60' : 'divide-slate-100'">
                <tr>
                  <td class="py-3 px-5">
                    <div class="font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-800'">Tiền giấy bìa</div>
                    <div class="text-[11px] text-slate-400">
                      Giấy {{ quote.coverGsm }} GSM ({{ formatVnd(quote.coverSheetsDisplay) }} tờ A4
                      <span v-if="quote.coverSheetsRaw !== quote.coverSheetsDisplay"> • chính xác {{ quote.coverSheetsRaw.toFixed(1) }}</span>
                      × {{ formatVnd(quote.coverPaperRate) }} đ)
                    </div>
                  </td>
                  <td class="py-3 px-5 text-right font-mono font-bold">{{ formatVnd(quote.coverPaperCost) }} đ</td>
                </tr>

                <tr>
                  <td class="py-3 px-5">
                    <div class="font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-800'">Tiền cán màng bìa</div>
                    <div class="text-[11px] text-slate-400">{{ quote.laminationOpt.shortLabel }}</div>
                  </td>
                  <td class="py-3 px-5 text-right font-mono font-bold">{{ formatVnd(quote.laminationCost) }} đ</td>
                </tr>

                <tr>
                  <td class="py-3 px-5">
                    <div class="font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-800'">Tiền in bìa</div>
                    <div class="text-[11px] text-slate-400">
                      {{ formatVnd(quote.coverPrintPagesDisplay) }} trang A4
                      <span v-if="quote.coverPrintPagesRaw !== quote.coverPrintPagesDisplay"> (chính xác {{ quote.coverPrintPagesRaw.toFixed(2) }})</span>
                    </div>
                  </td>
                  <td class="py-3 px-5 text-right font-mono font-bold">{{ formatVnd(quote.coverPrintCost) }} đ</td>
                </tr>

                <tr>
                  <td class="py-3 px-5">
                    <div class="font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-800'">Tiền giấy in ruột</div>
                    <div class="text-[11px] text-slate-400">
                      Giấy {{ quote.innerGsm }} GSM ({{ formatVnd(quote.innerSheetsDisplay) }} tờ A4
                      <span v-if="quote.innerSheetsRaw !== quote.innerSheetsDisplay"> • chính xác {{ quote.innerSheetsRaw.toFixed(1) }}</span>
                      × {{ formatVnd(quote.innerPaperRate) }} đ)
                    </div>
                  </td>
                  <td class="py-3 px-5 text-right font-mono font-bold">{{ formatVnd(quote.innerPaperCost) }} đ</td>
                </tr>

                <tr>
                  <td class="py-3 px-5">
                    <div class="font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-800'">Tiền in ruột</div>
                    <div class="text-[11px] text-slate-400">
                      {{ formatVnd(quote.innerPrintPagesTotalDisplay) }} trang A4 ({{ formatVnd(quote.innerPrintPagesBaseDisplay) }} + {{ quote.innerWastePct }}% bù hao)
                    </div>
                  </td>
                  <td class="py-3 px-5 text-right font-mono font-bold">{{ formatVnd(quote.innerPrintCost) }} đ</td>
                </tr>

                <tr>
                  <td class="py-3 px-5">
                    <div class="font-bold" :class="isDarkMode ? 'text-white' : 'text-slate-800'">Tiền gia công đóng cuốn</div>
                    <div class="text-[11px] text-slate-400">{{ quote.bindingOpt.label }}</div>
                  </td>
                  <td class="py-3 px-5 text-right font-mono font-bold">{{ formatVnd(quote.bindingCost) }} đ</td>
                </tr>

                <!-- Subtotal -->
                <tr :class="isDarkMode ? 'bg-sky-500/10' : 'bg-sky-50'">
                  <td class="py-3 px-5 font-black uppercase text-xs" :class="isDarkMode ? 'text-sky-300' : 'text-sky-900'">
                    Tổng tiền đơn hàng chưa VAT
                  </td>
                  <td class="py-3 px-5 text-right font-mono font-black text-sm text-sky-500">
                    {{ formatVnd(quote.subtotal) }} đ
                  </td>
                </tr>

                <!-- Total with VAT -->
                <tr :class="isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50'">
                  <td class="py-3.5 px-5 font-black uppercase text-xs" :class="isDarkMode ? 'text-emerald-300' : 'text-emerald-900'">
                    Tổng có VAT ({{ quote.vatRate }}%)
                  </td>
                  <td class="py-3.5 px-5 text-right font-mono font-black text-base text-emerald-500">
                    {{ formatVnd(quote.totalWithVat) }} đ
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Quick Quantity Comparison Table -->
        <div
          class="rounded-2xl border overflow-hidden shadow-sm"
          :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
        >
          <div class="px-5 py-3 border-b flex items-center justify-between" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <h3 class="text-xs font-black uppercase tracking-wider text-brand-gold">
              Bảng So Sánh Nhanh Theo Số Lượng
            </h3>
            <span class="text-[10px] text-slate-400">Bấm dòng để áp dụng số lượng</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs">
              <thead>
                <tr class="border-b text-[10px] uppercase font-bold text-slate-400" :class="isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/40' : 'border-slate-100 bg-slate-50'">
                  <th class="py-2 px-4 text-left">Số lượng</th>
                  <th class="py-2 px-4 text-right">Chưa VAT</th>
                  <th class="py-2 px-4 text-right">Có VAT ({{ form.vatRate }}%)</th>
                  <th class="py-2 px-4 text-right">Đơn giá / cuốn</th>
                </tr>
              </thead>
              <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]/50' : 'divide-slate-100'">
                <tr
                  v-for="row in comparisonRows"
                  :key="row.qty"
                  @click="form.quantity = row.qty"
                  class="cursor-pointer transition-colors"
                  :class="form.quantity === row.qty
                    ? (isDarkMode ? 'bg-brand-gold/15 text-brand-gold font-bold' : 'bg-amber-50 text-amber-800 font-bold')
                    : (isDarkMode ? 'hover:bg-white/5 text-slate-200' : 'hover:bg-slate-50 text-slate-700')"
                >
                  <td class="py-2 px-4 font-bold">{{ formatVnd(row.qty) }} cuốn</td>
                  <td class="py-2 px-4 text-right font-mono">{{ formatVnd(row.subtotal) }} đ</td>
                  <td class="py-2 px-4 text-right font-mono font-bold">{{ formatVnd(row.totalWithVat) }} đ</td>
                  <td class="py-2 px-4 text-right font-mono text-emerald-400 font-bold">{{ formatVnd(row.unitPriceWithVat) }} đ</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- CONFIG MODAL: CHỈNH BẢNG GIÁ GIẤY & ĐÓNG CUỐN -->
    <div
      v-if="isConfigModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      @click.self="isConfigModalOpen = false"
    >
      <div
        class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl p-6 space-y-5"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-white' : 'bg-white border-slate-200 text-slate-800'"
      >
        <div class="flex items-center justify-between border-b pb-3" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          <h3 class="text-base font-black text-brand-gold">Cấu Hình Bảng Giá Giấy A4 & Đóng Cuốn</h3>
          <button @click="isConfigModalOpen = false" class="p-1 text-slate-400 hover:text-white cursor-pointer">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Paper Prices -->
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-sky-400">Đơn Giá Giấy / 1 Tờ A4 (đ)</h4>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div v-for="g in CATALOG_INNER_GSM_OPTIONS" :key="g">
              <label class="block text-[10px] text-slate-400 mb-1">{{ g }} GSM</label>
              <input
                v-model.number="paperPricesA4[g]"
                type="number"
                min="0"
                class="w-full text-xs font-mono font-bold rounded-xl px-3 py-2 border"
                :class="inputClass"
              />
            </div>
          </div>
        </div>

        <!-- Binding Prices -->
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-emerald-400">Giá Gia Công Đóng Cuốn</h4>
          <div class="space-y-2.5">
            <div
              v-for="b in bindingOptions"
              :key="b.id"
              class="p-3 rounded-xl border grid grid-cols-1 sm:grid-cols-4 gap-2 items-end"
              :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47]' : 'bg-slate-50 border-slate-200'"
            >
              <div class="sm:col-span-1">
                <div class="text-xs font-bold">{{ b.label }}</div>
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Giá sàn (đ)</label>
                <input v-model.number="b.minPrice" type="number" min="0" class="w-full text-xs font-mono rounded-lg px-2.5 py-1.5 border" :class="inputClass" />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Đơn giá / cuốn</label>
                <input v-model.number="b.perBookPrice" type="number" min="0" class="w-full text-xs font-mono rounded-lg px-2.5 py-1.5 border" :class="inputClass" />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-0.5">Phụ thu bìa cứng/cuốn</label>
                <input v-model.number="b.hardcoverAddonPerBook" type="number" min="0" class="w-full text-xs font-mono rounded-lg px-2.5 py-1.5 border" :class="inputClass" />
              </div>
            </div>
          </div>
        </div>

        <div class="pt-3 border-t flex items-center justify-between" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          <button
            type="button"
            @click="resetConfigDefaults"
            class="px-3 py-2 rounded-xl text-xs font-semibold border text-slate-400 hover:text-white cursor-pointer"
            :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
          >
            Khôi phục mặc định
          </button>
          <button
            type="button"
            @click="saveConfig"
            class="px-5 py-2 rounded-xl text-xs font-bold bg-brand-gold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            Lưu Cấu Hình
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  BookOpen,
  Settings2,
  Copy,
  Check,
  RotateCcw,
  Layers,
  FileText,
  PieChart,
  Receipt,
  X
} from 'lucide-vue-next'
import { useAdminTheme } from '../../composables/useAdminTheme'
import { swalToast } from '../../utils/swal'
import {
  CATALOG_SIZE_OPTIONS,
  CATALOG_COVER_GSM_OPTIONS,
  CATALOG_INNER_GSM_OPTIONS,
  CATALOG_PAGE_PRESETS,
  CATALOG_LAMINATION_OPTIONS,
  DEFAULT_CATALOG_PAPER_PRICES_A4,
  DEFAULT_CATALOG_BINDING_OPTIONS,
  calculateCatalogQuote,
  formatVnd
} from '../../utils/catalogPricing'

const router = useRouter()
const { isDarkMode } = useAdminTheme()

const STORAGE_KEY = 'inn_catalog_pricing_config_v1'

function loadSavedConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const savedConfig = loadSavedConfig()

const paperPricesA4 = reactive({
  ...DEFAULT_CATALOG_PAPER_PRICES_A4,
  ...(savedConfig?.paperPricesA4 || {})
})

const bindingOptions = ref(
  savedConfig?.bindingOptions
    ? savedConfig.bindingOptions.map(b => ({ ...b }))
    : DEFAULT_CATALOG_BINDING_OPTIONS.map(b => ({ ...b }))
)

const isConfigModalOpen = ref(false)
const copiedQuote = ref(false)

const form = reactive({
  quantity: 10,
  sizeId: 'a4_portrait',
  totalPages: 16,
  coverGsm: 300,
  innerGsm: 200,
  laminationMode: '1m',
  bindingId: 'perfect_bind',
  innerWastePct: 15,
  vatRate: 8
})

const inputClass = computed(() =>
  isDarkMode.value
    ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500'
    : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
)

const pricingConfig = computed(() => ({
  paperPricesA4,
  bindingOptions: bindingOptions.value
}))

const quote = computed(() => calculateCatalogQuote(form, pricingConfig.value))

const comparisonRows = computed(() => {
  const qtys = [3, 5, 10, 20, 50, 100, 200]
  return qtys.map(qty => calculateCatalogQuote({ ...form, quantity: qty }, pricingConfig.value))
})

function resetForm() {
  form.quantity = 10
  form.sizeId = 'a4_portrait'
  form.totalPages = 16
  form.coverGsm = 300
  form.innerGsm = 200
  form.laminationMode = '1m'
  form.bindingId = 'perfect_bind'
  form.innerWastePct = 15
  form.vatRate = 8
}

function saveConfig() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        paperPricesA4: { ...paperPricesA4 },
        bindingOptions: bindingOptions.value.map(b => ({ ...b }))
      })
    )
    swalToast('Đã lưu cấu hình bảng giá Catalog')
  } catch {
    // ignore storage errors
  }
  isConfigModalOpen.value = false
}

function resetConfigDefaults() {
  Object.assign(paperPricesA4, DEFAULT_CATALOG_PAPER_PRICES_A4)
  bindingOptions.value = DEFAULT_CATALOG_BINDING_OPTIONS.map(b => ({ ...b }))
  localStorage.removeItem(STORAGE_KEY)
  swalToast('Đã khôi phục bảng giá mặc định')
}

function copyZaloQuote() {
  const q = quote.value
  const text = `BÁO GIÁ IN CATALOG / BROCHURE
- Số lượng: ${formatVnd(q.qty)} cuốn
- Quy cách: ${q.sizeOpt.shortLabel} - ${q.totalPages} trang (4 bìa + ${q.innerPagesPerBook} ruột)
- Giấy bìa: ${q.coverGsm} GSM • ${q.laminationOpt.shortLabel}
- Giấy ruột: ${q.innerGsm} GSM
- Đóng cuốn: ${q.bindingOpt.label}
---------------------------------
- Tổng chưa VAT: ${formatVnd(q.subtotal)} đ
- Tổng có VAT (${q.vatRate}%): ${formatVnd(q.totalWithVat)} đ
- Đơn giá / cuốn: ${formatVnd(q.unitPriceWithVat)} đ`

  navigator.clipboard.writeText(text).then(() => {
    copiedQuote.value = true
    swalToast('Đã sao chép báo giá Catalog!')
    setTimeout(() => { copiedQuote.value = false }, 2200)
  })
}

function createErpOrder() {
  const q = quote.value
  const specs = [
    `Khổ ${q.sizeOpt.label}, ${q.totalPages} trang (4 bìa + ${q.innerPagesPerBook} ruột)`,
    `Bìa ${q.coverGsm} GSM, ${q.laminationOpt.shortLabel}`,
    `Ruột ${q.innerGsm} GSM`,
    `Đóng cuốn: ${q.bindingOpt.label}`
  ].join('\n- ')

  sessionStorage.setItem('erp_quote_transfer', JSON.stringify({
    product_name: `In Catalog ${q.sizeOpt.shortLabel} ${q.totalPages} trang`,
    quantity: q.qty,
    unit: 'Cuốn',
    unit_price: q.unitPriceNoVat,
    specifications: `- ${specs}`
  }))
  router.push('/he-thong-admin/orders/create')
}
</script>
