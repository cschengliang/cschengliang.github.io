<script setup lang="ts">
import DefaultTheme from 'vitepress/theme-without-fonts'
import { useData } from 'vitepress'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const { page, frontmatter, isDark } = useData()

const FOCUS_KEY = 'site-focus-reading'
const focusReading = ref(false)
const progress = ref(0)
const showProgress = ref(false)

function active(dir: string) {
  return page.value.relativePath.startsWith(`${dir}/`)
}

function toggleTheme() {
  isDark.value = !isDark.value
}

function applyFocusClass(enabled: boolean) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('focus-reading', enabled)
}

function toggleFocus() {
  focusReading.value = !focusReading.value
  applyFocusClass(focusReading.value)
  try {
    localStorage.setItem(FOCUS_KEY, focusReading.value ? '1' : '0')
  } catch {}
}

function openSearch() {
  if (typeof document === 'undefined') return
  const button = document.querySelector<HTMLButtonElement>('.VPNavBarSearch button')
  if (button) {
    button.click()
    return
  }
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))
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
  let categoryLink = '/docs/blog/'
  if (path.startsWith('blog/performance/')) {
    category = '性能优化'
    categoryLink = '/docs/blog/performance/'
  } else if (path.startsWith('blog/eventlogref-')) {
    category = 'EventLog 参考'
    categoryLink = '/docs/blog/eventlogref.html'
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
    categoryLink,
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
  try {
    focusReading.value = localStorage.getItem(FOCUS_KEY) === '1'
  } catch {}
  applyFocusClass(focusReading.value)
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
        <a class="brand" href="/">
          <span class="brand-mark" aria-hidden="true">✳</span>
          <span>cschengliang</span>
          <span class="site-label">{{ active('notes') ? '实践记录' : '技术博客' }}</span>
        </a>
        <nav class="site-topnav" aria-label="主导航">
          <a href="/">首页</a>
          <a href="/docs/blog/" :class="{ active: active('blog') }">文章</a>
          <a href="/docs/notes/" :class="{ active: active('notes') }">实践记录</a>
          <a href="/docs/about.html" :class="{ active: page.relativePath === 'about.md' }">关于</a>
          <a href="https://github.com/cschengliang" target="_blank" rel="noreferrer">GitHub ↗</a>
          <div class="nav-tools">
            <button
              type="button"
              class="nav-pill"
              title="搜索文章 (Ctrl+K)"
              aria-label="搜索文章"
              @click="openSearch"
            >
              搜索
            </button>
            <button
              type="button"
              class="nav-pill"
              :class="{ active: focusReading }"
              :aria-pressed="focusReading"
              :aria-label="focusReading ? '退出专注阅读模式' : '开启专注阅读模式'"
              @click="toggleFocus"
            >
              {{ focusReading ? '退出专注' : '专注' }}
            </button>
            <button
              type="button"
              class="nav-pill"
              :aria-pressed="isDark"
              :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'"
              @click="toggleTheme"
            >
              {{ isDark ? '浅色' : '深色' }}
            </button>
          </div>
        </nav>
      </div>
    </template>

    <template #doc-before>
      <div v-if="articleMeta" class="doc-editorial-meta">
        <a class="meta-category" :href="articleMeta.categoryLink">{{ articleMeta.category }}</a>
        <template v-if="articleMeta.date">
          <span class="meta-sep" aria-hidden="true">·</span>
          <time :datetime="articleMeta.date">{{ articleMeta.date }}</time>
        </template>
        <a class="meta-back" href="/docs/blog/">全部文章</a>
      </div>
    </template>

    <template #sidebar-nav-after>
      <p class="sidebar-note">学习、记录与实践。<br>把问题读懂，把过程记下来。</p>
    </template>
  </DefaultTheme.Layout>
</template>
