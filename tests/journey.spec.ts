import { expect, test } from '@playwright/test';
import { labs } from '../src/labs';

for (const lab of labs) {
  test(`complete ${lab.id} with guidance, recovery, and persistence`, async ({ page }) => {
    const errors: string[] = [];
    const consoleErrors: string[] = [];
    const remoteRequests: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
    const expectedOrigin = new URL(process.env.AI103_LIVE_BASE_URL || 'http://127.0.0.1:4189/').origin;
    page.on('request', request => { if (new URL(request.url()).origin !== expectedOrigin) remoteRequests.push(request.url()); });
    await page.goto('./');
    await expect(page.getByRole('heading', { name: /Practice Azure AI/i })).toBeVisible();
    if (process.env.AI103_CAPTURE_VISUALS === '1' && lab.id === 'project-model') await page.screenshot({ path: 'docs/visual-references/local/landing.png', fullPage: true });
    await page.getByRole('button', { name: 'Try the free demo' }).click();
    await expect(page.getByRole('heading', { name: 'Practice a real workflow.' })).toBeVisible();
    await page.getByRole('article').filter({ hasText: lab.title }).getByRole('button', { name: 'Start Lab' }).click();
    await expect(page.locator('.tutor')).toBeVisible();

    for (let index = 0; index < lab.steps.length; index++) {
      const step = lab.steps[index];
      await expect(page.locator('.tutor-top')).toContainText(`STEP ${index + 1} OF ${lab.steps.length}`);
      const target = page.locator(`[data-control-id="${step.target}"].target-control`).first();
      await expect(target).toBeVisible();
      const why = page.locator('.tutor').getByRole('button', { name: 'Why am I doing this?' });
      await expect(why).toBeVisible();
      await expect(why).toHaveAttribute('aria-expanded', 'false');
      await why.click();
      await expect(page.locator('#step-explanation')).toContainText(step.explanation);
      await expect(why).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('.tutor-top')).toContainText(`STEP ${index + 1} OF`);
      await expect(target).toBeInViewport();
      const expandedTarget = await target.boundingBox();
      const expandedTutor = await page.locator('.tutor').boundingBox();
      if (expandedTarget && expandedTutor) {
        const overlap = expandedTarget.x < expandedTutor.x + expandedTutor.width && expandedTarget.x + expandedTarget.width > expandedTutor.x && expandedTarget.y < expandedTutor.y + expandedTutor.height && expandedTarget.y + expandedTarget.height > expandedTutor.y;
        expect(overlap, `${lab.id} step ${index + 1} explanation covers target`).toBe(false);
      }
      await why.click();
      await expect(page.locator('#step-explanation')).toHaveCount(0);
      await expect(why).toHaveAttribute('aria-expanded', 'false');
      const targetBox = await target.boundingBox();
      const tutorBox = await page.locator('.tutor').boundingBox();
      if (targetBox && tutorBox) {
        const overlap = targetBox.x < tutorBox.x + tutorBox.width && targetBox.x + targetBox.width > tutorBox.x && targetBox.y < tutorBox.y + tutorBox.height && targetBox.y + targetBox.height > tutorBox.y;
        expect(overlap, `${lab.id} step ${index + 1} target is covered by tutor`).toBe(false);
      }
      if (process.env.AI103_CAPTURE_VISUALS === '1' && index === (lab.id === 'project-model' ? 6 : 2)) await page.screenshot({ path: `docs/visual-references/local/${lab.id}.png`, fullPage: false });
      if (process.env.AI103_CAPTURE_VISUALS === '1' && lab.id === 'project-model' && index === 1) await page.screenshot({ path: 'docs/visual-references/local/first-use-project.png', fullPage: false });
      if (index === (lab.id === 'search-rag' ? 1 : 0)) {
        const wrong = lab.id === 'project-model' ? page.locator('.first-project-modal button:not(.target-control):not(:disabled)').first() : page.locator('.portal button:not(.target-control)').first();
        if (await wrong.count()) {
          await wrong.click();
          await expect(page.locator('.tutor-top')).toContainText(`STEP ${index + 1} OF`);
          await expect(page.locator('.tutor-feedback')).toContainText('Not yet');
        }
      }
      if (index === Math.floor(lab.steps.length / 2)) {
        await page.reload();
        await expect(page.locator('.tutor-top')).toContainText(`STEP ${index + 1} OF`);
      }
      if (step.kind === 'fill') {
        await page.locator('.tutor').getByRole('button', { name: 'Autofill' }).click();
      } else {
        await target.click();
      }
    }
    await expect(page.getByText('LAB COMPLETE')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Enjoyed the demo? Tell us what you think.' })).toBeVisible();
    await page.getByRole('button', { name: 'Choose another lab' }).click();
    await expect(page.getByRole('article').filter({ hasText: lab.title }).getByText('Completed')).toBeVisible();
    expect(errors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(remoteRequests).toEqual([]);
  });
}

test('can leave, resume, restart, and clear a lab without being trapped', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Try the free demo' }).click();
  await page.getByRole('article').filter({ hasText: labs[0].title }).getByRole('button', { name: 'Start Lab' }).click();
  await page.locator('[data-control-id="project-switcher"].target-control').click();
  await page.getByRole('button', { name: 'Back to Academy / Choose Lab' }).click();
  await expect(page.getByRole('article').filter({ hasText: labs[0].title }).getByText('In progress')).toBeVisible();
  await page.getByRole('article').filter({ hasText: labs[0].title }).getByRole('button', { name: 'Resume lab' }).click();
  await expect(page.locator('.tutor-top')).toContainText('STEP 2 OF');
  await page.getByRole('button', { name: 'Restart lab' }).click();
  await expect(page.locator('.tutor-top')).toContainText('STEP 1 OF');
  await page.reload();
  await expect(page.locator('.tutor-top')).toContainText('STEP 1 OF');
  await page.getByRole('button', { name: 'Back to Academy / Choose Lab' }).click();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Clear demo progress' }).click();
  await page.getByRole('button', { name: 'Try the free demo' }).click();
  await expect(page.getByRole('article').filter({ hasText: labs[0].title }).getByText('Ready')).toBeVisible();
});

