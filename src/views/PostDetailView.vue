<template>
  <div class="bg-slate-50 min-h-screen relative pb-16">
    <!-- Reading Progress Bar (Fixed on top) -->
    <div
      class="fixed top-0 left-0 right-0 h-1 bg-slate-200 z-50 pointer-events-none"
      aria-hidden="true"
    >
      <div
        class="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-brand-gold transition-all duration-150 ease-out"
        :style="{ width: `${readingProgress}%` }"
      ></div>
    </div>

    <!-- Floating Back to Top Button -->
    <button
      v-show="readingProgress > 15"
      @click="scrollToTop"
      class="fixed bottom-6 right-6 z-40 p-3 rounded-full bg-slate-900/90 text-white shadow-xl hover:bg-brand-blue transition-all duration-300 hover:scale-110 flex items-center justify-center border border-white/20 backdrop-blur-sm"
      title="Lên đầu trang"
      aria-label="Lên đầu trang"
    >
      <ArrowUp class="w-5 h-5 text-brand-gold" />
    </button>

    <!-- Top Breadcrumb Bar (Clean & Modern Design) -->
    <div class="bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <nav class="flex items-center gap-2 text-xs font-medium text-slate-500 overflow-x-auto pb-0.5 no-scrollbar">
          <router-link
            to="/"
            class="flex items-center gap-1.5 hover:text-brand-blue font-semibold transition-colors shrink-0"
          >
            <Home class="w-3.5 h-3.5 text-slate-400" />
            <span>Trang chủ</span>
          </router-link>

          <ChevronRight class="w-3.5 h-3.5 text-slate-300 shrink-0" />

          <router-link
            to="/tin-tuc"
            class="hover:text-brand-blue font-semibold text-slate-600 transition-colors shrink-0"
          >
            Cẩm nang in ấn
          </router-link>

          <ChevronRight class="w-3.5 h-3.5 text-slate-300 shrink-0" />

          <span class="text-slate-900 font-bold truncate max-w-sm sm:max-w-md md:max-w-xl">
            {{ post?.title || 'Bài viết' }}
          </span>
        </nav>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="py-32 text-center space-y-4">
      <Loader2 class="w-12 h-12 animate-spin mx-auto text-brand-gold" />
      <p class="text-sm font-medium text-slate-500">Đang tải nội dung bài viết chuyên sâu...</p>
    </div>

    <!-- Post Not Found -->
    <div v-else-if="!post" class="max-w-2xl mx-auto my-16 text-center py-20 bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
      <div class="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 mx-auto flex items-center justify-center mb-4">
        <HelpCircle class="w-8 h-8" />
      </div>
      <h2 class="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Không tìm thấy bài viết</h2>
      <p class="text-sm text-slate-500 mb-6 max-w-md mx-auto">
        Bài viết có thể đã được cập nhật đường dẫn mới hoặc tạm thời không khả dụng.
      </p>
      <router-link
        to="/tin-tuc"
        class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-blue text-white font-bold text-sm shadow-md hover:bg-blue-700 transition-all"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Quay về danh sách cẩm nang</span>
      </router-link>
    </div>

    <!-- MAIN CONTENT WITH HERO PANORAMA -->
    <div v-else>
      <!-- FULL-WIDTH PANORAMIC HERO BANNER (Tràn viền toàn cảnh kiểu Trần Gia) -->
      <section class="relative w-full h-[320px] sm:h-[420px] lg:h-[520px] bg-slate-900 overflow-hidden">
        <img
          v-if="post.banner_image || post.thumbnail"
          :src="post.banner_image || post.thumbnail"
          loading="eager"
          fetchpriority="high"
          decoding="async"
          :alt="post.title"
          class="w-full h-full object-cover object-center filter brightness-[0.95]"
        />
        <!-- Subtle gradient overlay at bottom for smooth overlap -->
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 pointer-events-none"></div>

        <!-- AI Illustration / Workshop Badge (Góc phải dưới giống Trần Gia) -->
        <div class="absolute bottom-20 sm:bottom-28 right-4 sm:right-8 z-10 pointer-events-none">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/80 text-white/90 text-[11px] font-medium backdrop-blur-md border border-white/15 shadow-xl">
            <span class="w-1.5 h-1.5 rounded-full bg-brand-gold animate-pulse"></span>
            <span>{{ (post.banner_image || post.thumbnail) ? 'Ảnh minh họa kỹ thuật' : 'Ảnh thực tế tại Xưởng In Nhật Nguyên' }}</span>
          </span>
        </div>
      </section>

      <!-- OVERLAPPING ARTICLE CONTAINER (Thẻ nổi đè lên trên ảnh Hero) -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-24 lg:-mt-28 relative z-20 space-y-8">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <!-- LEFT COLUMN: Main Content (8 cols) -->
          <main class="lg:col-span-8 space-y-8 min-w-0">
            <article class="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 border border-slate-200/90 shadow-2xl space-y-8">
              
              <!-- Article Header Info -->
              <header class="space-y-4 border-b border-slate-100 pb-6">
                <!-- Category Pill & Metadata -->
                <div class="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
                  <span class="px-3 py-1 rounded-full font-bold bg-brand-blue/10 text-brand-blue flex items-center gap-1.5">
                    <Tag class="w-3.5 h-3.5" />
                    <span>Chuyên mục: {{ post.category || 'Bao bì & Tem nhãn' }} &rsaquo;</span>
                  </span>
                  <span class="text-slate-300">•</span>
                  <span class="text-slate-500 flex items-center gap-1">
                    <Calendar class="w-3.5 h-3.5 text-slate-400" />
                    {{ formatDate(post.published_at || post.created_at) }}
                  </span>
                  <span class="text-slate-300">•</span>
                  <span class="text-slate-500 flex items-center gap-1">
                    <Clock class="w-3.5 h-3.5 text-slate-400" />
                    {{ readingTime }} phút đọc
                  </span>
                  <span class="text-slate-300">•</span>
                  <span class="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                    <ShieldCheck class="w-3.5 h-3.5" />
                    Kỹ thuật xưởng duyệt
                  </span>
                </div>

                <!-- Main Title H1 -->
                <h1 class="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight tracking-tight">
                  {{ post.title }}
                </h1>

                <!-- Excerpt / Key Takeaways Box -->
                <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-orange-50/40 to-blue-50/50 border border-amber-200/60 space-y-2">
                  <div class="flex items-center gap-2 text-xs font-bold text-amber-900 tracking-wide uppercase">
                    <Sparkles class="w-4 h-4 text-amber-600" />
                    <span>Tóm Tắt Nhanh & Lời Khuyên Từ Xưởng In</span>
                  </div>
                  <p class="text-xs sm:text-sm text-slate-700 leading-relaxed italic font-medium">
                    {{ post.excerpt || 'Bài viết phân tích chi tiết quy cách, ưu thế công nghệ và hướng dẫn đặt in tối ưu chi phí trực tiếp tại Xưởng In Ấn Nhật Nguyên.' }}
                  </p>
                </div>

                <!-- Quick Jump Topic Chips (Lối tắt đọc nhanh theo nhu cầu) -->
                <div v-if="tocItems.length > 0" class="pt-2">
                  <div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
                    <span class="text-slate-400 font-bold shrink-0 flex items-center gap-1">
                      <ListTree class="w-3.5 h-3.5 text-amber-500" />
                      <span>Xem nhanh:</span>
                    </span>
                    <button
                      v-for="(item, idx) in tocItems.slice(0, 6)"
                      :key="idx"
                      @click="scrollToSection(item.id)"
                      class="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-brand-blue hover:text-white text-slate-700 font-semibold shrink-0 transition-all border border-slate-200/80 shadow-2xs hover:shadow"
                    >
                      {{ item.text }}
                    </button>
                  </div>
                </div>
              </header>

              <!-- Technical Scorecard (Bảng Thông Số Kỹ Thuật Độc Quyền Của Nhật Nguyên) -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 sm:p-5 rounded-2xl bg-slate-950 text-white shadow-lg border border-slate-800">
                <div class="text-center p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div class="text-[11px] text-slate-400 font-medium">Chuẩn màu CMYK</div>
                  <div class="text-lg sm:text-xl font-black text-amber-400">99.5%</div>
                  <div class="text-[10px] text-emerald-400 font-bold">Chuẩn thiết kế</div>
                </div>
                <div class="text-center p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div class="text-[11px] text-slate-400 font-medium">Độ bền nhiệt & bám</div>
                  <div class="text-lg sm:text-xl font-black text-white">50+ Lần</div>
                  <div class="text-[10px] text-slate-400">Giặt không nứt vỡ</div>
                </div>
                <div class="text-center p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div class="text-[11px] text-slate-400 font-medium">Tốc độ in mẫu</div>
                  <div class="text-lg sm:text-xl font-black text-brand-gold">2H - 4H</div>
                  <div class="text-[10px] text-amber-300 font-bold">Lấy trong ngày</div>
                </div>
                <div class="text-center p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div class="text-[11px] text-slate-400 font-medium">Báo giá trực tiếp</div>
                  <div class="text-lg sm:text-xl font-black text-emerald-400">Giá Gốc</div>
                  <div class="text-[10px] text-slate-400">Tiết kiệm 20-30%</div>
                </div>
              </div>

              <!-- Prominent In-Article Table of Contents (Mục Lục Bài Viết - Hiển thị đẹp trên mọi màn hình) -->
              <div v-if="tocItems.length > 0" class="rounded-2xl bg-gradient-to-br from-amber-50/70 via-slate-50 to-blue-50/40 border-2 border-amber-200/80 p-5 sm:p-6 shadow-xs space-y-4">
                <div class="flex items-center justify-between border-b border-amber-200/60 pb-3">
                  <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-xl bg-brand-gold text-slate-950 font-black flex items-center justify-center text-sm shadow-xs">
                      <ListTree class="w-4 h-4" />
                    </div>
                    <div>
                      <h3 class="text-sm sm:text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <span>Mục Lục Bài Viết</span>
                        <span class="text-[11px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full">
                          {{ tocItems.length }} phần
                        </span>
                      </h3>
                      <p class="text-[11px] text-slate-500">Nhấp vào từng mục để xem nhanh nội dung chi tiết</p>
                    </div>
                  </div>

                  <button
                    @click="isArticleTocOpen = !isArticleTocOpen"
                    class="text-xs font-bold text-brand-blue hover:text-blue-800 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-brand-blue shadow-2xs transition-all"
                  >
                    <span>{{ isArticleTocOpen ? 'Thu gọn' : 'Mở rộng' }}</span>
                    <ChevronRight
                      class="w-3.5 h-3.5 transition-transform duration-200"
                      :class="{ 'rotate-90': isArticleTocOpen }"
                    />
                  </button>
                </div>

                <nav v-show="isArticleTocOpen" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                  <a
                    v-for="(item, index) in tocItems"
                    :key="index"
                    :href="`#${item.id}`"
                    @click.prevent="scrollToSection(item.id)"
                    class="flex items-start gap-2.5 p-3 rounded-xl bg-white hover:bg-amber-50/50 hover:text-brand-blue text-slate-800 font-semibold border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-amber-400 transition-all group"
                    :class="{ 'border-brand-blue bg-blue-50/50 text-brand-blue font-bold': activeTocId === item.id }"
                  >
                    <span
                      class="w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 transition-colors"
                      :class="activeTocId === item.id ? 'bg-brand-blue text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-brand-gold group-hover:text-slate-950'"
                    >
                      {{ index + 1 }}
                    </span>
                    <span class="line-clamp-2 leading-snug">{{ item.text }}</span>
                  </a>
                </nav>
              </div>

              <!-- Dynamic Rich Body Content -->
              <div
                class="prose prose-slate max-w-none text-slate-800 text-sm sm:text-base leading-relaxed space-y-6 post-content"
                v-html="renderedContent"
              ></div>

              <!-- Interactive Pre-press Checklist (Checklist kiểm tra file in trước khi chốt đơn) -->
              <div class="p-6 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 space-y-4">
                <div class="flex items-center justify-between flex-wrap gap-2">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-sm shadow-sm">
                      ✓
                    </div>
                    <div>
                      <h4 class="font-black text-sm text-slate-900">Checklist Kiểm Tra File In Của Thợ In Nhật Nguyên</h4>
                      <p class="text-xs text-slate-500">Tick chọn để đảm bảo ấn phẩm in ra không bị lỗi màu hoặc vỡ nét</p>
                    </div>
                  </div>
                  <span class="text-xs font-bold text-brand-blue bg-blue-50 px-3 py-1 rounded-full">
                    {{ checkedCount }}/4 mục hoàn tất
                  </span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                  <label
                    v-for="(check, idx) in checklist"
                    :key="idx"
                    class="flex items-start gap-2.5 p-3 rounded-xl border transition-all cursor-pointer select-none"
                    :class="check.done ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900 font-semibold' : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'"
                  >
                    <input
                      type="checkbox"
                      v-model="check.done"
                      class="w-4 h-4 rounded text-brand-blue focus:ring-brand-blue mt-0.5"
                    />
                    <span>{{ check.text }}</span>
                  </label>
                </div>
              </div>

              <!-- In-Article Consultation CTA Box -->
              <div class="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-brand-blue via-blue-800 to-slate-950 text-white shadow-xl relative overflow-hidden space-y-4">
                <div class="absolute -right-8 -bottom-8 w-40 h-40 bg-brand-gold/20 rounded-full blur-2xl pointer-events-none"></div>

                <div class="flex flex-wrap items-center justify-between gap-4 relative z-10">
                  <div class="space-y-1 max-w-lg">
                    <span class="px-2.5 py-0.5 rounded-full bg-brand-gold text-slate-950 font-black text-[11px] uppercase tracking-wider">
                      Tư vấn trực tiếp 24/7
                    </span>
                    <h3 class="text-xl sm:text-2xl font-black text-white">
                      Cần In Decal / Ấn Phẩm Theo Yêu Cầu?
                    </h3>
                    <p class="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                      Xưởng In Nhật Nguyên nhận in mẫu thử, hỗ trợ kiểm tra và chỉnh file thiết kế chuẩn in trong 15 phút.
                    </p>
                  </div>

                  <div class="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto shrink-0">
                    <a
                      href="https://zalo.me/0368644812"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="w-full sm:w-auto px-5 py-3 rounded-full bg-brand-gold hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg text-center transition-all flex items-center justify-center gap-2"
                    >
                      <MessageSquare class="w-4 h-4" />
                      <span>Chat Zalo Báo Giá</span>
                    </a>
                    <a
                      href="tel:0368644812"
                      class="w-full sm:w-auto px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 text-center transition-all flex items-center justify-center gap-2"
                    >
                      <Phone class="w-4 h-4 text-brand-gold" />
                      <span>0368.644.812</span>
                    </a>
                  </div>
                </div>
              </div>

              <!-- Article Rating Widget -->
              <div class="p-5 rounded-2xl bg-amber-50/40 border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div>
                  <h4 class="text-xs sm:text-sm font-bold text-slate-900">Bài viết này có hữu ích với bạn không?</h4>
                  <p class="text-[11px] text-slate-500 mt-0.5">
                    Đánh giá độ hữu ích: <strong class="text-amber-600">4.9 / 5</strong> (dựa trên 142 lượt bình chọn từ khách hàng)
                  </p>
                </div>

                <div class="flex items-center gap-1 text-amber-400 text-lg cursor-pointer">
                  <button
                    v-for="star in 5"
                    :key="star"
                    @click="rateArticle(star)"
                    class="hover:scale-125 transition-transform"
                    :title="`Đánh giá ${star} sao`"
                  >
                    <span :class="userRating >= star ? 'text-amber-500' : 'text-slate-300'">★</span>
                  </button>
                  <span v-if="userRating > 0" class="text-xs font-bold text-emerald-600 ml-2">Cảm ơn bạn!</span>
                </div>
              </div>

              <!-- Share & Print Toolbar -->
              <div class="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100">
                <div class="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Share2 class="w-4 h-4 text-slate-400" />
                  <span>Chia sẻ kiến thức in ấn:</span>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    @click="shareZalo"
                    class="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <span>Zalo</span>
                  </button>
                  <button
                    @click="shareFacebook"
                    class="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <span>Facebook</span>
                  </button>
                  <button
                    @click="copyLink"
                    class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Copy class="w-3.5 h-3.5" />
                    <span>{{ isCopied ? 'Đã chép!' : 'Chép link' }}</span>
                  </button>
                </div>
              </div>

              <!-- Author Bio Card (E-E-A-T) -->
              <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div class="w-16 h-16 rounded-2xl bg-brand-blue text-white font-black text-xl flex items-center justify-center shrink-0 shadow-md">
                  NN
                </div>
                <div class="space-y-1.5 text-center sm:text-left">
                  <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h4 class="text-sm font-bold text-slate-900">Xưởng In Ấn Nhật Nguyên</h4>
                    <span class="text-[11px] bg-brand-blue/10 text-brand-blue font-bold px-2 py-0.5 rounded-md">
                      Chuyên Gia In Ấn 10+ Năm
                    </span>
                  </div>
                  <p class="text-xs text-slate-600 leading-relaxed">
                    Nhật Nguyên là xưởng sản xuất trực tiếp tại TP.HCM chuyên in decal DTF, tem nhãn cuộn, bao bì hộp giấy, danh thiếp và ấn phẩm quảng cáo. Sở hữu dàn máy in kỹ thuật số công nghiệp hiện đại, nhận in mọi số lượng với giá gốc tại xưởng.
                  </p>
                  <div class="pt-1 flex items-center justify-center sm:justify-start gap-4 text-xs font-bold text-brand-blue">
                    <a href="tel:0368644812" class="hover:underline flex items-center gap-1">
                      <Phone class="w-3 h-3 text-brand-gold" />
                      <span>0368.644.812</span>
                    </a>
                    <router-link to="/gioi-thieu" class="hover:underline flex items-center gap-1 text-slate-600">
                      <span>Tìm hiểu về xưởng &rsaquo;</span>
                    </router-link>
                  </div>
                </div>
              </div>

            </article>

            <!-- Related Posts Section (Lưới bài viết liên quan) -->
            <section v-if="relatedPosts.length > 0" class="space-y-4 pt-4">
              <div class="flex items-center justify-between">
                <h3 class="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Bookmark class="w-5 h-5 text-brand-gold" />
                  <span>Bài Viết Cùng Chuyên Mục</span>
                </h3>
                <router-link to="/tin-tuc" class="text-xs font-bold text-brand-blue hover:underline flex items-center gap-1">
                  <span>Xem tất cả</span>
                  <ChevronRight class="w-3.5 h-3.5" />
                </router-link>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <router-link
                  v-for="relPost in relatedPosts"
                  :key="relPost.id"
                  :to="`/tin-tuc/${relPost.slug}`"
                  class="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-brand-blue/40 transition-all flex gap-3 group"
                >
                  <div v-if="relPost.thumbnail" class="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <img
                      :src="relPost.thumbnail"
                      loading="lazy"
                      decoding="async"
                      :alt="relPost.title"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div class="flex flex-col justify-between py-0.5 min-w-0">
                    <h4 class="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-brand-blue transition-colors leading-snug">
                      {{ relPost.title }}
                    </h4>
                    <span class="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar class="w-3 h-3" />
                      {{ formatDate(relPost.published_at || relPost.created_at) }}
                    </span>
                  </div>
                </router-link>
              </div>
            </section>
          </main>

          <!-- RIGHT COLUMN: Sticky Sidebar (4 cols) -->
          <aside class="lg:col-span-4 space-y-6 lg:sticky lg:top-24 mt-4 lg:mt-0">
            
            <!-- Widget 1: Interactive Table of Contents (TOC) -->
            <div v-if="tocItems.length > 0" class="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4 hidden lg:block">
              <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                <div class="flex items-center gap-2 font-black text-sm text-slate-900">
                  <ListTree class="w-4 h-4 text-brand-gold" />
                  <span>Mục Lục Bài Viết</span>
                </div>
                <span class="text-[11px] font-bold text-slate-400">
                  {{ tocItems.length }} phần
                </span>
              </div>

              <nav class="space-y-1 max-h-[380px] overflow-y-auto pr-1 text-xs">
                <a
                  v-for="(item, idx) in tocItems"
                  :key="idx"
                  :href="`#${item.id}`"
                  @click.prevent="scrollToSection(item.id)"
                  class="block py-2 px-3 rounded-xl transition-all font-medium leading-snug"
                  :class="activeTocId === item.id
                    ? 'bg-brand-blue/10 text-brand-blue font-bold shadow-2xs translate-x-1'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
                >
                  <div class="flex items-start gap-2">
                    <span
                      class="w-4 h-4 rounded-full text-[10px] flex items-center justify-center shrink-0 mt-0.5"
                      :class="activeTocId === item.id ? 'bg-brand-blue text-white' : 'bg-slate-100 text-slate-500'"
                    >
                      {{ idx + 1 }}
                    </span>
                    <span class="line-clamp-2">{{ item.text }}</span>
                  </div>
                </a>
              </nav>
            </div>

            <!-- Widget 2: Fast Quote / Zalo Consultation with Support Representative -->
            <div class="bg-gradient-to-br from-brand-blue via-blue-900 to-slate-950 text-white rounded-3xl p-6 shadow-md space-y-4 relative overflow-hidden">
              <div class="flex items-center gap-3">
                <div class="relative">
                  <div class="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-base shadow-sm">
                    NN
                  </div>
                  <span class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-900" title="Online sẵn sàng tư vấn"></span>
                </div>
                <div>
                  <div class="text-xs font-bold text-amber-300">Tư Vấn Kỹ Thuật Viên</div>
                  <div class="text-sm font-black text-white">Xưởng In Nhật Nguyên</div>
                </div>
              </div>

              <div class="space-y-1">
                <h4 class="font-bold text-sm text-blue-100">Cần Báo Giá In Decal / Ấn Phẩm?</h4>
                <p class="text-xs text-blue-200/80 leading-relaxed">
                  Gửi file hoặc kích thước qua Zalo để kỹ thuật viên kiểm tra và báo giá trong 5 - 15 phút.
                </p>
              </div>

              <div class="p-3 bg-white/10 rounded-2xl space-y-1 border border-white/10">
                <div class="text-[11px] text-blue-200">Hotline & Zalo Trực Tiếp:</div>
                <div class="text-lg font-black text-brand-gold tracking-wider">0368.644.812</div>
              </div>

              <div class="space-y-2 pt-1">
                <a
                  href="https://zalo.me/0368644812"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="w-full py-3 rounded-xl bg-brand-gold hover:bg-amber-400 text-slate-950 font-black text-xs text-center block shadow transition-all"
                >
                  Nhắn Zalo Ngay →
                </a>
                <router-link
                  to="/yeu-cau-bao-gia"
                  class="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs text-center block transition-all"
                >
                  Gửi Form Báo Giá
                </router-link>
              </div>
            </div>

            <!-- Widget 3: Featured Products (Sản phẩm in ấn liên quan) -->
            <div v-if="relatedProducts.length > 0" class="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
              <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                <h4 class="font-black text-sm text-slate-900 flex items-center gap-1.5">
                  <Layers class="w-4 h-4 text-brand-gold" />
                  <span>Dịch Vụ In Nổi Bật</span>
                </h4>
                <router-link to="/san-pham" class="text-[11px] font-bold text-brand-blue hover:underline">
                  Xem tất cả
                </router-link>
              </div>

              <div class="space-y-3">
                <router-link
                  v-for="prod in relatedProducts"
                  :key="prod.id"
                  :to="`/san-pham/${prod.slug}`"
                  class="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors group border border-transparent hover:border-slate-100"
                >
                  <div class="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                    <img
                      :src="prod.image || '/logo.png'"
                      loading="lazy"
                      decoding="async"
                      :alt="prod.name"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div class="min-w-0 flex-1">
                    <h5 class="text-xs font-bold text-slate-800 group-hover:text-brand-blue truncate">
                      {{ prod.name }}
                    </h5>
                    <p class="text-[11px] text-slate-500 truncate">
                      Thời gian: {{ prod.turnaround || '24h' }}
                    </p>
                    <p class="text-xs font-black text-amber-600 mt-0.5">
                      {{ formatCurrency(prod.base_price) }}
                    </p>
                  </div>
                  <ChevronRight class="w-4 h-4 text-slate-300 group-hover:text-brand-blue group-hover:translate-x-0.5 transition-all" />
                </router-link>
              </div>
            </div>

            <!-- Widget 4: Gold Trust Guarantees -->
            <div class="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-3">
              <h4 class="font-black text-xs uppercase tracking-wider text-slate-400">
                Cam Kết Từ Nhật Nguyên
              </h4>

              <ul class="space-y-2.5 text-xs text-slate-700">
                <li class="flex items-start gap-2">
                  <CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Giá gốc tận xưởng:</strong> Tiết kiệm đến 20-30% chi phí trung gian.</span>
                </li>
                <li class="flex items-start gap-2">
                  <CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Test màu miễn phí:</strong> Duyệt file mẫu trước khi bấm in số lượng lớn.</span>
                </li>
                <li class="flex items-start gap-2">
                  <CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Đổi trả 100%:</strong> Cam kết hoàn tiền hoặc in lại nếu sai lỗi xưởng.</span>
                </li>
                <li class="flex items-start gap-2">
                  <CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Giao hàng hỏa tốc:</strong> Hỗ trợ ship nhanh toàn quốc và nội thành TP.HCM.</span>
                </li>
              </ul>
            </div>

          </aside>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  Calendar, Loader2, ArrowLeft, ArrowUp, Clock, Share2, Copy, Check,
  Phone, MessageSquare, ChevronRight, Bookmark,
  ShieldCheck, Printer, ListTree, Sparkles, Tag, HelpCircle,
  CheckCircle2, Layers, Home
} from 'lucide-vue-next'
import { api } from '../services/api'
import { setMetaTags } from '../composables/useSEO'
import { trackPageView } from '../utils/analytics'

