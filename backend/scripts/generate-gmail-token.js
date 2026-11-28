/**
 * Helper script to generate a fresh, matching Google OAuth 2.0 Refresh Token
 * Run with: node scripts/generate-gmail-token.js
 */
const http = require('http');
const url = require('url');
const { google } = require('googleapis');
require('dotenv').config();

const CLIENT_ID = process.env.GMAIL_CLIENT_ID;
const CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET;
const PORT = 3456;
const REDIRECT_URI = `http://localhost:${PORT}/oauth2callback`;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('❌ GMAIL_CLIENT_ID or GMAIL_CLIENT_SECRET is missing in .env');
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  prompt: 'consent', // Ensures a refresh_token is always returned
  scope: [
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/userinfo.email',
  ],
});

console.log('\n============================================================');
console.log('🔗 STEP 1: Add this Redirect URI to your Google Cloud Console:');
console.log(`   👉 ${REDIRECT_URI}`);
console.log('   (Google Cloud Console -> APIs & Services -> Credentials -> Your OAuth 2.0 Client ID -> Authorized redirect URIs)');
console.log('============================================================');
console.log('\n🌐 STEP 2: Open this URL in your browser to authorize:');
console.log(`\n${authUrl}\n`);
console.log('Waiting for authorization callback on port ' + PORT + '...');

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = url.parse(req.url, true);
    if (parsedUrl.pathname === '/oauth2callback') {
      const code = parsedUrl.query.code;
      if (!code) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Missing code parameter');
        return;
      }

      const { tokens } = await oauth2Client.getToken(code);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h2 style="color: #16a34a;">✅ Authorization Successful!</h2>
          <p>You can close this tab and return to your terminal.</p>
        </div>
      `);

      console.log('\n============================================================');
      console.log('🎉 SUCCESS! YOUR REFRESH TOKEN IS:');
      console.log(`GMAIL_REFRESH_TOKEN="${tokens.refresh_token}"`);
      console.log('============================================================\n');

      server.close();
      process.exit(0);
    }
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Error retrieving token: ' + (err.message || err));
    console.error('❌ Token exchange error:', err.message || err);
    server.close();
    process.exit(1);
  }
});

server.listen(PORT);
