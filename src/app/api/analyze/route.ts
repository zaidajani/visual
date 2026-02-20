import { openai } from '@/lib/openai';
import { NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { images } = await req.json();

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: 'Missing property images' },
        { status: 400 }
      );
    }

    // Analyze the images to identify rooms and create a script
    const visionResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: [
            { 
              type: 'text', 
              text: 'Analyze these property images. For each image, identify the room type (e.g., Kitchen, Living Room, Master Bedroom, Backyard) and provide a 2-sentence cinematic narration script for a virtual walkthrough. Also suggest a camera movement style: "Zoom In", "Zoom Out", "Pan Left", "Pan Right", or "Drone Up". Return a JSON object with a "scenes" key containing an array of objects with keys: room, script, movement.' 
            },
            ...images.map((img: string) => ({
              type: 'image_url' as const,
              image_url: { url: img },
            })),
          ],
        },
      ],
      response_format: { type: "json_object" }
    });

    const content = visionResponse.choices[0].message.content || '{}';
    const parsedData = JSON.parse(content);
    
    // Ensure we have a scenes array
    const scenes = parsedData.scenes || parsedData.rooms || Object.values(parsedData)[0];

    return NextResponse.json({
      scenes: Array.isArray(scenes) ? scenes : []
    });

  } catch (error: any) {
    console.error('Analysis Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to analyze property' },
      { status: 500 }
    );
  }
}
