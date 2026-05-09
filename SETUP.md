# הוראות התקנה — מירב עובדיה קוסמטיקה M.A

---

## שלב 1 — Supabase (בסיס הנתונים)

1. **צרי חשבון חינמי** בכתובת: https://supabase.com → לחצי "Start your project"

2. **צרי פרויקט חדש**:
   - שם: `merav-cosmetics`
   - סיסמה לבסיס הנתונים: בחרי סיסמה חזקה ושמרי אותה
   - Region: בחרי `EU West` (הקרוב לישראל)

3. **הרצת ה-SQL** — בתפריט הצדדי לחצי על **SQL Editor** → לחצי **New query** → הדביקי את כל התוכן של הקובץ `supabase-setup.sql` → לחצי **Run**

4. **יצירת משתמשת** (כניסה לאפליקציה):
   - בתפריט הצדדי: **Authentication** → **Users** → **Add user**
   - הכניסי אימייל (לדוגמה: `merav@cosmetics.co.il`) וסיסמה
   - **שמרי את האימייל והסיסמה — אלה פרטי הכניסה לאפליקציה!**

5. **העתיקי את מפתחות ה-API**:
   - בתפריט הצדדי: **Project Settings** → **API**
   - העתיקי את **Project URL** (שורת "URL")
   - העתיקי את **anon public** (תחת "Project API keys")

---

## שלב 2 — Vercel (פרסום האפליקציה)

1. **צרי חשבון חינמי** בכתובת: https://vercel.com → "Sign up with GitHub"

2. **התקיני Git** (אם לא מותקן):
   - הורידי מכאן: https://git-scm.com/download/win → התקיני עם כל ברירות המחדל → הפעילי מחדש את Terminal

3. **העלאת הקוד ל-GitHub**:
   - פתחי https://github.com → **"New repository"** → שם: `merav-cosmetics` → **"Create repository"**
   - פתחי **Command Prompt** (cmd) בתיקיית `C:\Users\hadas\merav-cosmetics`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR-USERNAME/merav-cosmetics.git
   git push -u origin main
   ```
   (החליפי `YOUR-USERNAME` בשם המשתמשת שלך ב-GitHub)

4. **חיבור ל-Vercel**:
   - בדשבורד של Vercel: **"Add New Project"** → בחרי את ה-repository → **"Import"**
   - ב-**"Environment Variables"** הוסיפי שני משתנים:
     - `VITE_SUPABASE_URL` = הערך שהעתקת בשלב 1.5
     - `VITE_SUPABASE_ANON_KEY` = הערך שהעתקת בשלב 1.5
   - לחצי **"Deploy"**

5. לאחר כ-2 דקות תקבלי לינק לאפליקציה! 🎉

---

## שינוי סיסמה

1. היכנסי ל-Supabase → **Authentication** → **Users**
2. לחצי על המשתמשת → **"Reset Password"** → הכניסי סיסמה חדשה

---

## הלינק לאפליקציה

לאחר הפרסום, הלינק יופיע בדשבורד של Vercel.
לדוגמה: `https://merav-cosmetics.vercel.app`

ניתן לשמור אותו כ-bookmark בנייד ולהוסיף לדף הבית.

---

## שאלות נפוצות

**שכחתי סיסמה?**
לחזור לשלב "שינוי סיסמה" למעלה.

**האפליקציה לא נפתחת?**
בדקי שהמשתנים `VITE_SUPABASE_URL` ו-`VITE_SUPABASE_ANON_KEY` הוגדרו נכון ב-Vercel → Settings → Environment Variables.
