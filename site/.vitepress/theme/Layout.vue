<script setup lang="ts">
import DefaultTheme from 'vitepress/theme-without-fonts'
import { useData } from 'vitepress'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const { page, frontmatter, isDark } = useData()

const progress = ref(0)
const showProgress = ref(false)

function toggleTheme() {
  isDark.value = !isDark.value
}

function updateProgress() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const docEl = document.documentElement
  const docHeight = docEl.scrollHeight
  const winHeight = window.innerHeight
  const scrollable = docHeight - winHeight
  showProgress.value = docHeight > winHeight * 1.35
  if (scrollable <= 0) {
    progress.value = 0
    return
  }
  const ratio = (window.scrollY / scrollable) * 100
  progress.value = Math.min(100, Math.max(0, ratio))
}

function formatDate(raw: unknown): string {
  if (!raw) return ''
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10)
  }
  const text = String(raw).trim()
  const match = text.match(/^\d{4}-\d{2}-\d{2}/)
  return match ? match[0] : text
}

const articleMeta = computed(() => {
  const path = page.value.relativePath
  if (!path.startsWith('blog/') || path.endsWith('index.md')) return null

  let category = '技术博客'
  if (path.startsWith('blog/eventlogref-')) {
    category = 'EventLog 参考'
  } else if (path.startsWith('blog/performance/')) {
    category = '性能优化'
  } else if (path.includes('eventlog')) {
    category = '系统日志'
  } else if (path.includes('binder')) {
    category = 'Binder IPC'
  } else if (path.includes('input') || path.includes('surfacecontrol')) {
    category = '输入与图形'
  } else if (path.includes('qualcomm')) {
    category = '源码准备'
  }

  return {
    category,
    date: formatDate(frontmatter.value.date)
  }
})

watch(
  isDark,
  (dark) => {
    if (typeof document === 'undefined') return
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#161614' : '#faf9f5')
  },
  { immediate: true }
)

watch(
  () => page.value.relativePath,
  () => {
    if (typeof window === 'undefined') return
    progress.value = 0
    window.requestAnimationFrame(updateProgress)
  }
)

onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('resize', updateProgress, { passive: true })
})

onUnmounted(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('resize', updateProgress)
})
</script>

<template>
  <DefaultTheme.Layout>
    <template #layout-top>
      <div v-if="showProgress" class="reading-progress" aria-hidden="true">
        <span :style="{ width: progress + '%' }"></span>
      </div>
    </template>

    <template #nav-bar-content-before>
      <div class="site-topbar">
        <a class="brand" href="/" target="_self">
          <span class="brand-mark" aria-hidden="true">✳</span>
          <span>cschengliang</span>
          <span class="site-label">技术博客</span>
        </a>
        <button
          type="button"
          class="nav-pill theme-toggle"
          :aria-pressed="isDark"
          :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'"
          @click="toggleTheme"
        >
          {{ isDark ? '浅色' : '深色' }}
        </button>
      </div>
    </template>

    <template #doc-before>
      <div v-if="articleMeta" class="doc-editorial-meta">
        <span class="meta-category">{{ articleMeta.category }}</span>
        <template v-if="articleMeta.date">
          <span class="meta-sep" aria-hidden="true">·</span>
          <time :datetime="articleMeta.date">{{ articleMeta.date }}</time>
        </template>
      </div>
    </template>

    <template #not-found>
      <div class="not-found-box">
        <p class="not-found-code">404</p>
        <h1>页面不存在</h1>
        <p class="not-found-desc">当前链接已移除或地址有误。</p>
        <a class="not-found-link" href="/" target="_self">返回首页</a>
      </div>
    </template>
  </DefaultTheme.Layout>
</template>
