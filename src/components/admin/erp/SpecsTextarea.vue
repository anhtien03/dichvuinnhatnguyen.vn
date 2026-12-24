<template>
  <div class="space-y-1.5">
    <div class="flex items-center justify-between gap-2">
      <label class="block font-bold text-slate-400" :class="labelClass">
        {{ label }}
      </label>
      <span class="text-[10px] text-slate-400/80 whitespace-nowrap">
        Nhấn Enter để xuống dòng
      </span>
    </div>

    <textarea
      ref="textareaRef"
      :value="modelValue"
      rows="2"
      :placeholder="placeholder"
      @input="onInput"
      class="w-full text-xs rounded-lg px-3 py-2 border leading-relaxed resize-y overflow-hidden transition-colors focus:outline-none focus:ring-1 focus:ring-brand-gold"
      :class="textareaClass"
    ></textarea>

    <div class="flex flex-wrap items-center gap-1.5">
      <span class="text-[10px] text-slate-400 mr-0.5">Thêm nhanh:</span>
      <button
        v-for="chip in quickChips"
        :key="chip"
        type="button"
        @click="appendChip(chip)"
        class="px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-all cursor-pointer"
        :class="hasChip(chip)
          ? 'bg-brand-gold/20 text-brand-gold border-brand-gold/40'
          : (isDarkMode
              ? 'bg-[#1C2434] border-[#2E3A47] text-slate-300 hover:border-brand-gold/50 hover:text-brand-gold'
              : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-brand-gold hover:text-amber-700')"
      >
        {{ hasChip(chip) ? '✓ ' : '+ ' }}{{ chip }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: 'Quy Cách & Yêu Cầu Kỹ Thuật (Chất liệu, Kích thước, Cán màng, Bế nẹp...)'
  },
  placeholder: {
    type: String,
    default: 'VD:\n- Giấy C300 cán màng mờ 2 mặt\n- Bế bo 4 góc\n- Dán keo nắp sẵn...'
  },
  isDarkMode: {
    type: Boolean,
    default: false
  },
  labelClass: {
    type: String,
    default: 'text-[11px]'
  },
  textareaClass: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const textareaRef = ref(null)

const quickChips = [
  'Giấy C300',
  'Cán mờ 2 mặt',
  'Cán bóng 1 mặt',
  'In 2 mặt',
  'Bế demi',
  'Bo 4 góc',
  'Đục lỗ 3mm',
  'Dán keo nắp',
  'Ép kim',
  'Đóng cuốn'
]

function autoResize() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  const minHeight = 58
  el.style.height = `${Math.max(el.scrollHeight, minHeight)}px`
}

function onInput(event) {
  emit('update:modelValue', event.target.value)
  nextTick(autoResize)
}

function hasChip(chip) {
  const val = String(props.modelValue || '').toLowerCase()
  return val.includes(chip.toLowerCase())
}

function appendChip(chip) {
  const current = String(props.modelValue || '').trim()
  if (hasChip(chip)) return
  const next = current ? `${current}\n- ${chip}` : `- ${chip}`
  emit('update:modelValue', next)
  nextTick(() => {
    autoResize()
    textareaRef.value?.focus()
  })
}

watch(() => props.modelValue, () => {
  nextTick(autoResize)
})

onMounted(() => {
  nextTick(autoResize)
})
</script>
