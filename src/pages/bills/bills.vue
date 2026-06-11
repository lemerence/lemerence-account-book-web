<template>
  <view class="page">
    <view class="filter panel">
      <view :class="['filter-item', !currentType && 'active']" @tap="currentType = ''">全部</view>
      <view :class="['filter-item', currentType === 'EXPENSE' && 'active']" @tap="currentType = 'EXPENSE'">支出</view>
      <view :class="['filter-item', currentType === 'INCOME' && 'active']" @tap="currentType = 'INCOME'">收入</view>
    </view>

    <view class="records panel">
      <view v-if="records.length === 0" class="empty">暂无账单</view>
      <view v-for="record in records" :key="record.id" class="record-row">
        <view>
          <text class="record-title">{{ record.projectName || record.categoryName }}</text>
          <text class="record-meta">{{ record.recordDate }} · {{ record.categoryName }} · {{ record.source === 'voice' ? '语音' : '手动' }}</text>
        </view>
        <text :class="amountClass(record.type)">{{ record.type === 'INCOME' ? '+' : '-' }}¥{{ money(record.amount) }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { api } from '../../services/api'
import { amountClass, money } from '../../services/format'

const currentType = ref('')
const records = ref([])

onShow(loadRecords)
watch(currentType, loadRecords)

async function loadRecords() {
  try {
    records.value = await api.listTransactions({ type: currentType.value })
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.filter {
  padding: 8rpx;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8rpx;
}

.filter-item {
  height: 72rpx;
  border-radius: 36rpx;
  color: #476084;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 700;
}

.filter-item.active {
  background: #1d55b7;
  color: #ffffff;
}

.records {
  margin-top: 24rpx;
  padding: 8rpx 24rpx;
}

.record-row {
  min-height: 104rpx;
  border-bottom: 1rpx solid #edf2fb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  font-weight: 700;
}

.record-row:last-child {
  border-bottom: 0;
}

.record-title,
.record-meta {
  display: block;
}

.record-meta {
  margin-top: 8rpx;
  color: #8390a4;
  font-size: 22rpx;
  font-weight: 500;
}

.empty {
  padding: 80rpx 0;
  text-align: center;
  color: #8390a4;
}
</style>
