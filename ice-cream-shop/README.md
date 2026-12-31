# חנות גלידות — פרויקט CI/CD

אפליקציית Node.js לחנות גלידות עם pipeline מלא: בדיקות, build, אריזת Docker ופריסה אוטומטית.

## מבנה הפרויקט

```
ice-cream-shop/
├── src/                  # קוד השרת (Express)
│   ├── server.js         # נקודת כניסה
│   ├── app.js            # הגדרת האפליקציה
│   ├── routes.js         # API: מוצרים והזמנות
│   └── store.js          # שכבת נתונים (in-memory)
├── public/               # ממשק המשתמש (HTML/CSS/JS)
├── tests/                # בדיקות (node:test)
├── scripts/              # lint, build, deploy
├── .github/workflows/    # pipeline CI/CD
├── Dockerfile
└── docker-compose.yml
```

## הרצה מקומית

```bash
npm install
npm start          # http://localhost:3000
npm test           # בדיקות
npm run lint       # בדיקת סגנון
npm run build      # בנייה ל-dist/
```

### השרת נעצר כשסוגרים את הטרמינל?

`npm start` רץ בתוך הטרמינל ומת איתו. להרצה שנשארת חיה:

```bash
npm run start:forever
```

או פשוט **לחיצה כפולה על `start.bat`** — הוא מפעיל את השרת ופותח את הדפדפן אוטומטית.

לעצירה: `taskkill /F /IM node.exe` (או סגירת החלון שנפתח).

או עם Docker:

```bash
docker compose up --build
```

## ה-pipeline (CI/CD)

הקובץ `.github/workflows/ci-cd.yml` מגדיר שלושה שלבים:

| שלב | מתי | מה עושה |
|-----|-----|---------|
| `ci` | כל push ו-PR | lint, בדיקות, build, שמירת artifact |
| `build-image` | push ל-`main` | בונה image ודוחף ל-GHCR עם תגית `sha-<commit>` ו-`latest` |
| `deploy` | אחרי build-image | מתחבר ל-server דרך SSH, מושך את ה-image החדש, מחליף container, ובדיקת smoke על `/health` |

### CD — פריסה אוטומטית

שלב ה-`deploy` כולל:

- **פריסה** — SSH לשרת, `docker pull` של ה-image עם תגית `sha-<commit>`, החלפת ה-container.
- **בדיקת smoke** — polling על `/health` עד 10 ניסיונות (30 שניות).
- **Rollback אוטומטי** — אם הבדיקה נכשלת, ה-container חוזר ל-image הקודם (`docker inspect` על ה-container הנוכחי).
- **דיווח** — סטטוס הפריסה נרשם בלוג ה-job.

### סודות (Secrets) נדרשים ב-GitHub

| שם | תיאור |
|----|-------|
| `DEPLOY_HOST` | כתובת שרת היעד |
| `DEPLOY_USER` | משתמש SSH |
| `DEPLOY_SSH_KEY` | מפתח פרטי SSH |
| `GHCR_TOKEN` | טוקן ל-GHCR (אם נדרש) |

### משתנים (Variables)

| שם | תיאור |
|----|-------|
| `APP_URL` | כתובת האפליקציה לבדיקת ה-smoke |

## פריסה ידנית

```bash
bash scripts/deploy.sh
```

הסקריפט עושה את אותו דבר כמו ה-CD: בונה image, מחליף container, בודק `/health`, ואם הבדיקה נכשלת — חוזר אוטומטית ל-image הקודם.

## API

| Method | Path | תיאור |
|--------|------|-------|
| GET | `/health` | בדיקת תקינות |
| GET | `/api/products` | רשימת מוצרים |
| GET | `/api/products/:id` | מוצר בודד |
| POST | `/api/orders` | יצירת הזמנה |
| GET | `/api/orders` | רשימת הזמנות |

## הערה

נתוני הדוגמה והטקסטים בממשק הם placeholders — יש להחליף בתוכן אמיתי.
