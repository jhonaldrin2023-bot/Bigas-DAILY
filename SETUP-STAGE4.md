# Stage 4: install and turn on cloud backup

## 1. Install packages (VS Code terminal, inside bigas-daily)
    npx expo install react-native-svg expo-linear-gradient
    npm install @supabase/supabase-js react-native-url-polyfill

## 2. Make a free Supabase project
1. Go to supabase.com, sign in, click New project (free plan is fine). Wait for it to finish.
2. SQL Editor > New query > paste everything from supabase/setup.sql > Run.
3. Project Settings > API: copy the Project URL and the anon / publishable key.
   (Never put the service_role key in the app.)
4. Optional but easier for farmers: Authentication > Sign In / Providers > Email > turn OFF "Confirm email".
   If you keep it ON, new users must open a link in their email before they can log in.

## 3. Connect the app
In the bigas-daily folder (next to package.json) copy .env.example to a new file named .env
and paste your URL and key. Then restart:
    npx expo start -c

## Notes
- Without .env the app still works offline; the Login and backup screens say it is not set up.
- Backup is one copy per account (the latest one wins). Changes made offline upload automatically
  when the farmer opens Home with internet, or press "Back up now" in Profile.
- "Forgot password" sends an email link to your Supabase Site URL (Authentication > URL Configuration).
  Until you set up a page for that, you can reset a user's password in Supabase: Authentication > Users.
