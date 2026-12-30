import { test, expect } from '@playwright/test';

test.describe('Members Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/members');
  });

  test('should have correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Members/i);
  });

  test('should display members list', async ({ page }) => {
    const memberCards = page.locator('a[href^="/members/"]');
    await expect(memberCards.first()).toBeVisible();
  });

  test('should navigate to member detail page', async ({ page }) => {
    const firstMemberLink = page.locator('a[href^="/members/"]').first();
    await firstMemberLink.click();
    await expect(page.url()).toMatch(/\/members\/.+/);
  });

  test('should display org logo badges for HL7 members on listing page', async ({ page }) => {
    await page.goto('/members');
    const badge = page.locator('.member-org-logos').first();
    await expect(badge).toBeVisible();
  });
});

test.describe('Member Detail Page', () => {
  test('should display member information', async ({ page }) => {
    await page.goto('/members/1uphealth');
    await expect(page.getByText(/Website/i)).toBeVisible();
    await expect(page.getByText(/Location/i)).toBeVisible();
  });

  test('should display member articles section when articles exist', async ({ page }) => {
    await page.goto('/members/healthlx');
    await expect(page.getByText('Selected Articles')).toBeVisible();
  });

  test('should display Member of section for HL7 members', async ({ page }) => {
    await page.goto('/members/firely');
    const section = page.locator('.member-of-section');
    await expect(section).toBeVisible();
    await expect(section).toContainText('Member of');
    await expect(section).toContainText('HL7 International');
  });

  // A badge row that overflows its container still reports visible and still
  // contains the right text, so the assertions above cannot see clipping.
  // Measure it instead. hike-health carries three badges, the most of any
  // member, so it is the one that runs out of room first.
  //
  // The two sizes below guard different things, and each was confirmed to
  // fail on the fault it covers:
  //   mobile  catches a row that stops wrapping, where badges are cut off.
  //   desktop catches the row being put back in a narrow column, where it
  //           still wraps and hides nothing but stacks instead of sitting
  //           on one line.
  // A no-clipping check alone passes on desktop under both faults, because
  // three badges fit in a 1280px page either way.

  test('should cut off no org badge on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/members/hike-health');

    const row = page.locator('.member-of-section > div').last();
    await expect(row).toBeVisible();

    const hidden = await row.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(hidden, 'badge row is cut off horizontally').toBe(0);

    const badges = row.locator('a');
    await expect(badges).toHaveCount(3);

    const rowBox = (await row.boundingBox())!;
    for (let i = 0; i < 3; i++) {
      const badge = (await badges.nth(i).boundingBox())!;
      const name = await badges.nth(i).innerText();
      expect(badge.width, `${name} has no width`).toBeGreaterThan(0);
      expect(
        Math.round(badge.x + badge.width),
        `${name} extends past the right edge of the row`
      ).toBeLessThanOrEqual(Math.round(rowBox.x + rowBox.width));
    }
  });

  // The badge shows shortName when the content sets one, because the logo
  // already spells the brand out. `name` stays the full official name and is
  // what the image description announces, so the long form is still there for
  // anyone using a screen reader.
  test('should show the short label but keep the full name for screen readers', async ({
    page,
  }) => {
    await page.goto('/members/hike-health');
    const badges = page.locator('.member-of-section > div').last().locator('a');

    const shown: string[] = [];
    const announced: string[] = [];
    for (let i = 0; i < (await badges.count()); i++) {
      shown.push((await badges.nth(i).innerText()).trim());
      announced.push((await badges.nth(i).locator('img').getAttribute('alt')) ?? '');
    }

    // Da Vinci and CodeX set a short label; HL7 International does not and
    // must fall back to its full name.
    expect(shown).toEqual(['HL7 International', 'Da Vinci Accelerator', 'CodeX Accelerator']);
    expect(announced).toEqual([
      'HL7 International',
      'HL7 Da Vinci Accelerator',
      'HL7 Codex Accelerator',
    ]);
  });

  // The badge markup used to be copied into three files, and they drifted:
  // the detail page showed short labels while the two tile strips still
  // showed the long ones. They share one component now, so the same badge
  // must read the same way wherever it appears.
  test('should label a badge the same on every page it appears', async ({ page }) => {
    const labelsFor = async (url: string, selector: string) => {
      await page.goto(url);
      const strip = page.locator(selector).filter({ hasText: 'CodeX' }).first();
      await expect(strip).toBeVisible();
      return (await strip.innerText()).split('\n').map((s) => s.trim()).filter(Boolean);
    };

    const detail = await labelsFor('/members/hike-health', '.member-of-section > div');
    const list = await labelsFor('/members', '.member-org-logos');
    const home = await labelsFor('/', '.org-badge-strip');

    const expected = ['HL7 International', 'Da Vinci Accelerator', 'CodeX Accelerator'];
    expect(detail, 'member detail page').toEqual(expected);
    expect(list, 'members list card').toEqual(expected);
    expect(home, 'homepage tile').toEqual(expected);
  });

  // The homepage strip sits inside the tile's own link. A link inside a link
  // is invalid HTML and browsers drop the outer one, which would stop the
  // whole tile from opening.
  //
  // Do not test this by counting `a a`. The parser repairs the nesting as it
  // reads the page, so by the time the DOM exists there is nothing nested to
  // find and the count is always zero. Checking the strip's own contents is
  // what actually catches it: that assertion was confirmed to fail, reporting
  // 3 links, when the strip was switched back to rendering anchors.
  test('should not nest a link inside the homepage card link', async ({ page }) => {
    await page.goto('/');
    const strip = page.locator('.org-badge-strip').first();
    await expect(strip).toBeVisible();
    expect(await strip.locator('a').count(), 'badge strip must use spans here').toBe(0);
    expect(
      await strip.locator('xpath=ancestor::a').count(),
      'strip should still sit inside the card link'
    ).toBeGreaterThan(0);
  });

  test('should keep org badges on one line on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/members/hike-health');

    const row = page.locator('.member-of-section > div').last();
    await expect(row).toBeVisible();

    const hidden = await row.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(hidden, 'badge row is cut off horizontally').toBe(0);

    const badges = row.locator('a');
    await expect(badges).toHaveCount(3);

    const tops: number[] = [];
    for (let i = 0; i < 3; i++) {
      const box = (await badges.nth(i).boundingBox())!;
      tops.push(Math.round(box.y));
    }
    expect(
      new Set(tops).size,
      `three badges should share one line on a 1280px page, got tops ${tops.join(', ')}`
    ).toBe(1);
  });
});
