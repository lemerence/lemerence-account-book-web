<template>
  <view class="page">
    <view class="type-switch">
      <view :class="['switch-item', form.type === 'EXPENSE' && 'active']" @tap="form.type = 'EXPENSE'">支出</view>
      <view :class="['switch-item', form.type === 'INCOME' && 'active']" @tap="form.type = 'INCOME'">收入</view>
    </view>

    <view class="amount-box panel">
      <text class="amount-label">金额</text>
      <input v-model="form.amount" class="amount-input" type="digit" placeholder="0.00" />
    </view>

    <view class="section-title">分类</view>
    <view class="category-grid">
      <view
        v-for="category in filteredCategories"
        :key="category.id"
        :class="['category-item', form.categoryId === category.id && 'selected']"
        @tap="selectCategory(category)"
      >
        {{ category.name }}
      </view>
    </view>

    <view class="form-panel panel">
      <view class="form-row">
        <text>日期</text>
        <picker mode="date" :value="form.recordDate" @change="form.recordDate = $event.detail.value">
          <text class="value">{{ form.recordDate }}</text>
        </picker>
      </view>
      <view class="form-row">
        <text>项目</text>
        <input v-model="form.projectName" class="text-input" placeholder="例如：买菜、交通" />
      </view>
      <view class="form-row">
        <text>备注</text>
        <input v-model="form.remark" class="text-input" placeholder="选填" />
      </view>
    </view>

    <view class="primary-button submit" @tap="submit">保存</view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api, formatDate } from '../../services/api'

const categories = ref([])
const form = reactive({
  type: 'EXPENSE',
  amount: '',
  categoryId: null,
  categoryName: '',
  recordDate: formatDate(new Date()),
  projectName: '',
  remark: '',
  source: 'manual',
  rawText: '',
  confidence: 1
})

const filteredCategories = computed(() => categories.value.filter((item) => item.type === form.type))

onLoad(async (options) => {
  if (options?.type) {
    form.type = options.type
  }
  await loadCategories()
})

async function loadCategories() {
  categories.value = await api.getCategories()
  const first = filteredCategories.value[0]
  if (first) {
    selectCategory(first)
  }
}

function selectCategory(category) {
  form.categoryId = category.id
  form.categoryName = category.name
  if (!form.projectName) {
    form.projectName = category.name
  }
}

async function submit() {
  if (!Number(form.amount)) {
    uni.showToast({ title: '请输入金额', icon: 'none' })
    return
  }
  try {
    await api.createTransaction({
      ...form,
      amount: Number(form.amount)
    })
    uni.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 500)
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.type-switch {
  height: 88rpx;
  padding: 8rpx;
  border-radius: 48rpx;
  background: #dfeaff;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8rpx;
}

.switch-item {
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #476084;
  font-size: 30rpx;
  font-weight: 700;
}

.switch-item.active {
  background: #ffffff;
  color: #1d55b7;
}

.amount-box {
  margin-top: 28rpx;
  padding: 30rpx;
}

.amount-label {
  display: block;
  color: #71809a;
  font-size: 26rpx;
}

.amount-input {
  margin-top: 18rpx;
  height: 90rpx;
  color: #10203f;
  font-size: 60rpx;
  font-weight: 800;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
}

.category-item {
  height: 82rpx;
  border-radius: 18rpx;
  background: #ffffff;
  color: #30415f;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  font-weight: 700;
  border: 2rpx solid #dce8fb;
}

.category-item.selected {
  background: #1d55b7;
  color: #ffffff;
  border-color: #1d55b7;
}

.form-panel {
  margin-top: 28rpx;
  padding: 0 26rpx;
}

.form-row {
  min-height: 96rpx;
  border-bottom: 1rpx solid #edf2fb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  font-weight: 700;
}

.form-row:last-child {
  border-bottom: 0;
}

.value,
.text-input {
  width: 440rpx;
  text-align: right;
  color: #30415f;
  font-size: 28rpx;
}

.submit {
  margin-top: 36rpx;
}
</style>
