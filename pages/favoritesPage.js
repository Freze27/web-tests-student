import { AdvertisementCard } from '../components/advertisementCard.js';
import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.advertisementCards = page.locator('[data-marker="favorites-grid"] [data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async reload() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async search(title) {
    await this.searchInput.fill(title);
  }

  advertisementCard(title) {
    return new AdvertisementCard(this.page, this.advertisementCards, title);
  }
}