const route = useRoute()
const post = ref(null)
const isLoading = ref(true)
const isCopied = ref(false)
const readingProgress = ref(0)
const isArticleTocOpen = ref(true)
const isMobileTocOpen = ref(false)
const activeTocId = ref('')
const userRating = ref(0)

const relatedPosts = ref([])
const relatedProducts = ref([])

// Interactive Pre-press Checklist
const checklist = ref([
  { text: 'File xuất chuẩn hệ màu CMYK (tránh dùng RGB)', done: false },
  { text: 'Độ phân giải tối thiểu 300 DPI hoặc file Vector (AI/Corel/PDF)', done: false },
  { text: 'Đã convert (khóa) toàn bộ font chữ', done: false },
  { text: 'Kích thước đúng 100% kích thước thành phẩm thực tế', done: false }
])

const checkedCount = computed(() => checklist.value.filter(c => c.done).length)

function rateArticle(star) {
  userRating.value = star
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

function formatCurrency(val) {
  if (!val || val <= 0) return 'Liên hệ báo giá'
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val)
}

// Estimated reading time
const readingTime = computed(() => {
  const content = post.value?.content || ''
  const words = content.replace(/<[^>]*>/g, '').trim().split(/\s+/).length
  return Math.max(2, Math.ceil(words / 200))
})

