/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import './WelcomeScreen.css';
import { useTools, Template } from '../../../lib/state';

const welcomeContent: Record<
  Template,
  { title: string; description: string; prompts: { title: string; text: string }[] }
> = {
  'customer-support': {
    title: 'Customer Support Assistant',
    description:
      'Handle customer inquiries and see how function calls can automate tasks.',
    prompts: [
      {
        title: 'Start a return',
        text: "I'd like to return an item.",
      },
      {
        title: 'Check order status',
        text: "What's the status of my order?",
      },
    ],
  },
  'personal-assistant': {
    title: 'Personal Assistant',
    description: 'Manage your schedule, send emails, and set reminders.',
    prompts: [
      {
        title: 'Create a calendar event',
        text: 'Schedule a meeting for tomorrow at 10am.',
      },
      {
        title: 'Send an email',
        text: 'Send an email to jane@example.com.',
      },
    ],
  },
  'navigation-system': {
    title: 'Navigation System',
    description: 'Find routes, nearby places, and get traffic information.',
    prompts: [
      {
        title: 'Find a route',
        text: 'Find a route to the nearest coffee shop.',
      },
      {
        title: 'Find nearby places',
        text: 'Are there any parks nearby?',
      },
    ],
  },
};

const WelcomeScreen: React.FC = () => {
  const { template } = useTools();
  const { prompts } = welcomeContent[template];
  return (
    <div className="welcome-screen">
      <div className="welcome-content">
        <div className="welcome-icon-container">
          <span className="welcome-icon icon">smart_toy</span>
        </div>
        <h2>Comment puis-je vous aider aujourd'hui ?</h2>
        <div className="example-prompts">
          {prompts.map((prompt, index) => (
            <div key={index} className="prompt">
              <div className="prompt-title">{prompt.title}</div>
              {prompt.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;