# Flutter app

The Flutter project goes in this folder (`flutter create .` from inside `app/`).

## What the app does

1. Asks for SMS permission (`RECEIVE_SMS`, `READ_SMS`) on first launch
2. Listens for new SMS
3. Masks phone numbers and links on the phone, then calls `POST /predict`
4. Shows the result:
   - **Scam** → red badge + notification
   - **Promotional** → small grey tag
   - **Normal** → nothing
5. Detail screen highlights the `top_words` inside the message
6. "Report" button → `POST /report`
7. No internet → queue the message and check it later

## Screens

| Screen | Purpose |
|---|---|
| Permission | Explains why we need SMS access |
| Inbox | Messages with their badges |
| Message detail | Full text, highlighted words, safety tip, Report button |
| Manual check | Paste any text to check it |
| Settings | Server URL, notifications on/off |

The app is installed as an APK for the demo. Google Play restricts apps that read SMS.

During development, run the server locally and use `http://10.0.2.2:8000` from the Android emulator.