// Transform plain text or raw text into magazine-grade structured HTML
function formatPlainTextToHtml(text) {
  if (!text) return ''

  // 1. Remove duplicate raw "MỤC LỤC\n1. ...\n2. ..." block if present, since our dynamic TOC handles it
  let clean = text.replace(/MỤC LỤC\s*[\r\n]+((?:\d+\.[^\r\n]+[\r\n]+)+?)(?=\s*1\.\s+)/i, '')

  // 2. Split into lines
  const lines = clean.split('\n')
  const htmlParts = []
  let inList = false

  lines.forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed) {
      if (inList) {
        htmlParts.push('</ul>')
        inList = false
      }
      return
    }

    // Numbered Main Heading e.g. "1. Giới thiệu dịch vụ in decal DTF"
    const headingMatch = trimmed.match(/^(\d+)\.\s+(.*)$/)
    if (headingMatch && trimmed.length < 80) {
      if (inList) {
        htmlParts.push('</ul>')
        inList = false
      }
      const num = headingMatch[1]
      const title = headingMatch[2]
      const anchorId = `muc-${num}-${slugify(title)}`
      htmlParts.push(`
        <h2 id="${anchorId}" class="article-heading-2">
          <span class="heading-badge">${num}</span>
          <span>${title}</span>
        </h2>
      `)
      return
    }

    // Step Cards e.g. "Bước 1: Tiếp nhận file thiết kế..."
    const stepMatch = trimmed.match(/^Bước\s*(\d+)[:\s]+(.*)$/i)
    if (stepMatch) {
      if (inList) {
        htmlParts.push('</ul>')
        inList = false
      }
      const stepNum = stepMatch[1]
      const stepText = stepMatch[2]
      htmlParts.push(`
        <div class="article-step-card">
          <div class="step-badge">Bước ${stepNum}</div>
          <div class="step-content">${stepText}</div>
        </div>
      `)
      return
    }

    // Bullet points / Feature lines e.g. "Màu sắc sắc nét, chân thực: ..." or "- ..."
    const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('• ') || /^[A-ZÀ-Ỹa-zà-ỹ\s]+:\s+[A-ZÀ-Ỹa-zà-ỹ]/.test(trimmed)
    if (isBullet && !trimmed.startsWith('Bước') && trimmed.includes(':')) {
      if (!inList) {
        htmlParts.push('<ul class="article-feature-list">')
        inList = true
      }
      const parts = trimmed.split(':')
      const label = parts[0].replace(/^[-•]\s*/, '').trim()
      const desc = parts.slice(1).join(':').trim()
      htmlParts.push(`
        <li class="article-feature-item">
          <span class="feature-label">${label}:</span>
          <span class="feature-desc">${desc}</span>
        </li>
      `)
      return
    }

    // Normal paragraph
    if (inList) {
      htmlParts.push('</ul>')
      inList = false
    }

    // If it mentions Hotline / Zalo contact, make it an attractive contact note
    if (trimmed.includes('0368.644.812') || trimmed.includes('076.759.8368') || trimmed.includes('Hotline')) {
      htmlParts.push(`
        <div class="article-contact-box">
          <div class="contact-icon">📞</div>
          <div>${trimmed}</div>
        </div>
      `)
      return
    }

    htmlParts.push(`<p class="article-paragraph">${trimmed}</p>`)
  })

  if (inList) {
    htmlParts.push('</ul>')
  }

  return htmlParts.join('\n')
}

