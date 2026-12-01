# Connect the website review form (one-time, ~10 minutes)

Reviews are stored in a Google Sheet you own. New reviews are **hidden until you approve them**.

## 1. Create the Sheet
1. Go to https://sheets.google.com and create a blank sheet. Name it `Shifa Reviews`.

## 2. Add the script
1. In the sheet: **Extensions → Apps Script**.
2. Delete everything in `Code.gs`, then paste the contents of `google-apps-script/Code.gs` from this repository.
3. Click **Save** (disk icon).

## 3. Publish it as a web app
1. Click **Deploy → New deployment**.
2. Click the gear icon → choose **Web app**.
3. Set:
   - Description: `Shifa reviews`
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, then **Authorize access** and allow it with your Google account.
   (Google may warn "app isn't verified": click **Advanced → Go to project (unsafe)**. It's your own script.)
5. Copy the **Web app URL** (ends in `/exec`).

## 4. Connect the website
Open `reviews.js` and paste the URL at the top:

```js
const REVIEWS_API_URL = 'https://script.google.com/macros/s/XXXXXXXX/exec';
```

Commit the change. The form now works.

## 5. Approving reviews
- Each new review appears as a row in the **Reviews** tab with **Approved** unticked.
- Read it. If it is genuine and appropriate, tick **Approved**. It shows on the website within a minute.
- Leave it unticked (or delete the row) for spam, abuse, or reviews containing someone's private medical details.
- Tip: in the Sheet, **Tools → Notification settings** → email you when changes are made, so you know when a new review arrives.

## If you edit the script later
Use **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**, so the URL stays the same.
