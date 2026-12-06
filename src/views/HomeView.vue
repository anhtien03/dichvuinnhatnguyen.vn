<template>
  <div class="space-y-0">
    <!-- SEO H1 chuẩn cho Trang chủ -->
    <h1 class="sr-only">
      Xưởng In Ấn Nhật Nguyên TP.HCM - In Nhanh 24H, In Offset &amp; Tem Nhãn Decal Giá Gốc Tận Xưởng
    </h1>

    <!-- Hero Banner -->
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
import HeroBanner from '../components/home/HeroBanner.vue'
import CategoryGrid from '../components/home/CategoryGrid.vue'
import PopularProductsSection from '../components/home/PopularProductsSection.vue'
import CategoryShowcaseSection from '../components/home/CategoryShowcaseSection.vue'
import QuickQuoteSection from '../components/home/QuickQuoteSection.vue'
import WorkflowSteps from '../components/home/WorkflowSteps.vue'
import PrintingHandbookSection from '../components/home/PrintingHandbookSection.vue'
import { setMetaTags } from '../composables/useSEO'
import { siteSettings } from '../data/siteSettings'

onMounted(() => {
  setMetaTags({
    title: 'In Ấn Nhật Nguyên - In Nhanh 24H, Giá Gốc Tận Xưởng TPHCM',
    description: 'Xưởng In Ấn Nhật Nguyên tại Quận 12 TP.HCM chuyên in Offset & In nhanh Kỹ thuật số: tem nhãn decal, namecard, tờ rơi, catalogue, hộp giấy, túi giấy lấy liền giá gốc tận xưởng.',
    keywords: 'xưởng in tphcm, in nhanh lấy liền, in tem nhãn decal, in name card, in tờ rơi, in hộp giấy, in túi giấy, in ấn nhật nguyên',
    url: '/',
    schema: [
      {
        '@type': ['LocalBusiness', 'ProfessionalService'],
        '@id': 'https://dichvuinnhatnguyen.vn/#printshop',
        name: 'Xưởng In Ấn Nhật Nguyên',
        alternateName: siteSettings.brandName,
        url: 'https://dichvuinnhatnguyen.vn',
        logo: 'https://dichvuinnhatnguyen.vn/logo.png',
        image: 'https://dichvuinnhatnguyen.vn/logo.png',
        telephone: '+84-359-005-469',
        email: siteSettings.email,
        priceRange: '₫₫',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Đông Hưng Thuận 40, Phường Đông Hưng Thuận, Quận 12',
          addressLocality: 'TP. Hồ Chí Minh',
          addressRegion: 'TP.HCM',
          addressCountry: 'VN'
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: '08:00',
            closes: '20:00'
          }
        ],
        sameAs: [siteSettings.socials.facebook, siteSettings.socials.zalo, siteSettings.socials.tiktok]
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
  })
})
</script>