// Generate slug for anchor
function slugify(text) {
  return (text || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

// Fully Reactive Parsing for Content & TOC
const parsedData = computed(() => {
  let raw = post.value?.content || ''
  if (!raw.trim()) {
    return { html: '<p>Bài viết đang cập nhật nội dung...</p>', toc: [] }
  }

  const isHtml = /<[a-z][\s\S]*>/i.test(raw)
  let textToFormat = isHtml ? raw : formatPlainTextToHtml(raw)

  // Parse headings into TOC
  const items = []
  let counter = 0

  const finalHtml = textToFormat.replace(/<h([23])([^>]*)>(.*?)<\/h\1>/gi, (match, level, attrs, text) => {
    counter++
    const cleanText = text.replace(/<[^>]*>/g, '').trim()
    
    // Extract existing id or generate one
    let id = ''
    const idMatch = attrs.match(/id="([^"]*)"/i)
    if (idMatch) {
      id = idMatch[1]
    } else {
      id = `heading-${counter}-${slugify(cleanText)}`
      attrs = `${attrs} id="${id}"`
    }

    items.push({
      id,
      text: cleanText,
      level: parseInt(level, 10)
    })

    return `<h${level}${attrs}>${text}</h${level}>`
  })

  return { html: finalHtml, toc: items }
})

const renderedContent = computed(() => String(parsedData.value.html || '').replace(/<(\/?)h1\b/gi, '<$1h2'))
const tocItems = computed(() => parsedData.value.toc)

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (el) {
    const yOffset = -90
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
    activeTocId.value = id
    isMobileTocOpen.value = false
  }
}

