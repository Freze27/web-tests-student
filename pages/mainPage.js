import { AdvertisementCard } from '../components/advertisementCard.js';
import { waitForAdvertisementSearch } from '../helpers/advertisements.js';
import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.catalogLink = page.locator('header [data-marker="logo-link"]');
    this.createAdvertisementButton = page.locator('[data-marker="create-ad-button-desktop"]');
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.advertisementCards = page.locator('main [data-marker="advertisement-card"]');
    this.favoritesLink = page.locator('[data-marker="favorites-link-guest"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }

  async openCatalog() {
    await this.catalogLink.click();
  }

  async openCreateAdvertisement() {
    await this.createAdvertisementButton.click();
  }

  async openFavorites() {
    await this.favoritesLink.click();
    await this.page.waitForURL('/favorites');
  }

  async search(title) {
    await Promise.all([
      waitForAdvertisementSearch(this.page, title),
      this.searchInput.fill(title),
    ]);
  }

  advertisementCard(title) {
    return new AdvertisementCard(this.page, this.advertisementCards, title);
  }

  advertisementTitle(title) {
    return this.advertisementCard(title).title;
  }

  async openAdvertisement(title) {
    await this.advertisementTitle(title).click();
  }
}
