import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

// Initialize Gemini API with the correct configuration
const genAI = new GoogleGenerativeAI('AIzaSyD7pXJV6jNXDkulgn25vFWonsUtdMu2nA4');
const model = genAI.getGenerativeModel({ 
  model: "gemini-2.0-flash",
  generationConfig: {
    temperature: 0.5,  // Lower temperature for more focused responses
    topK: 20,         // Reduced for faster generation
    topP: 0.8,        // Adjusted for better speed/quality balance
    maxOutputTokens: 512, // Reduced for faster responses
  },
});

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Invalid message format' },
        { status: 400 }
      );
    }

    // Get the system context and user message
    const systemContext = messages.find(m => m.role === 'system')?.content || '';
    const userMessage = messages.find(m => m.role === 'user')?.content || '';

    // Combine context and user message for Gemini
    const combinedMessage = `${systemContext}\n\nUser: ${userMessage}`;

    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: combinedMessage }] }],
      });
      
      const response = await result.response;
      const text = response.text();

      if (!text) {
        throw new Error('No response from Gemini');
      }

      return NextResponse.json({ message: text });
    } catch (error) {
      console.error('Gemini API Error:', error);
      if (error instanceof Error) {
        return NextResponse.json(
          { error: error.message },
          { status: 500 }
        );
      }
      return NextResponse.json(
        { error: 'Failed to generate response' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Request processing error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
} 