function handleScroll() {
  // Reading progress
  const total = document.documentElement.scrollHeight - window.innerHeight
  if (total > 0) {
    readingProgress.value = Math.min(100, Math.max(0, (window.scrollY / total) * 100))
  }

  // Active TOC section
  if (!tocItems.value.length) return
  const headings = tocItems.value
    .map(item => document.getElementById(item.id))
    .filter(Boolean)

  const scrollPos = window.scrollY + 120
  for (let i = headings.length - 1; i >= 0; i--) {
    const el = headings[i]
    if (el.offsetTop <= scrollPos) {
      activeTocId.value = el.id
      break
    }
  }
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href)
  isCopied.value = true
  setTimeout(() => {
    isCopied.value = false
  }, 2500)
}

function shareFacebook() {
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank', 'width=600,height=400')
}

function shareZalo() {
  window.open(`https://sp.zalo.me/share_inline?link=${encodeURIComponent(window.location.href)}`, '_blank', 'width=600,height=400')
}

function printArticle() {
  window.print()
}

async function loadSidebarData() {
  try {
    const [postsRes, prodsRes] = await Promise.allSettled([
      api.getPosts({ limit: 6 }),
      api.getProducts({ limit: 4 })
    ])

    if (postsRes.status === 'fulfilled' && postsRes.value?.data) {
      relatedPosts.value = postsRes.value.data
        .filter(p => p.slug !== route.params.slug)
        .slice(0, 4)
    }

    if (prodsRes.status === 'fulfilled' && prodsRes.value?.data) {
      relatedProducts.value = prodsRes.value.data.slice(0, 4)
    }
  } catch (err) {
    console.warn('Could not load sidebar recommendations', err)
  }
}

