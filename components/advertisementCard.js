export class AdvertisementCard {
  constructor(page, cards, title) {
    const heading = page.getByRole('heading', { name: title, exact: true });
    const card = cards.filter({ has: heading });
    this.title = card.locator('[data-marker="ad-card-title"]').and(heading);
    this.link = card.locator('a[href^="/advertisements/"]');
    this.favoriteButton = card.locator('[data-marker="favorite-button"]');
  }

  async toggleFavorite() {
    await this.favoriteButton.click();
  }
}
