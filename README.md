# Internal AppHub Dashboard v2

Website dashboard aplikasi internal seperti Homarr, dengan login, role admin/user, CRUD aplikasi, upload icon, kategori, dan akses aplikasi berdasarkan role.

## Fitur v2

- Login NextAuth Credentials
- Role `ADMIN` dan `USER`
- Dashboard user membaca aplikasi dari database
- Filter kategori dan pencarian aplikasi
- Admin panel statistik
- CRUD aplikasi full via Server Actions
- Upload icon ke folder `public/icons`
- CRUD kategori sederhana
- User management view
- RBAC: aplikasi hanya tampil jika role user diizinkan
- Seed data demo
- Docker Compose PostgreSQL

## Quick Start

```bash
npm install
cp .env.example .env
docker compose up -d
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

Buka:

```text
http://localhost:3000
```

Akun demo:

```text
Admin: admin@apphub.local / Admin123!
User : user@apphub.local / User123!
```

## Halaman

```text
/login
/dashboard
/admin
/admin/apps/create
/admin/apps/[id]/edit
/admin/categories
/admin/users
```

## Catatan deployment

Untuk production:

1. Ganti `NEXTAUTH_SECRET` dengan random secret yang kuat.
2. Ganti `DATABASE_URL` ke PostgreSQL production.
3. Jalankan `npm run build`.
4. Jalankan `npm run start` atau deploy ke server Node.js.
