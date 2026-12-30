import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

/** A plain yyyy-mm-dd day, written out the way the events page writes it. */
function asDayInUTC(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Title and dates of every event in the content folder. */
function eventsFromContent() {
  const dir = join(process.cwd(), 'src/content/events');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const src = readFileSync(join(dir, file), 'utf-8');
      const field = (name: string) =>
        src.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '');
      return {
        file,
        title: field('title') as string,
        startDate: field('startDate') as string,
        endDate: field('endDate'),
      };
    });
}

test.describe('Events Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/events');
  });

  test('should have correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Industry Events/i);
  });

  test('should display banner heading', async ({ page }) => {
    await expect(page.locator('h1').first()).toContainText('INDUSTRY');
    await expect(page.locator('h1').first()).toContainText('EVENTS');
  });

  test('should display event cards', async ({ page }) => {
    const eventCards = page.locator('h2');
    const count = await eventCards.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  /*
    Read the dates out of the content rather than naming them here. The old
    version of this test asserted a literal "April ..., 2026", so editing the
    DMEA date in the CMS broke the suite even though the site was correct.

    The dates are written as plain days (2026-04-21) and must appear as that
    same day everywhere. Formatting them in the machine's own timezone shifts
    the day backwards anywhere west of UTC, so both the page and this test
    format in UTC.
  */
  test('shows each event on the date its content file gives', async ({ page }) => {
    const events = eventsFromContent();
    expect(events.length, 'events found in src/content/events').toBeGreaterThan(0);

    for (const event of events) {
      const card = page.locator('h2', { hasText: event.title }).locator('xpath=..');
      await expect(card, `card for ${event.title}`).toBeVisible();

      const expected = event.endDate
        ? `${asDayInUTC(event.startDate)} - ${asDayInUTC(event.endDate)}`
        : asDayInUTC(event.startDate);
      await expect(card, `dates for ${event.title}`).toContainText(expected);
    }
  });

  test('should have Read More links that open in new tab', async ({ page }) => {
    const readMoreLinks = page.getByRole('link', { name: 'Read More' });
    const count = await readMoreLinks.count();
    expect(count).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < count; i++) {
      await expect(readMoreLinks.nth(i)).toHaveAttribute('target', '_blank');
    }
  });

  test('should display event images', async ({ page }) => {
    const images = page.locator('img[src^="/images/events/"]');
    const count = await images.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });
});
