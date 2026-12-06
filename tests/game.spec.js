import { expect, test } from '@playwright/test';

const choice = (page, text) => page.getByRole('button', { name: new RegExp(text) });
const panel = (page, text) => page.getByRole('navigation').getByRole('button', { name: new RegExp(text) });
const close = page => page.getByRole('button', { name: '关闭窗口' }).click();

test('澪记住玩家，电台解谜并收集三个结局', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.scene-art')).toHaveJSProperty('complete', true);
  await expect.poll(() => page.locator('.scene-art').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  await choice(page, '我能看见你').click();
  await choice(page, '留个名字').click();
  await page.getByLabel('你的称呼').fill('栞');
  await choice(page, '告诉澪').click();
  await choice(page, '喜欢的东西').click();
  await page.getByLabel('你喜欢的东西').fill('柠檬汽水');
  await choice(page, '告诉澪').click();
  await expect(page.locator('#mood')).toContainText('怀念');
  await choice(page, '慢慢说').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'blue');
  await choice(page, '陪你一起找').click();
  await choice(page, '去记忆库').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('栞');
  await expect(dialog).toContainText('柠檬汽水');
  await dialog.getByLabel('草稿密码').fill('0000');
  await dialog.getByRole('button', { name: '解锁', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText('密码不对');
  await dialog.getByRole('button', { name: '打开雨夜电台' }).click();
  await dialog.getByRole('button', { name: /月台尽头/ }).click();
  await expect(dialog.getByRole('button', { name: '暂停', exact: true })).toBeVisible();
  await expect(dialog.getByText(/把冒号擦掉/)).toBeVisible();
  await close(page);
  await panel(page, '记忆库').click();
  await dialog.getByLabel('草稿密码').fill('0317');
  await dialog.getByRole('button', { name: '解锁', exact: true }).click();
  await expect(page.locator('#line')).toContainText('想见我就说');
  await choice(page, '现在最想见谁').click();
  await expect(page.locator('#line')).toContainText('栞');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dawn');
  await choice(page, '我也喜欢你').click();
  await expect(page.locator('.ending-title')).toHaveText('结局 · 屏幕另一端');
  await expect(page.locator('#line')).toContainText('柠檬汽水');
  await page.reload();
  await expect(page.locator('.ending-title')).toHaveText('结局 · 屏幕另一端');
  await choice(page, '再开一个晚上').click();
  await expect(page.locator('#line')).toContainText('栞');

  for (const route of ['goodbye', 'dawn']) {
    await choice(page, '我能看见你').click();
    await choice(page, '你在等谁吗').click();
    await choice(page, '你喜欢她').click();
    if (route === 'goodbye') {
      await choice(page, '先把今天停在这里').click();
      await choice(page, '晚安，澪').click();
      await expect(page.locator('.ending-title')).toHaveText('结局 · 安静地关机');
      await choice(page, '再开一个晚上').click();
    } else {
      await choice(page, '你想好了').click();
      await choice(page, '去记忆库').click();
      await dialog.getByLabel('草稿密码').fill('0317');
      await dialog.getByRole('button', { name: '解锁', exact: true }).click();
      await choice(page, '把画挂在窗边').click();
      await choice(page, '慢慢来吧').click();
      await expect(page.locator('.ending-title')).toHaveText('结局 · 天亮之前');
    }
  }
  await choice(page, '查看回忆与结局').click();
  await expect(dialog.getByRole('heading', { name: /3 \/ 3/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('桌面、声音和清空存档可用，窄屏没有横向溢出', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await panel(page, '桌面').click();
  await dialog.getByRole('button', { name: /深海蓝/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'blue');
  await close(page);
  await panel(page, '设置').click();
  await dialog.getByRole('button', { name: '已开启' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await close(page);
  await page.getByRole('button', { name: '静音', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: '取消静音' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'blue');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toEqual(await page.evaluate(() => innerWidth));
  await panel(page, '设置').click();
  await dialog.getByRole('button', { name: '清空', exact: true }).click();
  await dialog.getByRole('button', { name: '取消' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'blue');
  await dialog.getByRole('button', { name: '清空', exact: true }).click();
  await dialog.getByRole('button', { name: '确认清空' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'rain');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'on');
});

test('数字快捷键支持键盘选择，输入框内可正常输入数字', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('1');
  await expect(page.locator('#line')).toContainText('叫我澪');
  await page.keyboard.press('3');
  await page.getByLabel('你的称呼').press('1');
  await expect(page.getByLabel('你的称呼')).toHaveValue('1');
});
