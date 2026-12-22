<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-slate-900'">
          Quản Lý Khách Hàng & CRM Zalo
        </h1>
        <p class="text-xs sm:text-sm text-slate-400 mt-1">
          Danh bạ đối tác, chính sách chiết khấu hoa hồng & đối soát tự động hàng tháng
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          @click="openCreateModal"
          class="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-brand-gold hover:bg-amber-400 text-slate-950 shadow-md shadow-brand-gold/20 transition-all cursor-pointer"
        >
          <UserPlus class="w-4 h-4" />
          <span>Thêm Khách Hàng Mới</span>
        </button>
      </div>
    </div>

    <!-- Mode Tabs: Danh bạ vs Chăm sóc tự động vs Bảng kê hoa hồng -->
    <div class="flex items-center gap-2 border-b pb-3 overflow-x-auto" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'">
      <button
        @click="activeTab = 'directory'"
        class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer"
        :class="activeTab === 'directory' ? 'bg-brand-gold text-slate-950 shadow-sm' : (isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')"
      >
        <Users class="w-4 h-4" />
        <span>Danh Bạ Khách Hàng</span>
      </button>

      <button
        @click="activeTab = 'care'"
        class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer"
        :class="activeTab === 'care' ? 'bg-brand-gold text-slate-950 shadow-sm' : (isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')"
      >
        <HeartHandshake class="w-4 h-4" />
        <span>Chăm Sóc Khách Hàng Tự Động</span>
      </button>

      <button
        @click="switchTab('commission')"
        class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer relative"
        :class="activeTab === 'commission' ? 'bg-brand-gold text-slate-950 shadow-sm' : (isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')"
      >
        <Receipt class="w-4 h-4" />
        <span>Bảng Kê Chiết Khấu & Hoa Hồng Tháng</span>
        <span class="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          Mới
        </span>
      </button>
    </div>

    <!-- TAB 1: DANH BẠ KHÁCH HÀNG -->
    <div v-if="activeTab === 'directory'" class="space-y-4">
      <!-- Search & Tag Filter -->
      <div class="p-4 rounded-2xl border flex flex-col sm:flex-row items-center gap-3" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
        <div class="relative flex-1 w-full">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="searchQuery"
            @keydown.enter="fetchCustomers"
            type="text"
            placeholder="Tìm theo tên khách, SĐT, email, CCCD, công ty..."
            class="w-full text-xs rounded-xl pl-9 pr-3 py-2 border transition-all focus:outline-none focus:ring-1 focus:ring-brand-gold"
            :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200 text-slate-800'"
          />
        </div>

        <div class="w-full sm:w-48">
          <select
            v-model="tagFilter"
            @change="fetchCustomers"
            class="w-full text-xs rounded-xl px-3 py-2 border transition-all focus:outline-none focus:ring-1 focus:ring-brand-gold"
            :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200 text-slate-800'"
          >
            <option value="">Tất cả phân loại</option>
            <option value="vip">Khách VIP</option>
            <option value="bulk">Khách in nhiều</option>
            <option value="regular">Khách thông thường</option>
            <option value="demanding">Khách khó tính</option>
            <option value="care_needed">Cần chăm sóc gấp</option>
          </select>
        </div>

        <button
          @click="fetchCustomers"
          class="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold bg-brand-gold text-slate-950 hover:bg-amber-400 cursor-pointer"
        >
          Tìm
        </button>
      </div>

      <!-- Customers Table -->
      <div class="rounded-2xl border overflow-hidden" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
        <div v-if="isLoading" class="p-12 text-center text-slate-400 text-xs">
          Đang tải danh bạ khách hàng...
        </div>

        <div v-else-if="customers.length === 0" class="p-12 text-center text-slate-400 text-xs">
          Chưa có khách hàng nào.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="uppercase font-bold tracking-wider border-b" :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'">
              <tr>
                <th class="py-3 px-4">Tên Khách Hàng</th>
                <th class="py-3 px-4">Số Điện Thoại & Zalo</th>
                <th class="py-3 px-4">Chính Sách Chiết Khấu</th>
                <th class="py-3 px-4">Công Ty / MST</th>
                <th class="py-3 px-4">Phân Loại</th>
                <th class="py-3 px-4 text-center">Tổng Đơn In</th>
                <th class="py-3 px-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
              <tr
                v-for="c in customers"
                :key="c.id"
                class="hover:bg-brand-gold/5 transition-colors"
                :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'"
              >
                <td class="py-3.5 px-4 font-bold">
                  <div>{{ c.name }}</div>
                  <div v-if="c.email" class="text-[10px] text-sky-400 font-normal truncate max-w-xs">{{ c.email }}</div>
                  <div class="text-[10px] text-slate-400 font-normal truncate max-w-xs">{{ c.address }}</div>
                </td>

                <td class="py-3.5 px-4 font-mono">
                  <div class="font-bold text-brand-gold">{{ c.phone }}</div>
                  <div v-if="c.cccd" class="text-[10px] text-slate-400 font-mono">CCCD: {{ c.cccd }}</div>
                  <a
                    :href="`https://zalo.me/${cleanPhone(c.phone)}`"
                    target="_blank"
                    class="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline mt-0.5"
                  >
                    <MessageSquare class="w-3 h-3" />
                    <span>Mở Zalo Chat</span>
                  </a>
                </td>

                <td class="py-3.5 px-4">
                  <div v-if="Number(c.commission_rate) > 0" class="flex items-center gap-1.5">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {{ c.commission_rate }}%
                    </span>
                    <span class="text-[10px] text-slate-400">
                      {{ c.commission_type === 'monthly' ? 'Tích lũy tháng' : 'Trừ từng đơn' }}
                    </span>
                  </div>
                  <div v-else class="text-[10px] text-slate-500 italic">
                    Chưa cài đặt (0%)
                  </div>
                </td>

                <td class="py-3.5 px-4">
                  <div>{{ c.company_name || '-' }}</div>
                  <div class="text-[10px] text-slate-400">MST: {{ c.tax_code || '-' }}</div>
                  <button
                    v-if="Array.isArray(c.documents) && c.documents.length > 0"
                    @click="editCustomer(c)"
                    class="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20 hover:bg-sky-500/20 cursor-pointer"
                    title="Xem giấy tờ đính kèm"
                  >
                    <Paperclip class="w-2.5 h-2.5" />
                    <span>{{ c.documents.length }} giấy tờ</span>
                  </button>
                </td>

                <td class="py-3.5 px-4">
                  <span
                    class="px-2.5 py-1 rounded-full text-[10px] font-bold border"
                    :class="getTagBadge(c.tag)"
                  >
                    {{ getTagLabel(c.tag) }}
                  </span>
                </td>

                <td class="py-3.5 px-4 text-center font-bold">
                  {{ c.orders_count || 0 }} đơn
                </td>

                <td class="py-3.5 px-4 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <button
                      @click="editCustomer(c)"
                      class="p-1.5 rounded-lg border text-blue-400 hover:bg-blue-500/10 cursor-pointer"
                      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
                      title="Sửa khách hàng & chính sách chiết khấu"
                    >
                      <Edit3 class="w-4 h-4" />
                    </button>
                    <button
                      @click="deleteCustomer(c)"
                      class="p-1.5 rounded-lg border text-red-400 hover:bg-red-500/10 cursor-pointer"
                      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
                      title="Xóa khách hàng"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 2: CHĂM SÓC KHÁCH HÀNG TỰ ĐỘNG (DAILY CARE) -->
    <div v-else-if="activeTab === 'care'" class="space-y-4">
      <div class="p-4 rounded-2xl border flex items-center justify-between" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
        <div>
          <h2 class="text-sm font-bold">Danh sách khách hàng lâu chưa in ấn</h2>
          <p class="text-xs text-slate-400">Nhân viên kinh doanh chủ động nhắn tin Zalo chào thăm & báo giá ưu đãi</p>
        </div>

        <div class="flex items-center gap-2">
          <label class="text-xs text-slate-400">Thời gian chưa đặt:</label>
          <select
            v-model="careDays"
            @change="fetchCareList"
            class="text-xs rounded-xl px-3 py-1.5 border font-bold text-brand-gold"
            :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47]' : 'bg-slate-50 border-slate-200'"
          >
            <option :value="15">Trên 15 ngày</option>
            <option :value="30">Trên 30 ngày</option>
            <option :value="60">Trên 60 ngày</option>
          </select>
        </div>
      </div>

      <div class="rounded-2xl border overflow-hidden" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
        <div v-if="isCareLoading" class="p-12 text-center text-slate-400 text-xs">
          Đang quét dữ liệu chăm sóc khách hàng...
        </div>

        <div v-else-if="careList.length === 0" class="p-12 text-center text-slate-400 text-xs">
          Tuyệt vời! Tất cả khách hàng đều vừa mới đặt đơn trong vòng {{ careDays }} ngày qua.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="uppercase font-bold tracking-wider border-b" :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'">
              <tr>
                <th class="py-3 px-4">Khách Hàng</th>
                <th class="py-3 px-4">Số Điện Thoại</th>
                <th class="py-3 px-4">Đơn Cuối Cùng</th>
                <th class="py-3 px-4 text-right">Tổng Tiền Đã In</th>
                <th class="py-3 px-4 text-center">Hành Động Chăm Sóc</th>
              </tr>
            </thead>
            <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
              <tr
                v-for="item in careList"
                :key="item.id"
                class="hover:bg-brand-gold/5 transition-colors"
                :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'"
              >
                <td class="py-3.5 px-4 font-bold">
                  {{ item.name }}
                  <div class="text-[10px] text-slate-400">{{ item.company_name }}</div>
                </td>

                <td class="py-3.5 px-4 font-mono font-bold text-brand-gold">
                  {{ item.phone }}
                </td>

                <td class="py-3.5 px-4">
                  <span v-if="item.last_order_date" class="text-amber-400 font-semibold">
                    {{ formatDate(item.last_order_date) }}
                  </span>
                  <span v-else class="text-slate-500 italic">
                    Chưa từng đặt đơn
                  </span>
                </td>

                <td class="py-3.5 px-4 text-right font-bold text-emerald-400">
                  {{ formatMoney(item.total_spent) }}
                </td>

                <td class="py-3.5 px-4 text-center">
                  <a
                    :href="`https://zalo.me/${cleanPhone(item.phone)}`"
                    target="_blank"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-all"
                  >
                    <MessageSquare class="w-3.5 h-3.5" />
                    <span>Nhắn Zalo Ngay</span>
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 3: BẢNG KÊ CHIẾT KHẤU & HOA HỒNG THÁNG -->
    <div v-else-if="activeTab === 'commission'" class="space-y-4">
      <!-- Top Filters: Month / Year / Search -->
      <div class="p-4 rounded-2xl border flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
        <!-- Month / Year Selector -->
        <div class="flex items-center flex-wrap gap-2">
          <div class="flex items-center rounded-xl border p-1" :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47]' : 'bg-slate-50 border-slate-200'">
            <button
              @click="setCommissionMonth(-1)"
              class="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Tháng trước"
            >
              <ChevronLeft class="w-4 h-4 text-slate-400 hover:text-white" />
            </button>
            <div class="px-2 font-black text-xs text-brand-gold flex items-center gap-1">
              <Calendar class="w-3.5 h-3.5" />
              <span>Tháng {{ commissionMonth }}/{{ commissionYear }}</span>
            </div>
            <button
              @click="setCommissionMonth(1)"
              class="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Tháng sau"
            >
              <ChevronRight class="w-4 h-4 text-slate-400 hover:text-white" />
            </button>
          </div>

          <button
            @click="setThisMonth"
            class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer"
            :class="isThisMonth ? 'bg-brand-gold text-slate-950 border-brand-gold' : (isDarkMode ? 'border-[#2E3A47] text-slate-300 hover:bg-[#24303F]' : 'border-slate-200 text-slate-600 hover:bg-slate-100')"
          >
            Tháng Này
          </button>

          <!-- Direct Dropdown Selector -->
          <div class="flex items-center gap-1.5">
            <select
              v-model="commissionMonth"
              @change="fetchCommissionStatements"
              class="text-xs rounded-xl px-2.5 py-1.5 border font-semibold"
              :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200 text-slate-800'"
            >
              <option v-for="m in 12" :key="m" :value="m">Tháng {{ m }}</option>
            </select>
            <select
              v-model="commissionYear"
              @change="fetchCommissionStatements"
              class="text-xs rounded-xl px-2.5 py-1.5 border font-semibold"
              :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200 text-slate-800'"
            >
              <option :value="2025">2025</option>
              <option :value="2026">2026</option>
              <option :value="2027">2027</option>
            </select>
          </div>
        </div>

        <!-- Search input -->
        <div class="relative w-full lg:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="commissionSearch"
            @keydown.enter="fetchCommissionStatements"
            type="text"
            placeholder="Tìm theo tên KH, SĐT hoặc công ty..."
            class="w-full text-xs rounded-xl pl-9 pr-8 py-2 border transition-all focus:outline-none focus:ring-1 focus:ring-brand-gold"
            :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200 text-slate-800'"
          />
          <button
            v-if="commissionSearch"
            @click="commissionSearch = ''; fetchCommissionStatements()"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="p-4 rounded-2xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Khách Có Đơn / Cài HH</div>
          <div class="text-xl font-black text-brand-gold mt-1">
            {{ commissionSummary?.total_customers || 0 }} khách
          </div>
          <div class="text-[10px] text-slate-400 mt-0.5">Tổng {{ commissionSummary?.total_orders || 0 }} đơn hoàn thành</div>
        </div>

        <div class="p-4 rounded-2xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tổng Doanh Số In (Tạm tính)</div>
          <div class="text-xl font-black text-sky-400 mt-1">
            {{ formatMoney(commissionSummary?.total_subtotal) }}
          </div>
          <div class="text-[10px] text-slate-400 mt-0.5">Cơ sở tính % hoa hồng chuẩn</div>
        </div>

        <div class="p-4 rounded-2xl border" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tổng Tiền Bill Khách Trả</div>
          <div class="text-xl font-black text-amber-400 mt-1">
            {{ formatMoney(commissionSummary?.total_billed) }}
          </div>
          <div class="text-[10px] text-slate-400 mt-0.5">Doanh thu thu về sau chiết khấu</div>
        </div>

        <div class="p-4 rounded-2xl border bg-gradient-to-br from-emerald-500/10 to-teal-500/10" :class="isDarkMode ? 'border-emerald-500/30' : 'border-emerald-300'">
          <div class="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Tổng Hoa Hồng Tháng Cần Chi</div>
          <div class="text-2xl font-black text-emerald-400 mt-1">
            {{ formatMoney(commissionSummary?.total_commission) }}
          </div>
          <div class="text-[10px] text-slate-400 mt-0.5">Tích lũy chiết khấu trả lại khách</div>
        </div>
      </div>

      <!-- Commission Table -->
      <div class="rounded-2xl border overflow-hidden" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'">
        <div v-if="isCommissionLoading" class="p-12 text-center text-slate-400 text-xs">
          Đang tính toán bảng kê hoa hồng tháng {{ commissionMonth }}/{{ commissionYear }}...
        </div>

        <div v-else-if="commissionStatements.length === 0" class="p-12 text-center text-slate-400 text-xs">
          Không có khách hàng nào phát sinh đơn hàng hoặc cài đặt hoa hồng trong tháng {{ commissionMonth }}/{{ commissionYear }}.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="uppercase font-bold tracking-wider border-b" :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'">
              <tr>
                <th class="py-3 px-4">Khách Hàng & SĐT</th>
                <th class="py-3 px-4 text-center">Chính Sách</th>
                <th class="py-3 px-4 text-center">Số Đơn</th>
                <th class="py-3 px-4 text-right">Tổng Tiền In (Subtotal)</th>
                <th class="py-3 px-4 text-right">Tiền Khách Trả</th>
                <th class="py-3 px-4 text-right font-black text-emerald-400">Hoa Hồng Tháng Này</th>
                <th class="py-3 px-4 text-center">Thao Tác Đối Soát</th>
              </tr>
            </thead>
            <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
              <tr
                v-for="item in commissionStatements"
                :key="item.customer_id"
                class="hover:bg-brand-gold/5 transition-colors"
                :class="isDarkMode ? 'text-slate-200' : 'text-slate-800'"
              >
                <!-- Customer info -->
                <td class="py-3.5 px-4 font-bold">
                  <div class="flex items-center gap-1.5">
                    <span>{{ item.customer_name }}</span>
                    <span
                      v-if="item.tag"
                      class="px-1.5 py-0.2 rounded text-[9px] font-bold border"
                      :class="getTagBadge(item.tag)"
                    >
                      {{ getTagLabel(item.tag) }}
                    </span>
                  </div>
                  <div class="text-[10px] text-slate-400 font-mono font-normal">
                    {{ item.customer_phone }} {{ item.company_name ? '• ' + item.company_name : '' }}
                  </div>
                </td>

                <!-- Policy -->
                <td class="py-3.5 px-4 text-center">
                  <div class="inline-flex flex-col items-center">
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-black" :class="item.commission_rate > 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400'">
                      {{ item.commission_rate }}%
                    </span>
                    <span class="text-[9px] text-slate-400 mt-0.5">
                      {{ item.commission_type === 'monthly' ? 'Tích lũy tháng' : 'Trừ từng đơn' }}
                    </span>
                  </div>
                </td>

                <!-- Order count -->
                <td class="py-3.5 px-4 text-center font-bold">
                  <button
                    @click="openOrderDetails(item)"
                    class="px-2 py-1 rounded-lg border text-brand-gold hover:bg-brand-gold/10 font-mono transition-colors cursor-pointer"
                    :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
                    title="Bấm để xem danh sách đơn"
                  >
                    {{ item.order_count }} đơn
                  </button>
                </td>

                <!-- Total subtotal -->
                <td class="py-3.5 px-4 text-right font-mono font-bold text-sky-400">
                  {{ formatMoney(item.total_subtotal) }}
                </td>

                <!-- Total billed -->
                <td class="py-3.5 px-4 text-right font-mono">
                  <div class="font-bold">{{ formatMoney(item.total_billed) }}</div>
                  <div v-if="item.direct_discount > 0" class="text-[10px] text-amber-400">
                    Đã trừ ngay: -{{ formatMoney(item.direct_discount) }}
                  </div>
                </td>

                <!-- Monthly commission -->
                <td class="py-3.5 px-4 text-right font-mono font-black text-sm text-emerald-400">
                  {{ formatMoney(item.monthly_commission) }}
                </td>

                <!-- Actions -->
                <td class="py-3.5 px-4 text-center">
                  <div class="flex items-center justify-center gap-1.5">
                    <!-- View order details button -->
                    <button
                      @click="openOrderDetails(item)"
                      class="p-1.5 rounded-lg border text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
                      title="Xem danh sách các đơn trong tháng"
                    >
                      <Eye class="w-4 h-4" />
                    </button>

                    <!-- Copy Zalo message button -->
                    <button
                      @click="copyZaloStatement(item)"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold text-[11px] transition-all cursor-pointer"
                      :class="copySuccessId === item.customer_id
                        ? 'bg-emerald-500 text-slate-950 font-black'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'"
                      title="Sao chép bảng kê gửi Zalo cho khách"
                    >
                      <Check v-if="copySuccessId === item.customer_id" class="w-3.5 h-3.5" />
                      <Copy v-else class="w-3.5 h-3.5" />
                      <span>{{ copySuccessId === item.customer_id ? 'Đã chép!' : 'Chép Zalo' }}</span>
                    </button>

                    <!-- Direct Zalo link -->
                    <a
                      :href="`https://zalo.me/${cleanPhone(item.customer_phone)}`"
                      target="_blank"
                      class="p-1.5 rounded-lg border text-blue-400 hover:bg-blue-500/10 cursor-pointer"
                      :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
                      title="Mở Zalo nhắn tin ngay"
                    >
                      <MessageSquare class="w-4 h-4" />
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- DETAIL MODAL: XEM DANH SÁCH CÁC ĐƠN CỦA KHÁCH TRONG THÁNG -->
    <div
      v-if="isDetailModalOpen && selectedCustomerDetail"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <div
        class="relative w-full max-w-3xl rounded-3xl border shadow-2xl p-6 space-y-4 max-h-[90vh] flex flex-col"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-white' : 'bg-white border-slate-200 text-slate-800'"
      >
        <!-- Modal Header -->
        <div class="flex items-center justify-between pb-3 border-b" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-base font-black text-brand-gold">
                Chi Tiết Đơn Hàng Tháng {{ selectedCustomerDetail.month }}/{{ selectedCustomerDetail.year }}
              </h3>
              <span class="text-xs px-2 py-0.5 rounded-md font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Chiết khấu: {{ selectedCustomerDetail.commission_rate }}%
              </span>
            </div>
            <p class="text-xs text-slate-400 mt-0.5">
              Khách hàng: <span class="font-bold text-white">{{ selectedCustomerDetail.customer_name }}</span> - SĐT: {{ selectedCustomerDetail.customer_phone }}
            </p>
          </div>
          <button @click="isDetailModalOpen = false" class="p-1.5 text-slate-400 hover:text-white cursor-pointer">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Orders Table in Modal -->
        <div class="overflow-y-auto flex-1 rounded-xl border" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'">
          <table class="w-full text-left text-xs">
            <thead class="uppercase font-bold tracking-wider sticky top-0" :class="isDarkMode ? 'bg-[#24303F] text-slate-400' : 'bg-slate-100 text-slate-500'">
              <tr>
                <th class="py-2.5 px-3">Mã Đơn</th>
                <th class="py-2.5 px-3">Ngày Tạo</th>
                <th class="py-2.5 px-3 text-right">Tiền In (Subtotal)</th>
                <th class="py-2.5 px-3 text-right">Khách Trả (Bill)</th>
                <th class="py-2.5 px-3 text-center">Hình Thức</th>
                <th class="py-2.5 px-3 text-right font-black text-emerald-400">Hoa Hồng Đơn</th>
              </tr>
            </thead>
            <tbody class="divide-y" :class="isDarkMode ? 'divide-[#2E3A47]' : 'divide-slate-100'">
              <tr
                v-for="ord in selectedCustomerDetail.orders"
                :key="ord.id"
                class="hover:bg-brand-gold/5"
              >
                <td class="py-2.5 px-3 font-mono font-bold text-brand-gold">
                  #{{ ord.code }}
                </td>
                <td class="py-2.5 px-3 text-slate-400">
                  {{ formatDate(ord.created_at) }}
                </td>
                <td class="py-2.5 px-3 text-right font-mono font-semibold text-sky-400">
                  {{ formatMoney(ord.subtotal) }}
                </td>
                <td class="py-2.5 px-3 text-right font-mono font-semibold">
                  {{ formatMoney(ord.total_amount) }}
                </td>
                <td class="py-2.5 px-3 text-center">
                  <span
                    class="px-2 py-0.5 rounded text-[10px] font-bold"
                    :class="ord.discount_mode === 'monthly_commission' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'"
                  >
                    {{ ord.discount_mode === 'monthly_commission' ? 'Tích lũy tháng' : 'Trừ trực tiếp' }}
                  </span>
                </td>
                <td class="py-2.5 px-3 text-right font-mono font-black text-emerald-400">
                  {{ ord.discount_mode === 'monthly_commission'
                    ? formatMoney(ord.commission_amount || ((ord.subtotal * (selectedCustomerDetail.commission_rate || 0)) / 100))
                    : '0 ₫' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Modal Footer: Summary & Copy Zalo -->
        <div class="pt-3 border-t flex flex-col sm:flex-row items-center justify-between gap-3" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
          <div class="text-xs space-y-0.5">
            <div>
              <span class="text-slate-400">Tổng doanh số in:</span>
              <span class="font-bold text-sky-400 ml-1.5">{{ formatMoney(selectedCustomerDetail.total_subtotal) }}</span>
            </div>
            <div>
              <span class="text-slate-400">Tổng hoa hồng tháng này:</span>
              <span class="font-black text-emerald-400 ml-1.5 text-sm">{{ formatMoney(selectedCustomerDetail.monthly_commission) }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              @click="copyZaloStatement(selectedCustomerDetail)"
              class="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
              :class="copySuccessId === selectedCustomerDetail.customer_id
                ? 'bg-emerald-500 text-slate-950 font-black'
                : 'bg-blue-600 hover:bg-blue-500 text-white'"
            >
              <Check v-if="copySuccessId === selectedCustomerDetail.customer_id" class="w-4 h-4" />
              <Copy v-else class="w-4 h-4" />
              <span>{{ copySuccessId === selectedCustomerDetail.customer_id ? 'Đã sao chép tin nhắn!' : 'Sao chép tin nhắn Zalo' }}</span>
            </button>

            <button
              @click="isDetailModalOpen = false"
              class="px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer"
              :class="isDarkMode ? 'border-[#2E3A47] hover:bg-white/5' : 'border-slate-200 hover:bg-slate-100'"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- CREATE / EDIT MODAL -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <div
        class="relative w-full max-w-2xl rounded-3xl border shadow-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto"
        :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-white' : 'bg-white border-slate-200 text-slate-800'"
      >
        <button @click="closeCustomerModal" class="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white cursor-pointer">
          <X class="w-5 h-5" />
        </button>

        <h3 class="text-base font-black text-brand-gold">
          {{ isEditing ? 'Chỉnh Sửa Khách Hàng' : 'Thêm Mới Khách Hàng' }}
        </h3>

        <form @submit.prevent="submitCustomer" class="space-y-3">
          <div>
            <label class="block text-[11px] text-slate-400 mb-1">Tên Khách Hàng (*)</label>
            <input
              v-model="customerForm.name"
              type="text"
              required
              class="w-full text-xs rounded-xl px-3 py-2 border"
              :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200'"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">Số Điện Thoại (*)</label>
              <input
                v-model="customerForm.phone"
                type="text"
                required
                class="w-full text-xs rounded-xl px-3 py-2 border font-mono font-bold"
                :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200'"
              />
            </div>
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">Phân Loại</label>
              <select
                v-model="customerForm.tag"
                class="w-full text-xs rounded-xl px-3 py-2 border"
                :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200'"
              >
                <option value="vip">Khách VIP</option>
                <option value="bulk">Khách in nhiều</option>
                <option value="regular">Khách thông thường</option>
                <option value="demanding">Khách khó tính</option>
                <option value="care_needed">Cần chăm sóc gấp</option>
              </select>
            </div>
          </div>

          <!-- Section: Chính Sách Chiết Khấu / Hoa Hồng Khách Hàng -->
          <div class="p-3.5 rounded-2xl border space-y-2.5" :class="isDarkMode ? 'bg-[#24303F]/60 border-[#2E3A47]' : 'bg-amber-50/50 border-amber-200/60'">
            <div class="flex items-center gap-1.5 text-xs font-bold text-brand-gold">
              <Percent class="w-3.5 h-3.5" />
              <span>Chính Sách Chiết Khấu & Hoa Hồng (Đại Lý / CTV)</span>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] text-slate-400 mb-1">% Chiết khấu / Hoa hồng</label>
                <div class="relative">
                  <input
                    v-model.number="customerForm.commission_rate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    placeholder="0"
                    class="w-full text-xs rounded-xl px-3 py-2 border font-bold text-emerald-400"
                    :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47]' : 'bg-white border-slate-200'"
                  />
                  <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                </div>
              </div>

              <div>
                <label class="block text-[11px] text-slate-400 mb-1">Cách thức chiết khấu</label>
                <select
                  v-model="customerForm.commission_type"
                  class="w-full text-xs rounded-xl px-3 py-2 border font-medium"
                  :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-white' : 'bg-white border-slate-200 text-slate-800'"
                >
                  <option value="monthly">Tích lũy tính hoa hồng tháng (Đại lý)</option>
                  <option value="per_order">Trừ trực tiếp trên từng đơn</option>
                </select>
              </div>
            </div>

            <p class="text-[10px] text-slate-400 leading-relaxed">
              💡 <span class="text-brand-gold">Tích lũy tháng:</span> Hóa đơn in ấn khách trả đủ giá tiêu chuẩn. Cuối tháng hệ thống tự tổng kết số tiền hoa hồng cần chiết khấu lại cho khách tại Bảng kê hoa hồng.
            </p>
          </div>

          <div>
            <label class="block text-[11px] text-slate-400 mb-1">Địa Chỉ</label>
            <input
              v-model="customerForm.address"
              type="text"
              class="w-full text-xs rounded-xl px-3 py-2 border"
              :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200'"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">Email / Gmail</label>
              <input
                v-model="customerForm.email"
                type="email"
                placeholder="vd: khachhang@gmail.com"
                class="w-full text-xs rounded-xl px-3 py-2 border"
                :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200'"
              />
            </div>
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">Số CCCD / CMND</label>
              <input
                v-model="customerForm.cccd"
                type="text"
                placeholder="vd: 079099xxxxxx"
                class="w-full text-xs rounded-xl px-3 py-2 border font-mono"
                :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200'"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">Công Ty</label>
              <input
                v-model="customerForm.company_name"
                type="text"
                class="w-full text-xs rounded-xl px-3 py-2 border"
                :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200'"
              />
            </div>
            <div>
              <label class="block text-[11px] text-slate-400 mb-1">Mã Số Thuế</label>
              <input
                v-model="customerForm.tax_code"
                type="text"
                class="w-full text-xs rounded-xl px-3 py-2 border"
                :class="isDarkMode ? 'bg-[#24303F] border-[#2E3A47] text-white' : 'bg-slate-50 border-slate-200'"
              />
            </div>
          </div>

          <!-- Section: Giấy Tờ Đính Kèm (Upload / Ctrl+C / Ctrl+V) -->
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <label class="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
                <Paperclip class="w-3.5 h-3.5 text-brand-gold" />
                <span>Giấy Tờ Đính Kèm (CCCD, GPKD, Ảnh / File)</span>
              </label>
              <span class="text-[10px] text-slate-400">
                {{ existingDocuments.length + pendingFiles.length }} file
              </span>
            </div>

            <!-- Drop & Paste Zone -->
            <div
              @click="triggerDocFileInput"
              @dragover.prevent="isDraggingDoc = true"
              @dragleave.prevent="isDraggingDoc = false"
              @drop.prevent="handleDocDrop"
              class="rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer transition-all"
              :class="isDraggingDoc
                ? 'border-brand-gold bg-brand-gold/10'
                : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F]/40 hover:border-brand-gold/60' : 'border-slate-300 bg-slate-50 hover:border-brand-gold')"
            >
              <input
                ref="docFileInput"
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                class="hidden"
                @change="handleDocFileSelect"
              />
              <Upload class="w-5 h-5 mx-auto mb-1.5 text-brand-gold" />
              <div class="text-xs font-bold" :class="isDarkMode ? 'text-slate-200' : 'text-slate-700'">
                Bấm chọn file, kéo thả hoặc nhấn <kbd class="px-1.5 py-0.5 rounded bg-brand-gold/20 text-brand-gold font-mono text-[10px]">Ctrl + V</kbd> để dán ảnh
              </div>
              <div class="text-[10px] text-slate-400 mt-1">
                Hỗ trợ JPG, PNG, WEBP, GIF, PDF, Word, Excel (tối đa 10MB/file) · Chọn ảnh & nhấn <kbd class="px-1 py-0.2 rounded bg-slate-500/20 font-mono text-[10px]">Ctrl + C</kbd> để sao chép
              </div>
            </div>

            <!-- Attached & Pending Files Grid -->
            <div
              v-if="existingDocuments.length > 0 || pendingFiles.length > 0"
              class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1"
            >
              <!-- Existing saved documents -->
              <div
                v-for="doc in existingDocuments"
                :key="'existing-' + doc.id"
                tabindex="0"
                @click="selectedDocKey = 'existing-' + doc.id"
                class="group relative rounded-xl border overflow-hidden transition-all focus:outline-none"
                :class="[
                  selectedDocKey === 'existing-' + doc.id
                    ? 'border-brand-gold ring-1 ring-brand-gold'
                    : (isDarkMode ? 'border-[#2E3A47] bg-[#24303F]' : 'border-slate-200 bg-slate-50')
                ]"
              >
                <div
                  class="aspect-[4/3] flex items-center justify-center overflow-hidden bg-black/20 cursor-pointer"
                  @dblclick="previewDocument(doc, true)"
                >
                  <img
                    v-if="isImageMime(doc.mime) && existingDocUrls[doc.id]"
                    :src="existingDocUrls[doc.id]"
                    :alt="doc.name"
                    class="w-full h-full object-cover"
                  />
                  <div v-else class="flex flex-col items-center gap-1 text-slate-400 p-2">
                    <FileText class="w-7 h-7 text-sky-400" />
                    <span class="text-[9px] uppercase font-bold">{{ getFileExt(doc.name) }}</span>
                  </div>
                </div>
                <div class="p-1.5 flex items-center justify-between gap-1">
                  <div class="min-w-0">
                    <div class="text-[10px] font-semibold truncate" :title="doc.name">{{ doc.name }}</div>
                    <div class="text-[9px] text-slate-400">{{ formatFileSize(doc.size) }}</div>
                  </div>
                  <div class="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      @click.stop="previewDocument(doc, true)"
                      class="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
                      title="Xem / Tải xuống"
                    >
                      <Eye class="w-3 h-3" />
                    </button>
                    <button
                      v-if="isImageMime(doc.mime)"
                      type="button"
                      @click.stop="copyDocImageToClipboard(existingDocUrls[doc.id], doc.name)"
                      class="p-1 rounded hover:bg-white/10 text-sky-400 cursor-pointer"
                      title="Sao chép ảnh (Ctrl+C)"
                    >
                      <Copy class="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      @click.stop="downloadExistingDocument(doc)"
                      class="p-1 rounded hover:bg-white/10 text-emerald-400 cursor-pointer"
                      title="Tải về"
                    >
                      <Download class="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      @click.stop="removeExistingDocument(doc)"
                      class="p-1 rounded hover:bg-red-500/20 text-red-400 cursor-pointer"
                      title="Xóa file"
                    >
                      <Trash2 class="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Newly staged (pending upload) documents -->
              <div
                v-for="(item, idx) in pendingFiles"
                :key="'pending-' + item.uid"
                tabindex="0"
                @click="selectedDocKey = 'pending-' + item.uid"
                class="group relative rounded-xl border overflow-hidden transition-all focus:outline-none"
                :class="[
                  selectedDocKey === 'pending-' + item.uid
                    ? 'border-brand-gold ring-1 ring-brand-gold'
                    : 'border-amber-500/40 bg-amber-500/5'
                ]"
              >
                <span class="absolute top-1 left-1 z-10 px-1.5 py-0.2 rounded text-[8px] font-black uppercase bg-amber-500 text-slate-950">
                  Mới
                </span>
                <div
                  class="aspect-[4/3] flex items-center justify-center overflow-hidden bg-black/20 cursor-pointer"
                  @dblclick="previewDocument(item, false)"
                >
                  <img
                    v-if="item.isImage && item.previewUrl"
                    :src="item.previewUrl"
                    :alt="item.name"
                    class="w-full h-full object-cover"
                  />
                  <div v-else class="flex flex-col items-center gap-1 text-slate-400 p-2">
                    <FileText class="w-7 h-7 text-amber-400" />
                    <span class="text-[9px] uppercase font-bold">{{ getFileExt(item.name) }}</span>
                  </div>
                </div>
                <div class="p-1.5 flex items-center justify-between gap-1">
                  <div class="min-w-0">
                    <div class="text-[10px] font-semibold truncate" :title="item.name">{{ item.name }}</div>
                    <div class="text-[9px] text-slate-400">{{ formatFileSize(item.size) }}</div>
                  </div>
                  <div class="flex items-center gap-0.5 shrink-0">
                    <button
                      v-if="item.isImage"
                      type="button"
                      @click.stop="copyDocImageToClipboard(item.previewUrl, item.name)"
                      class="p-1 rounded hover:bg-white/10 text-sky-400 cursor-pointer"
                      title="Sao chép ảnh (Ctrl+C)"
                    >
                      <Copy class="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      @click.stop="removePendingFile(idx)"
                      class="p-1 rounded hover:bg-red-500/20 text-red-400 cursor-pointer"
                      title="Bỏ chọn"
                    >
                      <X class="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-3 flex justify-end gap-2 border-t" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-100'">
            <button
              type="button"
              @click="closeCustomerModal"
              class="px-4 py-2 rounded-xl text-xs border cursor-pointer"
              :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'"
            >
              Hủy
            </button>
            <button
              type="submit"
              :disabled="isSubmitting"
              class="px-5 py-2 rounded-xl text-xs font-bold bg-brand-gold text-slate-950 hover:bg-amber-400 cursor-pointer disabled:opacity-60"
            >
              {{ isSubmitting ? 'Đang lưu...' : 'Lưu Khách Hàng' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- LIGHTBOX PREVIEW MODAL FOR DOCUMENTS -->
    <div
      v-if="previewDoc"
      class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
      @click.self="closePreviewDoc"
    >
      <div class="relative max-w-4xl w-full max-h-[90vh] flex flex-col rounded-2xl border overflow-hidden" :class="isDarkMode ? 'bg-[#1C2434] border-[#2E3A47] text-white' : 'bg-white border-slate-200 text-slate-800'">
        <div class="flex items-center justify-between px-4 py-3 border-b" :class="isDarkMode ? 'border-[#2E3A47]' : 'border-slate-200'">
          <div class="text-xs font-bold truncate pr-4">{{ previewDoc.name }}</div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              v-if="previewDoc.isImage"
              type="button"
              @click="copyDocImageToClipboard(previewDoc.url, previewDoc.name)"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 cursor-pointer"
            >
              <Copy class="w-3.5 h-3.5" />
              <span>Copy ảnh</span>
            </button>
            <button
              type="button"
              @click="closePreviewDoc"
              class="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>
        <div class="flex-1 overflow-auto flex items-center justify-center p-4 bg-black/40">
          <img v-if="previewDoc.isImage" :src="previewDoc.url" :alt="previewDoc.name" class="max-w-full max-h-[75vh] object-contain rounded-lg" />
          <iframe v-else-if="previewDoc.mime === 'application/pdf'" :src="previewDoc.url" class="w-full h-[75vh] rounded-lg bg-white" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import {
  Users,
  UserPlus,
  HeartHandshake,
  Search,
  MessageSquare,
  Edit3,
  Trash2,
  X,
  Percent,
  Receipt,
  Copy,
  Check,
  Eye,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  Upload,
  FileText,
  Download
} from 'lucide-vue-next'
import { api } from '../../../services/api'
import { useAdminTheme } from '../../../composables/useAdminTheme'
import { swalToast, swalError, swalDelete } from '../../../utils/swal'

const { isDarkMode } = useAdminTheme()

const activeTab = ref('directory')
const customers = ref([])
const careList = ref([])
const isLoading = ref(false)
const isCareLoading = ref(false)
const searchQuery = ref('')
const tagFilter = ref('')
const careDays = ref(15)

// Modal State
const isModalOpen = ref(false)
const isEditing = ref(false)
const isSubmitting = ref(false)
const editingId = ref(null)
const customerForm = reactive({
  name: '',
  phone: '',
  email: '',
  cccd: '',
  address: '',
  company_name: '',
  tax_code: '',
  tag: 'regular',
  commission_rate: 0,
  commission_type: 'monthly'
})

// Documents upload / paste / copy state
const docFileInput = ref(null)
const isDraggingDoc = ref(false)
const existingDocuments = ref([])
const existingDocUrls = reactive({})
const pendingFiles = ref([])
const selectedDocKey = ref(null)
const previewDoc = ref(null)
let pendingUidCounter = 1

// Tab 3: Commission Statement State
const commissionMonth = ref(new Date().getMonth() + 1)
const commissionYear = ref(new Date().getFullYear())
const commissionStatements = ref([])
const commissionSummary = ref(null)
const isCommissionLoading = ref(false)
const commissionSearch = ref('')
const selectedCustomerDetail = ref(null)
const isDetailModalOpen = ref(false)
const copySuccessId = ref(null)

const isThisMonth = computed(() => {
  const now = new Date()
  return commissionMonth.value === (now.getMonth() + 1) && commissionYear.value === now.getFullYear()
})

function switchTab(tab) {
  activeTab.value = tab
  if (tab === 'commission') {
    fetchCommissionStatements()
  }
}

async function fetchCustomers() {
  isLoading.value = true
  try {
    const params = {}
    if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
    if (tagFilter.value) params.tag = tagFilter.value

    const res = await api.getErpCustomers(params)
    if (res.data) {
      customers.value = res.data.data || []
    }
  } catch (err) {
    console.error('Failed to load customers', err)
  } finally {
    isLoading.value = false
  }
}

async function fetchCareList() {
  isCareLoading.value = true
  try {
    const res = await api.getErpDailyCare(careDays.value)
    if (res.data) {
      careList.value = res.data
    }
  } catch (err) {
    console.error('Failed to load care list', err)
  } finally {
    isCareLoading.value = false
  }
}

async function fetchCommissionStatements() {
  isCommissionLoading.value = true
  try {
    const params = {
      month: commissionMonth.value,
      year: commissionYear.value
    }
    if (commissionSearch.value.trim()) {
      params.search = commissionSearch.value.trim()
    }
    const res = await api.getErpCustomerCommissionStatement(params)
    if (res.data) {
      commissionStatements.value = res.data
      commissionSummary.value = res.summary
    }
  } catch (err) {
    console.error('Failed to fetch commission statements', err)
  } finally {
    isCommissionLoading.value = false
  }
}

function setCommissionMonth(delta) {
  let m = commissionMonth.value + delta
  let y = commissionYear.value
  if (m > 12) {
    m = 1
    y += 1
  } else if (m < 1) {
    m = 12
    y -= 1
  }
  commissionMonth.value = m
  commissionYear.value = y
  fetchCommissionStatements()
}

function setThisMonth() {
  const now = new Date()
  commissionMonth.value = now.getMonth() + 1
  commissionYear.value = now.getFullYear()
  fetchCommissionStatements()
}

function openOrderDetails(item) {
  selectedCustomerDetail.value = item
  isDetailModalOpen.value = true
}

function copyZaloStatement(item) {
  const text = `*BẢNG KÊ CHIẾT KHẤU & HOA HỒNG THÁNG ${item.month}/${item.year}*
Kính gửi: ${item.customer_name}${item.company_name ? ' - ' + item.company_name : ''}
Số điện thoại: ${item.customer_phone}
---------------------------------
- Số lượng đơn hoàn thành: ${item.order_count} đơn
- Tổng doanh số in: ${formatMoney(item.total_subtotal)}
- Mức chiết khấu / hoa hồng: ${item.commission_rate}%
- TỔNG HOA HỒNG THÁNG NÀY: ${formatMoney(item.monthly_commission)}
---------------------------------
Anh/chị vui lòng kiểm tra và gửi lại số tài khoản để In Ấn Nhật Nguyên chuyển khoản đối soát nhé. Trân trọng cảm ơn!`

  navigator.clipboard.writeText(text).then(() => {
    copySuccessId.value = item.customer_id
    setTimeout(() => {
      if (copySuccessId.value === item.customer_id) copySuccessId.value = null
    }, 2500)
  })
}

function cleanupDocUrls() {
  Object.values(existingDocUrls).forEach(url => {
    if (url) URL.revokeObjectURL(url)
  })
  Object.keys(existingDocUrls).forEach(k => delete existingDocUrls[k])
  pendingFiles.value.forEach(item => {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
  })
  pendingFiles.value = []
  selectedDocKey.value = null
}

function closeCustomerModal() {
  isModalOpen.value = false
  cleanupDocUrls()
  existingDocuments.value = []
}

function closePreviewDoc() {
  previewDoc.value = null
}

function openCreateModal() {
  cleanupDocUrls()
  isEditing.value = false
  editingId.value = null
  customerForm.name = ''
  customerForm.phone = ''
  customerForm.email = ''
  customerForm.cccd = ''
  customerForm.address = ''
  customerForm.company_name = ''
  customerForm.tax_code = ''
  customerForm.tag = 'regular'
  customerForm.commission_rate = 0
  customerForm.commission_type = 'monthly'
  existingDocuments.value = []
  isModalOpen.value = true
}

function editCustomer(c) {
  cleanupDocUrls()
  isEditing.value = true
  editingId.value = c.id
  customerForm.name = c.name
  customerForm.phone = c.phone
  customerForm.email = c.email || ''
  customerForm.cccd = c.cccd || ''
  customerForm.address = c.address || ''
  customerForm.company_name = c.company_name || ''
  customerForm.tax_code = c.tax_code || ''
  customerForm.tag = c.tag || 'regular'
  customerForm.commission_rate = Number(c.commission_rate) || 0
  customerForm.commission_type = c.commission_type || 'monthly'
  existingDocuments.value = Array.isArray(c.documents) ? [...c.documents] : []
  isModalOpen.value = true
  loadExistingDocThumbnails(c.id, existingDocuments.value)
}

async function loadExistingDocThumbnails(customerId, docs) {
  for (const doc of docs) {
    if (!isImageMime(doc.mime) || existingDocUrls[doc.id]) continue
    try {
      const blob = await api.fetchErpCustomerDocumentBlob(customerId, doc.id, true)
      if (!isModalOpen.value || editingId.value !== customerId) return
      existingDocUrls[doc.id] = URL.createObjectURL(blob)
    } catch {
      // Ignore thumbnail error
    }
  }
}

function triggerDocFileInput() {
  docFileInput.value?.click()
}

function addPendingFiles(fileList) {
  const allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'doc', 'docx', 'xls', 'xlsx']
  const maxBytes = 10 * 1024 * 1024
  let added = 0
  let skipped = 0

  for (const rawFile of Array.from(fileList || [])) {
    let file = rawFile
    let ext = getFileExt(file.name)
    if (!ext && file.type) {
      const mimeMap = {
        'image/png': 'png',
        'image/jpeg': 'jpg',
        'image/webp': 'webp',
        'image/gif': 'gif',
        'application/pdf': 'pdf'
      }
      ext = mimeMap[file.type] || ''
      if (ext) {
        const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
        file = new File([rawFile], `giay-to-${ts}.${ext}`, { type: file.type })
      }
    }

    if (!allowedExts.includes(ext) || file.size > maxBytes) {
      skipped++
      continue
    }

    const isImage = isImageMime(file.type) || ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)
    pendingFiles.value.push({
      uid: pendingUidCounter++,
      file,
      name: file.name || `giay-to.${ext}`,
      size: file.size,
      mime: file.type || (isImage ? `image/${ext === 'jpg' ? 'jpeg' : ext}` : 'application/octet-stream'),
      isImage,
      previewUrl: isImage ? URL.createObjectURL(file) : null
    })
    added++
  }

  if (added > 0) {
    swalToast(`Đã thêm ${added} file giấy tờ`)
  }
  if (skipped > 0) {
    swalError('Một số file bị bỏ qua', 'Chỉ nhận ảnh/PDF/Word/Excel và tối đa 10MB mỗi file.')
  }
}

