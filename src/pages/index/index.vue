<template>
  <view class="page">
    <view class="hero">
      <view>
        <text class="hello">今天也要轻松记账</text>
        <text class="date">{{ todayText }}</text>
      </view>
      <view class="balance">
        <text class="balance-label">本月结余</text>
        <text class="balance-number">¥{{ money(summary.balance) }}</text>
      </view>
    </view>

    <view class="summary-grid">
      <view class="summary-item panel">
        <text class="muted">本月收入</text>
        <text class="amount-income">¥{{ money(summary.monthIncome) }}</text>
      </view>
      <view class="summary-item panel">
        <text class="muted">本月支出</text>
        <text class="amount-expense">¥{{ money(summary.monthExpense) }}</text>
      </view>
      <view class="summary-item panel">
        <text class="muted">今日支出</text>
        <text>¥{{ money(summary.todayExpense) }}</text>
      </view>
    </view>

    <view class="voice-entry" @tap="goVoice">
      <text class="voice-icon">语</text>
      <text class="voice-title">语音记一笔</text>
      <text class="voice-subtitle">例如：昨天买菜花了36块5</text>
    </view>

    <view class="quick-grid">
      <view class="quick-item" @tap="goAdd('EXPENSE')">支出</view>
      <view class="quick-item" @tap="goAdd('INCOME')">收入</view>
      <view class="quick-item" @tap="goBills">账单</view>
      <view class="quick-item" @tap="goStats">统计</view>
    </view>

    <view class="section-title">最近流水</view>
    <view class="panel records">
      <view v-if="summary.recentRecords.length === 0" class="empty">还没有记录，先记一笔吧</view>
      <view v-for="record in summary.recentRecords" :key="record.id" class="record-row">
        <view>
          <text class="record-title">{{ record.projectName || record.categoryName }}</text>
          <text class="record-meta">{{ record.recordDate }} · {{ record.categoryName }}</text>
        </view>
        <text :class="amountClass(record.type)">{{ record.type === 'INCOME' ? '+' : '-' }}¥{{ money(record.amount) }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { api } from '../../services/api'
import { amountClass, money } from '../../services/format'

const summary = reactive({
  monthIncome: 0,
  monthExpense: 0,
  balance: 0,
  todayExpense: 0,
  recentRecords: []
})

const todayText = computed(() => {
  const date = new Date()
  return `${date.getMonth() + 1}月${date.getDate()}日`
})

onShow(loadSummary)

async function loadSummary() {
  try {
    const data = await api.getDashboardSummary()
    Object.assign(summary, data)
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

function goVoice() {
  uni.navigateTo({ url: '/pages/voice/voice' })
}

function goAdd(type) {
  uni.navigateTo({ url: `/pages/add/add?type=${type}` })
}

function goBills() {
  uni.switchTab({ url: '/pages/bills/bills' })
}

function goStats() {
  uni.switchTab({ url: '/pages/stats/stats' })
}
</script>

<style lang="scss" scoped>
.hero {
  padding: 34rpx;
  border-radius: 28rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #2f67d8, #123f99);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.hello,
.date,
.balance-label,
.balance-number,
.voice-title,
.voice-subtitle,
.record-title,
.record-meta {
  display: block;
}

.hello {
  font-size: 34rpx;
  font-weight: 700;
}

.date {
  margin-top: 14rpx;
  font-size: 26rpx;
  opacity: 0.8;
}

.balance {
  text-align: right;
}

.balance-label {
  font-size: 24rpx;
  opacity: 0.75;
}

.balance-number {
  margin-top: 12rpx;
  font-size: 42rpx;
  font-weight: 800;
}

.summary-grid {
  margin-top: 22rpx;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18rpx;
}

.summary-item {
  padding: 22rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  font-size: 28rpx;
  font-weight: 700;
}

.voice-entry {
  margin-top: 26rpx;
  padding: 34rpx;
  border-radius: 30rpx;
  background: #ffffff;
  border: 2rpx solid #c6d8fb;
  text-align: center;
}

.voice-icon {
  width: 72rpx;
  height: 72rpx;
  margin: 0 auto;
  border-radius: 50%;
  background: #1d55b7;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  font-weight: 800;
}

.voice-title {
  margin-top: 12rpx;
  color: #174dba;
  font-size: 38rpx;
  font-weight: 800;
}

.voice-subtitle {
  margin-top: 10rpx;
  color: #71809a;
  font-size: 24rpx;
}

.quick-grid {
  margin-top: 24rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
}

.quick-item {
  height: 92rpx;
  border-radius: 18rpx;
  background: #eaf2ff;
  color: #1d55b7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 700;
}

.records {
  padding: 8rpx 24rpx;
}

.record-row {
  min-height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #edf2fb;
  font-size: 28rpx;
  font-weight: 700;
}

.record-row:last-child {
  border-bottom: 0;
}

.record-meta {
  margin-top: 8rpx;
  color: #8390a4;
  font-size: 22rpx;
  font-weight: 500;
}

.empty {
  padding: 60rpx 0;
  text-align: center;
  color: #8390a4;
}
</style>
