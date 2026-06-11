<template>
  <slot />
</template>

<style lang="scss">
page {
  min-height: 100%;
  background: #f4f8ff;
  color: #10203f;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 28rpx;
}

.section-title {
  margin: 28rpx 0 18rpx;
  font-size: 34rpx;
  font-weight: 700;
}

.muted {
  color: #71809a;
}

.panel {
  background: #ffffff;
  border: 1rpx solid #dce8fb;
  border-radius: 16rpx;
  box-shadow: 0 12rpx 32rpx rgba(32, 86, 170, 0.08);
}

.primary-button {
  height: 92rpx;
  border-radius: 46rpx;
  background: linear-gradient(135deg, #2f67d8, #174dba);
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.secondary-button {
  height: 84rpx;
  border-radius: 42rpx;
  background: #eaf2ff;
  color: #1d55b7;
  font-size: 30rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.amount-income {
  color: #1b9a68;
}

.amount-expense {
  color: #e15b54;
}
</style>