let requestVersion = 0
async function fetchPost() {
  const version = ++requestVersion
  const currentPath = route.path
  const isCurrent = () => version === requestVersion && route.path === currentPath
  post.value = null
  try {
    isLoading.value = true
    const slug = route.params.slug
    const res = await api.getPostBySlug(slug)
    if (!isCurrent()) return
    if (res.data) {
      post.value = res.data

      // Apply dynamic SEO
      const canonicalPostUrl = `https://dichvuinnhatnguyen.vn/tin-tuc/${post.value.slug}`
      const publishedDate = post.value.published_at || post.value.created_at
      const modifiedDate = post.value.updated_at || publishedDate
      setMetaTags({
        title: post.value.meta_title || `${post.value.title} - Cẩm Nang In Ấn`,
        description: post.value.meta_description || post.value.excerpt || 'Cẩm nang hướng dẫn kỹ thuật xuất file in và chọn chất liệu in ấn tại Xưởng In Nhật Nguyên.',
        image: post.value.thumbnail || 'https://dichvuinnhatnguyen.vn/logo.png',
        url: canonicalPostUrl,
        type: 'article',
        schema: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article',
              headline: post.value.title,
              description: post.value.excerpt || post.value.meta_description,
              image: post.value.thumbnail || 'https://dichvuinnhatnguyen.vn/logo.png',
              datePublished: publishedDate,
              dateModified: modifiedDate,
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': canonicalPostUrl
              },
              author: {
                '@type': 'Organization',
                name: 'Xưởng In Ấn Nhật Nguyên'
              },
              publisher: {
                '@type': 'Organization',
                name: 'Xưởng In Ấn Nhật Nguyên',
                logo: {
                  '@type': 'ImageObject',
                  url: 'https://dichvuinnhatnguyen.vn/logo.png'
                }
              }
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'https://dichvuinnhatnguyen.vn/' },
                { '@type': 'ListItem', position: 2, name: 'Cẩm nang in ấn', item: 'https://dichvuinnhatnguyen.vn/tin-tuc' },
                { '@type': 'ListItem', position: 3, name: post.value.title, item: canonicalPostUrl }
              ]
            }
          ]
        }
      })

      trackPageView({
        path: route.path,
        title: document.title,
        pageType: 'post',
        entitySlug: post.value.slug,
        entityTitle: post.value.title
      })
    }
  } catch (err) {
    if (!isCurrent()) return
    if (err.status === 404) document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, follow')
    console.error('Failed to load post', err)
    post.value = null
  } finally {
    if (isCurrent()) isLoading.value = false
  }
}

