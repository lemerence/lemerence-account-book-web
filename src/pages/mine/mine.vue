<template>
  <view class="page">
    <view class="profile">
      <view class="avatar">鲨</view>
      <view>
        <text class="name">小鲨记账</text>
        <text class="desc">个人账本</text>
      </view>
    </view>

    <view class="section-title">账本设置</view>
    <view class="panel menu">
      <view class="menu-row">
        <text>分类管理</text>
        <text class="muted">默认分类</text>
      </view>
      <view class="menu-row">
        <text>预算设置</text>
        <text class="muted">待接入</text>
      </view>
      <view class="menu-row">
        <text>语音识别</text>
        <text class="muted">文本解析</text>
      </view>
      <view class="menu-row">
        <text>数据同步</text>
        <text class="muted">本地开发</text>
      </view>
    </view>
  </view>
</template>

<script setup>
</script>

<style lang="scss" scoped>
.profile {
  padding: 34rpx;
  border-radius: 30rpx;
  background: linear-gradient(135deg, #2f67d8, #123f99);
  color: #ffffff;
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 42rpx;
  font-weight: 800;
}

.name,
.desc {
  display: block;
}

.name {
  font-size: 36rpx;
  font-weight: 800;
}

.desc {
  margin-top: 10rpx;
  font-size: 24rpx;
  opacity: 0.75;
}

.menu {
  padding: 0 26rpx;
}

.menu-row {
  min-height: 96rpx;
  border-bottom: 1rpx solid #edf2fb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  font-weight: 700;
}

.menu-row:last-child {
  border-bottom: 0;
}
</style>
