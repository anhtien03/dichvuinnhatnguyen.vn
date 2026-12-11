<template>
  <div class="space-y-6 max-w-7xl mx-auto py-2">
    <!-- Top Header -->
    <div
      class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b"
      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
    >
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-orange-500/15 text-orange-500 flex items-center justify-center shrink-0">
          <Sticker class="w-5 h-5" />
        </div>
        <div>
          <h1 class="text-xl sm:text-2xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
            Công Cụ Bình & Tính Giá Tem Nhãn Nâng Cao
          </h1>
          <p class="text-xs text-slate-400 mt-0.5">
            Tự động bình theo khổ của từng loại decal • Chừa lề chuẩn máy bế AVITECH / GRAPHTEC • Đồng bộ bảng Click A4 • Sơ đồ review trực quan
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          @click="copyAdvZaloQuote"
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

    <!-- Box 1: SỐ LƯỢNG, QUY CÁCH -->
    <div
      class="rounded-2xl border p-5 space-y-4 shadow-sm"
      :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
    >
      <div class="text-xs font-black uppercase tracking-wider text-orange-500 border-b pb-2.5" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
        SỐ LƯỢNG, QUY CÁCH
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

          <div v-if="advForm.shape === 'complex'" class="grid grid-cols-12 items-start gap-2">
            <label class="col-span-4 text-xs font-bold pt-2" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Kiểu đường bế</label>
            <div class="col-span-8 grid grid-cols-3 gap-1.5">
              <button
                v-for="ct in COMPLEX_SHAPE_TYPES"
                :key="ct.id"
                type="button"
                @click="advForm.complexType = ct.id"
                class="py-1.5 px-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer"
                :class="advForm.complexType === ct.id
                  ? 'bg-orange-500/15 text-orange-600 border-orange-500'
                  : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-white border-slate-200 text-slate-600')"
              >
                {{ ct.label }}
              </button>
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
            <div class="font-bold mb-1.5" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Kiểu boong (Mắt đọc / RegMark)</div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="rm in REGISTRATION_MARK_TYPES"
                :key="rm.id"
                type="button"
                @click="advForm.regMarkType = rm.id"
                class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all"
                :class="advForm.regMarkType === rm.id
                  ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                  : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300 hover:border-orange-500/50' : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-orange-400')"
              >
                {{ rm.label }}
              </button>
            </div>
          </div>
          <div class="pt-1">
            <label class="block font-bold mb-1" :class="isDarkMode ? 'text-slate-300' : 'text-slate-700'">Khoảng cách tem (mm)</label>
            <input v-model.number="advForm.gapMm" type="number" min="0" step="0.5" class="w-28 text-xs font-black rounded-xl px-3 py-2 border" :class="inputClass" />
          </div>
        </div>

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
        KẾT QUẢ BÌNH TỰ ĐỘNG THAM KHẢO ({{ advAllResults.sheets.length > 1 ? `${advAllResults.sheets.length} KHỔ GIẤY` : `KHỔ ${advAllResults.sheets[0].sheet.label.toUpperCase()}` }})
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

        <!-- Thanh công cụ preview -->
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div class="flex items-center gap-1.5 flex-wrap">
            <label
              class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-bold cursor-pointer transition-all"
              :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-200 hover:border-orange-400' : 'bg-white border-slate-200 text-slate-700 hover:border-orange-400'"
            >
              <ImageUp class="w-3.5 h-3.5 text-orange-500" />
              <span>{{ artworkUrl ? 'Đổi ảnh thiết kế' : 'Tải ảnh thiết kế tem' }}</span>
              <input type="file" accept="image/*" class="hidden" @change="onArtworkChange" />
            </label>
            <button
              v-if="artworkUrl"
              type="button"
              @click="clearArtwork"
              class="px-2 py-1.5 rounded-lg border font-bold cursor-pointer"
              :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-white border-slate-200 text-slate-500'"
            >
              Gỡ ảnh
            </button>
          </div>
          <div class="flex items-center gap-1">
            <button
              v-for="m in [{ id: 'print', label: 'Thành phẩm' }, { id: 'cut', label: 'Đường bế' }]"
              :key="m.id"
              type="button"
              @click="previewMode = m.id"
              class="px-2.5 py-1.5 rounded-lg border font-bold cursor-pointer transition-all"
              :class="previewMode === m.id
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : (isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-300' : 'bg-white border-slate-200 text-slate-600')"
            >
              {{ m.label }}
            </button>
          </div>
        </div>

        <div class="flex justify-center py-2">
          <svg
            v-if="advLayoutPreview.fits"
            :viewBox="`0 0 ${advLayoutPreview.sheetW} ${advLayoutPreview.sheetH}`"
            class="w-full max-w-[420px] max-h-[560px] rounded-md shadow-lg border"
            :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-300'"
          >
            <defs>
              <clipPath :id="`${svgUid}-clip`" clipPathUnits="userSpaceOnUse">
                <path :d="stickerPath" />
              </clipPath>
              <radialGradient :id="`${svgUid}-fill`" cx="35%" cy="30%" r="80%">
                <stop offset="0%" stop-color="#fff7ed" />
                <stop offset="60%" stop-color="#fed7aa" />
                <stop offset="100%" stop-color="#fdba74" />
              </radialGradient>
              <pattern :id="`${svgUid}-liner`" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#f1f5f9" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="#e2e8f0" stroke-width="1.2" />
              </pattern>
            </defs>

            <!-- Nền tờ decal (đế) -->
            <rect x="0" y="0" :width="advLayoutPreview.sheetW" :height="advLayoutPreview.sheetH" :fill="previewMode === 'cut' ? '#ffffff' : `url(#${svgUid}-liner)`" />

            <!-- 4 dấu mắt đọc máy bế (nằm trong lề máy) -->
            <g v-if="advForm.regMarkType === 'circle'" fill="#0f172a">
              <circle
                v-for="(mk, i) in registrationMarks.circles"
                :key="i"
                :cx="mk.cx"
                :cy="mk.cy"
                :r="mk.r"
              />
            </g>
            <g v-else-if="advForm.regMarkType === 'l_mark'" fill="none" stroke="#0f172a" stroke-width="0.9" stroke-linecap="square">
              <path
                v-for="(d, i) in registrationMarks.lPaths"
                :key="i"
                :d="d"
              />
            </g>
            <g v-else fill="#0f172a">
              <rect
                v-for="(mk, i) in registrationMarks.squares"
                :key="i"
                :x="mk.x"
                :y="mk.y"
                :width="mk.s"
                :height="mk.s"
              />
            </g>

            <!-- Vùng bế an toàn -->
            <rect
              :x="advLayoutPreview.margins.left"
              :y="advLayoutPreview.margins.top"
              :width="advLayoutPreview.uW"
              :height="advLayoutPreview.uH"
              fill="none"
              stroke="#10b981"
              stroke-width="0.8"
              stroke-dasharray="4 3"
            />

            <!-- Các con tem: mỗi tem vẽ tại tâm, xoay 90° nếu cần -->
            <g
              v-for="(it, idx) in advLayoutPreview.items"
              :key="idx"
              :transform="`translate(${it.cx.toFixed(2)} ${it.cy.toFixed(2)})${it.rotated ? ' rotate(90)' : ''}`"
            >
              <template v-if="previewMode === 'print'">
                <path :d="stickerPath" :fill="`url(#${svgUid}-fill)`" />
                <image
                  v-if="artworkUrl"
                  :href="artworkUrl"
                  :x="-advLayoutPreview.itemW / 2"
                  :y="-advLayoutPreview.itemH / 2"
                  :width="advLayoutPreview.itemW"
                  :height="advLayoutPreview.itemH"
                  preserveAspectRatio="xMidYMid slice"
                  :clip-path="`url(#${svgUid}-clip)`"
                />
              </template>
              <path
                :d="stickerPath"
                fill="none"
                stroke="#ec008c"
                :stroke-width="previewMode === 'cut' ? 0.6 : 0.45"
                :stroke-dasharray="previewMode === 'cut' ? undefined : '1.6 0.8'"
              />
              <circle
                v-if="advForm.shape === 'complex' && advForm.complexType === 'tag'"
                cx="0"
                :cy="-advLayoutPreview.itemH * 0.3"
                :r="Math.min(advLayoutPreview.itemW, advLayoutPreview.itemH) * 0.07"
                fill="#ffffff"
                stroke="#ec008c"
                stroke-width="0.45"
              />
            </g>

            <!-- Kích thước lề -->
            <g font-size="6" font-weight="700" fill="#64748b" text-anchor="middle">
              <text :x="advLayoutPreview.sheetW / 2" :y="advLayoutPreview.sheetH - 2">{{ advLayoutPreview.sheetW }} mm</text>
            </g>
          </svg>

          <div v-else class="py-10 text-center text-xs font-bold text-red-500">
            Kích thước tem lớn hơn vùng bế của khổ {{ activeAdvSheet.sheet.label }} — vui lòng giảm kích thước hoặc lề máy.
          </div>
        </div>

        <!-- Chú thích -->
        <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] text-slate-400 font-semibold">
          <span class="inline-flex items-center gap-1"><span class="w-4 border-t-2 border-dashed border-emerald-500"></span> Vùng bế an toàn</span>
          <span class="inline-flex items-center gap-1"><span class="w-4 border-t-2 border-[#ec008c]"></span> Đường bế (CutContour)</span>
          <span class="inline-flex items-center gap-1">
            <span
              class="inline-block w-2 h-2 bg-slate-900"
              :class="advForm.regMarkType === 'circle' ? 'rounded-full' : (advForm.regMarkType === 'l_mark' ? 'bg-transparent border-l-2 border-t-2 border-slate-900' : '')"
            ></span>
            Mắt đọc: {{ activeRegMarkLabel }}
          </span>
          <span>Khoảng cách tem: {{ advLayoutPreview.gap }} mm</span>
          <span>Lề cân đều 4 phía trong vùng bế</span>
        </div>

        <p v-if="advLayoutPreview.truncated" class="text-[10px] text-center text-amber-500">
          * Số lượng tem quá lớn ({{ advLayoutPreview.count }} tem/tờ), sơ đồ hiển thị minh họa 800 tem đầu tiên để giữ mượt trình duyệt.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onBeforeUnmount } from 'vue'
