"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, Copy, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ApiDocumentation() {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            API Integration Guide
          </CardTitle>
          <CardDescription>
            Learn how to integrate ProtoAI validation into your AI applications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">Authentication</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Include your project API key in the request header:
            </p>
            <div className="bg-muted p-3 rounded-md font-mono text-sm relative">
              <code>x-api-key: your_project_api_key_here</code>
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 h-6 w-6 p-0"
                onClick={() => copyToClipboard('x-api-key: your_project_api_key_here')}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Submit for Validation</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Send your AI response for validation against your system prompt:
            </p>
            <div className="space-y-3">
              <div className="bg-muted p-3 rounded-md font-mono text-sm">
                <div className="text-blue-600 mb-2">POST /api/validate</div>
                <div className="text-green-600">Content-Type: application/json</div>
                <div className="text-green-600">x-api-key: your_api_key</div>
              </div>
              <div className="bg-muted p-3 rounded-md font-mono text-sm relative">
                <pre className="text-sm">{
`{
  "response": "Your AI response text here..."
}`
                }</pre>
                <Button
                  size="sm"
                  variant="ghost"
                  className="absolute top-2 right-2 h-6 w-6 p-0"
                  onClick={() => copyToClipboard(`{\n  "response": "Your AI response text here..."\n}`)}
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Response Format</h3>
            <p className="text-sm text-muted-foreground mb-3">
              The API responds immediately with a validation ID:
            </p>
            <div className="bg-muted p-3 rounded-md font-mono text-sm">
              <pre className="text-sm">{
`{
  "validationId": "unique_id_here",
  "status": "processing",
  "message": "Validation queued for processing",
  "creditsUsed": 0.1,
  "remainingCredits": 99.9
}`
              }</pre>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Check Validation Status</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Poll for results using the validation ID:
            </p>
            <div className="bg-muted p-3 rounded-md font-mono text-sm">
              <div className="text-blue-600 mb-2">GET /api/validate?id=validation_id_here</div>
            </div>
            <div className="bg-muted p-3 rounded-md font-mono text-sm mt-2">
              <pre className="text-sm">{
`// When processing:
{
  "status": "processing",
  "result": null
}

// When complete:
{
  "status": "completed",
  "result": {
    "isValid": true,
    "confidence": 0.95,
    "reason": "Response follows system prompt guidelines"
  }
}`
              }</pre>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Usage Example</h3>
            <div className="bg-muted p-4 rounded-md">
              <pre className="text-sm font-mono">{
// JavaScript example
`// Submit for validation
const submitResponse = async (aiResponse, apiKey) => {
  const response = await fetch('/api/validate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey
    },
    body: JSON.stringify({ response: aiResponse })
  });

  const result = await response.json();
  return result.validationId;
};

// Check status
const checkValidation = async (validationId) => {
  const response = await fetch(\`/api/validate?id=\${validationId}\`);
  const result = await response.json();
  return result;
};

// Usage
const validationId = await submitResponse("AI response here", "your_api_key");
const status = await checkValidation(validationId);`
              }</pre>
            </div>
          </div>

          <div className="flex items-center gap-2 p-4 bg-green-50 dark:bg-green-950 rounded-lg">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-medium text-green-800 dark:text-green-200">Fast & Efficient</p>
              <p className="text-sm text-green-600 dark:text-green-400">
                Non-blocking API responses save tokens and improve performance
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}