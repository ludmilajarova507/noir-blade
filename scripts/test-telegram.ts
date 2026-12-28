import assert from "node:assert/strict";
import {
  createSignedInitData,
  validateTelegramInitData,
} from "../src/lib/telegram-auth";

const BOT_TOKEN = "123456789:TEST_SECRET_TOKEN_FOR_HMAC";

const user = {
  id: 777000111,
  first_name: "Тимур",
  last_name: "Ахмедов",
  username: "timur_tashkent",
};

// 1. Valid signature
const validInitData = createSignedInitData(user, BOT_TOKEN);
const validated = validateTelegramInitData(validInitData, BOT_TOKEN);
assert.ok(validated, "Валидная подпись initData должна проходить проверку");
assert.equal(validated.telegramUserId, "777000111");
assert.equal(validated.firstName, "Тимур");
assert.equal(validated.username, "timur_tashkent");

// 2. Tampered payload
const tampered = validInitData.replace("timur_tashkent", "hacker");
assert.equal(
  validateTelegramInitData(tampered, BOT_TOKEN),
  null,
  "Изменённый initData должен отклоняться",
);

// 3. Wrong bot token
assert.equal(
  validateTelegramInitData(validInitData, "999:WRONG_TOKEN"),
  null,
  "Неверный токен бота должен отклоняться",
);

// 4. Expired auth_date (> 24h)
const expiredInitData = createSignedInitData(
  user,
  BOT_TOKEN,
  Math.floor(Date.now() / 1000) - 90000,
);
assert.equal(
  validateTelegramInitData(expiredInitData, BOT_TOKEN),
  null,
  "Просроченный initData должен отклоняться",
);

console.log("TELEGRAM_HMAC_TESTS_PASSED: 4/4 проверки подписи initData пройдены!");
