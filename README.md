# NeuralChat

A modern, AI-powered chat interface with n8n integration for advanced workflow automation.

## Features

- Real-time chat interface
- Integration with n8n workflows
- File upload support
- Responsive design
- Dark/light mode

## Prerequisites

- Node.js 16.8 or later
- npm or yarn
- n8n instance (self-hosted or cloud)

## Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/pravinkpk30/n8n-chat.git](https://github.com/pravinkpk30/n8n-chat.git)
   cd n8n-chat
   ```

2. Install dependencies:
   ```bash
   npm install
   ```
   
3. Configure n8n:
   ```bash
   cp .env.example .env
   ```
4. n8n-automation-setup folder contains the n8n automation setup files.
   ```bash
   cp n8n-automation-setup/MD-SQLAgent.json .n8n/MD-SQLAgent.json
   ```
   Just import the json file in n8n and provide the credentials.

5. Start the development server:
   ```bash
   npm run dev
   ```