# Free Website AI Chatbot

Free AI chatbot for any website. Powered by Google Gemini's free tier. Copy, paste, done.

![The chat bubble on a website, closed and open](docs/screenshot.png)

## Contents

1. [What this is](#1-what-this-is)
2. [What you need](#2-what-you-need)
3. [Get a free Gemini API key](#3-get-a-free-gemini-api-key)
4. [Teach the bot your business](#4-teach-the-bot-your-business)
5. [Put it online](#5-put-it-online)
6. [Add it to your website](#6-add-it-to-your-website)
7. [Change the chat bubble](#7-change-the-chat-bubble)
8. [Change the Gemini model](#8-change-the-gemini-model)
9. [Limits and costs](#9-limits-and-costs)
10. [Troubleshooting](#10-troubleshooting)
11. [License](#11-license)

## 1. What this is

A chat bubble for the corner of your website. Visitors click it and ask questions like "What are your hours?" or "How much is delivery?". An AI answers right away, using only the facts you give it about your business.

- It runs on Google Gemini's free tier and Cloudflare's free plan, so it costs nothing to run.
- It only talks about your business. Ask it for a poem or the news and it politely says no.
- It is told never to make things up. If the answer is not in your facts, it says it is not sure and tells visitors how to reach you.
- It never asks visitors for personal information.
- Built in limits stop anyone from using up your free quota.
- You add it to your site with one line, like this:

```html
<script src="https://website-chatbot.YOUR-NAME.workers.dev/widget.js" defer></script>
```

It comes set up for a made up business, Sunny Side Bakery, so you can try it before you change anything.

## 2. What you need

- A free Google account, for the Gemini API key.
- A free Cloudflare account. Sign up at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up). The chat runs there.
- Node.js on your computer. Download the free LTS version from [nodejs.org](https://nodejs.org) and install it with the normal settings.
- About 10 minutes.

You do not need to know how to code. You will copy a few commands and edit two text files.

**Get the files:** at the top of this page, click the green **Code** button, then **Download ZIP**. Unzip it somewhere easy to find, like your Desktop. If you use Git, you can clone the repository instead.

## 3. Get a free Gemini API key

The API key is like a password that lets your chat use Gemini. Keep it private.

1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and sign in with your Google account.
2. If this is your first visit, accept the terms. Google AI Studio makes a project for you.
3. On the **API Keys** page, click **Create API key** (top right).
4. Pick your project, or create a new one, and confirm.
5. Your new key shows in the list. Click the copy icon next to it. You will paste it in step 4 of [Put it online](#5-put-it-online).

Good to know about the free tier:

- The free tier has limits on how many questions Gemini answers per minute and per day. They change from time to time. To see yours, click **Rate Limit** in the left menu of AI Studio. Limits count per project, and the daily limit resets at midnight Pacific time.
- Google may use what visitors type on the free tier, and the answers, to improve its products, and people at Google may read them. So the bot never asks for personal information. Do not add anything private to your business facts.
- Never paste your key into an email, a chat or any file you share or upload. The only file it may go in is **.dev.vars** on your own computer, if you try the chat there first (see the end of [Put it online](#5-put-it-online)). If it leaks, delete it on the **API Keys** page and create a new one.

## 4. Teach the bot your business

The bot knows only what is in **knowledge.md**. It starts with the Sunny Side Bakery sample, so you can test right away.

1. Open **knowledge.md** with any text editor (Notepad, TextEdit or VS Code).
2. Replace the bakery facts with yours. Keep the same simple layout:
   - Start each topic with `## ` and a heading, like `## Hours` or `## Prices`.
   - Write every price, hour and rule exactly. The bot repeats them word for word.
   - Add a list of common questions with their answers.
   - Add how to reach you: phone, address, website.
3. Open **config.js** and replace the bakery's words with yours:
   - `businessName`: your business name.
   - `panelTitle`, `welcome` and `starters`: what visitors see when they open the chat.
   - `button`: your own button text and link, or `text: ''` to hide it.
   - `busyMessage`: what visitors see when the chat cannot answer. Put your own phone number or contact page here.
4. Save both files.

**knowledge.example.md** keeps the bakery sample, so you can look back at it any time.

Tips:

- Short, clear sentences work best.
- If visitors ask something the bot cannot answer, add the answer to knowledge.md.
- Text between `<!--` and `-->` is a note to yourself. The bot never sees it.

## 5. Put it online

You will run a few commands in a terminal, a window where you type commands.

- **Windows 11:** open the unzipped folder, right click an empty spot, and choose **Open in Terminal**.
- **Windows 10:** open the unzipped folder, click the address bar at the top, type `powershell`, and press Enter.
- **Mac:** open **Terminal**, type `cd ` (with a space), drag the folder into the window, and press Return.

Then run these commands one at a time. Press Enter after each.

1. Install the tools (one time only):

   ```
   npm install
   ```

2. Sign in to Cloudflare. A browser window opens. Click **Allow**.

   ```
   npx wrangler login
   ```

3. Put your chat online:

   ```
   npx wrangler deploy
   ```

   The first time, Cloudflare may ask you to pick a **workers.dev** subdomain. Pick any name you like. When it finishes, it shows your chat's web address, like `https://website-chatbot.YOUR-NAME.workers.dev`. Copy it.

4. Store your Gemini key safely in Cloudflare:

   ```
   npx wrangler secret put GEMINI_API_KEY
   ```

   When it asks for the value, paste your key and press Enter. Nothing shows while you paste. That is normal. The key is stored encrypted in Cloudflare, not in any file.

5. Open your chat's web address in your browser. You see a test page with the chat bubble. Click it and ask a question.

Each time you change knowledge.md or config.js, run `npx wrangler deploy` again. Changes show on your site within about 5 minutes.

**Try it on your computer first (optional).** Copy **.dev.vars.example** to a new file named **.dev.vars**, replace `your-key-here` with your key, then run `npx wrangler dev` and open the address it shows. Press **x** to stop it. The .dev.vars file stays on your computer: it is listed in .gitignore, so it is never uploaded.

## 6. Add it to your website

Paste this one line into your site, just before the closing `</body>` tag. Use your own address from [Put it online](#5-put-it-online):

```html
<script src="https://website-chatbot.YOUR-NAME.workers.dev/widget.js" defer></script>
```

**Plain HTML site**

Open each page's HTML file and paste the line just above `</body>`:

```html
    ...
    <script src="https://website-chatbot.YOUR-NAME.workers.dev/widget.js" defer></script>
  </body>
</html>
```

**WordPress (your own hosting)**

1. In your dashboard, go to **Plugins**, **Add New**, search for **WPCode**, then install and activate it.
2. Go to **Code Snippets**, then **Header & Footer**.
3. Paste the line into the **Footer** box and click **Save Changes**.

On WordPress.com, your plan must allow plugins. Then follow the same steps.

**Squarespace**

1. Go to **Pages**, then **Website Tools**, then **Code Injection**.
2. Paste the line into the **Footer** box and save.

Code Injection needs a paid plan that includes it.

**Wix**

1. In your site's dashboard, go to **Settings**, then **Custom Code** (under Development & integrations).
2. Click **Add Custom Code** and paste the line.
3. Choose **All pages**, set the place to **Body - end**, and click **Apply**.

Wix runs custom code only on a published site with a connected domain.

**Shopify**

1. Go to **Online Store**, then **Themes**.
2. On your current theme, click the **...** button, then **Edit code**.
3. Open **layout/theme.liquid**.
4. Paste the line just above `</body>` and click **Save**.

**Last step: lock it to your site.** Once the bubble works on your site, open **config.js** and add your site's addresses, so other sites cannot use your chat and your free quota:

```js
allowedSites: ['https://www.yourbakery.com', 'https://yourbakery.com'],
```

Then run `npx wrangler deploy` again.

## 7. Change the chat bubble

Every setting lives in **config.js**. Change it, save, and run `npx wrangler deploy`.

**Color**

Before:

```js
color: '#2563eb',
```

After (any web color works):

```js
color: '#e11d48',
```

**Icon**

The built-in chat icon shows when `icon` is empty. To use your logo, give the web address of a square image:

Before:

```js
icon: '',
```

After:

```js
icon: 'https://www.yourbakery.com/logo.png',
```

Or paste your own SVG icon. It shows in white on your bubble color when it uses `fill="currentColor"`:

```js
icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="currentColor"/></svg>',
```

**Position**

Before:

```js
position: 'right',
```

After:

```js
position: 'left',
```

**Size**

The bubble's width and height in pixels. 48 to 72 works well.

Before:

```js
size: 60,
```

After:

```js
size: 72,
```

**Panel title**

Before:

```js
panelTitle: 'Ask Sunny Side Bakery',
```

After:

```js
panelTitle: 'Questions? Ask us',
```

**Welcome line**

Before:

```js
welcome: 'Hi! Ask me about our hours, menu, prices or custom cakes.',
```

After:

```js
welcome: 'Hello! How can we help you today?',
```

**Starter questions**

Up to 3 questions visitors can tap. Use `[]` for none.

Before:

```js
starters: [
  'What are your hours?',
  'Do you make custom cakes?',
  'Do you have gluten free bread?',
],
```

After:

```js
starters: [
  'Do you deliver?',
  'What does a cake cost?',
],
```

**Button**

The button sits in the panel header and shows under answers that point to it. Set `text` to `''` to hide it.

Before:

```js
button: {
  text: 'Order online',
  link: 'https://www.example.com/order',
},
```

After:

```js
button: {
  text: 'Book a table',
  link: 'https://www.yourbakery.com/book',
},
```

**Busy message**

What visitors see when the chat cannot answer, for example when the free tier is used up for the day. Give them another way to reach you.

Before:

```js
busyMessage: 'Chat is busy right now. Please call us at 555-0142.',
```

After:

```js
busyMessage: 'Chat is busy right now. Please call us at 555-0199 or visit www.yourbakery.com/contact.',
```

## 8. Change the Gemini model

The model names live at the bottom of **config.js**:

```js
model: 'gemini-3.5-flash-lite',
fallbackModel: 'gemini-3.1-flash-lite',
```

- `model` answers every question.
- `fallbackModel` is tried once when the first model is busy. It has its own free quota. Use `''` to turn it off.

To pick another model:

1. Open the models list at [aistudio.google.com/docs/models](https://aistudio.google.com/docs/models).
2. Pick a model that has a free tier. **Flash-Lite** models are fast and have the most free questions per day. Larger models answer slower and get fewer free questions.
3. Copy its exact model name, like `gemini-3.1-flash-lite`, into config.js.
4. Check its free limits on the **Rate Limit** page in AI Studio, and keep `dailyCap` below its requests per day.
5. Run `npx wrangler deploy`.

## 9. Limits and costs

Everything here runs on free plans: Gemini's free tier and Cloudflare's Workers Free plan. You pay nothing unless you add billing yourself.

The limits in **config.js** keep it that way. Keep them on:

| Setting | Starts at | What it does |
| --- | --- | --- |
| `maxMessageLength` | 500 | The longest question, in characters. Stops huge messages that use up your quota. |
| `messagesPerChat` | 20 | Questions in one chat. Keeps chats short and focused. |
| `messagesPerVisitorPer10Minutes` | 15 | Stops one visitor from flooding the chat. |
| `messagesPerVisitorPerDay` | 60 | Stops one visitor from using up your day. |
| `dailyCap` | 400 | All questions on your site in a day. Keep it below your model's free requests per day, so the chat never runs past the free tier. |

When a limit is reached, the visitor sees a short, friendly line instead of an error. When Gemini cannot answer (its free tier is used up, or it is overloaded), visitors see your `busyMessage`, which starts with "Chat is busy right now". Your website keeps working either way.

The daily cap resets at midnight Pacific time, the same time as Gemini's free quota.

**See what visitors ask.** The chat logs each question (with emails and phone numbers masked) and what happened. In the Cloudflare dashboard, go to **Workers & Pages**, click your Worker, then **Observability**. The free plan keeps logs for 7 days. No visitor's IP address is logged, but a name typed into a question stays in the log as written.

How the limits work: a small Cloudflare store (a Durable Object, free on Workers Free) counts questions. It keeps a scrambled code for each visitor's connection, never the address itself, and deletes it after a day.

## 10. Troubleshooting

**The bubble does not show on my site**

- Open your chat's web address. If the test page shows the bubble, the chat works and the problem is on your site.
- Check you pasted the whole line, with your own address, before `</body>`.
- Some site builders only run custom code on the published site, not in the editor preview. Publish, then check the live site.
- Wix needs a connected domain. Squarespace needs a plan with Code Injection.

**"Chat is busy right now"**

- The key is missing. Run `npx wrangler secret put GEMINI_API_KEY` again.
- Gemini's free tier is used up for today, or Gemini is overloaded. Wait a few minutes, or until midnight Pacific time for the daily quota.
- To see the real reason, open **Workers & Pages**, your Worker, **Observability** in the Cloudflare dashboard. Lines starting with `gemini` show what Gemini answered.

**Key errors**

- A `gemini ... status 400` or `403` line in the logs usually means the key is wrong or was deleted. Create a new key in AI Studio and run `npx wrangler secret put GEMINI_API_KEY` again.
- A `status 404` line means the model name in config.js is wrong. Copy it again from the models list.
- A `status 429` line means the free quota is used up.

**CORS errors, or the chat works on the test page but not on my site**

Your browser's console shows "blocked by CORS policy", or the chat always says busy on your site. This means your site is not in `allowedSites`.

- Add every address your site uses, with `https://` and without a slash at the end: `'https://www.yourbakery.com', 'https://yourbakery.com'`.
- Run `npx wrangler deploy` again.

**The bot gives a wrong answer**

The bot answers only from knowledge.md. Make the fact clearer there, or add it, then deploy again.

## 11. License

MIT. You can use, change and share this for free, also for business. See [LICENSE](LICENSE).