test('GitHub Pages deep links and actual screenshot asset load', async ({ page }) => {
  await page.goto('./#labs');
  await expect(page.getByRole('heading', { name: 'Practice a real workflow.' })).toBeVisible();
  await page.getByRole('button', { name: 'About the demo' }).click();
  const screenshot = page.getByAltText('Actual demo showing the Foundry model catalog and floating tutor highlighting View model');
  await screenshot.scrollIntoViewIfNeeded();
  expect(await screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.goto('./#lab/project-model');
  await expect(page.locator('.tutor-top')).toContainText('STEP 1 OF 16');
});

test('mobile visitor can complete all three labs without hidden targets', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Try the free demo' })).toBeVisible();
  if (process.env.AI103_CAPTURE_VISUALS === '1') await page.screenshot({ path: 'docs/visual-references/local/mobile-landing.png', fullPage: false });
  await page.getByRole('button', { name: 'Try the free demo' }).click();
  for (const lab of labs) {
    await page.getByRole('article').filter({ hasText: lab.title }).getByRole('button', { name: 'Start Lab' }).click();
    for (const step of lab.steps) {
      const target = page.locator(`[data-control-id="${step.target}"].target-control`).first();
      await expect(target).toBeVisible();
      const why = page.locator('.tutor').getByRole('button', { name: 'Why am I doing this?' });
      await expect(why).toBeVisible();
      await why.click();
      await expect(page.locator('#step-explanation')).toContainText(step.explanation);
      await expect(page.locator('.tutor-top')).toContainText(`STEP ${lab.steps.indexOf(step) + 1} OF`);
      await expect(target).toBeInViewport();
      const expandedTarget = await target.boundingBox();
      const expandedTutor = await page.locator('.tutor').boundingBox();
      if (expandedTarget && expandedTutor) {
        const overlap = expandedTarget.x < expandedTutor.x + expandedTutor.width && expandedTarget.x + expandedTarget.width > expandedTutor.x && expandedTarget.y < expandedTutor.y + expandedTutor.height && expandedTarget.y + expandedTarget.height > expandedTutor.y;
        expect(overlap, `mobile ${lab.id} explanation covers ${step.target}`).toBe(false);
      }
      await why.click();
      await expect(page.locator('#step-explanation')).toHaveCount(0);
      await target.scrollIntoViewIfNeeded();
      const targetBox = await target.boundingBox();
      const tutorBox = await page.locator('.tutor').boundingBox();
      if (targetBox && tutorBox) {
        const overlap = targetBox.x < tutorBox.x + tutorBox.width && targetBox.x + targetBox.width > tutorBox.x && targetBox.y < tutorBox.y + tutorBox.height && targetBox.y + targetBox.height > tutorBox.y;
        expect(overlap, `mobile ${lab.id} target ${step.target} is covered`).toBe(false);
      }
      if (step.kind === 'fill') await page.locator('.tutor').getByRole('button', { name: 'Autofill' }).click();
      else await target.click();
    }
    await expect(page.getByText('LAB COMPLETE')).toBeVisible();
    await page.getByRole('button', { name: 'Choose another lab' }).click();
    await expect(page.getByRole('article').filter({ hasText: lab.title }).getByText('Completed')).toBeVisible();
  }
});

