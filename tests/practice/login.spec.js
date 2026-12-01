import { loadCredentials } from '../../configs/environment.js';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('Пустая форма', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await mainPage.open();
  await mainPage.openLogin();

  await loginPopup.submit();

  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('Вход через API', async ({ authedPage }) => {
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const { email } = loadCredentials();

  await mainPage.openProfile();

  await expect(profilePage.email).toBeVisible();
  await expect(profilePage.email).toHaveText(email);
});
