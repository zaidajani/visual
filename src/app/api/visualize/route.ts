import { openai } from '@/lib/openai';
import { NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { roomType, style, dimensions, additionalDetails } = await req.json();

    if (!roomType || !style) {
      return NextResponse.json(
        { error: 'Room type and style are required' },
        { status: 400 }
      );
    }

    // 1. Generate a descriptive prompt using GPT-4o
    const promptResponse = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert interior designer and architectural visualizer. Create a highly detailed DALL-E 3 prompt for a 3D photo of a room.'
        },
        {
          role: 'user',
          content: `Create a room visualization prompt for:
          Room Type: ${roomType}
          Style: ${style}
          Dimensions/Size: ${dimensions}
          Additional Details: ${additionalDetails || 'None'}
          
          The output prompt should focus on:
          - Dramatic lighting and atmospheric depth (3D-style)
          - Material textures (velvet, wood, glass, etc.)
          - Decor elements specific to the ${style} aesthetic
          - Realistic shadows and high-end architectural photography style
          - Wide angle shot to show the full scale of the room.`
        }
      ]
    });

    const refinedPrompt = promptResponse.choices[0].message.content;

    // 2. Generate the image using DALL-E 3
    const imageResponse = await openai.images.generate({
      model: 'dall-e-3',
      prompt: refinedPrompt || `A detailed 3D visualization of a ${dimensions} ${roomType} in ${style} style. Professional interior design photography, high-end materials, atmospheric lighting.`,
      n: 1,
      size: '1024x1024',
      quality: 'hd',
    });

    if (!imageResponse.data || imageResponse.data.length === 0) {
      throw new Error('No image was generated');
    }

    const imageUrl = imageResponse.data[0].url;

    return NextResponse.json({
      imageUrl,
      refinedPrompt
    });

  } catch (error: any) {
    console.error('Visualization Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to visualize room' },
      { status: 500 }
    );
  }
}
