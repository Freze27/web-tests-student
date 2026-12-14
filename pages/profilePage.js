import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page
      .getByText('Email:', { exact: true })
      .locator('xpath=following-sibling::span[1]');
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки', exact: true });
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
  }

  async openMyAdvertisements() {
    await this.heading.waitFor();
    await this.myAdvertisementsLink.click();
  }
}
