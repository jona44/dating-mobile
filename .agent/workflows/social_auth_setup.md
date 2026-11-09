---
description: How to configure Social Authentication (Google & Facebook)
---

# Social Authentication Setup

I have implemented Social Authentication (Google) and prepared the backend for Facebook. To make it work, you need to configure your Client IDs.

## 1. Google Cloud Console Configuration

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project or select your existing one.
3. Go to **APIs & Services > Credentials**.
4. Create **OAuth client ID** for each platform:
   - **iOS**: bundle ID (e.g., `com.dating.mobile` - check `app.json`).
   - **Android**: package name (e.g., `com.dating.mobile`).
   - **Web**: for development, add `http://localhost:8081` and `exp://localhost:8081`.

## 2. Update Client IDs in Code

Open `app/login.tsx` and `app/register.tsx` and update the `Google.useAuthRequest` configuration:

```typescript
const [request, response, promptAsync] = Google.useAuthRequest({
  // Update these with your values
  iosClientId: 'YOUR_IOS_CLIENT_ID',
  androidClientId: 'YOUR_ANDROID_CLIENT_ID',
  webClientId: 'YOUR_WEB_CLIENT_ID',
});
```

## 3. Backend Configuration

Creating the `SocialLoginView` in `api/views.py` handles the token verification. Ensure your Django settings allow requests from your mobile app (CORS).

## 4. Facebook Integration (Optional)

The backend `api/views.py` already supports `provider='facebook'`.
To enable it in the frontend:
1. Set up an App in [Meta for Developers](https://developers.facebook.com/).
2. Import Facebook provider in `login.tsx`/`register.tsx`:
   ```typescript
   import * as Facebook from 'expo-auth-session/providers/facebook';
   ```
3. Add the hook:
   ```typescript
   const [fbRequest, fbResponse, fbPromptAsync] = Facebook.useAuthRequest({
     clientId: 'YOUR_FACEBOOK_APP_ID',
   });
   ```
4. Update the Facebook button `onPress` to call `fbPromptAsync()`.
5. Update `useEffect` to handle `fbResponse` and call `handleSocialLogin('facebook', ...)`