import { Sticker, Copy, Check, RotateCcw, Eye, ImageUp } from 'lucide-vue-next'
import { useAdminTheme } from '../../composables/useAdminTheme'
import {
  CUTTER_MACHINE_PRESETS,
  REGISTRATION_MARK_TYPES,
  ADVANCED_DECAL_TYPES,
  ADVANCED_LAMINATION_TYPES,
  COMPLEX_SHAPE_TYPES,
  calculateAdvancedStickerAllSheets,
  generateStickerLayout,
  buildStickerShapePath,
  formatVnd
} from '../../utils/stickerPricing'

const { isDarkMode } = useAdminTheme()

const inputClass = computed(() =>
  isDarkMode.value
    ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
)

const copiedQuote = ref(false)
const selectedAdvSheetId = ref('')
const previewMode = ref('print')
const artworkUrl = ref('')
const svgUid = `stk-${Math.random().toString(36).slice(2, 8)}`

function createDefaultAdvForm() {
  return {
    qty: 1000,
    shape: 'circle',
    complexType: 'flower',
    w: 30,
    h: 30,
    decalId: 'nhua_mo_nmst',
    whiteInk: false,
    laminationId: 'glossy',
    dieCut: true,
    sheetCut: false,
    machineId: 'avitech',
    regMarkType: 'circle',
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

const stickerPath = computed(() =>
  buildStickerShapePath(advForm.shape, advLayoutPreview.value.itemW, advLayoutPreview.value.itemH, advForm.complexType)
)

const activeRegMarkLabel = computed(() => {
  const found = REGISTRATION_MARK_TYPES.find(r => r.id === advForm.regMarkType)
  return found ? found.label : 'Boong tròn Ø5mm'
})

// Mắt đọc đặt giữa lề máy ở 4 góc theo kiểu boong đã chọn
const registrationMarks = computed(() => {
  const L = advLayoutPreview.value
  const centerIn = (m, half) => Math.max(half + 0.5, Math.min(m - half - 0.5, m / 2))

  // Boong tròn Ø5mm (r = 2.5mm)
  const r = 2.5
  const cxL = centerIn(L.margins.left, r)
  const cxR = L.sheetW - centerIn(L.margins.right, r)
  const cyT = centerIn(L.margins.top, r)
  const cyB = L.sheetH - centerIn(L.margins.bottom, r)
  const circles = [
    { cx: cxL, cy: cyT, r },
    { cx: cxR, cy: cyT, r },
    { cx: cxL, cy: cyB, r },
    { cx: cxR, cy: cyB, r }
  ]

  // Boong chữ L 5mm (4 góc hướng ra ngoài ôm vùng bế)
  const len = 5
  const lxL = Math.max(1, L.margins.left / 2 - len / 2)
  const lxR = L.sheetW - Math.max(1, L.margins.right / 2 - len / 2)
  const lyT = Math.max(1, L.margins.top / 2 - len / 2)
  const lyB = L.sheetH - Math.max(1, L.margins.bottom / 2 - len / 2)
  const lPaths = [
    `M ${lxL} ${lyT + len} L ${lxL} ${lyT} L ${lxL + len} ${lyT}`,
    `M ${lxR - len} ${lyT} L ${lxR} ${lyT} L ${lxR} ${lyT + len}`,
    `M ${lxL} ${lyB - len} L ${lxL} ${lyB} L ${lxL + len} ${lyB}`,
    `M ${lxR - len} ${lyB} L ${lxR} ${lyB} L ${lxR} ${lyB - len}`
  ]

  // Boong vuông 4mm
  const s = 4
  const sqL = centerIn(L.margins.left, s / 2) - s / 2
  const sqR = L.sheetW - centerIn(L.margins.right, s / 2) - s / 2
  const sqT = centerIn(L.margins.top, s / 2) - s / 2
  const sqB = L.sheetH - centerIn(L.margins.bottom, s / 2) - s / 2
  const squares = [
    { x: sqL, y: sqT, s },
    { x: sqR, y: sqT, s },
    { x: sqL, y: sqB, s },
    { x: sqR, y: sqB, s }
  ]

  return { circles, lPaths, squares }
})

function onArtworkChange(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  if (artworkUrl.value) URL.revokeObjectURL(artworkUrl.value)
  artworkUrl.value = URL.createObjectURL(file)
  previewMode.value = 'print'
  e.target.value = ''
}

function clearArtwork() {
  if (artworkUrl.value) URL.revokeObjectURL(artworkUrl.value)
  artworkUrl.value = ''
}

onBeforeUnmount(clearArtwork)

function setAdvShape(sh) {
  const prev = advForm.shape
  advForm.shape = sh
  if (sh === 'circle' || sh === 'square') {
    advForm.h = advForm.w
  } else if ((sh === 'oval' || sh === 'rect') && (prev === 'circle' || prev === 'square' || advForm.h === advForm.w)) {
    // Oval / chữ nhật mặc định tỉ lệ ngang:cao ≈ 3:2 để không bị trùng hình tròn / vuông
    advForm.h = Math.max(3, Math.round(advForm.w * 0.65))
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
  if (preset.defaultRegMark) {
    advForm.regMarkType = preset.defaultRegMark
  }
}

function resetForm() {
  Object.assign(advForm, createDefaultAdvForm())
  selectedAdvSheetId.value = ''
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
</script>
