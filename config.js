// Your chat bubble's settings. Change the words between the quote marks, save the file, then run
// "npx wrangler deploy" again to put the changes online.

export default {
  // ---------------------------------------------------------------------------------------------
  // About your business
  // ---------------------------------------------------------------------------------------------

  // Your business name. The bot uses it when it talks about you.
  businessName: 'Sunny Side Bakery',

  // ---------------------------------------------------------------------------------------------
  // The chat panel
  // ---------------------------------------------------------------------------------------------

  // The title at the top of the open chat panel.
  panelTitle: 'Ask Sunny Side Bakery',

  // The first message visitors see when they open the chat.
  welcome: 'Hi! Ask me about our hours, menu, prices or custom cakes.',

  // Up to 3 ready-made questions visitors can tap. Use [] for none.
  starters: [
    'What are your hours?',
    'Do you make custom cakes?',
    'Do you have gluten free bread?',
  ],

  // A button in the panel header, shown again under answers that point to it.
  // Set text to '' to hide the button.
  button: {
    text: 'Order online',
    link: 'https://www.example.com/order',
  },

  // What visitors see when the chat cannot answer (for example, the free tier is used up).
  busyMessage: 'Chat is busy right now. Please call us at 555-0142.',

  // ---------------------------------------------------------------------------------------------
  // The chat bubble
  // ---------------------------------------------------------------------------------------------

  // The bubble color. Any web color works, like '#e11d48' or 'teal'.
  color: '#2563eb',

  // The icon inside the bubble. Use one of these:
  //   ''                                    the built-in chat icon
  //   'https://www.example.com/logo.png'    your own image (a square image looks best)
  //   '<svg ...>...</svg>'                   your own SVG icon
  icon: '',

  // 'right' or 'left': which bottom corner of the page the bubble sits in.
  position: 'right',

  // The bubble's width and height in pixels. 48 to 72 works well.
  size: 60,

  // ---------------------------------------------------------------------------------------------
  // Which websites may use your chat
  // ---------------------------------------------------------------------------------------------

  // The web addresses of your site, like ['https://www.example.com', 'https://example.com'].
  // Leave it as [] while you test. Fill it in once your site works, so other sites cannot use
  // your chat and your free quota.
  allowedSites: [],

  // ---------------------------------------------------------------------------------------------
  // Limits. These keep you inside Gemini's free tier. See "Limits and costs" in README.md.
  // ---------------------------------------------------------------------------------------------
  limits: {
    // The longest question a visitor can type, in characters.
    maxMessageLength: 500,
    // How many questions one chat can hold.
    messagesPerChat: 20,
    // How many questions one visitor can ask in 10 minutes.
    messagesPerVisitorPer10Minutes: 15,
    // How many questions one visitor can ask in a day.
    messagesPerVisitorPerDay: 60,
    // How many questions your whole site can answer in a day. Keep it below the free tier's
    // requests per day for your model. Counted per day in Pacific time, when Google's quota resets.
    dailyCap: 400,
  },

  // ---------------------------------------------------------------------------------------------
  // The AI model. See "Change the Gemini model" in README.md.
  // ---------------------------------------------------------------------------------------------

  // The model that answers.
  model: 'gemini-3.5-flash-lite',
  // Tried once when the first model is busy. Use '' to turn this off.
  fallbackModel: 'gemini-3.1-flash-lite',
};