function handleDocFileSelect(event) {
  addPendingFiles(event.target.files)
  event.target.value = ''
}

function handleDocDrop(event) {
  isDraggingDoc.value = false
  if (event.dataTransfer?.files?.length) {
    addPendingFiles(event.dataTransfer.files)
  }
}

function removePendingFile(idx) {
  const item = pendingFiles.value[idx]
  if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl)
  if (item && selectedDocKey.value === 'pending-' + item.uid) {
    selectedDocKey.value = null
  }
  pendingFiles.value.splice(idx, 1)
}

async function removeExistingDocument(doc) {
  const confirmed = await swalDelete(`giấy tờ [${doc.name}]`)
  if (!confirmed) return
  try {
    await api.deleteErpCustomerDocument(editingId.value, doc.id)
    if (existingDocUrls[doc.id]) {
      URL.revokeObjectURL(existingDocUrls[doc.id])
      delete existingDocUrls[doc.id]
    }
    existingDocuments.value = existingDocuments.value.filter(d => d.id !== doc.id)
    swalToast('Đã xóa giấy tờ')
    fetchCustomers()
  } catch (err) {
    swalError('Không thể xóa giấy tờ', err.message || 'Vui lòng thử lại')
  }
}

async function downloadExistingDocument(doc) {
  try {
    const blob = await api.fetchErpCustomerDocumentBlob(editingId.value, doc.id, false)
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = doc.name || 'giay-to'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (err) {
    swalError('Không thể tải file', err.message || 'Vui lòng kiểm tra quyền truy cập')
  }
}

async function previewDocument(doc, isExisting) {
  try {
    if (isExisting) {
      let url = existingDocUrls[doc.id]
      const mime = doc.mime || ''
      const isImg = isImageMime(mime)
      if (!isImg && mime !== 'application/pdf') {
        await downloadExistingDocument(doc)
        return
      }
      if (!url) {
        const blob = await api.fetchErpCustomerDocumentBlob(editingId.value, doc.id, true)
        url = URL.createObjectURL(blob)
        if (isImg) existingDocUrls[doc.id] = url
      }
      previewDoc.value = { name: doc.name, url, mime, isImage: isImg }
    } else {
      if (!doc.isImage && doc.mime !== 'application/pdf') return
      const url = doc.previewUrl || URL.createObjectURL(doc.file)
      previewDoc.value = { name: doc.name, url, mime: doc.mime, isImage: doc.isImage }
    }
  } catch (err) {
    swalError('Không thể mở xem trước', err.message || 'Vui lòng thử lại')
  }
}

async function copyDocImageToClipboard(imageUrl, name = 'ảnh') {
  if (!imageUrl) {
    swalToast('Ảnh đang tải, vui lòng thử lại sau giây lát')
    return
  }
  try {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
      img.src = imageUrl
    })
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const pngBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!pngBlob) throw new Error('Không tạo được ảnh PNG')
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })])
    swalToast(`Đã sao chép ảnh [${name}] (Ctrl+V để dán)`)
  } catch {
    swalError('Không thể sao chép ảnh', 'Trình duyệt không hỗ trợ copy ảnh trực tiếp hoặc cần HTTPS.')
  }
}

