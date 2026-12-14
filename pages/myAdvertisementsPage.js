import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.titles = page.locator('[data-marker="my-ad-card-title"]');
  }

  advertisementTitle(title) {
    return this.titles.and(this.page.getByText(title, { exact: true }));
  }
}
