import { defineConfig, type HeadConfig } from 'vitepress'

const SITE_HOST = 'https://cschengliang.github.io'
const DOCS_HOST = `${SITE_HOST}/docs/`
const SITE_DESCRIPTION =
  'cschengliang 的技术博客，记录 Android Framework、Binder IPC、输入系统与源码阅读实践。'

function docsPageUrl(relativePath: string) {
  if (relativePath === 'index.md') return DOCS_HOST
  if (relativePath.endsWith('/index.md')) {
    return `${DOCS_HOST}${relativePath.slice(0, -'index.md'.length)}`
  }
  return `${DOCS_HOST}${relativePath.replace(/\.md$/, '.html')}`
}

export default defineConfig({
  lang: 'zh-CN',
  title: 'cschengliang Docs',
  description: SITE_DESCRIPTION,
  base: '/docs/',
  outDir: '../docs',
  cleanUrls: false,
  lastUpdated: true,
  appearance: true,
  sitemap: {
    hostname: DOCS_HOST
  },
  head: [
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    ['meta', { name: 'theme-color', content: '#faf9f5' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'cschengliang Docs' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'twitter:card', content: 'summary' }]
  ],
  transformPageData(pageData) {
    if (pageData.frontmatter.sidebar === undefined) {
      pageData.frontmatter.sidebar = false
    }
    if (pageData.frontmatter.prev === undefined) {
      pageData.frontmatter.prev = false
    }
    if (pageData.frontmatter.next === undefined) {
      pageData.frontmatter.next = false
    }
  },
  transformHead({ pageData }) {
    const title = pageData.title || 'cschengliang Docs'
    const description = pageData.description || SITE_DESCRIPTION
    const url = docsPageUrl(pageData.relativePath)
    const isIndex =
      pageData.relativePath === 'index.md' ||
      pageData.relativePath.endsWith('/index.md')
    const tags: HeadConfig[] = [
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:type', content: isIndex ? 'website' : 'article' }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
      ['link', { rel: 'canonical', href: url }]
    ]
    return tags
  },
  themeConfig: {
    siteTitle: 'cschengliang',
    nav: [],
    outline: {
      label: '本页目录',
      level: [2, 3]
    },
    footer: {
      message: '© 2026 cschengliang'
    },
    lastUpdated: {
      text: '最后更新于'
    },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    langMenuLabel: '语言'
  }
})