function handleModalPaste(event) {
  if (!isModalOpen.value) return
  const items = event.clipboardData?.items
  if (!items) return

  const pastedFiles = []
  for (const item of Array.from(items)) {
    if (item.kind === 'file') {
      const f = item.getAsFile()
      if (f) pastedFiles.push(f)
    }
  }

  if (pastedFiles.length > 0) {
    event.preventDefault()
    addPendingFiles(pastedFiles)
  }
}

function handleModalCopy(event) {
  if (!isModalOpen.value || !selectedDocKey.value) return
  const activeTag = document.activeElement?.tagName?.toLowerCase()
  if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return
  if (window.getSelection()?.toString()) return

  const key = selectedDocKey.value
  if (key.startsWith('existing-')) {
    const id = key.slice('existing-'.length)
    const doc = existingDocuments.value.find(d => d.id === id)
    if (doc && isImageMime(doc.mime) && existingDocUrls[doc.id]) {
      event.preventDefault()
      copyDocImageToClipboard(existingDocUrls[doc.id], doc.name)
    }
  } else if (key.startsWith('pending-')) {
    const uid = Number(key.slice('pending-'.length))
    const item = pendingFiles.value.find(p => p.uid === uid)
    if (item && item.isImage && item.previewUrl) {
      event.preventDefault()
      copyDocImageToClipboard(item.previewUrl, item.name)
    }
  }
}

