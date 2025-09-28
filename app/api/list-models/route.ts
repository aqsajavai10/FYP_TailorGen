import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const genAI = new GoogleGenerativeAI('AIzaSyD7pXJV6jNXDkulgn25vFWonsUtdMu2nA4');
    const models = await genAI.listModels();
    
    return NextResponse.json({ models });
  } catch (error) {
    console.error('Error listing models:', error);
    return NextResponse.json(
      { error: 'Failed to list models' },
      { status: 500 }
    );
  }
} 