test('catalog shows 59 real topics, filters them, and keeps locked previews inaccessible', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Try the free demo' }).click();
  await expect(page.getByRole('heading', { name: 'AI-103 Hands-On Academy' })).toBeVisible();
  await expect(page.getByText('59 Guided Labs')).toBeVisible();
  await expect(page.getByText('3 Free Demo Labs | 56 Full-Version Labs')).toBeVisible();
  await expect(page.locator('#free-labs article')).toHaveCount(3);
  await expect(page.locator('.locked-card')).toHaveCount(56);
  await expect(page.getByRole('progressbar', { name: 'Free demo completion' })).toHaveAttribute('aria-valuenow', '0');
  const locked = page.locator('.locked-card').first();
  await locked.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText("This lab is part of the full AI-103 Hands-On Academy. You're currently exploring the free demo.");
  await expect(dialog.getByRole('button', { name: 'Try Free Labs' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Back to Catalog' }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByLabel('Filter by topic').selectOption('Implement computer vision solutions');
  await expect(page.locator('#free-labs article')).toHaveCount(0);
  await expect(page.locator('.locked-card')).toHaveCount(6);
  await page.locator('.locked-card').first().click();
  await dialog.getByRole('button', { name: 'Try Free Labs' }).click();
  await expect(page.getByLabel('Filter by topic')).toHaveValue('all');
  await expect(page.locator('#free-labs article')).toHaveCount(3);
  await expect(page.locator('.locked-card')).toHaveCount(56);
  await page.locator('#free-labs article').first().getByRole('button', { name: 'Start Lab' }).click();
  await page.locator('[data-control-id="project-switcher"].target-control').click();
  await page.getByRole('button', { name: 'Back to Academy / Choose Lab' }).click();
  await page.getByLabel('Filter by topic').selectOption('Implement computer vision solutions');
  await page.getByLabel('Filter by topic').selectOption('all');
  await expect(page.locator('#free-labs article').first().getByText('In progress')).toBeVisible();
  await page.reload();
  await expect(page.locator('#free-labs article').first().getByText('In progress')).toBeVisible();
  await page.locator('#free-labs article').first().getByRole('button', { name: 'Resume lab' }).click();
  await expect(page.locator('.tutor-top')).toContainText('STEP 2 OF');
  await page.getByRole('button', { name: 'Back to Academy / Choose Lab' }).click();
  await page.evaluate(() => localStorage.clear());
  await page.goto('./#lab/foundry-deployment-quota');
  await expect(page.locator('.tutor')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'AI-103 Hands-On Academy' })).toBeVisible();
});

test('mobile catalog filtering, locked preview, and demo start remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#labs');
  await expect(page.locator('#free-labs article')).toHaveCount(3);
  await expect(page.locator('.locked-card')).toHaveCount(56);
  await page.getByLabel('Filter by topic').selectOption('Implement text analysis solutions');
  await expect(page.locator('.locked-card')).toHaveCount(7);
  await page.locator('.locked-card').first().click();
  await expect(page.getByRole('dialog')).toBeInViewport();
  await page.getByRole('dialog').getByRole('button', { name: 'Try Free Labs' }).click();
  await page.locator('#free-labs article').first().getByRole('button', { name: 'Start Lab' }).click();
  await expect(page.locator('.tutor-top')).toContainText('STEP 1 OF');
});

test('GitHub feedback opens its issue form from landing and completion', async ({ page }) => {
  const issueUrl = 'https://github.com/p1y1m/azure-ai103-academy-demo/issues/new?template=feedback.yml';
  await page.context().route(issueUrl, route => route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>GitHub feedback issue form test</h1>' }));
  await page.goto('./');
  const landing = page.locator('.feedback-landing');
  await expect(landing.getByRole('heading', { name: 'Enjoyed the demo? Tell us what you think.' })).toBeVisible();
  await expect(landing).toContainText('GitHub sign-in is required to submit');
  const landingLink = landing.getByRole('link', { name: 'Give Feedback' });
  await expect(landingLink).toHaveAttribute('href', issueUrl);
  await expect(landingLink).toHaveAttribute('target', '_blank');
  await expect(landingLink).toHaveAttribute('rel', /noopener noreferrer/);
  const [popup] = await Promise.all([page.waitForEvent('popup'), landingLink.click()]);
  await expect(popup).toHaveURL(issueUrl);
  await popup.close();
  await page.getByRole('button', { name: 'Try the free demo' }).click();
  await page.getByRole('article').filter({ hasText: labs[0].title }).getByRole('button', { name: 'Start Lab' }).click();
  for (const step of labs[0].steps) {
    if (step.kind === 'fill') await page.locator('.tutor').getByRole('button', { name: 'Autofill' }).click();
    else await page.locator(`[data-control-id="${step.target}"].target-control`).first().click();
  }
  const completion = page.locator('.completion .feedback-box');
  await expect(completion.getByRole('heading', { name: 'Enjoyed the demo? Tell us what you think.' })).toBeVisible();
  await expect(completion).toContainText('GitHub sign-in is required to submit');
  const completionLink = completion.getByRole('link', { name: 'Give Feedback' });
  await expect(completionLink).toHaveAttribute('href', issueUrl);
  const [completionPopup] = await Promise.all([page.waitForEvent('popup'), completionLink.click()]);
  await expect(completionPopup).toHaveURL(issueUrl);
  await completionPopup.close();
  await expect(page.locator('.feedback-unavailable')).toHaveCount(0);
});