function isImageMime(mime) {
  return typeof mime === 'string' && mime.startsWith('image/')
}

function getFileExt(name) {
  const parts = String(name || '').split('.')
  return parts.length > 1 ? parts.pop().toLowerCase() : ''
}

function formatFileSize(bytes) {
  const n = Number(bytes) || 0
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

async function submitCustomer() {
  if (isSubmitting.value) return
  isSubmitting.value = true
  try {
    if (isEditing.value) {
      await api.updateErpCustomer(editingId.value, { ...customerForm })
      if (pendingFiles.value.length > 0) {
        const fd = new FormData()
        pendingFiles.value.forEach(item => fd.append('documents[]', item.file))
        await api.uploadErpCustomerDocuments(editingId.value, fd)
      }
    } else if (pendingFiles.value.length > 0) {
      const fd = new FormData()
      Object.entries(customerForm).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== '') {
          fd.append(k, v)
        }
      })
      pendingFiles.value.forEach(item => fd.append('documents[]', item.file))
      await api.createErpCustomer(fd)
    } else {
      await api.createErpCustomer({ ...customerForm })
    }
    closeCustomerModal()
    swalToast('Đã lưu thông tin khách hàng')
    fetchCustomers()
    if (activeTab.value === 'commission') {
      fetchCommissionStatements()
    }
  } catch (err) {
    swalError('Lỗi khi lưu khách hàng', err.message || 'Không thể lưu')
  } finally {
    isSubmitting.value = false
  }
}

