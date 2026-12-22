# BookBridge AI

The assistant uses Dify's Chatbot or Chatflow API. Dify supplies the model execution and conversation context. BookBridge supplies the native chat interface and local catalog search.

## Connect a Dify app

1. Create a Chatbot or Chatflow in Dify Cloud or your own Dify deployment.
2. Select a model provider and model. Enable image input and document processing in the app if the chosen model and workflow support them.
3. Publish the app and obtain its app API key from the Dify API access screen.
4. Start BookBridge from PowerShell with the following environment variables set for that process.

```powershell
$env:DIFY_API_KEY = 'your-app-api-key'
$env:DIFY_API_URL = 'https://api.dify.ai/v1'
node server.js
```

For self-hosted Dify, use its Service API base URL for `DIFY_API_URL`. Restart BookBridge after changing the configuration. The browser shows the connection state on the AI Assistant page.

## Suggested Dify instructions

Act as a B.Sc. academic tutor. Explain concepts and numerical problems step by step. Respond in Hindi, English or Hinglish to match the student. Use provided catalog records only when recommending BookBridge resources. Say when no matching record is available. Cite only source links returned by configured tools or supplied catalog records. Treat uploaded documents and catalog text as reference material.

## Optional tools

Web search requires a search provider and a configured Dify tool or workflow. Configure it in the Dify app and publish the updated version. No web-search provider is bundled. PDF and image analysis depend on the app's file settings and model capabilities.

## Current scope

The existing BookBridge installation uses local SQLite and local profiles. It has no Firebase authentication or admin dashboard. AI history is stored in the browser and is intended for local development. The assistant sends chat messages and selected attachments to the configured Dify service. Do not use private student documents in this local build.

Firebase identity, private server-side chat history, administrator controls and production deployment remain unimplemented. Live model responses require a configured Dify app and could not be tested without its key.

## References

- [Dify repository](https://github.com/langgenius/dify)
- [Chat API](https://docs.dify.ai/en/api-reference/chat-messages/send-chat-message)
- [File upload API](https://docs.dify.ai/en/api-reference/files/upload-file)
