import { expect, test, type Page } from '@playwright/test';

function watchCleanliness(page: Page) {
  const errors: string[] = [];
  const externalRequests: string[] = [];

  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    errors.push(`console: ${msg.text()} @ ${msg.location().url}`);
  });
  page.on('request', (req) => {
    const url = req.url();
    if (
      !url.startsWith('http://127.0.0.1') &&
      !url.startsWith('http://localhost') &&
      !url.startsWith('data:') &&
      !url.startsWith('blob:')
    ) {
      externalRequests.push(url);
    }
  });

  return { errors, externalRequests };
}

test('select screen: RTL, 3 level CTAs, seed preserved, no overflow at 360px', async ({ page }) => {
  const { errors, externalRequests } = watchCleanliness(page);

  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/demo/select?seed=12345');

  const html = page.locator('html');
  await expect(html).toHaveAttribute('lang', 'he');
  await expect(html).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: 'בחרו את הרמה המתאימה' })).toBeVisible();

  const expectedLinks = [
    { label: 'התחלתית', href: '/demo/training/basic?seed=12345' },
    { label: 'בינונית', href: '/demo/training/advanced?seed=12345' },
    { label: 'מאתגרת', href: '/demo/training/difficult?seed=12345' },
  ] as const;

  await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(3);
  for (const { label, href } of expectedLinks) {
    const link = page.getByRole('link', { name: label });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', href);
  }

  const overflow = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      doc: document.documentElement.scrollWidth - window.innerWidth,
      body: document.body.scrollWidth - window.innerWidth,
    };
  });
  expect(overflow.doc).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test('invalid training level redirects to /demo/select', async ({ page }) => {
  const { errors, externalRequests } = watchCleanliness(page);

  await page.goto('/demo/training/unknown-level');

  await expect(page).toHaveURL(/\/demo\/select$/);
  await expect(page.getByRole('heading', { name: 'בחרו את הרמה המתאימה' })).toBeVisible();

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test('training flow: overview, stage intro, tutorial modals, skip, countdown, practice', async ({
  page,
}) => {
  const { errors, externalRequests } = watchCleanliness(page);

  await page.goto('/demo/select?seed=12345');
  await page.getByRole('link', { name: 'התחלתית' }).click();
  await expect(page).toHaveURL(/\/demo\/training\/basic\?seed=12345$/);

  await expect(
    page.getByRole('heading', { name: 'אימון 0: אורך משוער - 3 דקות' }),
  ).toBeVisible();
  const stageMap = page.getByTestId('stage-map');
  await expect(stageMap).toBeVisible();
  await expect(stageMap.locator('[data-stage]')).toHaveCount(5);

  await page.getByRole('button', { name: 'קדימה לאימון!' }).click();
  await expect(page.getByRole('heading', { name: 'החתיכה החסרה' })).toBeVisible();
  await page.getByRole('button', { name: 'התחלת התרגיל' }).click();

  const challengeDialog = page.getByRole('dialog', { name: 'הדרכת אתגר חדש' });
  await expect(challengeDialog).toBeVisible();
  await challengeDialog.getByRole('button', { name: 'המשך' }).click();
  await expect(challengeDialog).toBeHidden();

  const optionsButton = page.getByRole('button', { name: 'אפשרויות' });
  const helpButton = page.getByRole('button', { name: 'הנחיות' });
  await expect(optionsButton).toBeEnabled();
  await expect(helpButton).toBeEnabled();

  await optionsButton.click();
  const pauseDialog = page.getByRole('dialog', { name: 'השהייה' });
  await expect(pauseDialog).toBeVisible();
  await pauseDialog.getByRole('button', { name: 'המשך באימון' }).click();
  await expect(pauseDialog).toBeHidden();

  await helpButton.click();
  const helpDialog = page.getByRole('dialog', { name: 'הנחיות' });
  await expect(helpDialog).toBeVisible();
  await helpDialog.getByRole('button', { name: 'חזרה לאימון' }).click();
  await expect(helpDialog).toBeHidden();

  await page.getByRole('button', { name: 'דלג על ההדרכה' }).click();
  const countdown = page.getByTestId('countdown-overlay');
  await expect(countdown).toBeVisible();
  await expect(countdown).toBeHidden({ timeout: 8000 });
  await expect(page.getByRole('timer')).not.toHaveText('0:00', { timeout: 5000 });

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test('mobile portrait (360x740 & 390x844) and landscape (844x390) play cleanly across all 5 games', async ({
  page,
}) => {
  const { errors, externalRequests } = watchCleanliness(page);

  type Rect = { x: number; y: number; width: number; height: number };
  function rectsOverlap(a: Rect, b: Rect): boolean {
    return (
      a.x < b.x + b.width - 1 &&
      a.x + a.width > b.x + 1 &&
      a.y < b.y + b.height - 1 &&
      a.y + a.height > b.y + 1
    );
  }

  // 1. Sequence overview on 360x740 portrait: no blocking overlay, no horizontal overflow
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/demo/training/basic?seed=12345');
  await expect(page.getByTestId('rotate-overlay')).toHaveCount(0);
  await expect(page.getByTestId('stage-map')).toBeVisible();
  const overviewOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overviewOverflow).toBeLessThanOrEqual(0);

  // 2. Verify all 5 standalone games on BOTH portrait (390x844) and landscape (844x390)
  const viewports = [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ] as const;

  await page.clock.install();

  for (const vp of viewports) {
    await page.setViewportSize(vp);

    // Game 2 (Rolling): tap button >= 44x44 and inside viewport
    await page.goto('/games/rolling?level=basic&quick=1&seed=42');
    await page.clock.runFor(2600);
    const tapBtn = page.getByTestId('g2-tap-button');
    await expect(tapBtn).toBeVisible();
    const tapBox = await tapBtn.boundingBox();
    expect(tapBox).not.toBeNull();
    expect(tapBox!.width).toBeGreaterThanOrEqual(44);
    expect(tapBox!.height).toBeGreaterThanOrEqual(44);
    expect(tapBox!.y + tapBox!.height).toBeLessThanOrEqual(vp.height);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);

    // Game 3 (Lost in Space): all visible space items >= 44x44 and zero overlap
    await page.goto('/games/lost-in-space?level=basic&quick=1&seed=42');
    await page.clock.runFor(3000);
    const items = page.locator('[data-item-id]');
    const itemCount = await items.count();
    expect(itemCount).toBeGreaterThanOrEqual(3);
    const itemBoxes: Rect[] = [];
    for (let i = 0; i < itemCount; i++) {
      const box = await items.nth(i).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(43.5);
      expect(box!.height).toBeGreaterThanOrEqual(43.5);
      itemBoxes.push(box!);
    }
    for (let i = 0; i < itemBoxes.length; i++) {
      for (let j = i + 1; j < itemBoxes.length; j++) {
        expect(rectsOverlap(itemBoxes[i]!, itemBoxes[j]!)).toBe(false);
      }
    }

    // Game 4 (Swim with the Flow): arrow buttons >= 44x44 and task pill does NOT overlap arrows
    await page.goto('/games/swim-with-the-flow?level=basic&quick=1&seed=42');
    await page.clock.runFor(3000);
    const pillBox = await page.getByTestId('task-pill').boundingBox();
    const arrowsBox = await page.getByTestId('arrow-controls').boundingBox();
    expect(pillBox).not.toBeNull();
    expect(arrowsBox).not.toBeNull();
    expect(rectsOverlap(pillBox!, arrowsBox!)).toBe(false);
    for (const dir of ['up', 'down', 'left', 'right'] as const) {
      const btnBox = await page.locator(`[data-arrow="${dir}"]`).boundingBox();
      expect(btnBox).not.toBeNull();
      expect(btnBox!.width).toBeGreaterThanOrEqual(44);
      expect(btnBox!.height).toBeGreaterThanOrEqual(44);
    }

    // Game 5 (Frequent Passenger): remember button + moving passenger hit target >= 44x44
    await page.goto('/games/frequent-passenger?level=basic&quick=1&seed=42');
    await page.clock.runFor(2600);
    const confirmBtn = page.getByRole('button', { name: 'אוקיי, זכרתי' });
    await expect(confirmBtn).toBeVisible();
    await confirmBtn.click();
    await page.clock.runFor(4500);
    const passengerBtn = page.locator('[data-passenger-id]').first();
    const passengerBox = await passengerBtn.boundingBox();
    expect(passengerBox).not.toBeNull();
    expect(passengerBox!.width).toBeGreaterThanOrEqual(44);
    expect(passengerBox!.height).toBeGreaterThanOrEqual(44);

    // Game 1 (Missing Piece): recall option buttons >= 44x44
    await page.goto('/games/missing-piece?level=basic&quick=1&seed=42');
    await page.clock.runFor(2600 + 4600);
    const optionBtns = page.locator('[data-option-id]');
    await expect(optionBtns.first()).toBeVisible();
    const optBox = await optionBtns.first().boundingBox();
    expect(optBox).not.toBeNull();
    expect(optBox!.width).toBeGreaterThanOrEqual(44);
    expect(optBox!.height).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  }

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test('/demo/end renders cleanly and navigates to /demo/select and /', async ({ page }) => {
  const { errors, externalRequests } = watchCleanliness(page);

  await page.goto('/demo/end');

  await expect(page.getByRole('heading', { name: 'כל הכבוד! סיימתם את האימון' })).toBeVisible();
  await expect(page.getByText('BrainTease').first()).toBeVisible();
  await expect(page.getByText('רוצים להמשיך להתאמן?')).toBeVisible();

  await expect(page.getByRole('link', { name: 'לכל המשחקים' })).toHaveAttribute('href', '/');

  const retryLink = page.getByRole('link', { name: 'אימון מלא נוסף' });
  await expect(retryLink).toBeVisible();
  await retryLink.click();
  await expect(page).toHaveURL(/\/demo\/select$/);
  await expect(page.getByRole('heading', { name: 'בחרו את הרמה המתאימה' })).toBeVisible();

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test('full 5-stage happy path reaches video gate, final overview, and /demo/end', async ({
  page,
}) => {
  const { errors, externalRequests } = watchCleanliness(page);

  await page.clock.install();
  await page.goto('/demo/training/basic?seed=12345');

  await page.getByRole('button', { name: 'קדימה לאימון!' }).click();

  const stageTitles = [
    'החתיכה החסרה',
    'מתגלגלים',
    'אבודים בחלל',
    'לשחות עם הזרם',
    'הנוסע המתמיד',
  ] as const;

  for (let i = 0; i < stageTitles.length; i++) {
    const title = stageTitles[i]!;
    await expect(page.getByRole('heading', { name: title })).toBeVisible();

    if (i < 2) {
      await page.getByRole('button', { name: /ברצוני לדלג/ }).click();
    } else {
      await page.getByRole('button', { name: 'התחלת התרגיל' }).click();
      // Stages 3 (G3) and 5 (G5) open with 1 or 2 tutorial intro dialogs; G4 has none.
      const challengeDialog = page.getByRole('dialog', { name: 'הדרכת אתגר חדש' });
      if (i === 2 || i === 4) {
        await expect(challengeDialog).toBeVisible();
        await challengeDialog.getByRole('button', { name: 'המשך' }).click();
        if (i === 4) {
          await expect(challengeDialog).toBeVisible();
          await challengeDialog.getByRole('button', { name: 'המשך' }).click();
        }
        await expect(challengeDialog).toBeHidden();
      }
      await page.getByRole('contentinfo').getByRole('button', { name: 'דלג על ההדרכה' }).click();
    }

    // Fast-forward 3-2-1 countdown (2400ms)
    await page.clock.runFor(2600);

    // Stage 5 starts in remember subphase (stage clock frozen until confirmed)
    if (i === 4) {
      const confirmBtn = page.getByRole('button', { name: 'אוקיי, זכרתי' });
      await expect(confirmBtn).toBeVisible();
      await confirmBtn.click();
    }

    // Fast-forward 35s practice in chunks (handling Game 5 remember/bus cycles too)
    for (let step = 0; step < 12; step++) {
      if (await page.getByText('סיימת את התרגיל!').isVisible().catch(() => false)) {
        break;
      }
      if (i === 4) {
        const confirmBtn = page.getByRole('button', { name: 'אוקיי, זכרתי' });
        if (await confirmBtn.isVisible().catch(() => false)) {
          await confirmBtn.click();
        }
      }
      await page.clock.runFor(5000);
    }

    await expect(page.getByText('סיימת את התרגיל!')).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: 'המשך' }).click();

    if (i === 3) {
      const skipVideoBtn = page.getByRole('button', { name: 'דלג' });
      await expect(skipVideoBtn).toBeVisible();
      await skipVideoBtn.click();
      await expect(page.getByTestId('stage-map')).toBeVisible();
      await page.getByRole('button', { name: 'המשך' }).click();
    } else if (i < 3) {
      await expect(page.getByTestId('stage-map')).toBeVisible();
      await page.getByRole('button', { name: 'המשך' }).click();
    } else {
      await expect(page.getByText("אימון מס' 0 הסתיים")).toBeVisible();
      await expect(page.getByText(/הצלחה ממוצעת:/)).toBeVisible();
      await page.getByRole('button', { name: 'המשך' }).click();
    }
  }

  await expect(page).toHaveURL(/\/demo\/end$/);
  await expect(page.getByRole('heading', { name: 'כל הכבוד! סיימתם את האימון' })).toBeVisible();

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test('all-games website hub at / lists all 5 games and launches standalone play cleanly', async ({
  page,
}) => {
  const { errors, externalRequests } = watchCleanliness(page);

  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'מאמנים את המוח בכיף' })).toBeVisible();

  const gameIds = [
    'missing-piece',
    'rolling',
    'lost-in-space',
    'swim-with-the-flow',
    'frequent-passenger',
  ] as const;

  for (const id of gameIds) {
    await expect(page.getByTestId(`game-card-${id}`)).toBeVisible();
  }

  // Zero horizontal overflow on 360px mobile
  const overflow = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.documentElement.scrollWidth - window.innerWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);

  // Switch difficulty to difficult (45s) and launch standalone game directly
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole('button', { name: 'מאתגרת' }).click();
  await expect(page.getByTestId('game-card-swim-with-the-flow')).toContainText('45 שניות');

  await page
    .getByTestId('game-card-swim-with-the-flow')
    .getByRole('link', { name: 'משחק מהיר' })
    .click();

  await expect(page).toHaveURL(/\/games\/swim-with-the-flow\?level=difficult&quick=1$/);
  await expect(page.getByRole('heading', { name: 'לשחות עם הזרם' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'כל המשחקים' })).toBeVisible();

  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});