watch(() => route.params.slug, () => {
  fetchPost()
  loadSidebarData()
})

onMounted(() => {
  fetchPost()
  loadSidebarData()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  requestVersion++
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style>
/* Typography Styling for Magazine Article Content */
.post-content {
  font-family: inherit;
  color: #1e293b;
}

.article-heading-2,
.post-content h2 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.4rem;
  font-weight: 800;
  color: #0f172a;
  margin-top: 2.25rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #f1f5f9;
  line-height: 1.35;
  scroll-margin-top: 90px;
}

@media (min-width: 640px) {
  .article-heading-2,
  .post-content h2 {
    font-size: 1.6rem;
  }
}

.heading-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 9999px;
  background-color: #0f3460;
  color: #f59e0b;
  font-size: 0.875rem;
  font-weight: 900;
  flex-shrink: 0;
  box-shadow: 0 2px 4px rgba(15, 52, 96, 0.2);
}

.post-content h3 {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1e293b;
  margin-top: 1.75rem;
  margin-bottom: 0.75rem;
  scroll-margin-top: 90px;
}

.article-paragraph,
.post-content p {
  font-size: 0.975rem;
  line-height: 1.8;
  color: #334155;
  margin-bottom: 1.25rem;
}

/* Feature List Cards */
.article-feature-list {
  list-style: none !important;
  padding-left: 0 !important;
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
  margin: 1.5rem 0;
}

