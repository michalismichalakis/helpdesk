# Helpdesk

## Installation

```bash
git clone https://github.com/michalismichalakis/helpdesk.git
cd helpdesk
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Create a MySQL database called `helpdesk`.

```bash
mysql -u root -e "CREATE DATABASE helpdesk;"
```

Check the `DB_` settings in `.env`.

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=helpdesk
DB_USERNAME=root
DB_PASSWORD=
```

Then:

```bash
php artisan migrate --seed
npm run build
php artisan serve
```

Open http://127.0.0.1:8000

## Demo accounts

Password for all accounts: `password`

- Admin: benson@admin.com
- Agent: maria@agent.com
- Client: taylor@client.com

## Tests

```bash
php artisan test
```