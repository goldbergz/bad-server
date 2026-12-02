# Users

#### Default admin
- login: `admin@mail.ru`
- password: `password`

#### Customer 1
- login: `user1@mail.ru`
- password: `password1`

# How to restore database
1. Через MongoDB Compass подключаемся к базе по адресу:
```
mongodb://root:example@localhost:27018/weblarek?authSource=admin
```
2. Выбираем коллекцию `users`, в ней `ADD DATA` и `Import JSON or CSV file`. Выбираем файл `.dump/weblarek.users.json`
3. Выбираем коллекцию `products`, в ней `ADD DATA` и `Import JSON or CSV file`. Выбираем файл `.dump/weblarek.products.json`
Файлы изображений для продуктов уже находятся в директории backend/src/public/images/



# Пароли
После перехода с MD5 на bcrypt хэши паролей в `.dump/weblarek.users.json` пересозданы
(те же пароли: `admin@mail.ru` / `password`, `user1@mail.ru` / `password1`).
При необходимости сгенерировать новые хэши:
```
node -e "require('bcryptjs').hash('<пароль>', 10).then(console.log)"
```
(запускать из каталога `backend`, где установлен `bcryptjs`).
