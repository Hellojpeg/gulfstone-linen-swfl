import { expect, test } from '@playwright/test';

const TIERS = [
  { id: 'coastal-breeze', name: 'Coastal Breeze', price: '$480' },
  { id: 'gulf-estate', name: 'Gulf Estate', price: '$890' },
  { id: 'sanctuary-reserve', name: 'Sanctuary Reserve', price: '$1,650' },
] as const;

test.describe('Challenger Boundary, Accessibility, Responsive & Asset Probes', () => {
  test('serves core routes, icons, and all 5 luxury images with 200 OK and zero external network requests', async ({
    page,
    request,
    baseURL,
  }) => {
    const expectedAssets = [
      { path: '/', mimePrefix: 'text/html' },
      { path: '/favicon.svg', mimePrefix: 'image/svg+xml' },
      { path: '/favicon.ico', mimePrefix: 'image/x-icon' },
      { path: '/images/hero-swfl-estate.jpg', mimePrefix: 'image/jpeg' },
      { path: '/images/tier-coastal-breeze.jpg', mimePrefix: 'image/jpeg' },
      { path: '/images/tier-gulf-estate.jpg', mimePrefix: 'image/jpeg' },
      { path: '/images/tier-sanctuary-reserve.jpg', mimePrefix: 'image/jpeg' },
      { path: '/images/showcase-coastal-lanai.jpg', mimePrefix: 'image/jpeg' },
    ];

    for (const asset of expectedAssets) {
      const res = await request.get(asset.path);
      expect(res.status(), `Expected 200 OK for ${asset.path}`).toBe(200);
      expect(res.headers()['content-type'] ?? '').toContain(asset.mimePrefix);
      const body = await res.body();
      expect(body.byteLength, `Expected non-zero body for ${asset.path}`).toBeGreaterThan(0);
    }

    const externalRequests: string[] = [];
    const badResponses: string[] = [];
    const failedRequests: string[] = [];

    page.on('request', (req) => {
      const url = req.url();
      if (
        baseURL &&
        !url.startsWith(baseURL) &&
        !url.startsWith('data:') &&
        !url.startsWith('blob:')
      ) {
        externalRequests.push(`${req.method()} ${url}`);
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        badResponses.push(`${res.status()} ${res.url()}`);
      }
    });
    page.on('requestfailed', (req) => {
      failedRequests.push(`${req.method()} ${req.url()}`);
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      for (let y = 0; y <= document.documentElement.scrollHeight; y += 500) {
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        await new Promise((r) => setTimeout(r, 40));
      }
    });
    await page.waitForFunction(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.length === 5 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    });

    expect(externalRequests, 'Zero third-party network requests').toEqual([]);
    expect(badResponses, 'Zero HTTP >= 400 responses').toEqual([]);
    expect(failedRequests, 'Zero failed network requests').toEqual([]);
  });

  test('enforces booking form boundary validation, partial fixes, tier reset, and rapid tier switching', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Submit completely empty form -> 5 fields in error summary
    await page.getByTestId('booking-submit-btn').click();
    const summary = page.getByTestId('form-error-summary');
    await expect(summary).toContainText('5 fields');

    // Fix fields incrementally and verify error summary count decrements accurately
    await page.getByTestId('input-fullName').fill('   ');
    await expect(page.getByTestId('error-fullName')).toBeVisible();
    await expect(summary).toContainText('5 fields');

    await page.getByTestId('input-fullName').fill('A');
    await expect(page.getByTestId('error-fullName')).toBeVisible();

    await page.getByTestId('input-fullName').fill('Al');
    await expect(page.getByTestId('error-fullName')).toHaveCount(0);
    await expect(summary).toContainText('4 fields');

    // Boundary emails: "user@domain" and "a@b.c" rejected; "user+tag@naples.com" accepted
    await page.getByTestId('input-email').fill('user@domain');
    await expect(page.getByTestId('error-email')).toBeVisible();
    await page.getByTestId('input-email').fill('a@b.c');
    await expect(page.getByTestId('error-email')).toBeVisible();
    await page.getByTestId('input-email').fill('user+tag@naples.com');
    await expect(page.getByTestId('error-email')).toHaveCount(0);
    await expect(summary).toContainText('3 fields');

    // Boundary phones: 9-digit and 16-digit rejected; formatted 10-digit and 15-digit accepted
    await page.getByTestId('input-phone').fill('123456789');
    await expect(page.getByTestId('error-phone')).toBeVisible();
    await page.getByTestId('input-phone').fill('1234567890123456');
    await expect(page.getByTestId('error-phone')).toBeVisible();
    await page.getByTestId('input-phone').fill('(239) 555-0199');
    await expect(page.getByTestId('error-phone')).toHaveCount(0);
    await expect(summary).toContainText('2 fields');

    await page.getByTestId('input-serviceArea').selectOption('Estero');
    await expect(summary).toContainText('1 field ');
    await page.getByTestId('input-homeSize').selectOption('Under 2,200 sq ft');
    await expect(summary).toHaveCount(0);

    // Rapid tier switching across cards, select, pills, and matrix
    await page.getByTestId('select-tier-coastal-breeze').click();
    await page.getByTestId('select-tier-sanctuary-reserve').click();
    await page.getByTestId('select-tier-gulf-estate').click();
    await page.getByTestId('input-tier').selectOption('coastal-breeze');

    await expect(page.getByTestId('tier-card-coastal-breeze')).toHaveAttribute(
      'data-selected',
      'true'
    );
    await expect(page.getByTestId('booking-plan-summary')).toContainText('$480');

    // Submit Coastal Breeze, then reset and re-submit with Sanctuary Reserve
    await page.getByTestId('booking-submit-btn').click();
    const confirmation = page.getByTestId('booking-confirmation');
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText('Coastal Breeze');
    await expect(confirmation).toContainText('$480');
    const firstRef = (
      await page.getByTestId('confirmation-reference').textContent()
    )?.trim();
    expect(firstRef).toMatch(/^GLF-CB[A-Z0-9]+-[A-Z0-9]+$/);

    await page.getByTestId('booking-reset-btn').click();
    await expect(confirmation).toHaveCount(0);

    await page.getByTestId('booking-tier-pill-sanctuary-reserve').click();
    await page.getByTestId('input-phone').fill('+123456789012345'); // 15 digits
    await page.getByTestId('booking-submit-btn').click();

    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText('Sanctuary Reserve');
    await expect(confirmation).toContainText('$1,650');
    const secondRef = (
      await page.getByTestId('confirmation-reference').textContent()
    )?.trim();
    expect(secondRef).toMatch(/^GLF-SR[A-Z0-9]+-[A-Z0-9]+$/);
    expect(secondRef).not.toBe(firstRef);
  });

  test('toggles all 5 FAQ accordion items via click and keyboard Space/Enter', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const faqButtons = page.locator('#faq button[aria-expanded]');
    await expect(faqButtons).toHaveCount(5);

    await expect(faqButtons.nth(0)).toHaveAttribute('aria-expanded', 'true');
    for (let i = 1; i < 5; i += 1) {
      await expect(faqButtons.nth(i)).toHaveAttribute('aria-expanded', 'false');
    }

    for (let i = 1; i < 5; i += 1) {
      await faqButtons.nth(i).click();
      await expect(faqButtons.nth(i)).toHaveAttribute('aria-expanded', 'true');
      await expect(faqButtons.nth(i - 1)).toHaveAttribute('aria-expanded', 'false');
      const panelId = await faqButtons.nth(i).getAttribute('aria-controls');
      expect(panelId).toBeTruthy();
      await expect(page.locator(`#${panelId}`)).toBeVisible();
    }

    await faqButtons.nth(4).focus();
    await page.keyboard.press('Space');
    await expect(faqButtons.nth(4)).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Enter');
    await expect(faqButtons.nth(4)).toHaveAttribute('aria-expanded', 'true');
  });

  test('supports mobile stacked comparison matrix buttons at 375px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/', { waitUntil: 'networkidle' });

    for (const tier of TIERS) {
      const mobileBtn = page.getByTestId(`mobile-matrix-select-${tier.id}`);
      await mobileBtn.scrollIntoViewIfNeeded();
      await mobileBtn.click();
      await expect(mobileBtn).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByTestId('input-tier')).toHaveValue(tier.id);
      await expect(page.getByTestId('booking-plan-summary')).toContainText(tier.price);
    }
  });

  for (const vp of [
    { name: 'small-mobile-320x568', width: 320, height: 568 },
    { name: 'tablet-768x1024', width: 768, height: 1024 },
    { name: 'small-laptop-1024x768', width: 1024, height: 768 },
    { name: 'laptop-1280x800', width: 1280, height: 800 },
  ]) {
    test(`maintains zero overflow, unclipped CTAs, and strict image aspect ratios at ${vp.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'networkidle' });

      await page.evaluate(async () => {
        for (let y = 0; y <= document.documentElement.scrollHeight; y += 400) {
          window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
          await new Promise((r) => setTimeout(r, 30));
        }
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      });

      await page.waitForFunction(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        return imgs.length === 5 && imgs.every((img) => img.complete && img.naturalWidth > 0);
      });

      const metrics = await page.evaluate(() => {
        const innerWidth = window.innerWidth;
        const scrollWidth = document.documentElement.scrollWidth;

        const imgs = Array.from(document.querySelectorAll('img')).map((img) => {
          const rect = img.getBoundingClientRect();
          return {
            src: img.getAttribute('src') ?? '',
            ratioDelta: Math.abs(
              rect.width / rect.height - img.naturalWidth / img.naturalHeight
            ),
          };
        });

        const clipped = Array.from(document.querySelectorAll('h1, h2, h3, button, a'))
          .filter((el) => {
            const style = window.getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return (
              style.display !== 'none' &&
              style.visibility !== 'hidden' &&
              r.width > 0 &&
              r.height > 0
            );
          })
          .map((el) => {
            const r = el.getBoundingClientRect();
            return {
              text: (el.textContent ?? '').trim().slice(0, 40),
              left: r.left,
              right: r.right,
            };
          })
          .filter((box) => box.left < -1 || box.right > innerWidth + 1);

        return { innerWidth, scrollWidth, imgs, clipped };
      });

      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
      expect(metrics.clipped).toEqual([]);
      for (const img of metrics.imgs) {
        expect(img.ratioDelta, `Aspect ratio delta for ${img.src}`).toBeLessThan(0.05);
      }
    });
  }
});