.article-feature-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.85rem 1rem;
  border-radius: 1rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  position: relative;
  padding-left: 2.5rem;
}

.article-feature-item::before {
  content: "✓";
  position: absolute;
  left: 0.85rem;
  top: 0.85rem;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 9999px;
  background-color: #10b981;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 900;
}

.feature-label {
  font-weight: 800;
  color: #0f172a;
  font-size: 0.95rem;
}

.feature-desc {
  font-size: 0.9rem;
  color: #475569;
  line-height: 1.6;
}

/* Step Process Cards */
.article-step-card {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem 1.25rem;
  margin-bottom: 0.75rem;
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #f59e0b;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.step-badge {
  background-color: #fef3c7;
  color: #92400e;
  font-weight: 800;
  font-size: 0.75rem;
  padding: 0.25rem 0.6rem;
  border-radius: 0.5rem;
  white-space: nowrap;
  flex-shrink: 0;
}

.step-content {
  font-size: 0.925rem;
  color: #1e293b;
  font-weight: 500;
  line-height: 1.6;
}

/* Contact / Notice Callout Box */
.article-contact-box {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  margin: 1.5rem 0;
  background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%);
  border: 1px solid #bfdbfe;
  border-radius: 1rem;
  font-size: 0.925rem;
  font-weight: 600;
  color: #1e3a8a;
}

.contact-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

/* Images & Media in Article */
.post-content img {
  max-width: 100%;
  height: auto;
  object-fit: contain;
  display: block;
  border-radius: 1.25rem;
  margin: 1.75rem auto;
  box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.08);
  border: 1px solid #f1f5f9;
  image-rendering: -webkit-optimize-contrast;
  image-rendering: crisp-edges;
}

.post-content figure {
  margin: 2rem auto;
  max-width: 100%;
  text-align: center;
}

.post-content figcaption {
  font-size: 0.8125rem;
  color: #64748b;
  margin-top: 0.5rem;
  font-style: italic;
}

/* Blockquotes */
.post-content blockquote {
  border-left: 4px solid #f59e0b;
  background-color: #fffbeb;
  padding: 1rem 1.25rem;
  border-radius: 0 1rem 1rem 0;
  margin: 1.5rem 0;
  font-style: italic;
  color: #78350f;
}

/* Tables in Article */
.post-content table {
  width: 100%;
  border-collapse: collapse;
  margin: 1.5rem 0;
  font-size: 0.925rem;
  line-height: 1.6;
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  overflow: hidden;
}

.post-content thead {
  background-color: #f1f5f9;
}

.post-content th {
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 700;
  color: #0f172a;
  border: 1px solid #e2e8f0;
  white-space: nowrap;
}

.post-content td {
  padding: 0.75rem 1rem;
  text-align: left;
  color: #334155;
  border: 1px solid #e2e8f0;
  vertical-align: top;
}

.post-content tbody tr:nth-child(even) {
  background-color: #f8fafc;
}

@media (max-width: 768px) {
  .post-content table {
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
}

/* Hide scrollbar for tabs */
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
