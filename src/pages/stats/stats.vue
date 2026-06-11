<template>
  <view class="page">
    <view class="overview panel">
      <view>
        <text class="label">本月收入</text>
        <text class="amount amount-income">¥{{ money(summary.monthIncome) }}</text>
      </view>
      <view>
        <text class="label">本月支出</text>
        <text class="amount amount-expense">¥{{ money(summary.monthExpense) }}</text>
      </view>
    </view>

    <view class="section-title">分类排行</view>
    <view class="panel rank-panel">
      <view v-if="ranking.length === 0" class="empty">暂无统计</view>
      <view v-for="item in ranking" :key="item.name" class="rank-row">
        <view class="rank-main">
          <text class="rank-name">{{ item.name }}</text>
          <view class="bar">
            <view class="bar-inner" :style="{ width: item.percent + '%' }"></view>
          </view>
        </view>
        <text class="rank-amount">¥{{ money(item.amount) }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { api } from '../../services/api'
import { money } from '../../services/format'

const summary = reactive({
  monthIncome: 0,
  monthExpense: 0
})
const records = ref([])

const ranking = computed(() => {
  const totals = new Map()
  records.value
    .filter((record) => record.type === 'EXPENSE')
    .forEach((record) => {
      totals.set(record.categoryName, (totals.get(record.categoryName) || 0) + Number(record.amount))
    })
  const max = Math.max(...totals.values(), 0)
  return [...totals.entries()]
    .map(([name, amount]) => ({
      name,
      amount,
      percent: max ? Math.round((amount / max) * 100) : 0
    }))
    .sort((a, b) => b.amount - a.amount)
})

onShow(loadData)

async function loadData() {
  try {
    Object.assign(summary, await api.getDashboardSummary())
    records.value = await api.listTransactions()
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.overview {
  padding: 32rpx;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.label,
.amount {
  display: block;
}

.label {
  color: #71809a;
  font-size: 26rpx;
}

.amount {
  margin-top: 12rpx;
  font-size: 42rpx;
  font-weight: 800;
}

.rank-panel {
  padding: 8rpx 24rpx;
}

.rank-row {
  min-height: 110rpx;
  border-bottom: 1rpx solid #edf2fb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.rank-row:last-child {
  border-bottom: 0;
}

.rank-main {
  flex: 1;
}

.rank-name {
  font-size: 28rpx;
  font-weight: 700;
}

.bar {
  margin-top: 16rpx;
  height: 12rpx;
  border-radius: 8rpx;
  background: #e7eefb;
  overflow: hidden;
}

.bar-inner {
  height: 100%;
  border-radius: 8rpx;
  background: #1d55b7;
}

.rank-amount {
  color: #e15b54;
  font-size: 28rpx;
  font-weight: 800;
}

.empty {
  padding: 80rpx 0;
  text-align: center;
  color: #8390a4;
}
</style>
