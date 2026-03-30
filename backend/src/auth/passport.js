import passport from "passport";
import { Strategy as OAuth2Strategy } from "passport-oauth2";
import { config } from "../config.js";
import { pool } from "../db/pool.js";

function hasRealOAuthConfig() {
  const values = [
    config.oauth2.authorizationURL,
    config.oauth2.tokenURL,
    config.oauth2.clientID,
    config.oauth2.clientSecret,
    config.oauth2.callbackURL
  ].map((value) => String(value || "").trim());

  if (values.some((value) => !value)) {
    return false;
  }

  const joined = values.join(" ").toLowerCase();
  const placeholders = [
    "provider.example.com",
    "your-client-id",
    "your-client-secret"
  ];

  return !placeholders.some((text) => joined.includes(text));
}

const oauthEnabled = hasRealOAuthConfig();

if (oauthEnabled) {
  passport.use(
    "provider",
    new OAuth2Strategy(
      {
        authorizationURL: config.oauth2.authorizationURL,
        tokenURL: config.oauth2.tokenURL,
        clientID: config.oauth2.clientID,
        clientSecret: config.oauth2.clientSecret,
        callbackURL: config.oauth2.callbackURL,
        scope: config.oauth2.scope
      },
      async (accessToken, refreshToken, params, profile, done) => {
        try {
          const provider = "generic-oauth2";
          const providerUserId = params?.id_token || accessToken.slice(0, 24);
          const displayName = "Usuario OAuth2";
          const email = null;

          const result = await pool.query(
            `INSERT INTO oauth_users (provider, provider_user_id, display_name, email)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (provider, provider_user_id)
             DO UPDATE SET display_name = EXCLUDED.display_name
             RETURNING id, provider, provider_user_id, display_name, email`,
            [provider, providerUserId, displayName, email]
          );

          done(null, result.rows[0]);
        } catch (error) {
          done(error);
        }
      }
    )
  );
}

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

export { passport, oauthEnabled };
