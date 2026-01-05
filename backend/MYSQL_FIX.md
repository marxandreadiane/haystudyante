# MySQL Authentication Fix

The error "Unknown authentication plugin 'sha256_password'" occurs because the Prisma MySQL driver doesn't support this authentication method.

## Quick Fix - Update MySQL User Authentication

Run this command in MySQL Workbench or MySQL Command Line Client:

```sql
-- Change authentication plugin for your user
ALTER USER 'user'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Mathmathh8';
FLUSH PRIVILEGES;
```

OR if using root user:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'your_root_password';
FLUSH PRIVILEGES;
```

After running this, try the migration again:

```powershell
npx prisma db push
```

## Alternative: Create a New User

If you prefer to create a new user with the correct authentication:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS haystudyante;

-- Create new user with mysql_native_password
CREATE USER 'haystudyante_user'@'localhost' IDENTIFIED WITH mysql_native_password BY 'SecurePassword123!';

-- Grant privileges
GRANT ALL PRIVILEGES ON haystudyante.* TO 'haystudyante_user'@'localhost';
FLUSH PRIVILEGES;
```

Then update your `.env` file:

```env
DATABASE_URL="mysql://haystudyante_user:SecurePassword123!@localhost:3306/haystudyante"
```

## Why This Happens

MySQL 8.0+ uses `caching_sha2_password` as the default authentication plugin, but many client libraries (including Prisma's MySQL connector) still expect `mysql_native_password`.
