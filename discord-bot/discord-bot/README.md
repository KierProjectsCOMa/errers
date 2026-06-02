# Minecraft Bedrock Registration Bot

A Discord bot for managing Minecraft Bedrock Edition tournament registrations.

## Commands

| Command | Description | Permission |
|---|---|---|
| `/register` | Register with your Bedrock IGN and region | Everyone |
| `/registration` | Open or close registrations | Administrator only |
| `/registrations` | View all registered players | Everyone |

## Setup Instructions

### 1. Install Node.js
Download and install Node.js (v18 or higher) from https://nodejs.org

### 2. Create a Discord Bot

1. Go to https://discord.com/developers/applications
2. Click **New Application** → give it a name → **Create**
3. Go to the **Bot** tab → click **Add Bot**
4. Under **Token**, click **Reset Token** and copy it — this is your `DISCORD_TOKEN`
5. Go to **OAuth2** → **General** → copy the **Client ID** — this is your `CLIENT_ID`
6. Go to **Bot** tab → enable **Server Members Intent** and **Message Content Intent** (under Privileged Gateway Intents)

### 3. Invite the Bot to Your Server

Go to **OAuth2** → **URL Generator**:
- Scopes: `bot`, `applications.commands`
- Bot Permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`

Copy the generated URL and open it in your browser to invite the bot.

### 4. Configure the Bot

1. Copy `.env.example` to `.env`:
   ```
   cp .env.example .env
   ```
2. Open `.env` and fill in your values:
   ```
   DISCORD_TOKEN=your_bot_token_here
   CLIENT_ID=your_application_client_id_here
   ```

### 5. Install Dependencies

Open a terminal in the bot folder and run:
```
npm install
```

### 6. Start the Bot

```
npm start
```

The bot will automatically register slash commands when it starts. Commands may take up to 1 hour to appear globally, but usually appear within a few minutes.

## Files

```
discord-bot/
├── index.js              # Main bot entry point
├── package.json          # Dependencies
├── .env.example          # Environment variable template
├── .env                  # Your actual secrets (create this yourself)
├── README.md             # This file
├── data/
│   └── registrations.json  # Stores all registration data
└── commands/
    ├── register.js         # /register command
    ├── registration.js     # /registration command (admin)
    └── registrations.js    # /registrations command
```

## Notes

- Registration data is saved in `data/registrations.json`
- Minecraft skins are fetched from the GeyserMC API (for Bedrock players)
- The bot uses the Crafatar API to render skin thumbnails
- Each Discord user can only register once
- Duplicate Bedrock usernames are not allowed
