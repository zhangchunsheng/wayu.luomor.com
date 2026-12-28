import { test, expect } from '@playwright/test';

// Keep browser checks deterministic: the site is self-contained, while ads and
// analytics are third-party services that may never finish loading in CI.
test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') {
      return route.continue();
    }
    return route.abort();
  });
});

test('desktop renders, switches layouts and toggles day/night mode', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toContainText('让内容自由流动');
  await expect(page.locator('.theme-screenshot')).toBeVisible();
  await page.screenshot({ path: 'test-results/wayu-desktop.png', fullPage: true });
  await expect(page.locator('#latest')).toContainText('SEO 与 GEO 生成式优化');
  await expect(page.locator('#faq')).toContainText('退出登录后主题会恢复默认吗？');
  await expect(page.locator('#faq')).toContainText('图片验证码做了哪些优化？');
  await expect(page.locator('#latest')).toContainText('Live2D 中文看板娘');
  await expect(page.locator('#latest')).toContainText('不会误触发模型或音乐');
  await expect(page.locator('#faq')).toContainText('切换主题会启动背景音乐或 Live2D 吗？');
  await expect(page.locator('#latest')).toContainText('徐州原创歌曲');
  await expect(page.locator('#latest')).toContainText('图片尽量懒加载');
  await expect(page.locator('#latest')).toContainText('七套浅色主题配色');
  await expect(page.locator('#latest')).toContainText('中国红与过年啦');
  await expect(page.locator('#latest')).toContainText('毛笔与春联鼠标');
  await expect(page.locator('#latest')).toContainText('手型指针');
  await expect(page.locator('#faq')).toContainText('主题鼠标如何区分普通区域和链接？');
  await expect(page.locator('#latest')).toContainText('管理员默认配色与用户选择分开处理');
  await expect(page.locator('#latest')).toContainText('代码与验证码体验优化');
  await expect(page.locator('#faq')).toContainText('代码块的阅读和复制体验有哪些改进？');

  await page.getByRole('tab', { name: /CMS 布局/ }).click();
  await expect(page.locator('#layout-cms')).toBeVisible();
  await expect(page.locator('#layout-blog')).toBeHidden();

  await page.getByRole('tab', { name: /企业布局/ }).click();
  await expect(page.locator('#layout-business')).toBeVisible();
  await expect(page.locator('#layout-cms')).toBeHidden();

  await page.locator('.stage-theme-button').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.theme-label')).toHaveText('切换到白天');
  await page.screenshot({ path: 'test-results/wayu-dark.png', fullPage: true });

  await page.locator('.nav-theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(errors).toEqual([]);
});

test('mobile navigation and layout panels work without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: '打开导航菜单' }).click();
  await expect(page.locator('#site-nav')).toBeVisible();
  await page.locator('#site-nav').getByRole('link', { name: '布局', exact: true }).click();
  await expect(page.locator('#site-nav')).toBeHidden();
  await expect(page).toHaveURL(/#layouts$/);

  await page.getByRole('tab', { name: /CMS 布局/ }).click();
  await expect(page.locator('#layout-cms')).toBeVisible();
  const overflow = await page.evaluate(() => ({
    hasOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    offenders: [...document.querySelectorAll('body *:not(.flow-lines):not(.flow-lines *)')]
      .map((element) => ({ element, rect: element.getBoundingClientRect() }))
      .filter(({ rect }) => rect.right > window.innerWidth + 1 || rect.left < -1)
      .map(({ element, rect }) => `${element.tagName}.${element.className}: ${rect.left}–${rect.right}`),
  }));
  expect(overflow.hasOverflow, overflow.offenders.join('\n')).toBe(false);
  await page.screenshot({ path: 'test-results/wayu-mobile.png', fullPage: true });
});

test('copy command gives feedback and writes to the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#install', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: '复制 Git 克隆命令' }).click();
  await expect(page.locator('#copy-command span')).toHaveText('已复制');
  await expect(page.getByRole('status')).toHaveText('克隆命令已复制');
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe('git clone https://github.com/zhangchunsheng/wordpress-theme-wayu.git');
});
