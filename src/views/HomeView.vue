<template>
  <div class="space-y-0">
    <!-- Hero Banner (chứa H1 chính của trang chủ) -->
    <HeroBanner />

    <!-- Category Grid -->
    <CategoryGrid />

    <!-- Category Showcase Section (Bộ Sưu Tập Ấn Phẩm Chuyên Nghiệp) -->
    <div class="cv-auto">
      <CategoryShowcaseSection />
    </div>

    <!-- Popular Products Section (Ấn phẩm phổ biến) -->
    <div class="cv-auto">
      <PopularProductsSection />
    </div>

    <!-- Tạm thời ẩn công cụ tính giá nhanh theo yêu cầu -->
    <!-- <QuickQuoteSection /> -->

    <!-- 4-Step Production Workflow -->
    <div class="cv-auto">
      <WorkflowSteps />
    </div>

    <!-- Printing Handbook / Articles (Cẩm nang về in ấn) -->
    <div class="cv-auto">
      <PrintingHandbookSection />
    </div>
  </div>
</template>

<style scoped>
.cv-auto {
  content-visibility: auto;
  contain-intrinsic-size: 1px 650px;
}
</style>

<script setup>
import { onMounted } from 'vue'
import { setMetaTags } from '../composables/useSEO'
import { siteSettings } from '../data/siteSettings'
import HeroBanner from '../components/home/HeroBanner.vue'
import CategoryGrid from '../components/home/CategoryGrid.vue'
import PopularProductsSection from '../components/home/PopularProductsSection.vue'
import CategoryShowcaseSection from '../components/home/CategoryShowcaseSection.vue'
import QuickQuoteSection from '../components/home/QuickQuoteSection.vue'
import WorkflowSteps from '../components/home/WorkflowSteps.vue'
import PrintingHandbookSection from '../components/home/PrintingHandbookSection.vue'

onMounted(() => {
  setMetaTags({
    title: 'In Nhanh Nhật Nguyên – Giá Gốc Tận Xưởng TP.HCM',
    description: 'Xưởng in Nhật Nguyên, Quận 12 TP.HCM: in Offset, in nhanh KTS lấy liền hộp giấy, túi giấy, tem decal, namecard, catalogue giá gốc tận xưởng.',
    keywords: 'xưởng in nhật nguyên, in nhanh tphcm, in offset quận 12, in hộp giấy, in túi giấy, in tem nhãn decal, in namecard',
    url: 'https://dichvuinnhatnguyen.vn/',
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['LocalBusiness', 'PrintingService'],
          '@id': 'https://dichvuinnhatnguyen.vn/#printshop',
          name: 'Xưởng In Ấn Nhật Nguyên',
          alternateName: siteSettings.brandName,
          url: 'https://dichvuinnhatnguyen.vn/',
          image: 'https://dichvuinnhatnguyen.vn/og-banner.jpg',
          logo: 'https://dichvuinnhatnguyen.vn/logo.png',
          telephone: '0359005469',
          email: siteSettings.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Đông Hưng Thuận 40, Phường Đông Hưng Thuận',
            addressLocality: 'Quận 12',
            addressRegion: 'TP. Hồ Chí Minh',
            addressCountry: 'VN'
          },
          openingHours: 'Mo-Su 08:00-20:00',
          priceRange: '$$',
          sameAs: [siteSettings.socials.facebook, siteSettings.socials.zalo, siteSettings.socials.tiktok]
        },
        {
          '@type': 'WebSite',
          name: 'Xưởng In Ấn Nhật Nguyên',
          url: 'https://dichvuinnhatnguyen.vn/'
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Xưởng In Nhật Nguyên nhận file thiết kế định dạng nào và cần chừa tràn lề bao nhiêu?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Xưởng nhận file AI, PDF, Corel (CDR), Photoshop (PSD) hoặc PNG/JPG độ phân giải cao (>= 300 DPI, hệ màu CMYK). Nên chừa tràn lề (bleed) từ 1.5mm - 2mm mỗi cạnh; kỹ thuật viên Nhật Nguyên sẽ kiểm tra file miễn phí trước khi in.'
              }
            },
            {
              '@type': 'Question',
              name: 'Thời gian in nhanh lấy liền và giao hàng tại TP.HCM mất bao lâu?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Các ấn phẩm in nhanh KTS như tem nhãn decal, namecard, tờ rơi có thể lấy liền trong 30 phút - 24 giờ. Xưởng hỗ trợ giao nhanh nội thành TP.HCM và gửi chành xe đi các tỉnh toàn quốc.'
              }
            },
            {
              '@type': 'Question',
              name: 'Tôi có thể tính giá in online trước khi đặt hàng không?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Có. Mỗi trang sản phẩm trên dichvuinnhatnguyen.vn đều tích hợp công cụ tính giá trực tuyến theo kích thước, chất liệu giấy và số lượng, giúp khách hàng xem báo giá gốc tận xưởng ngay lập tức.'
              }
            }
          ]
        }
      ]
    }
  })
})
</script>

