# Dear App (Spring Boot) – Run on Windows

This is a Spring Boot backend (Java + Maven).

## 1) Go to the correct folder

The repo has a nested folder. Run commands from:

`c:\Users\admin\Downloads\Project\dear-app-master\dear-app-master`

## 2) Prerequisites

- Java **21+**
- Maven **3.9+**

Verify:

```bat
java -version
mvn -v
```

## 3) Run option A (recommended): local mode without MySQL (H2 in-memory)

This project now defaults to the `local` profile and runs with an in-memory H2 database.

```bat
mvn -DskipTests spring-boot:run
```

- The server runs at:
  - `http://localhost:8080`
- Landing page:
  - `http://localhost:8080/`
- H2 console:
  - URL path: `/h2-console`
  - JDBC URL: `jdbc:h2:mem:dating`

## 4) Run option B: MySQL

### 4.1 Install and start MySQL

Make sure MySQL is running locally.

### 4.2 Configure credentials

The app reads these environment variables (with defaults):

- `DB_URL` (default `jdbc:mysql://localhost:3306/dating?createDatabaseIfNotExist=true`)
- `DB_USER` (default `root`)
- `DB_PASS` (default `root`)

Example (PowerShell):

```powershell
$env:DB_USER="root"
$env:DB_PASS="your_mysql_password"
$env:DB_URL="jdbc:mysql://localhost:3306/dating?createDatabaseIfNotExist=true"
mvn -DskipTests spring-boot:run
```

If you see `Access denied for user 'root'@'localhost'`, your MySQL username/password is wrong for your machine—set `DB_USER` / `DB_PASS` correctly.

## 5) Build a runnable jar (optional)

```bat
mvn -DskipTests package
java -jar target\dating-v1.0.jar
```