async function deleteCustomer(c) {
  const confirmed = await swalDelete(`khách hàng [${c.name}]`)
  if (confirmed) {
    try {
      await api.deleteErpCustomer(c.id)
      swalToast(`Đã xóa khách hàng [${c.name}]`)
      fetchCustomers()
      if (activeTab.value === 'commission') {
        fetchCommissionStatements()
      }
    } catch (err) {
      swalError('Lỗi khi xóa', err.message || 'Không thể xóa khách hàng')
    }
  }
}

function cleanPhone(p) {
  return (p || '').replace(/\D/g, '')
}

function formatMoney(num) {
  if (!num) return '0 ₫'
  return new Intl.NumberFormat('vi-VN').format(Math.round(num)) + ' ₫'
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`
}

function getTagLabel(tag) {
  switch (tag) {
    case 'vip': return 'Khách VIP'
    case 'bulk': return 'In nhiều'
    case 'demanding': return 'Khó tính'
    case 'care_needed': return 'Cần chăm sóc'
    default: return 'Thông thường'
  }
}

function getTagBadge(tag) {
  switch (tag) {
    case 'vip': return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    case 'bulk': return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    case 'demanding': return 'bg-red-500/10 text-red-400 border-red-500/20'
    case 'care_needed': return 'bg-purple-500/10 text-purple-400 border-purple-500/20'
    default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20'
  }
}

onMounted(() => {
  fetchCustomers()
  fetchCareList()
  window.addEventListener('paste', handleModalPaste)
  window.addEventListener('copy', handleModalCopy)
})

onUnmounted(() => {
  window.removeEventListener('paste', handleModalPaste)
  window.removeEventListener('copy', handleModalCopy)
  cleanupDocUrls()
})
</script>
